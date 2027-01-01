"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  getAccentClasses,
  INDUSTRY_ACCENT_OPTIONS,
  INDUSTRY_ICON_OPTIONS,
  IndustryIcon,
} from "@/lib/industries-meta";

export interface AdminIndustryItem {
  id: string;
  name: string;
  subtitle: string;
  categoryLabel: string;
  description: string;
  features: string[];
  iconKey: string;
  accentColor: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  subtitle: "",
  categoryLabel: "",
  description: "",
  featuresCsv: "",
  iconKey: "award",
  accentColor: "teal",
  sortOrder: 1,
  isPublished: true,
};

export function IndustriesCmsWorkspace({
  initialItems,
}: {
  initialItems: AdminIndustryItem[];
}) {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<AdminIndustryItem[]>(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
      setError(null);
      setModalOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openCreate = () => {
    setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: AdminIndustryItem) => {
    setForm({
      id: item.id,
      name: item.name,
      subtitle: item.subtitle,
      categoryLabel: item.categoryLabel,
      description: item.description,
      featuresCsv: item.features.join(", "),
      iconKey: item.iconKey,
      accentColor: item.accentColor,
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      categoryLabel: (form.categoryLabel.trim() || form.subtitle.trim()).toUpperCase(),
      description: form.description.trim(),
      features: form.featuresCsv
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
      iconKey: form.iconKey,
      accentColor: form.accentColor,
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: form.isPublished,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(
        isEdit ? `/api/admin/industries/${form.id}` : "/api/admin/industries",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error?.message || "Could not save industry.");
        return;
      }

      const row = json.data;
      const mapped: AdminIndustryItem = {
        id: row.id,
        name: row.name,
        subtitle: row.subtitle,
        categoryLabel: row.category_label,
        description: row.description,
        features: row.features || [],
        iconKey: row.icon_key || "layers",
        accentColor: row.accent_color || "teal",
        sortOrder: Number(row.sort_order ?? 0),
        isPublished: Boolean(row.is_published),
      };

      setItems((prev) => {
        const next = isEdit
          ? prev.map((it) => (it.id === mapped.id ? mapped : it))
          : [...prev, mapped];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setModalOpen(false);
      showToast(isEdit ? "Industry updated live!" : "Industry added to homepage!");
    } catch {
      setError("Network error while saving industry.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: AdminIndustryItem) => {
    const nextPub = !item.isPublished;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isPublished: nextPub } : it))
    );
    const res = await fetch(`/api/admin/industries/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: nextPub }),
    });
    if (!res.ok) {
      setItems((prev) => prev.map((it) => (it.id === item.id ? item : it)));
    }
  };

  const handleDelete = async (item: AdminIndustryItem) => {
    if (!window.confirm(`Delete "${item.name}" from Industries We Serve?`)) return;
    const prev = items;
    setItems((curr) => curr.filter((it) => it.id !== item.id));
    const res = await fetch(`/api/admin/industries/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Industry removed.");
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

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Diverse Expertise CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Industries We Serve
          </h1>
          <p className="mt-1 text-xs text-muted">
            Manage E-Commerce, Personal Portfolios (Doctors, Trainers, Sportsmen), Healthcare, and
            every industry tab on the homepage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/#industries"
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
          >
            View Live Section <ExternalLink className="h-3.5 w-3.5 text-[#18E0C0]" />
          </a>
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Industry
          </button>
        </div>
      </div>

      {/* Industry Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => {
          const accent = getAccentClasses(item.accentColor);
          return (
            <div
              key={item.id}
              className="surface-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${accent.badgeBg}`}
                    >
                      <IndustryIcon iconKey={item.iconKey} className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-muted">
                        #{String(item.sortOrder).padStart(2, "0")} • {item.categoryLabel}
                      </p>
                      <h3 className="font-display text-lg font-bold text-white">{item.name}</h3>
                      <p className="text-xs text-muted">{item.subtitle}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      item.isPublished
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {item.isPublished ? "LIVE" : "HIDDEN"}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted">{item.description}</p>

                {item.features.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {item.features.map((f) => (
                      <span
                        key={f}
                        className="rounded-full bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(item)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                >
                  {item.isPublished ? (
                    <>
                      <EyeOff className="h-3 w-3 text-muted" /> Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3 text-[#18E0C0]" /> Publish
                    </>
                  )}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                  >
                    <Pencil className="h-3 w-3 text-[#18E0C0]" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 font-mono text-[10px] text-rose-400 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="surface-card absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-xl font-bold text-white">
              {form.id ? "Edit Industry" : "Add Industry"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Appears immediately inside the &ldquo;Industries We Serve&rdquo; split showcase on the
              homepage.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Industry Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Personal Portfolios / FinTech"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Short Subtitle *
                  </label>
                  <input
                    required
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="Doctors, Trainers, Sportsmen & Creators"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Category Eyebrow (Uppercase)
                  </label>
                  <input
                    value={form.categoryLabel}
                    onChange={(e) => setForm({ ...form, categoryLabel: e.target.value })}
                    placeholder="PERSONAL BRAND & PORTFOLIOS"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Display Order (1 = First)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the tailored software, portals, or AI solutions Softwave Solutions delivers..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Feature Pills (comma-separated)
                </label>
                <input
                  value={form.featuresCsv}
                  onChange={(e) => setForm({ ...form, featuresCsv: e.target.value })}
                  placeholder="Doctor Profiles, Fitness Trainer Portals, Athlete Showcases, Online Booking"
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              {/* Icon Picker */}
              <div>
                <label className="mb-1.5 block font-mono text-[10px] text-muted uppercase">
                  Icon
                </label>
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-4">
                  {INDUSTRY_ICON_OPTIONS.map((opt) => {
                    const active = form.iconKey === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm({ ...form, iconKey: opt.key })}
                        className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-left text-[10px] transition-all ${
                          active
                            ? "border-[#18E0C0] bg-[#18E0C0]/15 text-white"
                            : "border-subtle bg-black/25 text-muted hover:text-white"
                        }`}
                      >
                        <IndustryIcon iconKey={opt.key} className="h-3.5 w-3.5 shrink-0 text-[#18E0C0]" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Picker */}
              <div>
                <label className="mb-1.5 block font-mono text-[10px] text-muted uppercase">
                  Badge Accent Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {INDUSTRY_ACCENT_OPTIONS.map((opt) => {
                    const active = form.accentColor === opt.key;
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setForm({ ...form, accentColor: opt.key })}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] transition-all ${
                          active
                            ? "border-[#18E0C0] bg-white/10 text-white"
                            : "border-subtle bg-black/25 text-muted hover:text-white"
                        }`}
                      >
                        <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-subtle pt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="h-4 w-4 accent-[#18E0C0]"
                  />
                  <span>Published on live homepage</span>
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="surface-card rounded-full px-4 py-2 text-xs text-muted hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {form.id ? "Update Industry" : "Save Industry"}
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
