import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPublicSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { getClientIp, verifyCsrfOrigin } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/integrations/ratelimit";
import { verifyTurnstileToken } from "@/lib/integrations/turnstile";
import { generateReferenceCode, signConfirmationToken } from "@/lib/security/tokens";
import { normalizeBudget } from "@/lib/services/intake";
import { sendEmailSafe } from "@/lib/integrations/resend";
import { CURRENCIES, ENGAGEMENT_MODELS } from "@/lib/db/constants";

const supabaseIntakeSchema = z
  .object({
    mode: z.enum(["CALL", "INQUIRY"]),
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    projectBrief: z.string().trim().min(10).max(5000),
    consent: z.literal(true),
    turnstileToken: z.string().min(1),
    clientTimezone: z.string().max(64).optional(),
    serviceId: z.string().uuid().optional(),
    engagementModel: z.enum(ENGAGEMENT_MODELS).optional(),
    company: z.string().trim().max(160).optional(),
    phone: z
      .string()
      .trim()
      .min(7)
      .max(24)
      .regex(/^\+?[0-9\s()-]{7,24}$/, "Please enter a valid phone or WhatsApp number")
      .optional(),
    currency: z.enum(CURRENCIES).default("USD"),
    budgetMin: z.number().min(0).optional(),
    budgetMax: z.number().min(0).optional(),
    utmSource: z.string().max(200).optional(),
    utmMedium: z.string().max(200).optional(),
    utmCampaign: z.string().max(200).optional(),
    referrer: z.string().max(500).optional(),
  })
  .strict();

export async function POST(req: NextRequest) {
  if (req.headers.get("origin") && !verifyCsrfOrigin(req)) {
    return apiError(403, "FORBIDDEN", "Invalid request origin.");
  }

  const ip = getClientIp(req);
  const rl = await checkRateLimit("intake", ip);
  if (!rl.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many intake submissions.", {
      headers: { "Retry-After": String(rl.retryAfterSeconds ?? 3600) },
    });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = supabaseIntakeSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const human = await verifyTurnstileToken(dto.turnstileToken, ip);
  if (!human) return apiError(400, "BOT_CHECK_FAILED", "Bot verification failed.");

  const supabase = createPublicSupabase();
  if (!supabase) return apiError(503, "SERVICE_UNAVAILABLE", "Supabase not configured.");

  const { data: settings } = await supabase
    .from("site_settings")
    .select("bdt_per_usd_rate, calcom_event_slug, admin_alert_emails")
    .eq("id", "global")
    .maybeSingle();

  const bdtRate = Number(settings?.bdt_per_usd_rate ?? 120);
  const calcomSlug = settings?.calcom_event_slug || "softwave-solution/discovery-call";
  const adminEmails = settings?.admin_alert_emails?.length
    ? settings.admin_alert_emails
    : ["hello@softwavesolution.com"];

  const budget = normalizeBudget({
    currency: dto.currency,
    budgetMin: dto.budgetMin,
    budgetMax: dto.budgetMax,
    bdtPerUsdRate: bdtRate,
  });

  const referenceCode = generateReferenceCode();
  const { error: insertErr } = await supabase.from("leads").insert({
    reference_code: referenceCode,
    source: "WEBSITE",
    needs_review: false,
    service_id: dto.serviceId ?? null,
    engagement_model: dto.engagementModel ?? "UNSURE",
    name: dto.name,
    email: dto.email,
    phone: dto.phone ?? null,
    company: dto.company ?? null,
    currency: budget.currency,
    budget_min_original: budget.budgetMinOriginal ?? null,
    budget_max_original: budget.budgetMaxOriginal ?? null,
    fx_rate_used: budget.fxRateUsed ?? null,
    budget_min_usd: budget.budgetMinUsd ?? null,
    budget_max_usd: budget.budgetMaxUsd ?? null,
    project_brief: dto.projectBrief,
    stage: "NEW",
    client_timezone: dto.clientTimezone ?? null,
    utm_source: dto.utmSource ?? null,
    utm_medium: dto.utmMedium ?? null,
    utm_campaign: dto.utmCampaign ?? null,
    referrer: dto.referrer ?? null,
    consent_at: new Date().toISOString(),
  });

  if (insertErr) {
    return apiError(500, "INTERNAL_ERROR", "Could not save lead inquiry.");
  }

  const intakeToken = signConfirmationToken(referenceCode, 86400);
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : req.nextUrl.origin)
  ).replace(/\/$/, "");
  const confirmationUrl = `${baseUrl}/book/confirmed/${referenceCode}?token=${intakeToken}`;

  await sendEmailSafe({
    to: dto.email,
    subject: `Inquiry Received (${referenceCode}) — Softwave Solutions`,
    html: `<p>Hi ${dto.name},</p><p>We received your inquiry under reference <strong>${referenceCode}</strong>.</p>`,
  });
  await sendEmailSafe({
    to: adminEmails,
    subject: `[New ${dto.mode} Lead] ${referenceCode} — ${dto.name}`,
    html: `<p>New lead <strong>${referenceCode}</strong> from ${dto.name} (${dto.email}).</p>`,
  });

  return NextResponse.json(
    {
      referenceCode,
      mode: dto.mode,
      intakeToken,
      confirmationUrl,
      ...(dto.mode === "CALL"
        ? {
            calcom: {
              link: calcomSlug,
              prefill: { name: dto.name, email: dto.email, referenceCode },
            },
          }
        : {}),
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
