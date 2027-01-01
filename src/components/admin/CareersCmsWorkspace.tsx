"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";

export interface AdminJobPosting {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP";
  experienceLevel: string;
  salaryRange: string;
  summary: string;
  description: string;
  requirements: string[];
  benefits: string[];
  applyEmail: string;
  applyUrl: string;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
  publishedAt: string;
}

export interface AdminJobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  jobDepartment: string;
  name: string;
  email: string;
  phone?: string;
  portfolioUrl?: string;
  resumeUrl?: string;
  resumeObjectKey?: string;
  resumeFileName?: string;
  coverNote: string;
  status: "NEW" | "REVIEWING" | "SHORTLISTED" | "HIRED" | "REJECTED";
  createdAt: string;
}

const APP_STATUSES: AdminJobApplication["status"][] = [
  "NEW",
  "REVIEWING",
  "SHORTLISTED",
  "HIRED",
  "REJECTED",
];

const EMPTY_FORM = {
  id: "",
  title: "",
  department: "Engineering",
  location: "Dhaka / Remote",
  employmentType: "FULL_TIME" as AdminJobPosting["employmentType"],
  experienceLevel: "Mid-Senior",
  salaryRange: "",
  summary: "",
  description: "",
  requirementsText: "",
  benefitsText: "",
  applyEmail: "hello@softwavesolution.com",
  applyUrl: "",
  status: "PUBLISHED" as AdminJobPosting["status"],
};

