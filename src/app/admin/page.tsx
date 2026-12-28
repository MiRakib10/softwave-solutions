import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";

  const [{ count: publishedWork }, { count: activeServices }] = await Promise.all([
    supabase
      .from("case_studies")
      .select("*", { count: "exact", head: true })
      .eq("status", "PUBLISHED"),
    supabase
      .from("services")
      .select("*", { count: "exact", head: true })
      .eq("is_published", true)
      .is("archived_at", null),
  ]);

  let leads: Array<Record<string, unknown>> = [];
  let openChats = 0;

  if (canSeeLeads) {
    const [{ data: leadRows }, { count: chatCount }] = await Promise.all([
      supabase
        .from("leads")
        .select(
          "id, reference_code, name, email, stage, source, needs_review, budget_min_usd, budget_max_usd, utm_source, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(50),
      supabase
        .from("chat_conversations")
        .select("*", { count: "exact", head: true })
        .eq("status", "OPEN"),
    ]);
    leads = leadRows || [];
    openChats = chatCount || 0;
  }

  const newLeads = leads.filter((l) => l.stage === "NEW").length;
  const needsReview = leads.filter((l) => Boolean(l.needs_review)).length;
  const openStages = new Set(["NEW", "QUALIFIED", "CALL_BOOKED", "PROPOSAL_SENT"]);
  const openLeads = leads.filter((l) => openStages.has(String(l.stage)));
  const pipelineMin = openLeads.reduce((acc, l) => acc + Number(l.budget_min_usd ?? 0), 0);
  const pipelineMax = openLeads.reduce((acc, l) => acc + Number(l.budget_max_usd ?? 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
        <p className="mt-1 font-mono text-xs text-muted">
          Signed in as {admin.email} ({admin.role}) • Supabase Live Sync
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {canSeeLeads && (
          <>
            <div className="surface-card rounded-2xl p-5">
              <p className="font-mono text-xs text-muted uppercase">New Leads</p>
              <p className="mt-2 font-display text-3xl font-bold text-[#C8FF3E]">{newLeads}</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="font-mono text-xs text-muted uppercase">Open Live Chats</p>
              <p className="mt-2 font-display text-3xl font-bold text-emerald-400">{openChats}</p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="font-mono text-xs text-muted uppercase">Pipeline (USD)</p>
              <p className="mt-2 font-display text-lg font-bold">
                ${pipelineMin.toLocaleString()} – ${pipelineMax.toLocaleString()}
              </p>
            </div>
            <div className="surface-card rounded-2xl p-5">
              <p className="font-mono text-xs text-muted uppercase">Needs Review</p>
              <p className="mt-2 font-display text-3xl font-bold text-amber-400">{needsReview}</p>
            </div>
          </>
        )}
        <div className="surface-card rounded-2xl p-5">
          <p className="font-mono text-xs text-muted uppercase">Work / Services</p>
          <p className="mt-2 font-display text-3xl font-bold">
            {publishedWork ?? 0} / {activeServices ?? 0}
          </p>
        </div>
      </div>

      {canSeeLeads && (
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Recent Leads &amp; Bookings</h2>
            <Link href="/admin/leads" className="font-mono text-xs text-[#C8FF3E] hover:underline">
              View All →
            </Link>
          </div>
          {leads.length === 0 ? (
            <p className="mt-4 text-xs text-muted">
              No leads yet. Submit the booking form on the homepage to see live Supabase rows appear
              here.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {leads.slice(0, 6).map((l) => (
                <div
                  key={String(l.id)}
                  className="flex items-center justify-between rounded-xl border border-subtle bg-black/20 p-3.5 text-xs"
                >
                  <div>
                    <p className="font-semibold">
                      <span className="mr-2 font-mono text-[#C8FF3E]">
                        {String(l.reference_code)}
                      </span>
                      {String(l.name)}
                    </p>
                    <p className="text-muted">{String(l.email)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-[#C8FF3E]/30 bg-[#C8FF3E]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#C8FF3E]">
                      {String(l.stage)}
                    </span>
                    <Link
                      href={`/admin/leads/${String(l.id)}`}
                      className="font-mono text-xs font-semibold hover:text-[#C8FF3E]"
                    >
                      Open →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
