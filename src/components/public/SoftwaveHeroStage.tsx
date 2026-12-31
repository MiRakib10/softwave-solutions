"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  Bot,
  BrainCircuit,
  Calendar,
  Cloud,
  Layers,
  Sparkles,
} from "lucide-react";

interface PosterTarget {
  left: string;
  top: string;
  label: string;
}

interface StudioPillar {
  id: string;
  code: string;
  label: string;
  headlineHighlight: string;
  headlineEnd: string;
  subtext: string;
  posterTargets: PosterTarget[];
  icon: "saas" | "agent" | "ml" | "cloud";
}

const STUDIO_PILLARS: StudioPillar[] = [
  {
    id: "saas",
    code: "01",
    label: "Web & SaaS",
    headlineHighlight: "Web & SaaS platforms",
    headlineEnd: " that scale.",
    subtext:
      "Softwave Solutions partners with startups and enterprises globally to engineer high-speed Next.js SaaS portals, multi-tenant APIs, and resilient cloud software.",
    posterTargets: [
      { left: "68.4%", top: "32%", label: "Web Development" },
      { left: "78.6%", top: "32%", label: "Backend & API" },
    ],
    icon: "saas",
  },
  {
    id: "agent",
    code: "02",
    label: "AI & Agentic",
    headlineHighlight: "Agentic AI systems",
    headlineEnd: " that execute.",
    subtext:
      "We architect autonomous multi-agent workflows, RAG knowledge pipelines, and tool-calling AI automations with enterprise guardrails and 24/7 execution.",
    posterTargets: [
      { left: "78.6%", top: "50%", label: "AI Solutions" },
      { left: "58.2%", top: "67%", label: "Agentic AI" },
    ],
    icon: "agent",
  },
  {
    id: "ml",
    code: "03",
    label: "ML & Cloud",
    headlineHighlight: "ML & Deep Learning",
    headlineEnd: " built for real data.",
    subtext:
      "From computer vision classifiers and NLP intelligence to quantized edge models—we curate datasets, benchmark accuracy, and deploy cloud-native inference APIs.",
    posterTargets: [
      { left: "68.4%", top: "50%", label: "ML & Deep Learning" },
      { left: "58.2%", top: "50%", label: "Cloud & Deployment" },
    ],
    icon: "ml",
  },
  {
    id: "cloud",
    code: "04",
    label: "Mobile & Growth",
    headlineHighlight: "Mobile & Digital Growth",
    headlineEnd: " built to convert.",
    subtext:
      "Native Android & cross-platform apps paired with performance Digital Marketing, technical SEO, conversion funnels, and proactive SLA maintenance.",
    posterTargets: [
      { left: "58.2%", top: "32%", label: "Mobile Apps" },
      { left: "68.4%", top: "67%", label: "Digital Marketing" },
    ],
    icon: "cloud",
  },
];

function PillarIcon({ icon }: { icon: StudioPillar["icon"] }) {
  if (icon === "agent") return <Bot className="h-3.5 w-3.5 text-[#18E0C0]" />;
  if (icon === "ml") return <BrainCircuit className="h-3.5 w-3.5 text-[#18E0C0]" />;
  if (icon === "cloud") return <Cloud className="h-3.5 w-3.5 text-[#22B8F6]" />;
  return <Layers className="h-3.5 w-3.5 text-[#18E0C0]" />;
}

