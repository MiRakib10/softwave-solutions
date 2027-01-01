import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPublicSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/integrations/ratelimit";
import { sendEmailSafe } from "@/lib/integrations/resend";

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

  const raw = await req.json().catch(() => null);
  const parsed = applySchema.safeParse(raw);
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
    html: `<p><strong>${dto.name}</strong> (${dto.email}${normalizedPhone ? `, ${normalizedPhone}` : ""}) applied for <strong>${job.title}</strong> (${job.department}).</p><p>${dto.coverNote}</p>`,
  });
  await sendEmailSafe({
    to: dto.email,
    subject: `Application Received — ${job.title} at Softwave Solutions`,
    html: `<p>Hi ${dto.name},</p><p>Thanks for applying for <strong>${job.title}</strong> at Softwave Solutions. Our hiring team will review your profile and get back to you soon.</p>`,
  });

  return NextResponse.json(
    { ok: true, jobTitle: job.title },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
