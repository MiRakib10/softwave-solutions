"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, LayoutGrid, Plus, Table as TableIcon } from "lucide-react";
import { STAGES, type LeadStage } from "@/lib/db/constants";

interface LeadRow {
  id: string;
  referenceCode: string;
  source: string;
  needsReview: boolean;
  name: string;
  email: string;
  company?: string;
  service: { id: string; title: string } | null;
  stage: LeadStage;
  budgetMinUsd?: number;
  budgetMaxUsd?: number;
  utmSource?: string;
  createdAt: string;
}

export function LeadsWorkspace() {
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [view, setView] = useState<"table" | "kanban">("table");
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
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
    fetchLeads();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageFilter]);

  const handleStageChange = async (id: string, stage: LeadStage) => {
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stage }),
    });
    if (res.ok) {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)));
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
        projectBrief: newBrief.trim(),
        currency: "USD",
      }),
    });
    if (res.ok) {
      setShowNew(false);
      setNewName("");
      setNewEmail("");
      setNewBrief("");
      fetchLeads();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#040e26]">Leads CRM</h1>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setView("table")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 font-semibold ${
                view === "table" ? "bg-[#040e26] text-white" : "text-slate-600"
              }`}
            >
              <TableIcon className="h-3.5 w-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 font-semibold ${
                view === "kanban" ? "bg-[#040e26] text-white" : "text-slate-600"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>

          <a
            href="/api/admin/leads/export"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#040e26]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>

          <button
            type="button"
            onClick={() => setShowNew((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#040e26] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Manual Lead
          </button>
        </div>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreateManual}
          className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3"
        >
          <input
            required
            placeholder="Prospect Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            required
            placeholder="Brief / Notes"
            value={newBrief}
            onChange={(e) => setNewBrief(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#00e5b4] px-4 py-2 text-xs font-semibold text-[#040e26] sm:col-span-3 sm:w-fit"
          >
            Save Manual Lead
          </button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && fetchLeads()}
          placeholder="Search code, name, email, company..."
          className="w-72 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
        />
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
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
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
        >
          Search
        </button>
      </div>

      {loading ? (
        <p className="text-xs text-slate-500">Loading leads...</p>
      ) : view === "table" ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Ref</th>
                <th className="px-4 py-3 font-semibold">Prospect</th>
                <th className="px-4 py-3 font-semibold">Service</th>
                <th className="px-4 py-3 font-semibold">Budget (USD)</th>
                <th className="px-4 py-3 font-semibold">Stage</th>
                <th className="px-4 py-3 font-semibold">Source</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-[#040e26]">
                    {l.referenceCode}
                    {l.needsReview && (
                      <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">
                        Review
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#040e26]">{l.name}</p>
                    <p className="text-slate-500">{l.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{l.service?.title || "—"}</td>
                  <td className="px-4 py-3 text-slate-700">
                    {l.budgetMinUsd != null ? `$${l.budgetMinUsd.toLocaleString()}+` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={l.stage}
                      onChange={(e) => handleStageChange(l.id, e.target.value as LeadStage)}
                      className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{l.source}</td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/leads/${l.id}`}
                      className="font-semibold text-[#0ea5e9] hover:underline"
                    >
                      Detail →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 overflow-x-auto md:grid-cols-3 lg:grid-cols-6">
          {STAGES.map((stage) => {
            const col = leads.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="rounded-xl border border-slate-200 bg-slate-100/70 p-3">
                <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#040e26]">
                  <span>{stage}</span>
                  <span className="rounded-full bg-white px-2 py-0.5">{col.length}</span>
                </div>
                <div className="space-y-2.5">
                  {col.map((l) => (
                    <Link
                      key={l.id}
                      href={`/admin/leads/${l.id}`}
                      className="block rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-xs hover:border-[#040e26]"
                    >
                      <p className="font-mono text-[10px] text-slate-500">{l.referenceCode}</p>
                      <p className="mt-1 font-semibold text-[#040e26]">{l.name}</p>
                      {l.budgetMinUsd != null && (
                        <p className="mt-1 text-[11px] font-medium text-emerald-700">
                          ${l.budgetMinUsd.toLocaleString()}+
                        </p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
