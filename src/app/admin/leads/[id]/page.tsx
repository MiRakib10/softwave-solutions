import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  LeadDetailInteractive,
  type ActivityItem,
} from "@/components/admin/LeadDetailInteractive";
import type { LeadStage } from "@/lib/db/constants";

export const dynamic = "force-dynamic";

export default async function AdminLeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage(["OWNER", "ADMIN"]);
  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: lead } = await supabase
    .from("leads")
    .select("*, services(title)")
    .eq("id", id)
    .maybeSingle();

  if (!lead) notFound();

  const [{ data: meetings }, { data: activities }] = await Promise.all([
    supabase.from("meetings").select("*").eq("lead_id", id).order("starts_at", { ascending: false }),
    supabase
      .from("lead_activities")
      .select("*")
      .eq("lead_id", id)
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  const phoneDigits = typeof lead.phone === "string" ? lead.phone.replace(/\D/g, "") : "";
  const firstName = lead.name.split(" ")[0];
  const waHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        `Hi ${firstName}, this is Softwave Solutions following up on ${lead.reference_code}.`
      )}`
    : null;
  const mailHref = `mailto:${lead.email}?subject=${encodeURIComponent(
    `Re: Softwave Solutions Consultation (${lead.reference_code})`
  )}&body=${encodeURIComponent(
    `Hi ${firstName},\n\nThank you for booking a consultation with Softwave Solutions (${lead.reference_code}). We reviewed your project brief and would love to connect.\n\nBest regards,\nSoftwave Solutions`
  )}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-[#18E0C0]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Leads CRM
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {lead.name}{" "}
            <span className="ml-1 font-mono text-lg text-[#18E0C0]">{lead.reference_code}</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {lead.phone && (
            <a
              href={`tel:${lead.phone}`}
              className="btn-accent inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold"
            >
              <Phone className="h-4 w-4" /> Call Direct
            </a>
          )}
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#04101C] transition-colors hover:bg-[#32e074]"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
          <a
            href={mailHref}
            className="inline-flex items-center gap-2 rounded-full border border-[#22B8F6]/40 bg-[#22B8F6]/15 px-4 py-2.5 text-xs font-semibold text-[#22B8F6] transition-colors hover:bg-[#22B8F6]/25"
          >
            <Mail className="h-4 w-4" /> Send Email
          </a>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card space-y-5 rounded-2xl p-6 text-xs lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Email</p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <a
                  href={mailHref}
                  className="font-semibold text-white hover:text-[#22B8F6]"
                >
                  {lead.email}
                </a>
                <a
                  href={mailHref}
                  className="inline-flex items-center gap-1 rounded-full bg-[#22B8F6]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#22B8F6] hover:bg-[#22B8F6]/25"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
              </div>
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Phone / WhatsApp</p>
              {lead.phone ? (
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="font-mono font-semibold text-white">{lead.phone}</span>
                  <a
                    href={`tel:${lead.phone}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#18E0C0]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                  >
                    <Phone className="h-3 w-3" /> Call Direct
                  </a>
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#25D366] hover:bg-[#25D366]/25"
                    >
                      <MessageCircle className="h-3 w-3" /> WhatsApp
                    </a>
                  )}
                </div>
              ) : (
                <p className="mt-1 text-muted">Not provided</p>
              )}
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Company / Startup</p>
              <p className="mt-1 font-semibold text-white">{lead.company || "Not specified"}</p>
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Stage / Source</p>
              <p className="mt-1 font-mono font-semibold text-[#18E0C0]">
                {lead.stage} • {lead.source}
              </p>
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Budget (USD Normalized)</p>
              <p className="mt-1 font-mono font-semibold text-emerald-400">
                {lead.budget_min_usd != null
                  ? `$${Number(lead.budget_min_usd).toLocaleString()} – $${Number(
                      lead.budget_max_usd ?? lead.budget_min_usd
                    ).toLocaleString()}`
                  : "Not specified"}
              </p>
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Attribution</p>
              <p className="mt-1 font-semibold text-white">
                {lead.utm_source || "Direct"} {lead.utm_campaign ? `/ ${lead.utm_campaign}` : ""}
              </p>
            </div>
          </div>

          <div className="border-t border-subtle pt-4">
            <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Project Brief</p>
            <p className="mt-2 rounded-xl border border-subtle bg-black/25 p-4 whitespace-pre-wrap leading-relaxed text-slate-200">
              {lead.project_brief}
            </p>
          </div>

          <div className="border-t border-subtle pt-4">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-wider text-muted uppercase">
              <Calendar className="h-3.5 w-3.5 text-[#18E0C0]" /> Meetings ({meetings?.length ?? 0})
            </p>
            {(meetings || []).length === 0 ? (
              <p className="mt-2 text-muted">No scheduled calendar meetings linked yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {(meetings || []).map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-subtle bg-black/25 p-3.5"
                  >
                    <div>
                      <p className="font-mono font-semibold text-[#18E0C0]">{m.status}</p>
                      <p className="text-muted">{new Date(m.starts_at).toUTCString()}</p>
                    </div>
                    {m.meeting_url && (
                      <a
                        href={m.meeting_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-[#18E0C0] hover:underline"
                      >
                        Meet <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <LeadDetailInteractive
          leadId={lead.id}
          initialStage={lead.stage as LeadStage}
          initialActivities={(activities || []) as ActivityItem[]}
        />
      </div>
    </div>
  );
}
