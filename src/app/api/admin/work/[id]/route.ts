import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { CaseStudy } from "@/lib/db/models";
import { patchWorkSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { deleteR2ObjectSafe, MAX_UPLOAD_BYTES, verifyR2Object } from "@/lib/integrations/r2";
import { revalidateCaseStudies } from "@/lib/cache/revalidate";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid case study ID.");

  const doc = await CaseStudy.findById(id).lean<Record<string, unknown>>();
  if (!doc) return apiError(404, "NOT_FOUND", "Case study not found.");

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
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid case study ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchWorkSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const existing = await CaseStudy.findById(id);
  if (!existing) return apiError(404, "NOT_FOUND", "Case study not found.");

  const oldSlug = existing.slug;
  const oldCoverKey = existing.coverObjectKey;

  if (dto.coverObjectKey && dto.coverObjectKey !== oldCoverKey) {
    if (!dto.coverObjectKey.startsWith(`case-studies/${id}/`)) {
      return apiError(400, "VALIDATION_ERROR", "Invalid coverObjectKey prefix.");
    }
    const head = await verifyR2Object(dto.coverObjectKey);
    if (!head.exists) {
      return apiError(400, "VALIDATION_ERROR", "Uploaded media object not found in storage.");
    }
    if (head.sizeBytes && head.sizeBytes > MAX_UPLOAD_BYTES) {
      await deleteR2ObjectSafe(dto.coverObjectKey);
      return apiError(413, "TOO_LARGE", "Uploaded object exceeds 5 MB limit.");
    }
  }

  Object.assign(existing, dto);

  if (
    existing.status === "PUBLISHED" &&
    (!existing.title || !existing.slug || !existing.summary || (!existing.coverImageUrl && !existing.coverPreset))
  ) {
    return apiError(
      422,
      "BUSINESS_RULE",
      "Publishing requires title, slug, summary, and a cover image or gradient preset."
    );
  }

  try {
    await existing.save();
  } catch (err) {
    if (isDuplicateKeyError(err, "slug")) {
      return apiError(409, "SLUG_TAKEN", "Slug is already in use.");
    }
    throw err;
  }

  if (dto.coverObjectKey && oldCoverKey && dto.coverObjectKey !== oldCoverKey) {
    await deleteR2ObjectSafe(oldCoverKey);
  }
  revalidateCaseStudies(existing.slug, oldSlug);

  return NextResponse.json(
    { id: existing._id.toString(), slug: existing.slug, status: existing.status },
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
  if (!OBJECT_ID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid case study ID.");

  const doc = await CaseStudy.findById(id);
  if (!doc) return apiError(404, "NOT_FOUND", "Case study not found.");
  if (doc.status === "PUBLISHED") {
    return apiError(422, "BUSINESS_RULE", "Archive or unpublish a case study before deleting it.");
  }

  const slug = doc.slug;
  const coverKey = doc.coverObjectKey;
  await doc.deleteOne();
  await deleteR2ObjectSafe(coverKey);
  revalidateCaseStudies(slug);

  return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
