"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plus, Send } from "lucide-react";
import { STAGES, type LeadStage } from "@/lib/db/constants";

export interface ActivityItem {
  id: string;
  type: string;
  body: string;
  created_at: string;
}

export function LeadDetailInteractive({
  leadId,
  initialStage,
  initialActivities,
}: {
  leadId: string;
  initialStage: LeadStage;
  initialActivities: ActivityItem[];
}) {
  const [stage, setStage] = useState<LeadStage>(initialStage);
  const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);
  const [note, setNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  const flash = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(null), 2600);
  };

  const handleStageChange = async (nextStage: LeadStage) => {
    const prev = stage;
    setStage(nextStage); // Optimistic 0ms update
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ stage: nextStage }),
      });
      if (!res.ok) {
        setStage(prev);
        return;
      }
      setActivities((curr) => [
        {
          id: `local-${Date.now()}`,
          type: "STAGE_CHANGE",
          body: `Stage moved from ${prev} → ${nextStage}`,
          created_at: new Date().toISOString(),
        },
        ...curr,
      ]);
      flash(`Stage updated to ${nextStage}`);
    } catch {
      setStage(prev);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) return;

    setSavingNote(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ body: trimmed }),
      });
      if (res.ok) {
        const created = await res.json();
        setActivities((curr) => [
          {
            id: created.id,
            type: created.type || "NOTE",
            body: created.body,
            created_at: created.createdAt || new Date().toISOString(),
          },
          ...curr,
        ]);
        setNote("");
        flash("Internal note saved");
      }
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="surface-card flex flex-col rounded-2xl p-6 text-xs">
      <div className="flex items-center justify-between gap-2 border-b border-subtle pb-3">
        <h2 className="font-display text-base font-bold">Stage &amp; Activity Timeline</h2>
        {statusToast && (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#C8FF3E]">
            <CheckCircle2 className="h-3 w-3" /> {statusToast}
          </span>
        )}
      </div>

      {/* Instant Optimistic Stage Pills */}
      <div className="mt-4">
        <p className="mb-2 font-mono text-[10px] tracking-wider text-muted uppercase">
          Pipeline Stage (Click to Update)
        </p>
        <div className="flex flex-wrap gap-1.5">
          {STAGES.map((st) => {
            const active = st === stage;
            return (
              <button
                key={st}
                type="button"
                onClick={() => handleStageChange(st)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition-all ${
                  active
                    ? "bg-[#C8FF3E] text-[#0A0A0C]"
                    : "border border-subtle bg-black/25 text-muted hover:border-[#C8FF3E]/50 hover:text-white"
                }`}
              >
                {st}
              </button>
            );
          })}
        </div>
      </div>

      {/* Add Internal Note Form */}
      <form onSubmit={handleAddNote} className="mt-5 space-y-2 border-t border-subtle pt-4">
        <label className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-muted uppercase">
          <Plus className="h-3 w-3 text-[#C8FF3E]" /> Add Internal Note
        </label>
        <textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Call summary, proposal link, next follow-up date..."
          className="w-full resize-none rounded-xl border border-subtle bg-black/30 px-3 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-[#C8FF3E] focus:outline-none"
        />
        <button
          type="submit"
          disabled={savingNote || !note.trim()}
          className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[11px] font-semibold disabled:opacity-45"
        >
          {savingNote ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Send className="h-3 w-3" />
          )}
          Save Note
        </button>
      </form>

      {/* Activity Feed */}
      <ul className="mt-5 space-y-3.5 border-t border-subtle pt-4">
        {activities.length === 0 ? (
          <li className="text-muted">No activities recorded yet.</li>
        ) : (
          activities.map((a) => (
            <li key={a.id} className="border-l-2 border-[#C8FF3E] pl-3.5">
              <p className="font-mono text-[11px] font-bold text-[#C8FF3E]">{a.type}</p>
              <p className="mt-1 text-slate-200">{a.body}</p>
              <p className="mt-1 font-mono text-[10px] text-muted">
                {new Date(a.created_at).toLocaleString()}
              </p>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
