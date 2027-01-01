"use client";

import { useState } from "react";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { PublicIndustry } from "@/lib/services/public-data";
import { getAccentClasses, IndustryIcon } from "@/lib/industries-meta";

export function IndustriesShowcase({
  industries,
  onDiscussIndustry,
}: {
  industries: PublicIndustry[];
  onDiscussIndustry?: (industryName: string) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  if (!industries || industries.length === 0) return null;

  const active = industries[Math.min(activeIdx, industries.length - 1)];
  const activeAccent = getAccentClasses(active.accentColor);

  return (
    <section id="industries" className="border-b border-subtle py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Split Header */}
        <div
          data-sw-reveal="fade-up"
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#22B8F6] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#18E0C0]" />
              <span>Diverse Expertise</span>
            </div>
            <h2 className="mt-3 font-display text-3xl leading-[1.04] font-bold tracking-tight sm:text-5xl">
              Industries
              <br />
              <span className="sw-gradient-text bg-gradient-to-r from-[#18E0C0] to-[#22B8F6] bg-clip-text text-transparent">
                We Serve
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-muted md:text-right sm:text-base">
            From e-commerce, healthcare, and personal brand portfolios for doctors, trainers &amp;
            sportsmen to global SaaS startups—we build tailored software solutions worldwide.
          </p>
        </div>

        {/* Interactive Split-Panel Card */}
        <div
          data-sw-reveal="fade-up"
          data-sw-delay="80"
          className="surface-card overflow-hidden rounded-3xl shadow-[0_24px_70px_-30px_rgba(4,16,28,0.65)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT PANEL: Vertical Interactive Industry Selector */}
            <div className="border-b border-subtle lg:col-span-5 lg:border-r lg:border-b-0">
              <div className="divide-y divide-[var(--border-subtle)]">
                {industries.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  const accent = getAccentClasses(item.accentColor);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-all sm:px-6 sm:py-4.5 ${
                        isActive
                          ? "bg-gradient-to-r from-[#18E0C0]/[0.11] via-[#22B8F6]/[0.07] to-transparent"
                          : "hover:bg-[var(--bg-card-hover)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 ${accent.badgeBg}`}
                        >
                          <IndustryIcon iconKey={item.iconKey} className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`truncate font-display text-sm font-bold transition-colors sm:text-base ${
                              isActive
                                ? "text-[#18E0C0]"
                                : "text-[var(--text-primary)] group-hover:text-[#18E0C0]"
                            }`}
                          >
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-muted">{item.subtitle}</p>
                        </div>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-all ${
                          isActive
                            ? "translate-x-0.5 text-[#18E0C0]"
                            : "text-muted opacity-50 group-hover:translate-x-0.5 group-hover:opacity-100"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* RIGHT PANEL: Active Industry Detail Stage */}
            <div className="hero-grid-bg relative flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:p-12">
              {/* Luminous Top Gradient Accent Line */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#18E0C0] via-[#22B8F6] to-transparent"
              />
              {/* Soft Ambient Corner Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#18E0C0]/10 blur-3xl"
              />

              <div key={active.id} className="sw-text-reveal relative">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${activeAccent.badgeBg}`}
                >
                  <IndustryIcon iconKey={active.iconKey} className="h-6 w-6" />
                </div>

                <p className="mt-6 font-mono text-xs font-semibold tracking-[0.2em] text-[#18E0C0] uppercase">
                  {active.categoryLabel}
                </p>

                <h3 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  {active.name}
                </h3>

                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                  {active.description}
                </p>

                {/* Feature Pills */}
                {active.features.length > 0 && (
                  <div className="mt-7 flex flex-wrap gap-2">
                    {active.features.map((feat) => (
                      <span
                        key={feat}
                        className="rounded-full border border-subtle bg-[var(--chip-bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                      >
                        {feat}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-subtle pt-6">
                <span className="font-mono text-[11px] text-muted">
                  Custom Architecture • Fast Launch • Ongoing Support
                </span>
                <button
                  type="button"
                  onClick={() => onDiscussIndustry?.(active.name)}
                  className="inline-flex items-center gap-2 font-display text-sm font-semibold text-[#18E0C0] transition-colors hover:underline"
                >
                  <span>Build Your {active.name} Solution</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
