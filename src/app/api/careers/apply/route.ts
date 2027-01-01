import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { createPublicSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/integrations/ratelimit";
import { sendEmailSafe } from "@/lib/integrations/resend";

const MAX_CV_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_CV_TYPES: Record<string, { ext: string; mime: string }> = {
  "application/pdf": { ext: "pdf", mime: "application/pdf" },
  "application/msword": { ext: "doc", mime: "application/msword" },
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {
    ext: "docx",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
};

const EXT_TO_MIME: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const applySchema = z
  .object({
    jobId: z.string().uuid(),
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    phone: z
      .string()
      .trim()
      .min(7)
      .max(24)
      .regex(/^\+?[0-9\s()-]{7,24}$/, "Please enter a valid phone or WhatsApp number")
      .optional(),
    portfolioUrl: z.string().trim().url().max(400).optional().or(z.literal("")),
    resumeUrl: z.string().trim().url().max(400).optional().or(z.literal("")),
    coverNote: z.string().trim().min(10).max(4000),
  })
  .strict();

function verifyCvMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 4) return false;
  if (ext === "pdf") {
    return buf[0] === 0x25 && buf[1] === 0x50 && buf[2] === 0x44 && buf[3] === 0x46; // %PDF
  }
  if (ext === "docx") {
    return buf[0] === 0x50 && buf[1] === 0x4b; // PK (ZIP container)
  }
  if (ext === "doc") {
    return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0; // OLE2
  }
  return false;
}

function sanitizeFileName(raw: string): string {
  return raw
    .replace(/[^\w.\-\s()]/g, "_")
    .replace(/\s+/g, "_")
    .slice(0, 120);
}

export async function POST(req: NextRequest) {
  if (req.headers.get("origin") && !verifyCsrfOrigin(req)) {
    return apiError(403, "FORBIDDEN", "Invalid request origin.");
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit("intake", ip);
  if (!rl.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many applications submitted. Please try later.", {
      headers: { "Retry-After": String(rl.retryAfterSeconds ?? 3600) },
    });
  }

  const contentType = req.headers.get("content-type") || "";
  let rawFields: Record<string, unknown>;
  let cvFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    let fd: FormData;
    try {
      fd = await req.formData();
    } catch {
      return apiError(400, "VALIDATION_ERROR", "Invalid multipart form data.");
    }
    const getStr = (key: string) => {
      const v = fd.get(key);
      return typeof v === "string" && v.trim().length > 0 ? v.trim() : undefined;
    };
    rawFields = {
      jobId: getStr("jobId") ?? "",
      name: getStr("name") ?? "",
      email: getStr("email") ?? "",
      ...(getStr("phone") ? { phone: getStr("phone") } : {}),
      ...(getStr("portfolioUrl") ? { portfolioUrl: getStr("portfolioUrl") } : {}),
      ...(getStr("resumeUrl") ? { resumeUrl: getStr("resumeUrl") } : {}),
      coverNote: getStr("coverNote") ?? "",
    };
    const fileEntry = fd.get("cv");
    if (fileEntry && fileEntry instanceof File && fileEntry.size > 0) {
      cvFile = fileEntry;
    }
  } else {
    const json = await req.json().catch(() => null);
    if (!json || typeof json !== "object") {
      return apiError(400, "VALIDATION_ERROR", "Invalid request payload.");
    }
    rawFields = json as Record<string, unknown>;
  }

  const parsed = applySchema.safeParse(rawFields);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = createPublicSupabase();
  if (!supabase) return apiError(503, "SERVICE_UNAVAILABLE", "Supabase not configured.");

  const { data: job } = await supabase
    .from("job_postings")
    .select("id, title, department, status, apply_email")
    .eq("id", dto.jobId)
    .eq("status", "PUBLISHED")
    .maybeSingle();

  if (!job) {
    return apiError(404, "NOT_FOUND", "This job posting is no longer accepting applications.");
  }

  let resumeObjectKey: string | null = null;
  let resumeFileName: string | null = null;

  if (cvFile) {
    if (cvFile.size > MAX_CV_BYTES) {
      return apiError(400, "VALIDATION_ERROR", "CV file must be 5 MB or smaller.");
    }

    const fileExt = (cvFile.name.split(".").pop() || "").toLowerCase();
    const resolvedMime =
      ALLOWED_CV_TYPES[cvFile.type]?.mime || EXT_TO_MIME[fileExt] || "";
    const meta = ALLOWED_CV_TYPES[resolvedMime];

    if (!meta) {
      return apiError(
        415,
        "UNSUPPORTED_TYPE",
        "Unsupported CV format. Please upload a PDF, DOC, or DOCX file."
      );
    }

    const bytes = Buffer.from(await cvFile.arrayBuffer());
    if (!verifyCvMagicBytes(bytes, meta.ext)) {
      return apiError(
        400,
        "VALIDATION_ERROR",
        "The uploaded file does not appear to be a valid PDF, DOC, or DOCX document."
      );
    }

    const objectKey = `cv/${Date.now()}-${randomBytes(6).toString("hex")}.${meta.ext}`;
    const { error: uploadErr } = await supabase.storage
      .from("career-resumes")
      .upload(objectKey, bytes, {
        contentType: meta.mime,
        upsert: false,
      });

    if (uploadErr) {
      return apiError(
        500,
        "INTERNAL_ERROR",
        "Could not upload your CV file right now. Please try again."
      );
    }

    resumeObjectKey = objectKey;
    resumeFileName = sanitizeFileName(cvFile.name || `CV.${meta.ext}`);
  }

  const rawPhone = (dto.phone || "").trim().replace(/[\s()-]/g, "");
  const normalizedPhone = /^01\d{9}$/.test(rawPhone)
    ? `+88${rawPhone}`
    : rawPhone.length >= 7
      ? rawPhone
      : null;

  const { error: insertErr } = await supabase.from("job_applications").insert({
    job_id: job.id,
    name: dto.name,
    email: dto.email,
    phone: normalizedPhone,
    portfolio_url: dto.portfolioUrl || null,
    resume_url: dto.resumeUrl || null,
    resume_object_key: resumeObjectKey,
    resume_file_name: resumeFileName,
    cover_note: dto.coverNote,
    status: "NEW",
  });

  if (insertErr) {
    return apiError(500, "INTERNAL_ERROR", "Could not submit your application. Please try again.");
  }

  const notifyTo = job.apply_email || "hello@softwavesolution.com";
  await sendEmailSafe({
    to: notifyTo,
    subject: `[New Application] ${job.title} — ${dto.name}`,
    html: `<p><strong>${dto.name}</strong> (${dto.email}${normalizedPhone ? `, ${normalizedPhone}` : ""}) applied for <strong>${job.title}</strong> (${job.department}).</p>${resumeFileName ? `<p>Attached CV: <strong>${resumeFileName}</strong> (view inside Admin → Careers → Applicants)</p>` : ""}<p>${dto.coverNote}</p>`,
  });
  await sendEmailSafe({
    to: dto.email,
    subject: `Application Received — ${job.title} at Softwave Solutions`,
    html: `<p>Hi ${dto.name},</p><p>Thanks for applying for <strong>${job.title}</strong> at Softwave Solutions. Our hiring team received your application${resumeFileName ? ` and CV (${resumeFileName})` : ""} and will review it shortly.</p>`,
  });

  return NextResponse.json(
    { ok: true, jobTitle: job.title, hasCv: Boolean(resumeObjectKey) },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
