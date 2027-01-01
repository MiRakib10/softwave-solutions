"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import type { JobEmploymentType, PublicJobPosting } from "@/lib/services/public-data";

const TYPE_LABELS: Record<JobEmploymentType, string> = {
  FULL_TIME: "Full-Time",
  PART_TIME: "Part-Time",
  CONTRACT: "Contract",
  INTERNSHIP: "Internship",
};

export function CareersInteractive({
  jobs,
  contactEmail,
}: {
  jobs: PublicJobPosting[];
  contactEmail: string;
}) {
  const [activeDept, setActiveDept] = useState<string>("ALL");
  const [selectedJob, setSelectedJob] = useState<PublicJobPosting | null>(null);
  const [applyingJob, setApplyingJob] = useState<PublicJobPosting | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [appliedSuccess, setAppliedSuccess] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const departments = Array.from(new Set(jobs.map((j) => j.department)));
  const filtered = activeDept === "ALL" ? jobs : jobs.filter((j) => j.department === activeDept);

  const openApplyModal = (job: PublicJobPosting) => {
    setSelectedJob(null);
    setApplyingJob(job);
    setErrorMsg(null);
    setAppliedSuccess(null);
  };

  const handleCvPick = (file: File | null) => {
    if (!file) return;
    setErrorMsg(null);
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!["pdf", "doc", "docx"].includes(ext)) {
      setErrorMsg("Please upload a PDF, DOC, or DOCX file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("CV file size must be 5 MB or smaller.");
      return;
    }
    setCvFile(file);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || coverNote.trim().length < 10) {
      setErrorMsg("Please fill in your name, email, and a short intro (at least 10 characters).");
      return;
    }

    if (!cvFile) {
      setErrorMsg("Please upload your CV / Resume (PDF, DOC, or DOCX).");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("jobId", applyingJob.id);
      fd.append("name", name.trim());
      fd.append("email", email.trim());
      if (phone.trim()) fd.append("phone", phone.trim());
      if (portfolioUrl.trim()) fd.append("portfolioUrl", portfolioUrl.trim());
      fd.append("coverNote", coverNote.trim());
      fd.append("cv", cvFile);

      const res = await fetch("/api/careers/apply", {
        method: "POST",
        body: fd,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMsg(data?.error?.message || "Could not submit application. Please check your file and fields.");
        return;
      }

      setAppliedSuccess(applyingJob.title);
      setName("");
      setEmail("");
      setPhone("");
      setPortfolioUrl("");
      setCvFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setCoverNote("");
    } catch {
      setErrorMsg("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Header */}
      <div className="max-w-3xl">
        <div className="surface-card mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs">
          {jobs.length > 0 ? (
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#18E0C0] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#18E0C0]" />
            </span>
          ) : (
            <span className="h-2 w-2 rounded-full bg-muted/60" />
          )}
          <span className="text-muted">
            {jobs.length > 0
              ? `${jobs.length} Open Position${jobs.length === 1 ? "" : "s"} • Dhaka & Remote`
              : "Currently No Open Positions • Check Back Soon"}
          </span>
        </div>

        <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-tight sm:text-6xl">
          Build the future of{" "}
          <span className="sw-gradient-text bg-gradient-to-r from-[#18E0C0] to-[#22B8F6] bg-clip-text text-transparent">
            software &amp; AI
          </span>{" "}
          with us.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
          We&apos;re a tight-knit engineering &amp; growth studio shipping SaaS platforms, Agentic AI
          systems, mobile apps, and high-converting digital campaigns for clients worldwide.
        </p>
      </div>

      {/* Department Filters */}
      {departments.length > 1 && (
        <div className="mt-10 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveDept("ALL")}
            className={`rounded-full px-4 py-2 font-mono text-xs font-semibold transition-all ${
              activeDept === "ALL"
                ? "btn-accent"
                : "surface-card text-muted hover:border-[#18E0C0]/50 hover:text-[var(--text-primary)]"
            }`}
          >
            All Roles ({jobs.length})
          </button>
          {departments.map((dept) => {
            const count = jobs.filter((j) => j.department === dept).length;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setActiveDept(dept)}
                className={`rounded-full px-4 py-2 font-mono text-xs font-semibold transition-all ${
                  activeDept === dept
                    ? "btn-accent"
                    : "surface-card text-muted hover:border-[#18E0C0]/50 hover:text-[var(--text-primary)]"
                }`}
              >
                {dept} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Open Roles Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card mt-12 rounded-3xl p-10 text-center sm:p-14">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#18E0C0]/12 text-[#18E0C0]">
            <Briefcase className="h-6 w-6" />
          </div>
          <p className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
            // Hiring Status
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            Currently No Job Openings Available
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
            We don&apos;t have any open positions at the moment. Please check back later for new
            opportunities—or drop us an email with your CV so we can reach out when a matching role
            opens.
          </p>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent("General Application — Softwave Solutions")}`}
            className="btn-accent mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
          >
            <Mail className="h-4 w-4" /> Email Your CV ({contactEmail})
          </a>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((job) => (
            <div
              key={job.id}
              className="surface-card sw-spotlight flex flex-col justify-between rounded-3xl p-6 sm:p-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-[#18E0C0]/35 bg-[#18E0C0]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#18E0C0]">
                    {job.department}
                  </span>
                  <span className="rounded-full bg-[var(--chip-bg)] px-3 py-1 font-mono text-[11px] text-muted">
                    {TYPE_LABELS[job.employmentType] || job.employmentType}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-bold tracking-tight">{job.title}</h2>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{job.summary}</p>

                <div className="mt-5 flex flex-wrap gap-3 font-mono text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#18E0C0]" />
                    {job.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#22B8F6]" />
                    {job.experienceLevel}
                  </span>
                  {job.salaryRange && (
                    <span className="inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                      <Sparkles className="h-3.5 w-3.5 text-[#18E0C0]" />
                      {job.salaryRange}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-subtle pt-5">
                <button
                  type="button"
                  onClick={() => openApplyModal(job)}
                  className="btn-accent inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className="surface-card inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold hover:border-[#18E0C0]/60 sm:text-sm"
                >
                  View Role Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Open Talent Pool Banner (only shown when active openings are listed) */}
      {jobs.length > 0 && (
        <div className="surface-card mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl p-7 sm:flex-row sm:items-center sm:p-9">
          <div>
            <span className="font-mono text-xs tracking-widest text-[#18E0C0] uppercase">
              // Don&apos;t see your exact role?
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold">
              Pitch us what you&apos;d love to build.
            </h3>
            <p className="mt-1.5 max-w-xl text-sm text-muted">
              We hire exceptional builders across engineering, ML/AI, UI/UX, and growth even outside
              listed openings.
            </p>
          </div>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent("Open Application — Softwave Solutions")}`}
            className="surface-card inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold hover:border-[#18E0C0]/60"
          >
            <Mail className="h-4 w-4 text-[#18E0C0]" /> {contactEmail}
          </a>
        </div>
      )}

      {/* ROLE DETAIL MODAL */}
      {selectedJob && (
        <div
          onClick={() => setSelectedJob(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              aria-label="Close role details"
              className="surface-card absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full hover:border-[#18E0C0]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#18E0C0]/35 bg-[#18E0C0]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#18E0C0]">
                {selectedJob.department}
              </span>
              <span className="rounded-full bg-[var(--chip-bg)] px-3 py-1 font-mono text-[11px] text-muted">
                {TYPE_LABELS[selectedJob.employmentType]} • {selectedJob.location}
              </span>
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
              {selectedJob.title}
            </h2>
            {selectedJob.salaryRange && (
              <p className="mt-1 font-mono text-xs text-[#18E0C0]">{selectedJob.salaryRange}</p>
            )}

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {selectedJob.description || selectedJob.summary}
            </p>

            {selectedJob.requirements.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-xs tracking-wider text-muted uppercase">
                  What We&apos;re Looking For
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {selectedJob.requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#18E0C0]" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selectedJob.benefits.length > 0 && (
              <div className="mt-6">
                <h3 className="font-mono text-xs tracking-wider text-muted uppercase">
                  Perks &amp; Benefits
                </h3>
                <ul className="mt-3 space-y-2 text-sm">
                  {selectedJob.benefits.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#22B8F6]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-subtle pt-5">
              <button
                type="button"
                onClick={() => openApplyModal(selectedJob)}
                className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Apply for this Role</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              {selectedJob.applyUrl && (
                <a
                  href={selectedJob.applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="surface-card inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold hover:border-[#18E0C0]/60"
                >
                  External Form <ExternalLink className="h-4 w-4 text-[#18E0C0]" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* APPLY MODAL */}
      {applyingJob && (
        <div
          onClick={() => setApplyingJob(null)}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setApplyingJob(null)}
              aria-label="Close application modal"
              className="surface-card absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full hover:border-[#18E0C0]"
            >
              <X className="h-4 w-4" />
            </button>

            {appliedSuccess ? (
              <div className="py-6 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#18E0C0]/15 text-[#18E0C0]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <p className="font-mono text-xs tracking-widest text-[#18E0C0] uppercase">
                  Application Submitted
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold">
                  Thanks for applying!
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
                  Your application for <strong>{appliedSuccess}</strong> is now with our hiring team
                  in Softwave OS. We&apos;ll review and reach out shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setApplyingJob(null)}
                  className="btn-accent mt-6 rounded-full px-6 py-2.5 text-sm font-semibold"
                >
                  Back to Open Roles
                </button>
              </div>
            ) : (
              <>
                <p className="font-mono text-[11px] tracking-widest text-[#18E0C0] uppercase">
                  // Apply Online
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold">{applyingJob.title}</h3>
                <p className="mt-1 font-mono text-xs text-muted">
                  {applyingJob.department} • {applyingJob.location}
                </p>

                <form onSubmit={handleApplySubmit} className="mt-6 space-y-4">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                        Full Name *
                      </label>
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-3.5 py-2.5 text-sm focus:border-[#18E0C0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                        Email *
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-3.5 py-2.5 text-sm focus:border-[#18E0C0] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                        Phone / WhatsApp
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+880 1XXX-XXXXXX"
                        className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-3.5 py-2.5 text-sm focus:border-[#18E0C0] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                        Portfolio / LinkedIn / GitHub (Optional)
                      </label>
                      <input
                        type="url"
                        value={portfolioUrl}
                        onChange={(e) => setPortfolioUrl(e.target.value)}
                        placeholder="https://linkedin.com/in/..."
                        className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-3.5 py-2.5 text-sm focus:border-[#18E0C0] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Direct CV / Resume File Upload Dropzone */}
                  <div>
                    <label className="mb-1.5 block font-mono text-[11px] text-muted uppercase">
                      Upload CV / Resume * (PDF, DOC, DOCX • Max 5 MB)
                    </label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={(e) => handleCvPick(e.target.files?.[0] || null)}
                      className="hidden"
                    />

                    {cvFile ? (
                      <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#18E0C0]/50 bg-[#18E0C0]/10 px-4 py-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18E0C0]/20 text-[#18E0C0]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{cvFile.name}</p>
                            <p className="font-mono text-[11px] text-muted">
                              {(cvFile.size / 1024).toFixed(0)} KB • Ready to upload
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="surface-card rounded-full px-3 py-1 font-mono text-[10px] font-semibold hover:border-[#18E0C0]"
                          >
                            Change
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCvFile(null);
                              if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            aria-label="Remove CV file"
                            className="rounded-full p-1.5 text-muted hover:bg-rose-500/15 hover:text-rose-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => fileInputRef.current?.click()}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            fileInputRef.current?.click();
                          }
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setDragActive(false);
                          handleCvPick(e.dataTransfer.files?.[0] || null);
                        }}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition-all ${
                          dragActive
                            ? "border-[#18E0C0] bg-[#18E0C0]/12"
                            : "border-subtle bg-[var(--input-bg)] hover:border-[#18E0C0]/60"
                        }`}
                      >
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#18E0C0]/15 text-[#18E0C0]">
                          <Upload className="h-4 w-4" />
                        </div>
                        <p className="text-sm font-semibold">
                          Click to upload your CV or drag &amp; drop
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-muted">
                          PDF, DOC, or DOCX up to 5 MB
                        </p>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                      Why Softwave Solutions? / Short Intro *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Tell us about your recent projects, skills, and availability..."
                      className="w-full resize-none rounded-xl border border-subtle bg-[var(--input-bg)] px-3.5 py-2.5 text-sm focus:border-[#18E0C0] focus:outline-none"
                    />
                  </div>

                  {errorMsg && <p className="text-xs font-medium text-rose-400">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-accent inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>{submitting ? "Submitting…" : "Submit Application"}</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
