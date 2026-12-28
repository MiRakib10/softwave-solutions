import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdminApi } from "@/lib/auth/rbac";
import { Service } from "@/lib/db/models";
import { createServiceSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { revalidateServices } from "@/lib/cache/revalidate";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const includeArchived = req.nextUrl.searchParams.get("includeArchived") === "true";
  const query = includeArchived ? {} : { archivedAt: mongoose.trusted({ $exists: false }) };

  const docs = await Service.find(query)
    .sort({ sortOrder: 1 })
    .lean<Array<Record<string, unknown>>>();

  return NextResponse.json(
    {
      data: docs.map((d) => ({ ...d, id: String(d._id), _id: undefined })),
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

  const parsed = createServiceSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  try {
    const created = await Service.create(parsed.data);
    revalidateServices(created.slug);
    return NextResponse.json(
      { id: created._id.toString(), slug: created.slug, title: created.title },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (isDuplicateKeyError(err, "slug")) {
      return apiError(409, "SLUG_TAKEN", "A service with this slug already exists.");
    }
    throw err;
  }
}
