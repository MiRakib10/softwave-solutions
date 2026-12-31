import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { LeadsWorkspace, type LeadRow } from "@/components/admin/LeadsWorkspace";
import type { LeadStage } from "@/lib/db/constants";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await requireAdminPage(["OWNER", "ADMIN"]);
  const supabase = await createServerSupabase();

  const { data } = await supabase
    .from("leads")
    .select(
      "id, reference_code, source, needs_review, name, email, phone, company, stage, budget_min_usd, budget_max_usd, utm_source, created_at, services(id, title)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const initialLeads: LeadRow[] = (data || []).map((row) => {
    const svc = Array.isArray(row.services) ? row.services[0] : row.services;
    return {
      id: row.id,
      referenceCode: row.reference_code,
      source: row.source,
      needsReview: Boolean(row.needs_review),
      name: row.name,
      email: row.email,
      phone: row.phone || undefined,
      company: row.company || undefined,
      service: svc ? { id: svc.id, title: svc.title } : null,
      stage: row.stage as LeadStage,
      budgetMinUsd: row.budget_min_usd != null ? Number(row.budget_min_usd) : undefined,
      budgetMaxUsd: row.budget_max_usd != null ? Number(row.budget_max_usd) : undefined,
      utmSource: row.utm_source || undefined,
      createdAt: row.created_at,
    };
  });

  return <LeadsWorkspace initialLeads={initialLeads} />;
}
