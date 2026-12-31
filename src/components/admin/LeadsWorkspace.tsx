"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Download, LayoutGrid, Mail, MessageCircle, Phone, Plus, Search, Table as TableIcon } from "lucide-react";
import { STAGES, type LeadStage } from "@/lib/db/constants";

export interface LeadRow {
  id: string;
  referenceCode: string;
  source: string;
  needsReview: boolean;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  service: { id: string; title: string } | null;
  stage: LeadStage;
  budgetMinUsd?: number;
  budgetMaxUsd?: number;
  utmSource?: string;
  createdAt: string;
}

export function LeadsWorkspace({ initialLeads = [] }: { initialLeads?: LeadRow[] }) {
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [loading, setLoading] = useState(initialLeads.length === 0);
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newBrief, setNewBrief] = useState("");

  const fetchLeads = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (stageFilter) params.set("stage", stageFilter);
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setLeads(json.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (initialLeads.length === 0) {
      fetchLeads();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const visibleLeads = leads.filter((l) => {
    if (stageFilter && l.stage !== stageFilter) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      return (
        l.referenceCode.toLowerCase().includes(needle) ||
        l.name.toLowerCase().includes(needle) ||
        l.email.toLowerCase().includes(needle) ||
        (l.phone || "").toLowerCase().includes(needle) ||
        (l.company || "").toLowerCase().includes(needle)
      );
    }
    return true;
  });

  const handleStageChange = async (id: string, stage: LeadStage) => {
    const prevLead = leads.find((l) => l.id === id);
    // Optimistic 0ms update
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (!res.ok && prevLead) {
      setLeads((prev) => prev.map((l) => (l.id === id ? prevLead : l)));
    }
  };

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName.trim(),
        email: newEmail.trim(),
        ...(newPhone.trim() ? { phone: newPhone.trim() } : {}),
        projectBrief: newBrief.trim(),
        currency: "USD",
      }),
    });
    if (res.ok) {
      setShowNew(false);
      setNewName("");
      setNewEmail("");
      setNewPhone("");
      setNewBrief("");
      fetchLeads();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Pipeline &amp; Bookings
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Leads CRM</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="surface-card inline-flex rounded-full p-1 text-xs">
            <button
              type="button"
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-all ${
                view === "table" ? "bg-[#18E0C0] text-[#0A0A0C]" : "text-muted hover:text-white"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-all ${
                view === "kanban" ? "bg-[#18E0C0] text-[#0A0A0C]" : "text-muted hover:text-white"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>

          <a
            href="/api/admin/leads/export"
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#18E0C0]/60"
          >
            <Download className="h-3.5 w-3.5 text-[#18E0C0]" /> Export CSV
          </a>

          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Manual Lead
          </button>
        </div>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreateManual}
          className="surface-card grid gap-3 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            required
            placeholder="Prospect Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp (+880...)"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            className="rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
          />
          <input
            required
            placeholder="Project Brief / Notes"
            value={newBrief}
            onChange={(e) => setNewBrief(e.target.value)}
            className="rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
          />
          <button
            type="submit"
            className="btn-accent rounded-full px-5 py-2 text-xs font-semibold sm:col-span-2 lg:col-span-4 sm:w-fit"
          >
            Save Manual Lead
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchLeads()}
            placeholder="Search code, name, email, phone, company..."
            className="surface-card w-full rounded-xl py-2.5 pr-3.5 pl-9 text-xs text-white placeholder:text-neutral-500 focus:border-[#18E0C0] focus:outline-none"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="surface-card rounded-xl px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#18E0C0] focus:outline-none"
        >
          <option value="">All Stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={fetchLeads}
          className="surface-card rounded-xl px-4 py-2.5 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
        >
          Filter
        </button>
      </div>

      {loading ? (
        <p className="font-mono text-xs text-muted">Loading leads from Supabase…</p>
      ) : view === "table" ? (
        <div className="surface-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-subtle bg-white/[0.02] font-mono text-[10px] tracking-wider text-muted uppercase">
                <tr>
                  <th className="px-4 py-3.5">Ref</th>
                  <th className="px-4 py-3.5">Prospect</th>
                  <th className="px-4 py-3.5">Contact &amp; Quick Actions</th>
                  <th className="px-4 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Budget (USD)</th>
                  <th className="px-4 py-3.5">Stage</th>
                  <th className="px-4 py-3.5">Source</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {visibleLeads.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted">
                      No leads matching your filters yet.
                    </td>
                  </tr>
                ) : (
                  visibleLeads.map((l) => {
                    const digits = (l.phone || "").replace(/\D/g, "");
                    const firstName = l.name.split(" ")[0];
                    const waUrl = digits
                      ? `https://wa.me/${digits}?text=${encodeURIComponent(
                          `Hi ${firstName}, this is Softwave Solutions following up on your booking ${l.referenceCode}.`
                        )}`
                      : null;
                    const mailUrl = `mailto:${l.email}?subject=${encodeURIComponent(
                      `Re: Softwave Solutions Consultation (${l.referenceCode})`
                    )}&body=${encodeURIComponent(
                      `Hi ${firstName},\n\nThank you for booking a consultation with Softwave Solutions (${l.referenceCode}). We reviewed your project brief and would love to connect.\n\nBest regards,\nSoftwave Solutions`
                    )}`;
                    return (
                    <tr key={l.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-4 py-3.5 font-mono font-bold text-[#18E0C0]">
                        {l.referenceCode}
                        {l.needsReview && (
                          <span className="ml-1.5 rounded bg-amber-400/20 px-1.5 py-0.5 text-[9px] text-amber-300">
                            REVIEW
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-white">{l.name}</p>
                        <p className="text-muted">
                          {l.company ? `${l.company} • ` : ""}
                          {l.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1.5">
                          {l.phone ? (
                            <span className="font-mono text-[11px] font-semibold text-white">
                              {l.phone}
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] text-muted">No phone</span>
                          )}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {l.phone && (
                              <a
                                href={`tel:${l.phone}`}
                                className="inline-flex items-center gap-1 rounded-full bg-[#18E0C0]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                              >
                                <Phone className="h-2.5 w-2.5" /> Call
                              </a>
                            )}
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#25D366] hover:bg-[#25D366]/25"
                              >
                                <MessageCircle className="h-2.5 w-2.5" /> WhatsApp
                              </a>
                            )}
                            <a
                              href={mailUrl}
                              className="inline-flex items-center gap-1 rounded-full bg-[#22B8F6]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#22B8F6] hover:bg-[#22B8F6]/25"
                            >
                              <Mail className="h-2.5 w-2.5" /> Email
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-muted">{l.service?.title || "—"}</td>
                      <td className="px-4 py-3.5 font-mono text-emerald-400">
                        {l.budgetMinUsd != null ? `$${l.budgetMinUsd.toLocaleString()}+` : "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={l.stage}
                          onChange={(e) => handleStageChange(l.id, e.target.value as LeadStage)}
                          className="rounded-lg border border-subtle bg-[#14141a] px-2.5 py-1 font-mono text-[11px] font-semibold text-white focus:border-[#18E0C0] focus:outline-none"
                        >
                          {STAGES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-muted">{l.source}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Link
                          href={`/admin/leads/${l.id}`}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#18E0C0] hover:underline"
                        >
                          Open <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 overflow-x-auto md:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((stage) => {
            const col = visibleLeads.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="surface-card rounded-2xl p-3">
                <div className="mb-3 flex items-center justify-between font-mono text-[11px] font-bold">
                  <span className="text-[#18E0C0]">{stage}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-white">
                    {col.length}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {col.map((l) => {
                    const digits = (l.phone || "").replace(/\D/g, "");
                    const waUrl = digits ? `https://wa.me/${digits}` : null;
                    const mailUrl = `mailto:${l.email}?subject=${encodeURIComponent(
                      `Re: Softwave Solutions Consultation (${l.referenceCode})`
                    )}`;
                    return (
                      <div
                        key={l.id}
                        className="rounded-xl border border-subtle bg-black/35 p-3 text-xs transition-all hover:border-[#18E0C0]/60"
                      >
                        <Link href={`/admin/leads/${l.id}`} className="block">
                          <p className="font-mono text-[10px] text-[#18E0C0]">{l.referenceCode}</p>
                          <p className="mt-1 font-semibold text-white hover:text-[#18E0C0]">
                            {l.name}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-muted">{l.email}</p>
                          {l.phone && (
                            <p className="mt-1 truncate font-mono text-[10px] text-[#25D366]">
                              {l.phone}
                            </p>
                          )}
                          {l.budgetMinUsd != null && (
                            <p className="mt-1 font-mono text-[11px] text-emerald-400">
                              ${l.budgetMinUsd.toLocaleString()}+
                            </p>
                          )}
                        </Link>
                        <div className="mt-2 flex flex-wrap gap-1 border-t border-white/5 pt-2">
                          {l.phone && (
                            <a
                              href={`tel:${l.phone}`}
                              title={`Call ${l.phone}`}
                              className="inline-flex items-center gap-1 rounded-full bg-[#18E0C0]/15 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                            >
                              <Phone className="h-2.5 w-2.5" /> Call
                            </a>
                          )}
                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="WhatsApp"
                              className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#25D366] hover:bg-[#25D366]/25"
                            >
                              <MessageCircle className="h-2.5 w-2.5" /> WA
                            </a>
                          )}
                          <a
                            href={mailUrl}
                            title={`Email ${l.email}`}
                            className="inline-flex items-center gap-1 rounded-full bg-[#22B8F6]/15 px-2 py-0.5 font-mono text-[9px] font-semibold text-[#22B8F6] hover:bg-[#22B8F6]/25"
                          >
                            <Mail className="h-2.5 w-2.5" /> Email
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
