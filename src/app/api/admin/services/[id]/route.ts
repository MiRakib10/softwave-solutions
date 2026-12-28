import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { CaseStudy, Lead, Service } from "@/lib/db/models";
import { patchServiceSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { revalidateServices } from "@/lib/cache/revalidate";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid service ID.");

  const doc = await Service.findById(id).lean<Record<string, unknown>>();
  if (!doc) return apiError(404, "NOT_FOUND", "Service not found.");

  return NextResponse.json(
    { ...doc, id: String(doc._id), _id: undefined },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid service ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchServiceSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const { archived, ...fields } = parsed.data;

  const existing = await Service.findById(id);
  if (!existing) return apiError(404, "NOT_FOUND", "Service not found.");

  const oldSlug = existing.slug;
  Object.assign(existing, fields);
  if (archived === true) {
    existing.archivedAt = new Date();
    existing.isPublished = false;
  } else if (archived === false) {
    existing.archivedAt = undefined;
  }

  try {
    await existing.save();
  } catch (err) {
    if (isDuplicateKeyError(err, "slug")) {
      return apiError(409, "SLUG_TAKEN", "Slug is already in use.");
    }
    throw err;
  }

  revalidateServices(existing.slug, oldSlug);
  return NextResponse.json(
    { id: existing._id.toString(), slug: existing.slug, isPublished: existing.isPublished },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid service ID.");

  const svc = await Service.findById(id);
  if (!svc) return apiError(404, "NOT_FOUND", "Service not found.");

  const [leadRefs, workRefs] = await Promise.all([
    Lead.exists({ serviceId: id }),
    CaseStudy.exists({ serviceId: id }),
  ]);

  if (leadRefs || workRefs) {
    svc.archivedAt = new Date();
    svc.isPublished = false;
    await svc.save();
    revalidateServices(svc.slug);
    return NextResponse.json(
      { archived: true, id: svc._id.toString() },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const slug = svc.slug;
  await svc.deleteOne();
  revalidateServices(slug);
  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