export function SoftwaveHeroStage({ availabilityBadge }: { availabilityBadge: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [posterTilt, setPosterTilt] = useState({ rx: 0, ry: 0 });

  const pillar = STUDIO_PILLARS[activeIdx];

  // Unified 4-second auto-transition cycle for Hero Headline + Animated Poster Spotlights
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % STUDIO_PILLARS.length);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [activeIdx]);

  const handlePosterMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setPosterTilt({ rx: -y * 5, ry: x * 6 });
  };

  const resetPosterTilt = () => setPosterTilt({ rx: 0, ry: 0 });

  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
      {/* LEFT COLUMN: SYNCHRONIZED 4s ROTATING EDITORIAL HEADLINE & PILLARS */}
      <div className="lg:col-span-5">
        <div
          data-sw-reveal="fade-up"
          data-sw-delay="30"
          className="mb-6 flex flex-wrap items-center gap-2.5"
        >
          <div className="surface-card inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-xs tracking-wide">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#18E0C0] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#18E0C0]" />
            </span>
            <span className="text-muted">{availabilityBadge} • Dhaka &amp; Global</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#18E0C0]/35 bg-[#18E0C0]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#18E0C0]">
            <span>{pillar.code}</span>
            <span className="opacity-45">/ 04 •</span>
            <span>{pillar.label}</span>
          </div>
        </div>

        {/* Synchronized 4s Auto-Rotating Editorial Headline + Subtext */}
        <div className="min-h-[220px] sm:min-h-[240px]">
          <h1
            data-sw-reveal="fade-up"
            data-sw-delay="90"
            className="font-display text-[2.45rem] leading-[1.02] font-bold tracking-[-0.035em] sm:text-5xl lg:text-[3.55rem]"
          >
            We engineer{" "}
            <span className="inline-block">
                <span
                  key={`hl-${pillar.id}`}
                  className="sw-text-reveal sw-gradient-text inline-block bg-gradient-to-r from-[#18E0C0] to-[#22B8F6] bg-clip-text text-transparent"
                >
                {pillar.headlineHighlight}
              </span>
              <span className="sw-caret ml-0.5 inline-block font-mono font-normal text-[#18E0C0]">
                _
              </span>
            </span>
            <span key={`end-${pillar.id}`} className="sw-text-reveal inline">
              {pillar.headlineEnd}
            </span>
          </h1>

          <p
            key={`sub-${pillar.id}`}
            className="sw-text-reveal mt-5 text-base leading-relaxed text-muted sm:text-lg"
          >
            {pillar.subtext}
          </p>
        </div>

        {/* Dual CTAs */}
        <div
          data-sw-reveal="fade-up"
          data-sw-delay="180"
          className="mt-7 flex flex-wrap items-center gap-3.5"
        >
          <a
            href="#book"
            data-cursor="BOOK"
            className="btn-accent inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold sm:text-base"
          >
            <span>Book Free Consultation</span>
            <Calendar className="h-4 w-4" />
          </a>
          <a
            href="#work"
            data-cursor="WORK"
            className="surface-card inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:border-[#18E0C0]/60 sm:text-base"
          >
            <span>View Our Work</span>
            <ArrowDownRight className="h-4 w-4 text-[#18E0C0]" />
          </a>
        </div>

        {/* 4 Auto-Rotating Capability Selector Pills (4s progress bar) */}
        <div data-sw-reveal="fade-up" data-sw-delay="240" className="mt-8">
          <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-widest text-muted uppercase">
            <span>Core Capabilities • Auto 4s</span>
            <span className="text-[#18E0C0]">LIVE SYNC</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {STUDIO_PILLARS.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`surface-card relative overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? "border-[#18E0C0]/65 bg-[#18E0C0]/[0.08]"
                      : "opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <PillarIcon icon={item.icon} />
                      <span className="truncate font-display text-xs font-semibold">
                        {item.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[10px] ${
                        isActive ? "font-bold text-[#18E0C0]" : "text-muted"
                      }`}
                    >
                      {item.code}
                    </span>
                  </div>
                  <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                    {isActive && (
                      <div
                        key={`pill-prog-${activeIdx}`}
                        className="sw-progress-fill-4s h-full w-full bg-gradient-to-r from-[#18E0C0] to-[#22B8F6]"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: ANIMATED SOFTWAVE SOLUTIONS POSTER (4s SPOTLIGHT CYCLE + 3D TILT) */}
      <div
        data-sw-reveal="scale"
        data-sw-delay="120"
        onMouseMove={handlePosterMove}
        onMouseLeave={resetPosterTilt}
        style={{ perspective: "1400px" }}
        className="relative lg:col-span-7"
      >
        {/* Soft Sea-Green & Ocean-Blue Ambient Halo behind Poster */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-br from-[#18E0C0]/20 via-[#22B8F6]/15 to-transparent blur-2xl"
        />

        <div
          data-cursor="EXPLORE"
          style={{
            transform: `rotateX(${posterTilt.rx}deg) rotateY(${posterTilt.ry}deg)`,
            transition: "transform 0.3s ease-out",
          }}
          className="surface-card sw-spotlight sw-float-a relative overflow-hidden rounded-3xl border-[#18E0C0]/30 p-2.5 shadow-[0_28px_80px_-24px_rgba(4,16,28,0.85)] sm:p-3.5"
        >
          {/* Poster Micro-Header */}
          <div className="mb-2.5 flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#18E0C0] shadow-[0_0_10px_#18E0C0]" />
              <span className="font-mono text-[10px] tracking-widest text-muted uppercase">
                Softwave Solutions • Studio Capabilities
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#22B8F6]/35 bg-[#22B8F6]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#22B8F6]">
              <Sparkles className="h-3 w-3 text-[#18E0C0]" /> {pillar.code} / 04
            </span>
          </div>

          <div className="always-dark relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#040e26]">
            <Image
              src="/images/cover-softwave.png"
              alt="Softwave Solutions — Mobile Apps, Web Development, Backend & API, Cloud, ML & Deep Learning, AI Solutions, Agentic AI, Digital Marketing & Maintenance"
              fill
              sizes="(max-width: 1024px) 100vw, 720px"
              className="object-contain transition-transform duration-700"
              priority
            />

            {/* Synchronized Glowing Sea-Green / Ocean-Blue Spotlight Rings over active poster icons (4s cycle) */}
            {pillar.posterTargets.map((target) => (
              <div
                key={`${pillar.id}-${target.label}`}
                aria-hidden="true"
                style={{ left: target.left, top: target.top }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <span className="absolute -inset-5 animate-ping rounded-full bg-[#18E0C0]/25 [animation-duration:2s]" />
                <span className="relative block h-12 w-12 rounded-2xl border border-[#18E0C0]/85 bg-[#18E0C0]/12 shadow-[0_0_30px_rgba(24,224,192,0.6)] backdrop-blur-[1px] sm:h-16 sm:w-16 md:h-20 md:w-20" />
              </div>
            ))}

            {/* Soft kinetic sea-green/blue scanline beam */}
            <div
              aria-hidden="true"
              className="sw-scanline pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-[#18E0C0]/14 to-transparent"
            />

            {/* Bottom Synchronized Live HUD Overlay inside Poster (4s cycle) */}
            <div className="absolute inset-x-2.5 bottom-2.5 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/12 bg-[#040e26]/85 px-3 py-2 backdrop-blur-md sm:inset-x-4 sm:bottom-3.5 sm:px-4 sm:py-2.5">
              <div
                key={`poster-hud-${pillar.id}`}
                className="sw-text-reveal flex items-center gap-2"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#18E0C0] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#18E0C0]" />
                </span>
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#18E0C0] uppercase sm:text-xs">
                  {pillar.code} • {pillar.label}
                </span>
                <span className="hidden text-xs text-slate-200 xl:inline">
                  — {pillar.posterTargets.map((t) => t.label).join(" + ")}
                </span>
              </div>

              {/* Interactive 4-Dot Poster Controls (4s progress fill) */}
              <div
                className="ml-auto flex items-center gap-1.5"
                role="tablist"
                aria-label="Poster capability spotlight"
              >
                {STUDIO_PILLARS.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={`poster-dot-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Highlight ${item.label} on poster`}
                      onClick={() => setActiveIdx(idx)}
                      className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                        isActive ? "w-8 bg-white/20" : "w-2 bg-white/30 hover:bg-[#18E0C0]/70"
                      }`}
                    >
                      {isActive && (
                        <span
                          key={`poster-prog-${activeIdx}`}
                          className="sw-progress-fill-4s absolute inset-0 rounded-full bg-gradient-to-r from-[#18E0C0] to-[#22B8F6]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
