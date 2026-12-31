"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  type CaseCategory,
  type CaseStatus,
} from "@/lib/db/constants";

export interface AdminWorkItem {
  id: string;
  slug: string;
  title: string;
  client_name: string | null;
  category: CaseCategory;
  year: number;
  headline_metric: string | null;
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  stack: string[];
  cover_image_url: string | null;
  cover_object_key: string | null;
  cover_preset: string;
  status: CaseStatus;
  updated_at: string;
}

const COVER_PRESETS = [
  { id: "cover-cyber-lime", label: "Sea Green & Blue" },
  { id: "cover-midnight-blue", label: "Midnight Blue" },
  { id: "cover-obsidian-grid", label: "Obsidian Grid" },
  { id: "cover-emerald-flow", label: "Emerald Flow" },
  { id: "cover-violet-nova", label: "Violet Nova" },
  { id: "cover-amber-pulse", label: "Amber Pulse" },
];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

interface FormState {
  id?: string;
  title: string;
  slug: string;
  clientName: string;
  category: CaseCategory;
  year: string;
  headlineMetric: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string;
  stackCsv: string;
  coverImageUrl: string;
  coverObjectKey: string;
  coverPreset: string;
  status: CaseStatus;
}

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  clientName: "",
  category: "WEB_SAAS",
  year: String(new Date().getFullYear()),
  headlineMetric: "",
  summary: "",
  challenge: "",
  solution: "",
  impact: "",
  stackCsv: "Next.js, TypeScript, Supabase",
  coverImageUrl: "",
  coverObjectKey: "",
  coverPreset: "cover-cyber-lime",
  status: "PUBLISHED",
};

