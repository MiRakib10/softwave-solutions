import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, ExternalLink, MessageCircle } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";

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
  const waHref = phoneDigits
    ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
        `Hi ${lead.name.split(" ")[0]}, this is Softwave Solutions following up on ${lead.reference_code}.`
      )}`
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-[#C8FF3E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Leads CRM
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {lead.name}{" "}
            <span className="ml-1 font-mono text-lg text-[#C8FF3E]">{lead.reference_code}</span>
          </h1>
        </div>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-xs font-semibold text-black hover:bg-emerald-400"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Follow-Up
          </a>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card space-y-5 rounded-2xl p-6 text-xs lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Email</p>
              <p className="mt-1 font-semibold text-white">{lead.email}</p>
            </div>
            <div className="rounded-xl border border-subtle bg-black/25 p-3.5">
              <p className="font-mono text-[10px] text-muted uppercase">Stage / Source</p>
              <p className="mt-1 font-mono font-semibold text-[#C8FF3E]">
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
              <Calendar className="h-3.5 w-3.5 text-[#C8FF3E]" /> Meetings ({meetings?.length ?? 0})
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
                      <p className="font-mono font-semibold text-[#C8FF3E]">{m.status}</p>
                      <p className="text-muted">{new Date(m.starts_at).toUTCString()}</p>
                    </div>
                    {m.meeting_url && (
                      <a
                        href={m.meeting_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-xs text-[#C8FF3E] hover:underline"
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

        <div className="surface-card rounded-2xl p-6 text-xs">
          <h2 className="border-b border-subtle pb-3 font-display text-base font-bold">
            Activity Timeline
          </h2>
          <ul className="mt-4 space-y-3.5">
            {(activities || []).length === 0 ? (
              <li className="text-muted">No activities recorded yet.</li>
            ) : (
              (activities || []).map((a) => (
                <li key={a.id} className="border-l-2 border-[#C8FF3E] pl-3.5">
                  <p className="font-mono text-[11px] font-bold text-[#C8FF3E]">{a.type}</p>
                  <p className="mt-1 text-slate-200">{a.body}</p>
                  <p className="mt-1 font-mono text-[10px] text-muted">
                    {new Date(a.created_at).toUTCString()}
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
