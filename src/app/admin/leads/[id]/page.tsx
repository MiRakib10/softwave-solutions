import Link from "next/link";
import { notFound } from "next/navigation";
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
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/leads" className="text-xs font-semibold text-neutral-500 hover:underline">
            ← Back to Leads
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">
            {lead.name} · <span className="font-mono text-lg text-[#0ea5e9]">{lead.reference_code}</span>
          </h1>
        </div>
        {waHref && (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="bg-emerald-600 px-4 py-2 text-xs font-semibold text-white"
          >
            WhatsApp Follow-Up
          </a>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 border border-neutral-300 bg-white p-6 text-xs lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-neutral-500">Email</p>
              <p className="font-semibold">{lead.email}</p>
            </div>
            <div>
              <p className="text-neutral-500">Stage / Source</p>
              <p className="font-semibold">
                {lead.stage} · {lead.source}
              </p>
            </div>
            <div>
              <p className="text-neutral-500">Budget (USD Normalised)</p>
              <p className="font-semibold">
                {lead.budget_min_usd != null
                  ? `$${Number(lead.budget_min_usd).toLocaleString()} – $${Number(
                      lead.budget_max_usd ?? lead.budget_min_usd
                    ).toLocaleString()}`
                  : "Not specified"}
              </p>
            </div>
            <div>
              <p className="text-neutral-500">Attribution</p>
              <p className="font-semibold">
                {lead.utm_source || "Direct"} {lead.utm_campaign ? `/ ${lead.utm_campaign}` : ""}
              </p>
            </div>
          </div>

          <div className="border-t border-neutral-200 pt-4">
            <p className="font-semibold">Project Brief</p>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed text-neutral-700">
              {lead.project_brief}
            </p>
          </div>

          <div className="border-t border-neutral-200 pt-4">
            <p className="font-semibold">Meetings ({meetings?.length ?? 0})</p>
            {(meetings || []).length === 0 ? (
              <p className="mt-2 text-neutral-500">No meetings booked yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {(meetings || []).map((m) => (
                  <li key={m.id} className="flex items-center justify-between border border-neutral-200 p-3">
                    <div>
                      <p className="font-semibold">{m.status}</p>
                      <p className="text-neutral-500">{new Date(m.starts_at).toUTCString()}</p>
                    </div>
                    {m.meeting_url && (
                      <a href={m.meeting_url} target="_blank" rel="noreferrer" className="underline">
                        Meet Link
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="border border-neutral-300 bg-white p-6 text-xs">
          <h2 className="font-display text-sm font-bold">Activity Timeline</h2>
          <ul className="mt-4 space-y-3">
            {(activities || []).map((a) => (
              <li key={a.id} className="border-l-2 border-[#0b0b0d] pl-3">
                <p className="font-semibold">{a.type}</p>
                <p className="mt-0.5 text-neutral-600">{a.body}</p>
                <p className="mt-0.5 text-[10px] text-neutral-400">
                  {new Date(a.created_at).toUTCString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
