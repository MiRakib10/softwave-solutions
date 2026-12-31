import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";
import { generateReferenceCode } from "@/lib/security/tokens";
import { normalizeBudget } from "@/lib/services/intake";
import { z } from "zod";
import { CURRENCIES, ENGAGEMENT_MODELS } from "@/lib/db/constants";

const manualLeadSupabaseSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    projectBrief: z.string().trim().min(1).max(5000),
    company: z.string().trim().max(160).optional(),
    phone: z.string().max(30).optional(),
    serviceId: z.string().uuid().optional(),
    engagementModel: z.enum(ENGAGEMENT_MODELS).optional(),
    currency: z.enum(CURRENCIES).default("USD"),
    budgetMin: z.number().min(0).optional(),
    budgetMax: z.number().min(0).optional(),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const sp = req.nextUrl.searchParams;
  const stage = sp.get("stage");
  const q = sp.get("q")?.trim();

  let query = supabase
    .from("leads")
    .select("*, services(id, title)")
    .order("created_at", { ascending: false })
    .limit(100);

  if (stage) query = query.eq("stage", stage);
  if (q) {
    query = query.or(
      `reference_code.ilike.%${q}%,name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,company.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load leads.");

  return NextResponse.json(
    {
      data: (data || []).map((d) => ({
        id: d.id,
        referenceCode: d.reference_code,
        source: d.source,
        needsReview: d.needs_review,
        name: d.name,
        email: d.email,
        phone: d.phone || undefined,
        company: d.company,
        service: d.services ? { id: d.services.id, title: d.services.title } : null,
        stage: d.stage,
        currency: d.currency,
        budgetMinUsd: d.budget_min_usd,
        budgetMaxUsd: d.budget_max_usd,
        utmSource: d.utm_source,
        createdAt: d.created_at,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const raw = await req.json().catch(() => null);
  const parsed = manualLeadSupabaseSchema.safeParse(raw);
  if (!parsed.success) return apiError(400, "VALIDATION_ERROR", "Invalid lead payload.");
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: settings } = await supabase
    .from("site_settings")
    .select("bdt_per_usd_rate")
    .eq("id", "global")
    .maybeSingle();

  const budget = normalizeBudget({
    currency: dto.currency,
    budgetMin: dto.budgetMin,
    budgetMax: dto.budgetMax,
    bdtPerUsdRate: Number(settings?.bdt_per_usd_rate ?? 120),
  });

  const referenceCode = generateReferenceCode();
  const { data: created, error } = await supabase
    .from("leads")
    .insert({
      reference_code: referenceCode,
      source: "MANUAL",
      needs_review: false,
      service_id: dto.serviceId ?? null,
      engagement_model: dto.engagementModel ?? "UNSURE",
      name: dto.name,
      email: dto.email,
      company: dto.company ?? null,
      phone: dto.phone ?? null,
      currency: budget.currency,
      budget_min_original: budget.budgetMinOriginal ?? null,
      budget_max_original: budget.budgetMaxOriginal ?? null,
      fx_rate_used: budget.fxRateUsed ?? null,
      budget_min_usd: budget.budgetMinUsd ?? null,
      budget_max_usd: budget.budgetMaxUsd ?? null,
      project_brief: dto.projectBrief,
      stage: "NEW",
      assigned_to: gate.user.id,
    })
    .select("id, reference_code, stage")
    .single();

  if (error || !created) return apiError(500, "INTERNAL_ERROR", "Failed to create lead.");

  await supabase.from("lead_activities").insert({
    lead_id: created.id,
    author_id: gate.user.id,
    type: "NOTE",
    body: "Lead created manually by admin",
  });

  return NextResponse.json(
    { id: created.id, referenceCode: created.reference_code, stage: created.stage },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