export function WorkCmsWorkspace({ initialItems }: { initialItems: AdminWorkItem[] }) {
  const searchParams = useSearchParams();
  const [items, setItems] = useState<AdminWorkItem[]>(initialItems);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | CaseStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | CaseCategory>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminWorkItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      openCreateModal();
    }
  }, [searchParams]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3500);
  };

  const openCreateModal = () => {
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (item: AdminWorkItem) => {
    setForm({
      id: item.id,
      title: item.title,
      slug: item.slug,
      clientName: item.client_name || "",
      category: item.category,
      year: String(item.year),
      headlineMetric: item.headline_metric || "",
      summary: item.summary,
      challenge: item.challenge || "",
      solution: item.solution || "",
      impact: item.impact || "",
      stackCsv: (item.stack || []).join(", "),
      coverImageUrl: item.cover_image_url || "",
      coverObjectKey: item.cover_object_key || "",
      coverPreset: item.cover_preset || "cover-cyber-lime",
      status: item.status,
    });
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
  };

  const handleImageFile = async (file: File) => {
    setFormError(null);
    if (!["image/png", "image/jpeg", "image/webp", "image/avif"].includes(file.type)) {
      setFormError("Please upload a PNG, JPG, WebP, or AVIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image is larger than 5 MB. Please compress or resize it first.");
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads/work-image", {
        method: "POST",
        credentials: "same-origin",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error?.message || "Image upload failed.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        coverImageUrl: data.url,
        coverObjectKey: data.objectKey,
      }));
      showToast("Cover image uploaded to Supabase Storage!");
    } catch {
      setFormError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (form.title.trim().length < 2 || form.summary.trim().length < 5) {
      setFormError("Please fill in the project title and summary.");
      return;
    }

    const stack = form.stackCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      slug: (form.slug.trim() || slugify(form.title)).toLowerCase(),
      clientName: form.clientName.trim(),
      category: form.category,
      year: Number(form.year) || new Date().getFullYear(),
      headlineMetric: form.headlineMetric.trim(),
      summary: form.summary.trim(),
      challenge: form.challenge.trim() || form.summary.trim(),
      solution: form.solution.trim() || form.summary.trim(),
      impact: form.impact.trim() || form.headlineMetric.trim() || "Shipped to production.",
      stack,
      coverImageUrl: form.coverImageUrl.trim() || null,
      coverObjectKey: form.coverObjectKey.trim() || null,
      coverPreset: form.coverPreset,
      status: form.status,
    };

    setSaving(true);
    try {
      const url = form.id ? `/api/admin/work/${form.id}` : "/api/admin/work";
      const method = form.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(json?.error?.message || "Could not save project.");
        return;
      }

      const saved: AdminWorkItem = json.data;
      setItems((prev) =>
        form.id ? prev.map((it) => (it.id === saved.id ? saved : it)) : [saved, ...prev]
      );
      setModalOpen(false);
      showToast(form.id ? "Project updated & published live!" : "New work added & live on site!");
    } catch {
      setFormError("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (item: AdminWorkItem) => {
    const nextStatus: CaseStatus = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    // Optimistic 0ms update for instant responsiveness
    setItems((prev) => prev.map((it) => (it.id === item.id ? { ...it, status: nextStatus } : it)));
    showToast(
      nextStatus === "PUBLISHED"
        ? `"${item.title}" is now LIVE on the website.`
        : `"${item.title}" moved to Draft.`
    );
    try {
      const res = await fetch(`/api/admin/work/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setItems((prev) => prev.map((it) => (it.id === item.id ? item : it)));
        return;
      }
      setItems((prev) => prev.map((it) => (it.id === item.id ? json.data : it)));
    } catch {
      setItems((prev) => prev.map((it) => (it.id === item.id ? item : it)));
    }
  };

  const copyLiveLink = (slug: string) => {
    const fullUrl = `${window.location.origin}/work/${slug}`;
    navigator.clipboard?.writeText(fullUrl);
    showToast(`Copied live link: /work/${slug}`);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/work/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.ok) {
        setItems((prev) => prev.filter((it) => it.id !== deleteTarget.id));
        showToast(`Deleted "${deleteTarget.title}".`);
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const filtered = items.filter((item) => {
    if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
    if (categoryFilter !== "ALL" && item.category !== categoryFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        (item.client_name || "").toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const publishedCount = items.filter((i) => i.status === "PUBLISHED").length;
  const withPhotoCount = items.filter((i) => Boolean(i.cover_image_url)).length;

  return (
    <div className="space-y-6">
      {/* Toast */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-[120] flex items-center gap-2.5 rounded-2xl border border-[#18E0C0]/50 bg-[#121417] px-4 py-3 text-xs font-medium text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 text-[#18E0C0]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header + Stats */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Portfolio CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Our Work &amp; Case Studies
          </h1>
          <p className="mt-1 text-xs text-muted">
            Upload project photos directly to Supabase Storage — published projects appear live on
            the homepage &amp; `/work`.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-accent inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Work with Pic</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Total Projects</p>
          <p className="mt-1.5 font-display text-2xl font-bold sm:text-3xl">{items.length}</p>
        </div>
        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="font-mono text-[10px] tracking-wider text-muted uppercase">Published Live</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-[#18E0C0] sm:text-3xl">
            {publishedCount}
          </p>
        </div>
        <div className="surface-card rounded-2xl p-4 sm:p-5">
          <p className="font-mono text-[10px] tracking-wider text-muted uppercase">With Cover Photo</p>
          <p className="mt-1.5 font-display text-2xl font-bold text-emerald-400 sm:text-3xl">
            {withPhotoCount}
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, clients, or summary..."
            className="surface-card w-full rounded-xl py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-neutral-500 focus:border-[#18E0C0] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "PUBLISHED", "DRAFT"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] transition-all ${
                statusFilter === st
                  ? "bg-[#18E0C0] font-bold text-[#0A0A0C]"
                  : "surface-card text-muted hover:text-white"
              }`}
            >
              {st === "ALL" ? "All Status" : st}
            </button>
          ))}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "ALL" | CaseCategory)}
            className="surface-card rounded-full px-3 py-1.5 font-mono text-[11px] text-white focus:border-[#18E0C0] focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual Portfolio Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#18E0C0]/12 text-[#18E0C0]">
            <ImagePlus className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold">No matching projects yet</h3>
          <p className="mt-1.5 max-w-md text-xs text-muted">
            Click &ldquo;Add New Work with Pic&rdquo; to upload a cover image and showcase a new
            Softwave Solutions case study.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-accent mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" /> Add First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="surface-card group flex flex-col overflow-hidden rounded-2xl transition-all hover:border-[#18E0C0]/45"
            >
              {/* Cover Photo or Gradient Preview */}
              <div
                className={`relative flex h-48 flex-col justify-between overflow-hidden p-4 ${
                  item.cover_preset || "cover-cyber-lime"
                }`}
              >
                {item.cover_image_url && (
                  <Image
                    src={item.cover_image_url}
                    alt={item.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/40" />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-black/60 px-2.5 py-1 font-mono text-[10px] text-white backdrop-blur-md">
                    {CATEGORY_LABELS[item.category] || item.category}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold ${
                      item.status === "PUBLISHED"
                        ? "bg-emerald-500/90 text-black"
                        : "bg-amber-400/90 text-black"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-2">
                  {item.headline_metric ? (
                    <span className="rounded-lg bg-[#18E0C0] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0C]">
                      {item.headline_metric}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="rounded-md bg-black/60 px-2 py-0.5 font-mono text-[10px] text-white/85">
                    {item.year}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="font-mono text-[10px] tracking-wider text-muted uppercase">
                    {item.client_name || "Softwave Solutions Showcase"}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                    {item.summary}
                  </p>

                  {item.stack?.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {item.stack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-subtle pt-4">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-subtle bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:border-[#18E0C0]/60 hover:text-[#18E0C0]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => togglePublish(item)}
                      title={item.status === "PUBLISHED" ? "Move to Draft" : "Publish Live"}
                      className="inline-flex items-center gap-1 rounded-lg border border-subtle bg-white/[0.03] px-2.5 py-1.5 text-xs text-muted transition-colors hover:border-[#18E0C0]/50 hover:text-white"
                    >
                      {item.status === "PUBLISHED" ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5 text-[#18E0C0]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.title}`}
                      className="inline-flex items-center rounded-lg border border-subtle bg-white/[0.03] p-1.5 text-rose-400 transition-colors hover:border-rose-500/50 hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {item.status === "PUBLISHED" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyLiveLink(item.slug)}
                        title="Copy shareable project URL"
                        className="inline-flex items-center rounded-lg border border-subtle bg-white/[0.03] p-1.5 text-muted transition-colors hover:border-[#18E0C0]/50 hover:text-[#18E0C0]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <Link
                        href={`/work/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#18E0C0] hover:underline"
                      >
                        Live <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ADD / EDIT WORK MODAL WITH DIRECT IMAGE UPLOAD */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="surface-card relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-subtle pb-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
                  // Portfolio Editor
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold">
                  {form.id ? "Edit Case Study" : "Add New Work with Cover Photo"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="surface-card flex h-9 w-9 items-center justify-center rounded-full hover:border-[#18E0C0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {/* DRAG & DROP COVER IMAGE UPLOADER */}
              <div>
                <label className="mb-2 block font-mono text-[11px] tracking-wider text-muted uppercase">
                  Project Cover Picture (Upload PNG / JPG / WebP up to 5 MB)
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFile(f);
                    e.target.value = "";
                  }}
                />

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOver(true);
                  }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOver(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleImageFile(f);
                  }}
                  className={`relative overflow-hidden rounded-2xl border-2 border-dashed transition-all ${
                    dragOver
                      ? "border-[#18E0C0] bg-[#18E0C0]/10"
                      : "border-white/15 bg-black/25 hover:border-[#18E0C0]/50"
                  }`}
                >
                  {form.coverImageUrl ? (
                    <div className="relative h-56 w-full">
                      <Image
                        src={form.coverImageUrl}
                        alt="Cover preview"
                        fill
                        sizes="720px"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
                      <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-lg bg-black/70 px-2.5 py-1 font-mono text-[10px] text-[#18E0C0]">
                          ✓ Cover Image Ready
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-white/25"
                          >
                            <Upload className="h-3.5 w-3.5" /> Replace Pic
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                coverImageUrl: "",
                                coverObjectKey: "",
                              }))
                            }
                            className="inline-flex items-center gap-1 rounded-full bg-rose-500/80 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600"
                          >
                            <X className="h-3.5 w-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="flex w-full flex-col items-center justify-center px-6 py-10 text-center"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="h-8 w-8 animate-spin text-[#18E0C0]" />
                          <p className="mt-3 text-sm font-semibold text-white">
                            Uploading image to Supabase Storage…
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#18E0C0]/15 text-[#18E0C0]">
                            <ImagePlus className="h-6 w-6" />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-white">
                            Click to upload project screenshot or drag &amp; drop here
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-muted">
                            PNG, JPG, WebP or AVIF • Max 5 MB • Instant CDN delivery
                          </p>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Optional Image URL + Gradient Preset Fallback */}
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                      Or Paste Image URL
                    </label>
                    <input
                      type="url"
                      value={form.coverImageUrl}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          coverImageUrl: e.target.value,
                          coverObjectKey: "",
                        }))
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                      Fallback Editorial Backdrop
                    </label>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {COVER_PRESETS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, coverPreset: p.id }))}
                          title={p.label}
                          className={`h-7 w-7 rounded-lg border ${p.id} transition-transform ${
                            form.coverPreset === p.id
                              ? "scale-110 border-[#18E0C0] ring-2 ring-[#18E0C0]/40"
                              : "border-white/20 opacity-75 hover:opacity-100"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Core Project Fields */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        title: nextTitle,
                        slug: slugTouched ? prev.slug : slugify(nextTitle),
                      }));
                    }}
                    placeholder="e.g. NeuroVision Diagnostics AI"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }));
                    }}
                    placeholder="neurovision-diagnostics-ai"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 font-mono text-xs text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={form.clientName}
                    onChange={(e) => setForm((prev) => ({ ...prev, clientName: e.target.value }))}
                    placeholder="FinEdge Ltd."
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value as CaseCategory }))
                    }
                    className="w-full rounded-xl border border-subtle bg-[#14141a] px-3 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[cat]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Year *
                  </label>
                  <input
                    type="number"
                    min={2015}
                    max={2035}
                    required
                    value={form.year}
                    onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Headline Impact
                  </label>
                  <input
                    type="text"
                    value={form.headlineMetric}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, headlineMetric: e.target.value }))
                    }
                    placeholder="3.2x Faster Ops"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                  Short Summary *
                </label>
                <input
                  type="text"
                  required
                  value={form.summary}
                  onChange={(e) => setForm((prev) => ({ ...prev, summary: e.target.value }))}
                  placeholder="One-sentence overview shown on the homepage portfolio card..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    The Challenge
                  </label>
                  <textarea
                    rows={3}
                    value={form.challenge}
                    onChange={(e) => setForm((prev) => ({ ...prev, challenge: e.target.value }))}
                    placeholder="What problem was the client facing?"
                    className="w-full resize-none rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Our Engineering Solution
                  </label>
                  <textarea
                    rows={3}
                    value={form.solution}
                    onChange={(e) => setForm((prev) => ({ ...prev, solution: e.target.value }))}
                    placeholder="How did Softwave Solutions architect & build it?"
                    className="w-full resize-none rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Measured Results / Impact
                  </label>
                  <input
                    type="text"
                    value={form.impact}
                    onChange={(e) => setForm((prev) => ({ ...prev, impact: e.target.value }))}
                    placeholder="Reduced latency by 65% across 40k daily users"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                    Tech Stack (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.stackCsv}
                    onChange={(e) => setForm((prev) => ({ ...prev, stackCsv: e.target.value }))}
                    placeholder="Next.js, PyTorch, Supabase, Docker"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              {/* Publish Switch & Submit */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-5">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={form.status === "PUBLISHED"}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        status: e.target.checked ? "PUBLISHED" : "DRAFT",
                      }))
                    }
                    className="h-4 w-4 accent-[#18E0C0]"
                  />
                  <span className="font-medium text-white">Publish live on website immediately</span>
                </label>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="surface-card rounded-full px-5 py-2.5 text-xs font-medium text-muted hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />{" "}
                        {form.id ? "Save Changes" : "Publish Project"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="surface-card w-full max-w-sm rounded-3xl p-6 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
              <Trash2 className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">Delete Project?</h3>
            <p className="mt-2 text-xs text-muted">
              &ldquo;{deleteTarget.title}&rdquo; and its uploaded cover photo will be permanently
              removed from Supabase and the live website.
            </p>
            <div className="mt-6 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="surface-card rounded-full px-5 py-2 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-full bg-rose-500 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-600 disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
