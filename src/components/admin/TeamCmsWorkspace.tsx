"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  ImagePlus,
  Linkedin,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import type { AboutValueItem, PublicAboutContent } from "@/lib/services/public-data";

export interface AdminTeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  photoUrl: string;
  photoObjectKey: string;
  linkedinUrl: string;
  email: string;
  sortOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  role: "",
  department: "Engineering",
  bio: "",
  photoUrl: "",
  photoObjectKey: "",
  linkedinUrl: "",
  email: "",
  sortOrder: 0,
  isPublished: true,
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function TeamCmsWorkspace({
  initialMembers,
  initialAbout,
  canEditAboutContent,
}: {
  initialMembers: AdminTeamMember[];
  initialAbout: PublicAboutContent;
  canEditAboutContent: boolean;
}) {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"about" | "team">(
    searchParams.get("new") === "1" || !canEditAboutContent ? "team" : "about"
  );

  // About Content State (Mission, Vision, Values, Intro)
  const [about, setAbout] = useState<PublicAboutContent>(initialAbout);
  const [savingAbout, setSavingAbout] = useState(false);
  const [aboutSavedMsg, setAboutSavedMsg] = useState<string | null>(null);
  const [aboutError, setAboutError] = useState<string | null>(null);

  // Team Members State
  const [members, setMembers] = useState<AdminTeamMember[]>(initialMembers);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setTab("team");
      setForm({ ...EMPTY_FORM, sortOrder: members.length });
      setFormError(null);
      setModalOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // --- ABOUT CONTENT HANDLERS ---
  const addValueCard = () => {
    setAbout((prev) => ({
      ...prev,
      values: [
        ...prev.values,
        { id: `val-${Date.now().toString(36)}`, title: "", description: "" },
      ],
    }));
  };

  const updateValueCard = (idx: number, field: keyof AboutValueItem, val: string) => {
    setAbout((prev) => ({
      ...prev,
      values: prev.values.map((item, i) => (i === idx ? { ...item, [field]: val } : item)),
    }));
  };

  const removeValueCard = (idx: number) => {
    setAbout((prev) => ({
      ...prev,
      values: prev.values.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAbout(true);
    setAboutError(null);
    setAboutSavedMsg(null);

    const cleanedValues = about.values
      .map((v, i) => ({
        id: v.id || `val-${i + 1}`,
        title: v.title.trim(),
        description: v.description.trim(),
      }))
      .filter((v) => v.title.length > 0 && v.description.length > 0);

    try {
      const res = await fetch("/api/admin/about", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          badge: about.badge.trim(),
          headline: about.headline.trim(),
          intro: about.intro.trim(),
          missionTitle: about.missionTitle.trim(),
          missionBody: about.missionBody.trim(),
          visionTitle: about.visionTitle.trim(),
          visionBody: about.visionBody.trim(),
          values: cleanedValues,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setAboutError(json?.error?.message || "Could not save About page content.");
        return;
      }
      setAbout(json.data);
      setAboutSavedMsg("About page (Mission, Vision & Values) published live to /about!");
      window.setTimeout(() => setAboutSavedMsg(null), 3500);
    } catch {
      setAboutError("Network error while saving About content.");
    } finally {
      setSavingAbout(false);
    }
  };

  // --- TEAM MEMBERS HANDLERS ---
  const openCreate = () => {
    setForm({ ...EMPTY_FORM, sortOrder: members.length });
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (m: AdminTeamMember) => {
    setForm({ ...m });
    setFormError(null);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (file: File | null) => {
    if (!file) return;
    setFormError(null);
    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/uploads/team-photo", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFormError(json?.error?.message || "Could not upload photo.");
        return;
      }
      setForm((prev) => ({
        ...prev,
        photoUrl: json.url || "",
        photoObjectKey: json.objectKey || "",
      }));
    } catch {
      setFormError("Network error while uploading photo.");
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      role: form.role.trim(),
      department: form.department.trim() || "Engineering",
      bio: form.bio.trim(),
      photoUrl: form.photoUrl.trim(),
      photoObjectKey: form.photoObjectKey.trim(),
      linkedinUrl: form.linkedinUrl.trim(),
      email: form.email.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: form.isPublished,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(isEdit ? `/api/admin/team/${form.id}` : "/api/admin/team", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFormError(json?.error?.message || "Could not save team member.");
        return;
      }

      const row = json.data;
      const mapped: AdminTeamMember = {
        id: row.id,
        name: row.name,
        role: row.role,
        department: row.department || "Engineering",
        bio: row.bio || "",
        photoUrl: row.photo_url || "",
        photoObjectKey: row.photo_object_key || "",
        linkedinUrl: row.linkedin_url || "",
        email: row.email || "",
        sortOrder: Number(row.sort_order ?? 0),
        isPublished: Boolean(row.is_published),
      };

      setMembers((prev) => {
        const next = isEdit
          ? prev.map((m) => (m.id === mapped.id ? mapped : m))
          : [...prev, mapped];
        return next.sort((a, b) => a.sortOrder - b.sortOrder);
      });
      setModalOpen(false);
    } catch {
      setFormError("Network error while saving team member.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (m: AdminTeamMember) => {
    const nextPub = !m.isPublished;
    setMembers((prev) =>
      prev.map((item) => (item.id === m.id ? { ...item, isPublished: nextPub } : item))
    );
    const res = await fetch(`/api/admin/team/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: nextPub }),
    });
    if (!res.ok) {
      setMembers((prev) => prev.map((item) => (item.id === m.id ? m : item)));
    }
  };

  const handleDelete = async (m: AdminTeamMember) => {
    if (!window.confirm(`Remove "${m.name}" from the team?`)) return;
    const prev = members;
    setMembers((curr) => curr.filter((item) => item.id !== m.id));
    const res = await fetch(`/api/admin/team/${m.id}`, { method: "DELETE" });
    if (!res.ok) setMembers(prev);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // About Page CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            About &amp; Team Management
          </h1>
          <p className="mt-1 text-xs text-muted">
            Edit everything on <code className="text-[#18E0C0]">/about</code>: Mission &amp; Vision,
            Core Values, and Team Members.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/about"
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
          >
            View Live /about <ExternalLink className="h-3.5 w-3.5 text-[#18E0C0]" />
          </a>
          <button
            type="button"
            onClick={() => {
              setTab("team");
              openCreate();
            }}
            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Add Team Member
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="surface-card inline-flex rounded-full p-1 text-xs">
        {canEditAboutContent && (
          <button
            type="button"
            onClick={() => setTab("about")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold transition-all ${
              tab === "about" ? "bg-[#18E0C0] text-[#04101C]" : "text-muted hover:text-white"
            }`}
          >
            <Compass className="h-3.5 w-3.5" /> Mission, Vision &amp; Values
          </button>
        )}
        <button
          type="button"
          onClick={() => setTab("team")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold transition-all ${
            tab === "team" ? "bg-[#18E0C0] text-[#04101C]" : "text-muted hover:text-white"
          }`}
        >
          <UserRound className="h-3.5 w-3.5" /> Team Members ({members.length})
        </button>
      </div>

      {/* TAB 1: MISSION, VISION & VALUES CMS */}
      {tab === "about" && canEditAboutContent ? (
        <form onSubmit={handleSaveAbout} className="space-y-6 text-xs">
          {aboutError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-rose-300">
              {aboutError}
            </div>
          )}
          {aboutSavedMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#18E0C0]/40 bg-[#18E0C0]/10 px-4 py-3 text-[#18E0C0]">
              <CheckCircle2 className="h-4 w-4" /> {aboutSavedMsg}
            </div>
          )}

          {/* Intro Block */}
          <div className="surface-card space-y-4 rounded-2xl p-6">
            <h2 className="border-b border-subtle pb-3 font-display text-lg font-bold">
              About Hero Intro
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Top Badge Pill
                </label>
                <input
                  required
                  value={about.badge}
                  onChange={(e) => setAbout({ ...about, badge: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Main Headline
                </label>
                <input
                  required
                  value={about.headline}
                  onChange={(e) => setAbout({ ...about, headline: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                Intro Paragraph
              </label>
              <textarea
                required
                rows={2}
                value={about.intro}
                onChange={(e) => setAbout({ ...about, intro: e.target.value })}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
          </div>

          {/* Section 1: Mission & Vision */}
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="surface-card space-y-4 rounded-2xl p-6">
              <h2 className="border-b border-subtle pb-3 font-display text-lg font-bold text-[#18E0C0]">
                01A. Our Mission
              </h2>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Mission Headline
                </label>
                <input
                  required
                  value={about.missionTitle}
                  onChange={(e) => setAbout({ ...about, missionTitle: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Mission Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={about.missionBody}
                  onChange={(e) => setAbout({ ...about, missionBody: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
            </div>

            <div className="surface-card space-y-4 rounded-2xl p-6">
              <h2 className="border-b border-subtle pb-3 font-display text-lg font-bold text-[#22B8F6]">
                01B. Our Vision
              </h2>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Vision Headline
                </label>
                <input
                  required
                  value={about.visionTitle}
                  onChange={(e) => setAbout({ ...about, visionTitle: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Vision Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={about.visionBody}
                  onChange={(e) => setAbout({ ...about, visionBody: e.target.value })}
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Core Values */}
          <div className="surface-card space-y-4 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#18E0C0]" />
                <h2 className="font-display text-lg font-bold">
                  02. Our Core Values ({about.values.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={addValueCard}
                className="surface-card inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#18E0C0] hover:border-[#18E0C0]/60"
              >
                <Plus className="h-3.5 w-3.5" /> Add Value
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {about.values.map((val, idx) => (
                <div
                  key={val.id || idx}
                  className="rounded-xl border border-subtle bg-black/25 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-[#18E0C0]">
                      VALUE {String(idx + 1).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeValueCard(idx)}
                      className="rounded-lg p-1 text-rose-400 hover:bg-rose-500/15"
                      title="Delete value"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    required
                    value={val.title}
                    onChange={(e) => updateValueCard(idx, "title", e.target.value)}
                    placeholder="Value Title (e.g. Engineering Rigor)"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-sm font-semibold text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    value={val.description}
                    onChange={(e) => updateValueCard(idx, "description", e.target.value)}
                    placeholder="Describe this core value..."
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3 py-2 text-xs text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingAbout}
              className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold disabled:opacity-60"
            >
              {savingAbout ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save &amp; Publish About Page
            </button>
          </div>
        </form>
      ) : (
        /* TAB 2: TEAM MEMBERS CMS */
        members.length === 0 ? (
          <div className="surface-card rounded-3xl p-12 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#18E0C0]/12 text-[#18E0C0]">
              <UserRound className="h-6 w-6" />
            </div>
            <p className="font-display text-lg font-bold text-white">No team members added yet</p>
            <p className="mx-auto mt-1 max-w-md text-xs text-muted">
              Click &ldquo;Add Team Member&rdquo; to upload a photo, role, bio, and publish them
              straight onto the /about page.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" /> Add First Member
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="surface-card flex flex-col overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#061829]">
                  {m.photoUrl ? (
                    <Image
                      src={m.photoUrl}
                      alt={m.name}
                      fill
                      sizes="360px"
                      className="object-cover object-top"
                    />
                  ) : (
                    <div className="cover-cyber-lime flex h-full w-full items-center justify-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#18E0C0]/40 bg-[#040e26]/80 font-display text-xl font-bold text-[#18E0C0]">
                        {getInitials(m.name)}
                      </span>
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-black/70 px-2.5 py-0.5 font-mono text-[10px] text-[#18E0C0]">
                    #{m.sortOrder} • {m.department}
                  </span>
                  <span
                    className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      m.isPublished
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {m.isPublished ? "LIVE" : "HIDDEN"}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{m.name}</h3>
                    <p className="font-mono text-xs text-[#18E0C0]">{m.role}</p>
                    {m.bio && (
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-muted">{m.bio}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2 font-mono text-[10px] text-muted">
                      {m.linkedinUrl && (
                        <span className="inline-flex items-center gap-1 text-[#22B8F6]">
                          <Linkedin className="h-3 w-3" /> LinkedIn
                        </span>
                      )}
                      {m.email && (
                        <span className="inline-flex items-center gap-1">
                          <Mail className="h-3 w-3 text-[#18E0C0]" /> {m.email}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-subtle pt-4">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(m)}
                      className="surface-card rounded-full px-3 py-1 font-mono text-[10px] font-semibold text-white hover:border-[#18E0C0]/60"
                    >
                      {m.isPublished ? "Hide" : "Publish"}
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(m)}
                        className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                      >
                        <Pencil className="h-3 w-3 text-[#18E0C0]" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 font-mono text-[10px] text-rose-400 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* ADD / EDIT MEMBER MODAL */}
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
              {form.id ? "Edit Team Member" : "Add Team Member"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Upload a headshot and fill details to display on /about.
            </p>

            <form onSubmit={handleSaveMember} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="mb-1.5 block font-mono text-[10px] text-muted uppercase">
                  Member Photo (PNG, JPG, WebP, AVIF • Max 5 MB)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/avif"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null)}
                  className="hidden"
                />

                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-subtle bg-[#061829]">
                    {form.photoUrl ? (
                      <Image
                        src={form.photoUrl}
                        alt="Preview"
                        fill
                        sizes="80px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-[#18E0C0]">
                        {getInitials(form.name || "SW")}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={uploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-semibold text-white hover:border-[#18E0C0]/60 disabled:opacity-60"
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#18E0C0]" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5 text-[#18E0C0]" />
                      )}
                      <span>{uploadingPhoto ? "Uploading…" : "Upload Photo"}</span>
                    </button>
                    {form.photoUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({ ...prev, photoUrl: "", photoObjectKey: "" }))
                        }
                        className="rounded-full border border-rose-500/30 px-3 py-1.5 text-rose-400 hover:bg-rose-500/10"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Mujahidul Islam Rakib"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Role / Designation *
                  </label>
                  <input
                    required
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    placeholder="Founder & Lead Solutions Architect"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Department
                  </label>
                  <input
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Leadership / Engineering / AI & ML"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Display Order (0 = First)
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
                  Short Bio
                </label>
                <textarea
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Specializes in Next.js SaaS systems, Agentic AI workflows, and cloud architecture..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    LinkedIn URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.linkedinUrl}
                    onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="member@softwavesolution.com"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-white">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="h-4 w-4 accent-[#18E0C0]"
                />
                <span>Published on live /about page</span>
              </label>

              {formError && <p className="font-medium text-rose-400">{formError}</p>}

              <div className="flex justify-end gap-2 border-t border-subtle pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="surface-card rounded-full px-4 py-2 text-xs text-muted hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingPhoto}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {form.id ? "Update Member" : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
