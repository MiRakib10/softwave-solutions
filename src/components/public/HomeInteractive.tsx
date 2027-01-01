"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Cpu,
  FileText,
  Globe,
  Layers,
  Rocket,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import { CATEGORY_LABELS, type CaseCategory, type EngagementModel } from "@/lib/db/constants";
import type {
  PublicCaseStudy,
  PublicFaq,
  PublicIndustry,
  PublicService,
  PublicSiteSettings,
} from "@/lib/services/public-data";
import { readStoredUtm } from "./UTMProvider";
import { SoftwaveWaveCanvas } from "./SoftwaveWaveCanvas";
import { SoftwaveHeroStage } from "./SoftwaveHeroStage";
import { IndustriesShowcase } from "./IndustriesShowcase";
import { FaqSection } from "./FaqSection";

const TIME_SLOTS = [
  "10:00 AM BST",
  "11:30 AM BST",
  "2:00 PM BST",
  "4:00 PM BST",
  "7:00 PM BST",
];

const BUDGET_OPTIONS = [
  { label: "$1,000 – $3,000", min: 1000, max: 3000 },
  { label: "$3,000 – $8,000", min: 3000, max: 8000 },
  { label: "$8,000 – $20,000", min: 8000, max: 20000 },
  { label: "$20,000+ (Enterprise)", min: 20000, max: 80000 },
];

const CORE_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Supabase",
  "Python",
  "TensorFlow",
  "PyTorch",
  "Agentic AI",
  "Node.js",
  "PostgreSQL",
  "Android Studio",
  "Docker",
];

function getCoverClass(preset?: string, index = 0): string {
  if (preset && preset.startsWith("cover-")) return preset;
  if (preset === "preset-emerald") return "cover-cyber-lime";
  if (preset === "preset-cyan") return "cover-midnight-blue";
  if (preset === "preset-navy") return "cover-obsidian-grid";
  const fallbacks = [
    "cover-cyber-lime",
    "cover-midnight-blue",
    "cover-obsidian-grid",
    "cover-emerald-flow",
    "cover-violet-nova",
  ];
  return fallbacks[index % fallbacks.length];
}

