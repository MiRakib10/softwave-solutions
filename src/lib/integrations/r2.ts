import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";

export const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

function getR2Client(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey || accountId.startsWith("your-")) {
    return null;
  }
  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

function getBucket(): string {
  return process.env.R2_BUCKET_NAME || "softwave-media-dev";
}

export async function createPresignedUpload(params: {
  caseStudyId: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<{
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
  method: "PUT";
  headers: Record<string, string>;
  expiresInSeconds: number;
}> {
  const ext = ALLOWED_MIME_TYPES[params.mimeType];
  if (!ext) throw new Error("UNSUPPORTED_TYPE");
  const objectKey = `case-studies/${params.caseStudyId}/${randomUUID()}.${ext}`;
  const publicBase = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://cdn.softwavesolution.com").replace(/\/$/, "");
  const publicUrl = `${publicBase}/${objectKey}`;
  const client = getR2Client();

  if (!client) {
    throw new Error("R2 storage is not configured");
  }

  const cmd = new PutObjectCommand({
    Bucket: getBucket(),
    Key: objectKey,
    ContentType: params.mimeType,
    ContentLength: params.sizeBytes,
    CacheControl: "public, max-age=31536000, immutable",
  });
  const uploadUrl = await getSignedUrl(client, cmd, { expiresIn: 300 });
  return {
    uploadUrl,
    objectKey,
    publicUrl,
    method: "PUT",
    headers: { "Content-Type": params.mimeType },
    expiresInSeconds: 300,
  };
}

export async function verifyR2Object(objectKey: string): Promise<{ exists: boolean; sizeBytes?: number }> {
  const client = getR2Client();
  if (!client) return { exists: true, sizeBytes: 0 };
  try {
    const res = await client.send(new HeadObjectCommand({ Bucket: getBucket(), Key: objectKey }));
    return { exists: true, sizeBytes: res.ContentLength };
  } catch {
    return { exists: false };
  }
}

export async function deleteR2ObjectSafe(objectKey?: string | null): Promise<void> {
  if (!objectKey) return;
  const client = getR2Client();
  if (!client) return;
  try {
    await client.send(new DeleteObjectCommand({ Bucket: getBucket(), Key: objectKey }));
  } catch {
    // Non-fatal; weekly orphan sweep cleans up stragglers
  }
}
