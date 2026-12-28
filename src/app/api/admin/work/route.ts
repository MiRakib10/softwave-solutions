import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { CaseStudy, Service } from "@/lib/db/models";
import { createWorkSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { revalidateCaseStudies } from "@/lib/cache/revalidate";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const docs = await CaseStudy.find({})
    .sort({ updatedAt: -1 })
    .lean<Array<Record<string, unknown>>>();

  return NextResponse.json(
    {
      data: docs.map((d) => ({
        id: String(d._id),
        slug: d.slug,
        title: d.title,
        clientName: d.clientName,
        category: d.category,
        year: d.year,
        headlineMetric: d.headlineMetric,
        status: d.status,
        publishedAt: d.publishedAt,
        updatedAt: d.updatedAt,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = createWorkSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  if (dto.serviceId) {
    const svc = await Service.findById(dto.serviceId).lean();
    if (!svc) return apiError(400, "UNKNOWN_SERVICE", "Referenced service not found.");
  }

  try {
    const created = await CaseStudy.create(dto);
    revalidateCaseStudies(created.slug);
    return NextResponse.json(
      { id: created._id.toString(), slug: created.slug, status: created.status },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (isDuplicateKeyError(err, "slug")) {
      return apiError(409, "SLUG_TAKEN", "A case study with this slug already exists.");
    }
    throw err;
  }
}
