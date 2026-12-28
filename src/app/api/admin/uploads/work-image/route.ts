import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"], "presign");
  if ("error" in gate) return gate.error;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Expected multipart/form-data with an image file.");
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return apiError(400, "VALIDATION_ERROR", "No image file provided.");
  }

  const ext = ALLOWED_TYPES[file.type];
  if (!ext) {
    return apiError(
      400,
      "UNSUPPORTED_TYPE",
      "Only PNG, JPEG, WebP, and AVIF images are allowed (SVG is blocked for security)."
    );
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return apiError(413, "TOO_LARGE", "Image file must be 5 MB or smaller.");
  }

  const supabase = await createServerSupabase();
  const objectKey = `work/${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadErr } = await supabase.storage
    .from("portfolio-media")
    .upload(objectKey, buffer, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadErr) {
    return apiError(500, "INTERNAL_ERROR", uploadErr.message || "Could not upload image.");
  }

  const { data: pub } = supabase.storage.from("portfolio-media").getPublicUrl(objectKey);

  return NextResponse.json(
    {
      url: pub.publicUrl,
      objectKey,
      sizeBytes: file.size,
      contentType: file.type,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
