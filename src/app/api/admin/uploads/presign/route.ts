import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { CaseStudy } from "@/lib/db/models";
import { presignUploadSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import {
  ALLOWED_MIME_TYPES,
  createPresignedUpload,
  MAX_UPLOAD_BYTES,
} from "@/lib/integrations/r2";

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"], "presign");
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = presignUploadSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const { caseStudyId, mimeType, sizeBytes } = parsed.data;

  if (!ALLOWED_MIME_TYPES[mimeType]) {
    return apiError(
      415,
      "UNSUPPORTED_TYPE",
      "Only image/jpeg, image/png, and image/webp are supported."
    );
  }
  if (sizeBytes > MAX_UPLOAD_BYTES) {
    return apiError(413, "TOO_LARGE", "Maximum upload size is 5 MB.");
  }

  const exists = await CaseStudy.exists({ _id: caseStudyId });
  if (!exists) return apiError(404, "NOT_FOUND", "Case study not found.");

  try {
    const presigned = await createPresignedUpload({ caseStudyId, mimeType, sizeBytes });
    return NextResponse.json(presigned, { status: 200, headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiError(503, "SERVICE_UNAVAILABLE", "Media storage (R2) is not configured.");
  }
}