export function CareersCmsWorkspace({
  initialJobs,
  initialApplications,
  canSeeApplications,
}: {
  initialJobs: AdminJobPosting[];
  initialApplications: AdminJobApplication[];
  canSeeApplications: boolean;
}) {
  const searchParams = useSearchParams();
  const [tab, setTab] = useState<"jobs" | "applicants">("jobs");
  const [jobs, setJobs] = useState<AdminJobPosting[]>(initialJobs);
  const [applications, setApplications] = useState<AdminJobApplication[]>(initialApplications);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setForm(EMPTY_FORM);
      setFormError(null);
      setModalOpen(true);
    }
  }, [searchParams]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (job: AdminJobPosting) => {
    setForm({
      id: job.id,
      title: job.title,
      department: job.department,
      location: job.location,
      employmentType: job.employmentType,
      experienceLevel: job.experienceLevel,
      salaryRange: job.salaryRange || "",
      summary: job.summary,
      description: job.description || "",
      requirementsText: job.requirements.join("\n"),
      benefitsText: job.benefits.join("\n"),
      applyEmail: job.applyEmail || "",
      applyUrl: job.applyUrl || "",
      status: job.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    const payload = {
      title: form.title.trim(),
      department: form.department.trim() || "Engineering",
      location: form.location.trim() || "Dhaka / Remote",
      employmentType: form.employmentType,
      experienceLevel: form.experienceLevel.trim() || "Mid-Senior",
      salaryRange: form.salaryRange.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      requirements: form.requirementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      benefits: form.benefitsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      applyEmail: form.applyEmail.trim(),
      applyUrl: form.applyUrl.trim(),
      status: form.status,
    };

    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(isEdit ? `/api/admin/careers/${form.id}` : "/api/admin/careers", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setFormError(json?.error?.message || "Could not save job posting.");
        return;
      }

      const row = json.data;
      const mapped: AdminJobPosting = {
        id: row.id,
        slug: row.slug,
        title: row.title,
        department: row.department,
        location: row.location,
        employmentType: row.employment_type,
        experienceLevel: row.experience_level,
        salaryRange: row.salary_range || "",
        summary: row.summary,
        description: row.description || "",
        requirements: row.requirements || [],
        benefits: row.benefits || [],
        applyEmail: row.apply_email || "",
        applyUrl: row.apply_url || "",
        status: row.status,
        publishedAt: row.published_at || row.created_at,
      };

      setJobs((prev) =>
        isEdit ? prev.map((j) => (j.id === mapped.id ? mapped : j)) : [mapped, ...prev]
      );
      setModalOpen(false);
    } catch {
      setFormError("Network error while saving job posting.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job: AdminJobPosting) => {
    const nextStatus: AdminJobPosting["status"] =
      job.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setJobs((prev) => prev.map((j) => (j.id === job.id ? { ...j, status: nextStatus } : j)));
    const res = await fetch(`/api/admin/careers/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setJobs((prev) => prev.map((j) => (j.id === job.id ? job : j)));
    }
  };

  const handleDeleteJob = async (job: AdminJobPosting) => {
    if (!window.confirm(`Delete job posting "${job.title}" and its applications?`)) return;
    const prevJobs = jobs;
    setJobs((curr) => curr.filter((j) => j.id !== job.id));
    const res = await fetch(`/api/admin/careers/${job.id}`, { method: "DELETE" });
    if (!res.ok) {
      setJobs(prevJobs);
    } else {
      setApplications((curr) => curr.filter((a) => a.jobId !== job.id));
    }
  };

  const handleUpdateAppStatus = async (
    appId: string,
    status: AdminJobApplication["status"]
  ) => {
    const prevApps = applications;
    setApplications((curr) => curr.map((a) => (a.id === appId ? { ...a, status } : a)));
    const res = await fetch(`/api/admin/careers/applications/${appId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) setApplications(prevApps);
  };

  const handleDeleteApp = async (app: AdminJobApplication) => {
    if (!window.confirm(`Delete application from "${app.name}" (and uploaded CV)?`)) return;
    const prevApps = applications;
    setApplications((curr) => curr.filter((a) => a.id !== app.id));
    const res = await fetch(`/api/admin/careers/applications/${app.id}`, { method: "DELETE" });
    if (!res.ok) setApplications(prevApps);
  };

  const copyCareersLink = () => {
    navigator.clipboard?.writeText(`${window.location.origin}/careers`);
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  const newAppCount = applications.filter((a) => a.status === "NEW").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
            // Hiring &amp; Careers CMS
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
            Careers &amp; Job Postings
          </h1>
          <p className="mt-1 text-xs text-muted">
            Publish open positions live to <code className="text-[#18E0C0]">/careers</code> and
            review incoming candidates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyCareersLink}
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
          >
            {copiedUrl ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#18E0C0]" /> Copied /careers
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#18E0C0]" /> Copy Careers Link
              </>
            )}
          </button>

          <a
            href="/careers"
            target="_blank"
            rel="noopener noreferrer"
            className="surface-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white hover:border-[#18E0C0]/60"
          >
            View Live <ExternalLink className="h-3.5 w-3.5 text-[#18E0C0]" />
          </a>

          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" /> Post New Job
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="surface-card inline-flex rounded-full p-1 text-xs">
        <button
          type="button"
          onClick={() => setTab("jobs")}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold transition-all ${
            tab === "jobs" ? "bg-[#18E0C0] text-[#04101C]" : "text-muted hover:text-white"
          }`}
        >
          <Briefcase className="h-3.5 w-3.5" /> Job Postings ({jobs.length})
        </button>
        {canSeeApplications && (
          <button
            type="button"
            onClick={() => setTab("applicants")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-semibold transition-all ${
              tab === "applicants" ? "bg-[#18E0C0] text-[#04101C]" : "text-muted hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Applicants ({applications.length})
            {newAppCount > 0 && (
              <span className="rounded-full bg-[#22B8F6] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#04101C]">
                {newAppCount} NEW
              </span>
            )}
          </button>
        )}
      </div>

      {/* TAB 1: JOB POSTINGS */}
      {tab === "jobs" ? (
        jobs.length === 0 ? (
          <div className="surface-card rounded-3xl p-10 text-center">
            <p className="text-sm font-semibold text-white">No job postings created yet</p>
            <p className="mt-1 text-xs text-muted">
              Click &ldquo;Post New Job&rdquo; to publish an opening directly to /careers.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {jobs.map((job) => {
              const appCount = applications.filter((a) => a.jobId === job.id).length;
              return (
                <div
                  key={job.id}
                  className="surface-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-[#18E0C0]/30 bg-[#18E0C0]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#18E0C0]">
                        {job.department}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                          job.status === "PUBLISHED"
                            ? "bg-emerald-500/15 text-emerald-400"
                            : job.status === "CLOSED"
                              ? "bg-rose-500/15 text-rose-400"
                              : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {job.status}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold text-white">{job.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{job.summary}</p>

                    <div className="mt-3 flex flex-wrap gap-3 font-mono text-[11px] text-muted">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-[#18E0C0]" />
                        {job.location}
                      </span>
                      <span>{job.employmentType.replace("_", " ")}</span>
                      <span>{job.experienceLevel}</span>
                      {canSeeApplications && (
                        <span className="text-[#22B8F6]">
                          {appCount} applicant{appCount === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-4">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(job)}
                      className="surface-card rounded-full px-3.5 py-1.5 font-mono text-[11px] font-semibold text-white hover:border-[#18E0C0]/60"
                    >
                      {job.status === "PUBLISHED" ? "Close Role" : "Publish Live"}
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(job)}
                        className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1.5 font-mono text-[11px] text-white hover:border-[#18E0C0]/60"
                      >
                        <Pencil className="h-3 w-3 text-[#18E0C0]" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteJob(job)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 font-mono text-[11px] text-rose-400 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* TAB 2: APPLICANTS INBOX */
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="surface-card rounded-3xl p-10 text-center">
              <p className="text-sm font-semibold text-white">No job applications yet</p>
              <p className="mt-1 text-xs text-muted">
                Candidates applying on /careers will appear here with direct Call, WhatsApp &amp;
                Email controls.
              </p>
            </div>
          ) : (
            applications.map((app) => {
              const digits = (app.phone || "").replace(/\D/g, "");
              const firstName = app.name.split(" ")[0];
              const waUrl = digits
                ? `https://wa.me/${digits}?text=${encodeURIComponent(
                    `Hi ${firstName}, this is Softwave Solutions regarding your application for ${app.jobTitle}.`
                  )}`
                : null;
              const mailUrl = `mailto:${app.email}?subject=${encodeURIComponent(
                `Softwave Solutions — Your Application for ${app.jobTitle}`
              )}`;
              return (
                <div key={app.id} className="surface-card rounded-2xl p-5 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-white">
                          {app.name}
                        </span>
                        <span className="rounded-full border border-[#18E0C0]/30 bg-[#18E0C0]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#18E0C0]">
                          {app.jobTitle}
                        </span>
                      </div>
                      <p className="mt-1 text-muted">
                        {app.email}
                        {app.phone ? ` • ${app.phone}` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={app.status}
                        onChange={(e) =>
                          handleUpdateAppStatus(
                            app.id,
                            e.target.value as AdminJobApplication["status"]
                          )
                        }
                        className="rounded-lg border border-subtle bg-[#14141a] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-white focus:border-[#18E0C0] focus:outline-none"
                      >
                        {APP_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteApp(app)}
                        title="Delete application"
                        className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 rounded-xl border border-subtle bg-black/25 p-3 leading-relaxed text-slate-200 whitespace-pre-wrap">
                    {app.coverNote}
                  </p>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {app.phone && (
                        <a
                          href={`tel:${app.phone}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#18E0C0]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                        >
                          <Phone className="h-3 w-3" /> Call Direct
                        </a>
                      )}
                      {waUrl && (
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-full bg-[#25D366]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#25D366] hover:bg-[#25D366]/25"
                        >
                          <MessageCircle className="h-3 w-3" /> WhatsApp
                        </a>
                      )}
                      <a
                        href={mailUrl}
                        className="inline-flex items-center gap-1 rounded-full bg-[#22B8F6]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#22B8F6] hover:bg-[#22B8F6]/25"
                      >
                        <Mail className="h-3 w-3" /> Email
                      </a>
                      {app.resumeObjectKey && (
                        <>
                          <a
                            href={`/api/admin/careers/applications/${app.id}/resume`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={app.resumeFileName || "View CV"}
                            className="inline-flex items-center gap-1 rounded-full border border-[#18E0C0]/40 bg-[#18E0C0]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#18E0C0] hover:bg-[#18E0C0]/25"
                          >
                            <FileText className="h-3 w-3" /> View CV
                          </a>
                          <a
                            href={`/api/admin/careers/applications/${app.id}/resume?download=1`}
                            title={`Download ${app.resumeFileName || "CV"}`}
                            className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                          >
                            <Download className="h-3 w-3 text-[#18E0C0]" />
                            {app.resumeFileName || "Download CV"}
                          </a>
                        </>
                      )}
                      {app.resumeUrl && (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                        >
                          <FileText className="h-3 w-3 text-[#18E0C0]" /> CV Link
                        </a>
                      )}
                      {app.portfolioUrl && (
                        <a
                          href={app.portfolioUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-subtle bg-black/30 px-3 py-1 font-mono text-[10px] text-white hover:border-[#18E0C0]/60"
                        >
                          <ExternalLink className="h-3 w-3 text-[#22B8F6]" /> Portfolio
                        </a>
                      )}
                    </div>
                    <span className="font-mono text-[10px] text-muted">
                      {new Date(app.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* CREATE / EDIT JOB MODAL */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="surface-card absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-xl font-bold text-white">
              {form.id ? "Edit Job Posting" : "Post New Job Opening"}
            </h2>
            <p className="mt-1 text-xs text-muted">
              Published roles appear immediately on the public /careers page.
            </p>

            <form onSubmit={handleSaveJob} className="mt-5 space-y-4 text-xs">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Job Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Senior React & AI Engineer"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Department *
                  </label>
                  <input
                    required
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Engineering / AI & ML / Digital Marketing"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Location *
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="Dhaka / Remote"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Employment Type
                  </label>
                  <select
                    value={form.employmentType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        employmentType: e.target.value as AdminJobPosting["employmentType"],
                      })
                    }
                    className="w-full rounded-xl border border-subtle bg-[#14141a] px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  >
                    <option value="FULL_TIME">Full-Time</option>
                    <option value="PART_TIME">Part-Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="INTERNSHIP">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as AdminJobPosting["status"],
                      })
                    }
                    className="w-full rounded-xl border border-subtle bg-[#14141a] px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  >
                    <option value="PUBLISHED">Published (Live)</option>
                    <option value="DRAFT">Draft (Hidden)</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Experience Level
                  </label>
                  <input
                    value={form.experienceLevel}
                    onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                    placeholder="Mid-Senior (2+ yrs)"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Salary / Compensation (Optional)
                  </label>
                  <input
                    value={form.salaryRange}
                    onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                    placeholder="BDT 80k–140k / Competitive"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Short Summary *
                </label>
                <input
                  required
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="One-sentence summary shown on the Careers card..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                  Full Role Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe day-to-day responsibilities and impact..."
                  className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                />
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Requirements (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.requirementsText}
                    onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
                    placeholder={"2+ years Next.js & TypeScript\nPostgreSQL / Supabase experience"}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Benefits (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={form.benefitsText}
                    onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                    placeholder={"Flexible remote schedule\nPerformance bonuses"}
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    Notification Email
                  </label>
                  <input
                    type="email"
                    value={form.applyEmail}
                    onChange={(e) => setForm({ ...form, applyEmail: e.target.value })}
                    placeholder="hello@softwavesolution.com"
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-muted uppercase">
                    External Apply Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={form.applyUrl}
                    onChange={(e) => setForm({ ...form, applyUrl: e.target.value })}
                    placeholder="https://forms.gle/..."
                    className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-white focus:border-[#18E0C0] focus:outline-none"
                  />
                </div>
              </div>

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
                  disabled={saving}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {form.id ? "Update Job" : "Publish Job"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
