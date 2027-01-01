"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";

export interface AdminFaqItem {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM = {
  id: "",
  question: "",
  answer: "",
  sortOrder: 1,
  isPublished: true,
};

export function FaqsCmsWorkspace({ initialItems }: { initialItems: AdminFaqItem[] }) {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<AdminFaqItem[]>(initialItems);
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

  const openEdit = (item: AdminFaqItem) => {
    setForm({ ...item });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const payload = {
      question: form.question.trim(),
      answer: form.answer.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: form.isPublished,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(isEdit ? `/api/admin/faqs/${form.id}` : "/api/admin/faqs", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setError(json?.error?.message || "Could not save FAQ.");
        return;
      }

      const row = json.data;
      const mapped: AdminFaqItem = {
        id: row.id,
        question: row.question,
        answer: row.answer,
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
      showToast(isEdit ? "FAQ updated live!" : "FAQ published to homepage!");
    } catch {
      setError("Network error while saving FAQ.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: AdminFaqItem) => {
    const nextPub = !item.isPublished;
    setItems((prev) =>
      prev.map((it) => (it.id === item.id ? { ...it, isPublished: nextPub } : it))
    );
    const res = await fetch(`/api/admin/faqs/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: nextPub }),
    });
    if (!res.ok) {
      setItems((prev) => prev.map((it) => (it.id === item.id ? item : it)));
    }
  };

  const handleDelete = async (item: AdminFaqItem) => {
    if (!window.confirm(`Delete FAQ "${item.question}"?`)) return;
    const prev = items;
    setItems((curr) => curr.filter((it) => it.id !== item.id));
    const res = await fetch(`/api/admin/faqs/${item.id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("FAQ removed.");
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
            // Knowledge &amp; Pre-Sales CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-1 text-xs text-muted">
            Manage questions displayed in the homepage <code className="text-[#18E0C0]">#faq</code>{" "}
            accordion and SEO FAQPage schema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/#faq"
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
          >
            View Live FAQ <ExternalLink className="h-3.5 w-3.5 text-[#18E0C0]" />
          </a>
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add FAQ
          </button>
        </div>
      </div>

      {/* FAQ List */}
      {items.length === 0 ? (
        <div className="surface-card rounded-3xl p-10 text-center">
          <HelpCircle className="mx-auto mb-3 h-8 w-8 text-[#18E0C0]" />
          <p className="text-sm font-semibold text-white">No FAQs created yet</p>
          <p className="mt-1 text-xs text-muted">
            Click &ldquo;Add FAQ&rdquo; to publish questions on the homepage.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {items.map((item) => (
            <div key={item.id} className="surface-card rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 font-mono text-[10px] text-muted">
                    <span className="font-bold text-[#18E0C0]">
                      #{String(item.sortOrder).padStart(2, "0")}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        item.isPublished
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {item.isPublished ? "LIVE" : "HIDDEN"}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-white">
                    {item.question}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.answer}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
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
                    className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-[10px] text-rose-400 hover:bg-rose-500/20"
                    title="Delete FAQ"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
              {form.id ? "Edit FAQ" : "Add New FAQ"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Published FAQs appear immediately in the homepage accordion.
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Question *
                </label>
                <input
                  required
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                  placeholder="How long does a typical project take?"
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Answer *
                </label>
                <textarea
                  required
                  rows={4}
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  placeholder="Write a clear, helpful answer..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="font-mono text-[10px] text-muted uppercase">Order</label>
                    <input
                      type="number"
                      min={0}
                      max={999}
                      value={form.sortOrder}
                      onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                      className="w-18 rounded-lg border border-subtle bg-black/30 px-2.5 py-1.5 text-white focus:border-[#18E0C0] focus:outline-none"
                    />
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white">
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                      className="h-4 w-4 accent-[#18E0C0]"
                    />
                    <span>Published</span>
                  </label>
                </div>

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
                    {form.id ? "Update FAQ" : "Save FAQ"}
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