export function HomeInteractive({
  settings,
  services,
  caseStudies,
  industries = [],
  faqs = [],
}: {
  settings: PublicSiteSettings;
  services: PublicService[];
  caseStudies: PublicCaseStudy[];
  industries?: PublicIndustry[];
  faqs?: PublicFaq[];
}) {
  const [activeCategory, setActiveCategory] = useState<"ALL" | CaseCategory>("ALL");
  const [selectedServiceModal, setSelectedServiceModal] = useState<PublicService | null>(null);
  const [selectedCaseModal, setSelectedCaseModal] = useState<PublicCaseStudy | null>(null);

  // Booking form state (persisted live to Supabase via POST /api/intake)
  const [bookName, setBookName] = useState("");
  const [bookCompany, setBookCompany] = useState("");
  const [bookEmail, setBookEmail] = useState("");
  const [bookPhone, setBookPhone] = useState("");
  const [bookServiceId, setBookServiceId] = useState(services[0]?.id || "");
  const [bookModel, setBookModel] = useState<EngagementModel>("UNSURE");
  const [bookBudgetIdx, setBookBudgetIdx] = useState("1");
  const [bookDate, setBookDate] = useState("");
  const [bookMode, setBookMode] = useState("Google Meet");
  const [bookSlot, setBookSlot] = useState(TIME_SLOTS[0]);
  const [bookBrief, setBookBrief] = useState("");
  const [bookConsent, setBookConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookError, setBookError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<{
    referenceCode: string;
    name: string;
    company: string;
    serviceTitle: string;
    budgetLabel: string;
    date: string;
    slot: string;
    mode: string;
  } | null>(null);

  useEffect(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    setBookDate(tomorrow.toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedServiceModal(null);
        setSelectedCaseModal(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const jumpToBooking = (serviceId?: string, model?: EngagementModel) => {
    if (serviceId) setBookServiceId(serviceId);
    if (model) setBookModel(model);
    setBookingSuccess(null);
    document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookError(null);

    if (!bookName.trim() || !bookEmail.trim() || !bookBrief.trim()) {
      setBookError("Please complete all required fields to submit your booking.");
      return;
    }
    if (bookBrief.trim().length < 10) {
      setBookError("Please add a brief project description (at least 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const utm = readStoredUtm();
      const budget = BUDGET_OPTIONS[Number(bookBudgetIdx)] || BUDGET_OPTIONS[1];
      const serviceTitle =
        services.find((s) => s.id === bookServiceId)?.title || "General Engineering";
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Dhaka";

      const composedBrief = `[Preferred: ${bookDate} at ${bookSlot} via ${bookMode}]\n${bookBrief.trim()}`;
      const rawPhone = bookPhone.trim().replace(/[\s()-]/g, "");
      const normalizedPhone = /^01\d{9}$/.test(rawPhone)
        ? `+88${rawPhone}`
        : rawPhone.length >= 7
          ? rawPhone
          : undefined;

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "CALL",
          name: bookName.trim(),
          email: bookEmail.trim(),
          ...(bookCompany.trim() ? { company: bookCompany.trim() } : {}),
          ...(normalizedPhone ? { phone: normalizedPhone } : {}),
          ...(bookServiceId ? { serviceId: bookServiceId } : {}),
          engagementModel: bookModel,
          currency: "USD",
          budgetMin: budget.min,
          budgetMax: budget.max,
          projectBrief: composedBrief,
          consent: bookConsent,
          turnstileToken: "client-turnstile-token",
          clientTimezone: tz,
          ...(utm.utmSource ? { utmSource: utm.utmSource } : {}),
          ...(utm.utmMedium ? { utmMedium: utm.utmMedium } : {}),
          ...(utm.utmCampaign ? { utmCampaign: utm.utmCampaign } : {}),
          ...(utm.referrer ? { referrer: utm.referrer } : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setBookError(data?.error?.message || "Could not submit booking request.");
        return;
      }

      setBookingSuccess({
        referenceCode: data.referenceCode,
        name: bookName.trim(),
        company: bookCompany.trim() || "Independent",
        serviceTitle,
        budgetLabel: budget.label,
        date: bookDate,
        slot: bookSlot,
        mode: bookMode,
      });
      setBookName("");
      setBookCompany("");
      setBookEmail("");
      setBookPhone("");
      setBookBrief("");
    } catch {
      setBookError("Network error while submitting. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  // Dynamic marquee items combining Supabase services + ML/Deep Learning/Agentic AI/Digital Marketing
  const marqueeTitles = [
    ...services.map((s) => s.title),
    "ML & Deep Learning",
    "Agentic AI Systems",
    "Digital Marketing",
  ];
  const repeatedMarquee = [...marqueeTitles, ...marqueeTitles];

  // Only show categories with >= 1 published study
  const availableCategories = Array.from(new Set(caseStudies.map((c) => c.category)));
  const filteredCases =
    activeCategory === "ALL"
      ? caseStudies
      : caseStudies.filter((c) => c.category === activeCategory);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section
        id="top"
        className="hero-grid-bg relative overflow-hidden border-b border-subtle pt-14 pb-16 sm:pt-20 sm:pb-24"
      >
        <SoftwaveWaveCanvas />
        <div className="sw-aura pointer-events-none absolute -top-24 left-1/2 h-[360px] w-[720px] -translate-x-1/2 rounded-full bg-[#18E0C0]/12 blur-[115px]" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Softwave Solutions Kinetic Hero Stage */}
          <SoftwaveHeroStage availabilityBadge={settings.availabilityBadge} />

          {/* 4-Column Dynamic Metric Bar */}
          <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            <div data-sw-reveal="fade-up" data-sw-delay="60" className="surface-card sw-spotlight rounded-2xl p-5 sm:p-6">
              <div className="mb-2 font-mono text-xs tracking-widest text-muted uppercase">
                Projects Delivered
              </div>
              <div className="flex items-baseline gap-1 font-display text-3xl font-bold sm:text-4xl">
                <span>{caseStudies.length}</span>
                <span className="text-[#18E0C0]">+</span>
              </div>
              <p className="mt-1.5 text-xs text-muted">Published case studies</p>
            </div>
            <div data-sw-reveal="fade-up" data-sw-delay="130" className="surface-card sw-spotlight rounded-2xl p-5 sm:p-6">
              <div className="mb-2 font-mono text-xs tracking-widest text-muted uppercase">
                Core Capabilities
              </div>
              <div className="flex items-baseline gap-1 font-display text-3xl font-bold sm:text-4xl">
                <span>{services.length}</span>
                <span className="text-[#18E0C0]">.</span>
              </div>
              <p className="mt-1.5 text-xs text-muted">End-to-end engineering</p>
            </div>
            <div data-sw-reveal="fade-up" data-sw-delay="200" className="surface-card sw-spotlight rounded-2xl p-5 sm:p-6">
              <div className="mb-2 font-mono text-xs tracking-widest text-muted uppercase">
                Delivery Model
              </div>
              <div className="mt-1 font-display text-2xl leading-tight font-bold sm:text-3xl">
                Global Agile
              </div>
              <p className="mt-1.5 text-xs text-muted">Dhaka HQ • Worldwide</p>
            </div>
            <div data-sw-reveal="fade-up" data-sw-delay="270" className="surface-card sw-spotlight rounded-2xl p-5 sm:p-6">
              <div className="mb-2 font-mono text-xs tracking-widest text-muted uppercase">
                Avg. Response
              </div>
              <div className="flex items-baseline gap-1 font-display text-3xl font-bold sm:text-4xl">
                <span className="text-[#18E0C0]">&lt;</span>24
                <span className="ml-0.5 font-mono text-lg text-muted">hrs</span>
              </div>
              <p className="mt-1.5 text-xs text-muted">Direct architect review</p>
            </div>
          </div>
        </div>
      </section>

      {/* INFINITE SEA-GREEN TO OCEAN-BLUE MARQUEE STRIP */}
      <div className="sw-marquee-bar overflow-hidden border-b border-subtle bg-gradient-to-r from-[#18E0C0] via-[#1CD0DF] to-[#22B8F6] py-3.5 text-[#04101c] select-none">
        <div className="marquee-track font-display text-sm font-bold tracking-wider uppercase sm:text-base">
          {repeatedMarquee.map((title, i) => (
            <span key={`${title}-${i}`} className="mx-6 inline-flex items-center gap-6">
              {title} <span className="text-xs opacity-60">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* 2. SERVICES SECTION */}
      <section id="services" className="border-b border-subtle py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-sw-reveal="fade-up" className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
                // Capabilities
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Engineering Services
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
              Click any capability to inspect deliverables, tech stack, and pre-fill a discovery
              call directly with our technical leads.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((srv, idx) => (
              <button
                key={srv.id}
                type="button"
                data-sw-reveal="fade-up"
                data-sw-delay={String(idx * 80)}
                data-cursor="EXPLORE"
                onClick={() => setSelectedServiceModal(srv)}
                className="surface-card sw-spotlight group flex flex-col justify-between rounded-2xl p-6 text-left transition-all hover:-translate-y-1.5 sm:p-7"
              >
                <div>
                  <div className="mb-6 flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold tracking-wider text-[#18E0C0]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-subtle transition-colors group-hover:bg-[#18E0C0] group-hover:text-[#0A0A0C]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <h3 className="mb-2 font-display text-xl font-bold transition-colors group-hover:text-[#18E0C0] sm:text-2xl">
                    {srv.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">{srv.shortDesc}</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-1.5 border-t border-subtle pt-5">
                  {srv.stack.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-[10px] text-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5. INDUSTRIES WE SERVE (ADMIN-MANAGED SPLIT SHOWCASE) */}
      <IndustriesShowcase
        industries={industries}
        onDiscussIndustry={(industryName) => {
          setBookBrief((prev) =>
            prev.trim()
              ? prev
              : `Interested in building a custom ${industryName} solution with Softwave Solutions.`
          );
          jumpToBooking();
        }}
      />

      {/* 3. ENGAGEMENT MODELS / WHY SOFTWAVE */}
      <section id="about" className="border-b border-subtle py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-sw-reveal="fade-up" className="mb-14 max-w-3xl">
            <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
              // Why Softwave
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Built like a modern product team. Priced for momentum.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              Inspired by the engineering rigor of top B2B software firms, we embed senior
              architects, designers, and AI engineers directly into your roadmap with transparent
              sprints.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* MODEL 01 */}
            <div data-sw-reveal="fade-up" data-sw-delay="60" className="surface-card sw-spotlight flex flex-col justify-between rounded-2xl p-7">
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="rounded-full border border-subtle bg-white/5 px-2.5 py-1 font-mono text-xs">
                    MODEL 01
                  </span>
                  <Users className="h-5 w-5 text-[#18E0C0]" />
                </div>
                <h3 className="mb-3 font-display text-2xl font-bold">Dedicated Dev Squad</h3>
                <p className="text-sm leading-relaxed text-muted">
                  A cross-functional team of engineers, QA, and a tech lead integrated seamlessly
                  with your Slack, Jira, and GitHub workflows.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Flexible monthly retainer
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Direct daily standups
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Zero hiring overhead
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => jumpToBooking(services[0]?.id, "DEDICATED_SQUAD")}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#18E0C0] hover:underline"
              >
                Discuss Squad Setup <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* MODEL 02 */}
            <div data-sw-reveal="fade-up" data-sw-delay="140" className="surface-card sw-spotlight relative flex flex-col justify-between overflow-hidden rounded-2xl border-[#18E0C0]/40 p-7">
              <div className="absolute top-0 right-0 rounded-bl-xl bg-[#18E0C0] px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#0A0A0C] uppercase">
                Most Popular
              </div>
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="rounded-full border border-[#18E0C0]/30 bg-[#18E0C0]/10 px-2.5 py-1 font-mono text-xs text-[#18E0C0]">
                    MODEL 02
                  </span>
                  <Rocket className="h-5 w-5 text-[#18E0C0]" />
                </div>
                <h3 className="mb-3 font-display text-2xl font-bold">Fixed-Scope MVP</h3>
                <p className="text-sm leading-relaxed text-muted">
                  Go from concept to investor-ready SaaS or mobile application in 4–8 weeks with
                  locked milestones, clear specs, and launch support.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Guaranteed timeline &amp; budget
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Editorial UI + Full-stack code
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> 30-day post-launch warranty
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => jumpToBooking(services[1]?.id, "FIXED_MVP")}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#18E0C0] hover:underline"
              >
                Scope Your MVP <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* MODEL 03 */}
            <div data-sw-reveal="fade-up" data-sw-delay="220" className="surface-card sw-spotlight flex flex-col justify-between rounded-2xl p-7">
              <div>
                <div className="mb-6 flex items-center justify-between">
                  <span className="rounded-full border border-subtle bg-white/5 px-2.5 py-1 font-mono text-xs">
                    MODEL 03
                  </span>
                  <Cpu className="h-5 w-5 text-[#18E0C0]" />
                </div>
                <h3 className="mb-3 font-display text-2xl font-bold">
                  AI &amp; Modernization Sprint
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  Rapidly build Agentic AI workflows, Deep Learning classifiers, predictive
                  analytics, or modernize legacy systems to cloud-native APIs.
                </p>
                <ul className="mt-6 space-y-2.5 text-sm">
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> 2–4 week rapid delivery
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Explainable AI &amp; benchmarks
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="h-4 w-4 text-[#18E0C0]" /> Production Docker handover
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => jumpToBooking(services[2]?.id, "AI_SPRINT")}
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#18E0C0] hover:underline"
              >
                Plan AI Sprint <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Core Tech Stack Row */}
          <div className="mt-14 border-t border-subtle pt-10">
            <div className="mb-5 font-mono text-xs tracking-widest text-muted uppercase">
              Core Engineering Stack
            </div>
            <div className="flex flex-wrap gap-2.5">
              {CORE_STACK.map((tech) => (
                <span key={tech} className="surface-card rounded-xl px-3.5 py-2 font-mono text-xs">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. CASE STUDIES / PORTFOLIO SECTION */}
      <section id="work" className="border-b border-subtle py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div data-sw-reveal="fade-up" className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
                // Selected Work
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Case Studies
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("ALL")}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-all ${
                  activeCategory === "ALL"
                    ? "bg-[#18E0C0] font-bold text-[#0A0A0C]"
                    : "surface-card text-muted hover:text-[var(--text-primary)]"
                }`}
              >
                All
              </button>
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-all ${
                    activeCategory === cat
                      ? "bg-[#18E0C0] font-bold text-[#0A0A0C]"
                      : "surface-card text-muted hover:text-[var(--text-primary)]"
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredCases.map((proj, idx) => (
              <article
                key={proj.id}
                data-sw-reveal="fade-up"
                data-sw-delay={String(idx * 90)}
                data-cursor="VIEW"
                onClick={() => setSelectedCaseModal(proj)}
                className="surface-card sw-spotlight group flex cursor-pointer flex-col overflow-hidden rounded-2xl transition-all hover:-translate-y-1.5"
              >
                <div
                  className={`always-dark relative flex h-52 flex-col justify-between overflow-hidden p-5 ${getCoverClass(
                    proj.coverPreset,
                    idx
                  )}`}
                >
                  {proj.coverImageUrl && (
                    <Image
                      src={proj.coverImageUrl}
                      alt={proj.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover opacity-80 transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-black/50 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white uppercase backdrop-blur-md">
                      {CATEGORY_LABELS[proj.category]}
                    </span>
                    <span className="rounded-full bg-black/40 px-2 py-0.5 font-mono text-[11px] text-white/80">
                      {proj.year}
                    </span>
                  </div>
                  <div className="relative z-10 flex items-end justify-between">
                    {proj.headlineMetric && (
                      <span className="rounded-lg bg-[#18E0C0] px-2.5 py-1 font-mono text-[11px] font-bold text-[#0A0A0C]">
                        {proj.headlineMetric}
                      </span>
                    )}
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white transition-colors group-hover:bg-[#18E0C0] group-hover:text-[#0A0A0C]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="mb-1 font-mono text-[11px] text-muted">
                      {proj.clientName || "Featured Client"}
                    </div>
                    <h3 className="font-display text-xl font-bold transition-colors group-hover:text-[#18E0C0]">
                      {proj.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                      {proj.summary}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {proj.stack.slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] text-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4.5. FREQUENTLY ASKED QUESTIONS (ADMIN-MANAGED) */}
      <FaqSection faqs={faqs} onAskQuestion={() => jumpToBooking()} />

      {/* 5. CLIENT APPOINTMENT BOOKING SECTION (LIVE SUPABASE PERSISTENCE) */}
      <section id="book" className="relative border-b border-subtle py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Left Editorial Column */}
            <div data-sw-reveal="fade-left" className="lg:col-span-5">
              <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
                // Schedule Discovery
              </span>
              <h2 className="mt-3 font-display text-3xl leading-[1.08] font-bold tracking-tight sm:text-5xl">
                Book a 30-min engineering call.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
                Speak directly with a solution architect. Every booking saves straight into our
                Supabase workspace with a unique tracking ID.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18E0C0]/10 text-[#18E0C0]">
                    <Layers className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">Architecture &amp; Scope Review</h4>
                    <p className="mt-0.5 text-xs text-muted">
                      We dissect your product goals, timeline, and technical risks.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18E0C0]/10 text-[#18E0C0]">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">Transparent Estimate &amp; Roadmap</h4>
                    <p className="mt-0.5 text-xs text-muted">
                      Receive a milestone breakdown and suggested team model within 24h.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#18E0C0]/10 text-[#18E0C0]">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold">Timezone Friendly (BST • UTC+6)</h4>
                    <p className="mt-0.5 text-xs text-muted">
                      Flexible overlap with EU, UK, US East Coast, and APAC founders.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive Booking Card */}
            <div data-sw-reveal="fade-right" data-sw-delay="120" className="lg:col-span-7">
              <div className="surface-card sw-spotlight rounded-3xl p-6 sm:p-8 lg:p-9">
                {bookingSuccess ? (
                  <div className="py-8 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#18E0C0]/15 text-[#18E0C0]">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <div className="mb-2 font-mono text-xs tracking-widest text-[#18E0C0] uppercase">
                      Appointment Request Saved
                    </div>
                    <h3 className="font-display text-2xl font-bold sm:text-3xl">
                      You&apos;re in the queue!
                    </h3>
                    <p className="mx-auto mt-3 max-w-md text-sm text-muted">
                      Your booking ID is{" "}
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono font-bold text-[var(--text-primary)]">
                        {bookingSuccess.referenceCode}
                      </span>
                      . Our engineering team will confirm your slot shortly.
                    </p>
                    <div className="surface-card mx-auto mt-6 max-w-md space-y-1.5 rounded-2xl p-4 text-left font-mono text-xs text-muted">
                      <div>
                        <span className="text-[#18E0C0]">Client:</span> {bookingSuccess.name} (
                        {bookingSuccess.company})
                      </div>
                      <div>
                        <span className="text-[#18E0C0]">Service:</span>{" "}
                        {bookingSuccess.serviceTitle} • {bookingSuccess.budgetLabel}
                      </div>
                      <div>
                        <span className="text-[#18E0C0]">Schedule:</span> {bookingSuccess.date} at{" "}
                        {bookingSuccess.slot} ({bookingSuccess.mode})
                      </div>
                    </div>
                    <div className="mt-7 flex flex-wrap justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => setBookingSuccess(null)}
                        className="surface-card rounded-full px-5 py-2.5 text-sm font-medium hover:border-[#18E0C0]/60"
                      >
                        Book Another Call
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={bookName}
                          onChange={(e) => setBookName(e.target.value)}
                          placeholder="Tariq Rahman"
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Company / Startup
                        </label>
                        <input
                          type="text"
                          value={bookCompany}
                          onChange={(e) => setBookCompany(e.target.value)}
                          placeholder="FinPulse Ltd."
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={bookEmail}
                          onChange={(e) => setBookEmail(e.target.value)}
                          placeholder="tariq@company.com"
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Phone / WhatsApp
                        </label>
                        <input
                          type="tel"
                          value={bookPhone}
                          onChange={(e) => setBookPhone(e.target.value)}
                          placeholder="+8801700000000"
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Service Needed *
                        </label>
                        <select
                          value={bookServiceId}
                          onChange={(e) => setBookServiceId(e.target.value)}
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[#18E0C0] focus:outline-none"
                        >
                          {services.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Estimated Budget *
                        </label>
                        <select
                          value={bookBudgetIdx}
                          onChange={(e) => setBookBudgetIdx(e.target.value)}
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[#18E0C0] focus:outline-none"
                        >
                          {BUDGET_OPTIONS.map((b, i) => (
                            <option key={b.label} value={String(i)}>
                              {b.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Preferred Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={bookDate}
                          onChange={(e) => setBookDate(e.target.value)}
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                          Meeting Mode *
                        </label>
                        <select
                          value={bookMode}
                          onChange={(e) => setBookMode(e.target.value)}
                          className="w-full rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm text-[var(--text-primary)] focus:border-[#18E0C0] focus:outline-none"
                        >
                          <option value="Google Meet">Google Meet</option>
                          <option value="Zoom">Zoom</option>
                          <option value="In-Person Dhaka">In-Person (Dhaka HQ)</option>
                          <option value="WhatsApp Call">WhatsApp Call</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block font-mono text-xs tracking-wider text-muted uppercase">
                        Preferred Time Slot (BST) *
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setBookSlot(slot)}
                            className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition-all ${
                              bookSlot === slot
                                ? "btn-accent border-transparent font-bold"
                                : "surface-card text-muted hover:border-[#18E0C0]/60"
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block font-mono text-xs tracking-wider text-muted uppercase">
                        Project Brief *
                      </label>
                      <textarea
                        rows={3}
                        required
                        minLength={10}
                        value={bookBrief}
                        onChange={(e) => setBookBrief(e.target.value)}
                        placeholder="Tell us about what you're building, target launch date, or key AI/engineering challenges..."
                        className="w-full resize-none rounded-xl border border-subtle bg-[var(--input-bg)] px-4 py-3 text-sm focus:border-[#18E0C0] focus:outline-none"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-xs text-muted">
                      <input
                        type="checkbox"
                        required
                        checked={bookConsent}
                        onChange={(e) => setBookConsent(e.target.checked)}
                        className="h-4 w-4 accent-[#18E0C0]"
                      />
                      <span>
                        I agree to Softwave Solutions&apos;s{" "}
                        <Link href="/privacy" className="underline hover:text-[#18E0C0]">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>

                    {bookError && <p className="text-xs font-medium text-red-400">{bookError}</p>}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="btn-accent inline-flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-semibold disabled:opacity-50 sm:text-base"
                    >
                      <span>{submitting ? "Submitting..." : "Confirm Appointment Request"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE DETAIL MODAL */}
      {selectedServiceModal && (
        <div
          onClick={() => setSelectedServiceModal(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative w-full max-w-lg rounded-3xl p-6 sm:p-8"
          >
            <button
              type="button"
              onClick={() => setSelectedServiceModal(null)}
              aria-label="Close modal"
              className="surface-card absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full hover:border-[#18E0C0]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-2 font-mono text-xs tracking-widest text-[#18E0C0] uppercase">
              Service Capability
            </div>
            <h3 className="mb-2 font-display text-2xl font-bold sm:text-3xl">
              {selectedServiceModal.title}
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-muted">
              {selectedServiceModal.shortDesc}
            </p>

            {selectedServiceModal.deliverables.length > 0 && (
              <div className="mb-6">
                <div className="mb-2.5 font-mono text-[11px] text-muted uppercase">
                  Key Deliverables
                </div>
                <ul className="space-y-2 text-sm">
                  {selectedServiceModal.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-[#18E0C0]" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mb-7 flex flex-wrap gap-1.5">
              {selectedServiceModal.stack.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-subtle bg-white/5 px-2.5 py-1 font-mono text-xs"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  const id = selectedServiceModal.id;
                  setSelectedServiceModal(null);
                  jumpToBooking(id);
                }}
                className="btn-accent inline-flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold"
              >
                Book This Service <Calendar className="h-4 w-4" />
              </button>
              <Link
                href={`/services/${selectedServiceModal.slug}`}
                className="surface-card inline-flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-medium hover:border-[#18E0C0]"
              >
                Full Page <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* CASE STUDY DETAIL MODAL */}
      {selectedCaseModal && (
        <div
          onClick={() => setSelectedCaseModal(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="surface-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl"
          >
            <button
              type="button"
              onClick={() => setSelectedCaseModal(null)}
              aria-label="Close modal"
              className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-[#18E0C0] hover:text-[#0A0A0C]"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className={`always-dark relative flex h-56 flex-col justify-end p-6 ${getCoverClass(
                selectedCaseModal.coverPreset
              )}`}
            >
              {selectedCaseModal.coverImageUrl && (
                <Image
                  src={selectedCaseModal.coverImageUrl}
                  alt={selectedCaseModal.title}
                  fill
                  sizes="680px"
                  className="object-cover opacity-75"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="relative z-10">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#18E0C0] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0A0A0C] uppercase">
                    {CATEGORY_LABELS[selectedCaseModal.category]}
                  </span>
                  <span className="font-mono text-xs text-white/80">
                    {selectedCaseModal.clientName} • {selectedCaseModal.year}
                  </span>
                </div>
                <h3 className="font-display text-3xl font-bold text-white">
                  {selectedCaseModal.title}
                </h3>
              </div>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              {selectedCaseModal.headlineMetric && (
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#18E0C0]/25 bg-[#18E0C0]/10 px-3 py-1.5 font-mono text-xs text-[#18E0C0]">
                  <TrendingUp className="h-4 w-4" /> Impact: {selectedCaseModal.headlineMetric}
                </div>
              )}

              <p className="text-sm leading-relaxed">{selectedCaseModal.summary}</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-subtle bg-[var(--chip-bg)] p-4">
                  <div className="mb-1.5 font-mono text-[11px] text-muted uppercase">
                    The Challenge
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {selectedCaseModal.challenge || "Rapid delivery with enterprise reliability."}
                  </p>
                </div>
                <div className="rounded-2xl border border-subtle bg-[var(--chip-bg)] p-4">
                  <div className="mb-1.5 font-mono text-[11px] text-muted uppercase">
                    Our Solution
                  </div>
                  <p className="text-xs leading-relaxed text-muted">
                    {selectedCaseModal.solution || "Engineered a scalable modern architecture."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {selectedCaseModal.stack.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg border border-subtle bg-white/5 px-2.5 py-1 font-mono text-xs"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    const svcId = selectedCaseModal.serviceId;
                    setSelectedCaseModal(null);
                    jumpToBooking(svcId);
                  }}
                  className="btn-accent inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  Start a Similar Project <ArrowRight className="h-4 w-4" />
                </button>
                <Link
                  href={`/work/${selectedCaseModal.slug}`}
                  className="surface-card inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium hover:border-[#18E0C0]"
                >
                  Read Full Page <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
