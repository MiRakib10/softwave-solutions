"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

export interface AdminServiceItem {
  id: string;
  slug: string;
  title: string;
  short_desc: string;
  full_desc: string;
  deliverables: string[];
  stack: string[];
  starting_price_usd: number;
  min_weeks: number;
  max_weeks: number;
  sort_order: number;
  is_published: boolean;
  archived_at: string | null;
}

interface ServiceFormState {
  id?: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  deliverablesCsv: string;
  stackCsv: string;
  startingPriceUsd: string;
  minWeeks: string;
  maxWeeks: string;
  sortOrder: string;
  isPublished: boolean;
}

const EMPTY_SERVICE: ServiceFormState = {
  title: "",
  shortDesc: "",
  fullDesc: "",
  deliverablesCsv: "Architecture Design, Production Delivery, Documentation",
  stackCsv: "Next.js, TypeScript, Python, Supabase",
  startingPriceUsd: "3000",
  minWeeks: "2",
  maxWeeks: "6",
  sortOrder: "5",
  isPublished: true,
};

export function ServicesCmsWorkspace({ initialItems }: { initialItems: AdminServiceItem[] }) {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<AdminServiceItem[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ServiceFormState>(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setForm({ ...EMPTY_SERVICE, sortOrder: String(items.length + 1) });
      setError(null);
      setModalOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const openCreate = () => {
    setForm({ ...EMPTY_SERVICE, sortOrder: String(items.length + 1) });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (s: AdminServiceItem) => {
    setForm({
      id: s.id,
      title: s.title,
      shortDesc: s.short_desc,
      fullDesc: s.full_desc || "",
      deliverablesCsv: (s.deliverables || []).join(", "),
      stackCsv: (s.stack || []).join(", "),
      startingPriceUsd: String(s.starting_price_usd ?? 2500),
      minWeeks: String(s.min_weeks ?? 2),
      maxWeeks: String(s.max_weeks ?? 6),
      sortOrder: String(s.sort_order ?? 1),
      isPublished: Boolean(s.is_published),
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        shortDesc: form.shortDesc.trim(),
        fullDesc: form.fullDesc.trim() || form.shortDesc.trim(),
        deliverables: form.deliverablesCsv
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        stack: form.stackCsv
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        startingPriceUsd: Number(form.startingPriceUsd) || 2500,
        minWeeks: Number(form.minWeeks) || 2,
        maxWeeks: Number(form.maxWeeks) || 6,
        sortOrder: Number(form.sortOrder) || 1,
        isPublished: form.isPublished,
      };

      const url = form.id ? `/api/admin/services/${form.id}` : "/api/admin/services";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json?.error?.message || "Could not save service.");
        return;
      }

      const saved: AdminServiceItem = json.data;
      setItems((prev) =>
        form.id
          ? prev.map((it) => (it.id === saved.id ? saved : it))
          : [...prev, saved].sort((a, b) => a.sort_order - b.sort_order)
      );
      setModalOpen(false);
      showToast(form.id ? "Service updated live!" : "Service created & published!");
    } catch {
      setError("Network error while saving service.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (s: AdminServiceItem) => {
    const nextPub = !s.is_published;
    setItems((prev) => prev.map((it) => (it.id === s.id ? { ...it, is_published: nextPub } : it)));
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ isPublished: nextPub }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.data) {
      setItems((prev) => prev.map((it) => (it.id === s.id ? json.data : it)));
      showToast(json.data.is_published ? "Service published live." : "Service hidden as draft.");
    } else {
      setItems((prev) => prev.map((it) => (it.id === s.id ? s : it)));
    }
  };

  const handleDelete = async (s: AdminServiceItem) => {
    if (!window.confirm(`Delete service "${s.title}" permanently?`)) return;
    const prev = items;
    setItems((curr) => curr.filter((it) => it.id !== s.id));
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (res.ok) {
      showToast("Service deleted.");
    } else {
      setItems(prev);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-5 bottom-5 z-[120] flex items-center gap-2 rounded-2xl border border-[#18E0C0]/50 bg-[#121417] px-4 py-3 text-xs text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[#18E0C0]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Capabilities CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">Engineering Services</h1>
          <p className="mt-1 text-xs text-muted">
            Manage services displayed on the homepage grid, marquee, and consultation dropdown.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="btn-accent inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" /> Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {items.map((s) => (
          <div
            key={s.id}
            className="surface-card flex flex-col justify-between rounded-2xl p-6 transition-all hover:border-[#18E0C0]/45"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#18E0C0]">
                  #{String(s.sort_order).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      s.archived_at
                        ? "bg-white/10 text-muted"
                        : s.is_published
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-400/20 text-amber-300"
                    }`}
                  >
                    {s.archived_at ? "ARCHIVED" : s.is_published ? "PUBLISHED" : "DRAFT"}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    ${Number(s.starting_price_usd ?? 0).toLocaleString()}+ • {s.min_weeks}–
                    {s.max_weeks}w
                  </span>
                </div>
              </div>

              <h3 className="mt-3 font-display text-xl font-bold text-white">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{s.short_desc}</p>

              {s.stack?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.stack.map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-subtle pt-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-white hover:border-[#18E0C0]/60 hover:text-[#18E0C0]"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => togglePublish(s)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-white/[0.03] px-3 py-1.5 text-xs text-muted hover:text-white"
                >
                  {s.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-[#18E0C0]" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-400 hover:bg-rose-500/20"
                  title="Delete service"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <Link
                href={`/services/${s.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#18E0C0] hover:underline"
              >
                Page <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="surface-card max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between border-b border-subtle pb-4">
              <h2 className="font-display text-xl font-bold">
                {form.id ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="surface-card flex h-8 w-8 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Service Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Agentic AI & Automation"
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Short Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.shortDesc}
                  onChange={(e) => setForm((p) => ({ ...p, shortDesc: e.target.value }))}
                  placeholder="Concise summary shown on homepage cards..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Full Description (Service Detail Page)
                </label>
                <textarea
                  rows={3}
                  value={form.fullDesc}
                  onChange={(e) => setForm((p) => ({ ...p, fullDesc: e.target.value }))}
                  placeholder="Detailed scope, architecture approach, and outcomes..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Starting USD
                  </label>
                  <input
                    type="number"
                    value={form.startingPriceUsd}
                    onChange={(e) => setForm((p) => ({ ...p, startingPriceUsd: e.target.value }))}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Min Weeks
                  </label>
                  <input
                    type="number"
                    value={form.minWeeks}
                    onChange={(e) => setForm((p) => ({ ...p, minWeeks: e.target.value }))}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Max Weeks
                  </label>
                  <input
                    type="number"
                    value={form.maxWeeks}
                    onChange={(e) => setForm((p) => ({ ...p, maxWeeks: e.target.value }))}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Deliverables (comma-separated)
                </label>
                <input
                  value={form.deliverablesCsv}
                  onChange={(e) => setForm((p) => ({ ...p, deliverablesCsv: e.target.value }))}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Tech Stack (comma-separated)
                </label>
                <input
                  value={form.stackCsv}
                  onChange={(e) => setForm((p) => ({ ...p, stackCsv: e.target.value }))}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between border-t border-subtle pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                    className="h-4 w-4 accent-[#18E0C0]"
                  />
                  <span>Published on site</span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="surface-card rounded-full px-4 py-2 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save Service
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
