import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  DollarSign,
  FolderKanban,
  ImagePlus,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Users,
} from "lucide-react";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { CATEGORY_LABELS, STAGES, type CaseCategory } from "@/lib/db/constants";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireAdminPage(["OWNER", "ADMIN", "EDITOR"]);
  const supabase = await createServerSupabase();
  const canSeeLeads = admin.role === "OWNER" || admin.role === "ADMIN";

  const [{ data: recentWork }, { count: publishedWork }, { count: activeServices }] =
    await Promise.all([
      supabase
        .from("case_studies")
        .select("id, slug, title, category, headline_metric, cover_image_url, cover_preset, status, year")
        .order("updated_at", { ascending: false })
        .limit(4),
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

  if (canSeeLeads) {
    const { data: leadRows } = await supabase
      .from("leads")
      .select(
        "id, reference_code, name, company, email, phone, stage, source, needs_review, budget_min_usd, budget_max_usd, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(50);
    leads = leadRows || [];
  }

  const newLeads = leads.filter((l) => l.stage === "NEW").length;
  const openStages = new Set(["NEW", "QUALIFIED", "CALL_BOOKED", "PROPOSAL_SENT"]);
  const openLeads = leads.filter((l) => openStages.has(String(l.stage)));
  const pipelineMin = openLeads.reduce((acc, l) => acc + Number(l.budget_min_usd ?? 0), 0);
  const pipelineMax = openLeads.reduce((acc, l) => acc + Number(l.budget_max_usd ?? 0), 0);

  return (
    <div className="space-y-7">
      {/* Executive Welcome Banner */}
      <div className="surface-card relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="pointer-events-none absolute -top-20 -right-12 h-56 w-56 rounded-full bg-[#18E0C0]/12 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
              // Softwave Solutions Control Center
            </span>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {admin.name || "Owner"}
            </h1>
            <p className="mt-1 text-xs text-muted sm:text-sm">
              Manage your live portfolio with cover photos, track incoming bookings &amp; leads, and
              update studio services from one workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/work?new=1"
              className="btn-accent inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Add Work with Pic</span>
            </Link>
            {canSeeLeads && (
              <Link
                href="/admin/leads"
                className="surface-card inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold hover:border-[#18E0C0]/60 sm:text-sm"
              >
                <Users className="h-4 w-4 text-[#18E0C0]" />
                <span>Leads CRM ({leads.length})</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {canSeeLeads && (
          <>
            <Link
              href="/admin/leads"
              className="surface-card group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[#18E0C0]/50"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted uppercase">New Leads</span>
                <Users className="h-4 w-4 text-[#18E0C0]" />
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-[#18E0C0]">{newLeads}</p>
              <p className="mt-1 font-mono text-[10px] text-muted">
                {leads.length} total in CRM →
              </p>
            </Link>

            <div className="surface-card rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] text-muted uppercase">Active Pipeline</span>
                <DollarSign className="h-4 w-4 text-[#18E0C0]" />
              </div>
              <p className="mt-3 font-display text-xl font-bold sm:text-2xl">
                ${pipelineMin.toLocaleString()}–${pipelineMax.toLocaleString()}
              </p>
              <p className="mt-1 font-mono text-[10px] text-muted">
                {openLeads.length} open opportunities
              </p>
            </div>
          </>
        )}

        <Link
          href="/admin/work"
          className="surface-card group rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[#18E0C0]/50"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] text-muted uppercase">Published Work</span>
            <FolderKanban className="h-4 w-4 text-[#18E0C0]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold">
            {publishedWork ?? 0}{" "}
            <span className="text-base font-normal text-muted">/ {activeServices ?? 0} srv</span>
          </p>
          <p className="mt-1 font-mono text-[10px] text-[#18E0C0]">Manage portfolio &amp; pics →</p>
        </Link>
      </div>

      {/* Main Split: Portfolio Preview + Recent Leads */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Portfolio Showcase Preview */}
        <section className="surface-card rounded-2xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Our Work Showcase</h2>
              <p className="text-xs text-muted">Published directly to the homepage &amp; /work</p>
            </div>
            <Link
              href="/admin/work"
              className="inline-flex items-center gap-1 font-mono text-xs text-[#18E0C0] hover:underline"
            >
              Manage All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(recentWork || []).map((w) => (
              <Link
                key={w.id}
                href="/admin/work"
                className="group overflow-hidden rounded-xl border border-subtle bg-black/25 transition-all hover:border-[#18E0C0]/50"
              >
                <div
                  className={`relative h-28 w-full overflow-hidden ${
                    w.cover_preset || "cover-cyber-lime"
                  }`}
                >
                  {w.cover_image_url && (
                    <Image
                      src={w.cover_image_url}
                      alt={w.title}
                      fill
                      sizes="280px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                  <span className="absolute top-2 right-2 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[9px] text-[#18E0C0]">
                    {w.status}
                  </span>
                </div>
                <div className="p-3">
                  <p className="truncate font-display text-sm font-bold text-white group-hover:text-[#18E0C0]">
                    {w.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] text-muted">
                    {CATEGORY_LABELS[w.category as CaseCategory] || w.category} • {w.year}
                  </p>
                </div>
              </Link>
            ))}

            <Link
              href="/admin/work?new=1"
              className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-4 text-center transition-all hover:border-[#18E0C0]/60 hover:bg-[#18E0C0]/[0.04]"
            >
              <Plus className="h-6 w-6 text-[#18E0C0]" />
              <span className="mt-2 font-display text-xs font-bold text-white">
                Upload New Project
              </span>
              <span className="mt-0.5 font-mono text-[10px] text-muted">
                With cover pic &amp; metrics
              </span>
            </Link>
          </div>
        </section>

        {/* Recent Leads & Bookings */}
        {canSeeLeads ? (
          <section className="surface-card rounded-2xl p-6 lg:col-span-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-bold">Recent Leads &amp; Bookings</h2>
                <p className="text-xs text-muted">Live submissions from #book &amp; CRM</p>
              </div>
              <Link
                href="/admin/leads"
                className="inline-flex items-center gap-1 font-mono text-xs text-[#18E0C0] hover:underline"
              >
                Open CRM <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {leads.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-subtle p-8 text-center">
                <p className="text-sm font-semibold text-white">No bookings received yet</p>
                <p className="mt-1 text-xs text-muted">
                  Bookings submitted on your live site appear here automatically.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {leads.slice(0, 6).map((l) => {
                  const phoneStr = l.phone ? String(l.phone) : "";
                  const phoneDigits = phoneStr.replace(/\D/g, "");
                  const firstName = String(l.name).split(" ")[0];
                  const refCode = String(l.reference_code);
                  const emailStr = String(l.email);
                  const waHref = phoneDigits
                    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                        `Hi ${firstName}, this is Softwave Solutions following up on your booking ${refCode}.`
                      )}`
                    : null;
                  const mailHref = `mailto:${emailStr}?subject=${encodeURIComponent(
                    `Re: Softwave Solutions Consultation (${refCode})`
                  )}&body=${encodeURIComponent(
                    `Hi ${firstName},\n\nThank you for booking a consultation with Softwave Solutions (${refCode}). We reviewed your project brief and would love to connect.\n\nBest regards,\nSoftwave Solutions`
                  )}`;

                  return (
                    <div
                      key={String(l.id)}
                      className="rounded-xl border border-subtle bg-black/25 p-3.5 text-xs transition-all hover:border-[#18E0C0]/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/admin/leads/${String(l.id)}`} className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-white hover:text-[#18E0C0]">
                            <span className="mr-2 font-mono text-[#18E0C0]">{refCode}</span>
                            {String(l.name)}
                          </p>
                          <p className="truncate text-muted">
                            {l.company ? `${String(l.company)} • ` : ""}
                            {emailStr}
                          </p>
                          {phoneStr && (
                            <p className="mt-1 truncate font-mono text-[11px] text-[#25D366]">
                              {phoneStr}
                            </p>
                          )}
                        </Link>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="rounded-full border border-[#18E0C0]/30 bg-[#18E0C0]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#18E0C0]">
                            {String(l.stage)}
                          </span>
                          <Link
                            href={`/admin/leads/${String(l.id)}`}
                            aria-label={`Open lead ${refCode}`}
                            className="rounded-lg p-1 text-muted hover:bg-white/5 hover:text-[#18E0C0]"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2.5">
                        {phoneStr && (
                          <a
                            href={`tel:${phoneStr}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#18E0C0]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                          >
                            <Phone className="h-2.5 w-2.5" /> Call Direct
                          </a>
                        )}
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#25D366] hover:bg-[#25D366]/25"
                          >
                            <MessageCircle className="h-2.5 w-2.5" /> WhatsApp
                          </a>
                        )}
                        <a
                          href={mailHref}
                          className="inline-flex items-center gap-1 rounded-full bg-[#22B8F6]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#22B8F6] hover:bg-[#22B8F6]/25"
                        >
                          <Mail className="h-2.5 w-2.5" /> Email
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        ) : (
          <section className="surface-card rounded-2xl p-6 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#18E0C0]" />
              <h2 className="font-display text-lg font-bold">Quick CMS Shortcuts</h2>
            </div>
            <div className="mt-4 space-y-3">
              <Link
                href="/admin/work"
                className="flex items-center justify-between rounded-xl border border-subtle bg-black/25 p-4 hover:border-[#18E0C0]/50"
              >
                <span className="text-sm font-semibold">Manage Case Studies &amp; Photos</span>
                <ArrowRight className="h-4 w-4 text-[#18E0C0]" />
              </Link>
              <Link
                href="/admin/services"
                className="flex items-center justify-between rounded-xl border border-subtle bg-black/25 p-4 hover:border-[#18E0C0]/50"
              >
                <span className="text-sm font-semibold">Manage Engineering Services</span>
                <ArrowRight className="h-4 w-4 text-[#18E0C0]" />
              </Link>
            </div>
          </section>
        )}
      </div>

      {/* Pipeline Conversion Funnel Breakdown */}
      {canSeeLeads && (
        <section className="surface-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">Pipeline Stage Breakdown</h2>
              <p className="text-xs text-muted">Live distribution across all {leads.length} tracked leads</p>
            </div>
            <span className="font-mono text-[10px] tracking-widest text-[#18E0C0] uppercase">
              LIVE SUPABASE
            </span>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {STAGES.map((stage) => {
              const count = leads.filter((l) => l.stage === stage).length;
              const pct = leads.length > 0 ? Math.round((count / leads.length) * 100) : 0;
              return (
                <Link
                  key={stage}
                  href={`/admin/leads`}
                  className="rounded-xl border border-subtle bg-black/25 p-3.5 transition-all hover:border-[#18E0C0]/50"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] text-muted">
                    <span>{stage}</span>
                    <span className="text-[#18E0C0]">{pct}%</span>
                  </div>
                  <p className="mt-2 font-display text-2xl font-bold text-white">{count}</p>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-[#18E0C0]"
                      style={{ width: `${Math.max(count > 0 ? 10 : 0, pct)}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
