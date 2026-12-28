import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { sanitizeCsvCell } from "@/lib/security/csv";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data } = await supabase
    .from("leads")
    .select("*, services(title)")
    .order("created_at", { ascending: false })
    .limit(10000);

  const headers = [
    "referenceCode",
    "createdAt",
    "stage",
    "source",
    "name",
    "email",
    "phone",
    "company",
    "service",
    "currency",
    "budgetMinUsd",
    "budgetMaxUsd",
    "utmSource",
  ];
  const rows = [headers.join(",")];
  for (const d of data || []) {
    rows.push(
      [
        d.reference_code,
        d.created_at,
        d.stage,
        d.source,
        d.name,
        d.email,
        d.phone ?? "",
        d.company ?? "",
        d.services?.title ?? "",
        d.currency,
        d.budget_min_usd ?? "",
        d.budget_max_usd ?? "",
        d.utm_source ?? "",
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse(rows.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
