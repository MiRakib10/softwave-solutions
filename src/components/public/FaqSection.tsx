"use client";

import { useState } from "react";
import { ArrowRight, HelpCircle, MessageSquare, Plus, Sparkles, X } from "lucide-react";
import type { PublicFaq } from "@/lib/services/public-data";

export function FaqSection({
  faqs,
  onAskQuestion,
}: {
  faqs: PublicFaq[];
  onAskQuestion?: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section id="faq" className="border-b border-subtle py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Header (matching reference layout) */}
        <div data-sw-reveal="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <div className="surface-card inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs text-[#22B8F6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#18E0C0]" />
            <span>Got Questions?</span>
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Frequently{" "}
            <span className="sw-gradient-text bg-gradient-to-r from-[#18E0C0] to-[#22B8F6] bg-clip-text text-transparent">
              Asked
            </span>
          </h2>
          <p className="mt-3 text-sm text-muted sm:text-base">
            Everything you need to know about working with Softwave Solutions.
          </p>
        </div>

        {/* 2-Column Split: Left Bespoke FAQ Visual Card + Right Accordion Stack */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: Custom Branded FAQ Illustration Card */}
          <div data-sw-reveal="fade-left" className="lg:col-span-5">
            <div className="always-dark surface-card relative overflow-hidden rounded-3xl border-[#18E0C0]/25 bg-gradient-to-br from-[#07263a] via-[#071b30] to-[#040f20] p-7 shadow-[0_24px_65px_-24px_rgba(4,16,28,0.85)] sm:p-9">
              {/* Subtle radial highlights */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-14 -left-14 h-52 w-52 rounded-full bg-[#18E0C0]/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-14 -bottom-14 h-56 w-56 rounded-full bg-[#22B8F6]/20 blur-3xl"
              />

              {/* Graphic SVG Backdrop */}
              <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#051829]/80 p-6">
                <svg
                  viewBox="0 0 360 220"
                  fill="none"
                  aria-hidden="true"
                  className="h-full w-full"
                >
                  {/* Subtle geometric grid lines */}
                  <g stroke="rgba(24,224,192,0.12)" strokeWidth="1">
                    <line x1="20" y1="55" x2="340" y2="55" strokeDasharray="4 6" />
                    <line x1="20" y1="110" x2="340" y2="110" strokeDasharray="4 6" />
                    <line x1="20" y1="165" x2="340" y2="165" strokeDasharray="4 6" />
                    <circle cx="88" cy="112" r="54" strokeDasharray="6 6" />
                    <circle cx="272" cy="108" r="64" stroke="rgba(34,184,246,0.18)" strokeDasharray="8 6" />
                  </g>

                  {/* Decorative floating question marks */}
                  <text
                    x="48"
                    y="72"
                    fill="rgba(24,224,192,0.28)"
                    fontSize="34"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    ?
                  </text>
                  <text
                    x="292"
                    y="66"
                    fill="rgba(34,184,246,0.3)"
                    fontSize="28"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    ?
                  </text>
                  <text
                    x="252"
                    y="196"
                    fill="rgba(24,224,192,0.22)"
                    fontSize="30"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    ?
                  </text>

                  {/* Stylized FAQ Bubble Centerpiece */}
                  <defs>
                    <linearGradient id="swFaqGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#18E0C0" />
                      <stop offset="100%" stopColor="#22B8F6" />
                    </linearGradient>
                  </defs>

                  <rect
                    x="66"
                    y="58"
                    width="228"
                    height="104"
                    rx="24"
                    fill="rgba(7,24,42,0.85)"
                    stroke="url(#swFaqGrad)"
                    strokeWidth="2"
                  />
                  <text
                    x="180"
                    y="128"
                    textAnchor="middle"
                    fill="url(#swFaqGrad)"
                    fontSize="58"
                    fontWeight="800"
                    letterSpacing="8"
                    fontFamily="system-ui, sans-serif"
                  >
                    FAQ
                  </text>

                  {/* Accent telemetry pills */}
                  <rect x="92" y="176" width="54" height="6" rx="3" fill="#18E0C0" opacity="0.55" />
                  <rect x="154" y="176" width="84" height="6" rx="3" fill="#22B8F6" opacity="0.45" />
                </svg>

                {/* Floating badge */}
                <div className="sw-float-a absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#18E0C0]/35 bg-[#04101c]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#18E0C0] backdrop-blur-sm">
                  <Sparkles className="h-3 w-3" /> Quick Answers
                </div>
                <div className="sw-float-b absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#22B8F6]/35 bg-[#04101c]/85 px-3 py-1 font-mono text-[10px] font-semibold text-[#22B8F6] backdrop-blur-sm">
                  <MessageSquare className="h-3 w-3" /> &lt;24h Reply
                </div>
              </div>

              {/* Helpful Direct Call Card Footer */}
              <div className="relative mt-6 flex flex-col gap-3 border-t border-white/10 pt-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[#18E0C0] uppercase">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Still have a specific question?</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Book a free 30-minute engineering call and get direct answers on scope, stack,
                  timeline, and pricing.
                </p>
                <button
                  type="button"
                  onClick={onAskQuestion}
                  className="btn-accent mt-1 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  <span>Schedule Free Consultation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Accordion Stack */}
          <div data-sw-reveal="fade-right" className="space-y-3.5 lg:col-span-7">
            {faqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.id}
                  className={`surface-card overflow-hidden rounded-2xl transition-all duration-300 ${
                    isOpen ? "border-[#18E0C0]/55 shadow-[0_12px_34px_-18px_rgba(24,224,192,0.45)]" : ""
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left sm:px-6 sm:py-5"
                  >
                    <span
                      className={`font-display text-sm font-bold transition-colors sm:text-base ${
                        isOpen
                          ? "text-[#18E0C0]"
                          : "text-[var(--text-primary)] hover:text-[#18E0C0]"
                      }`}
                    >
                      {item.question}
                    </span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
                        isOpen
                          ? "border-[#18E0C0]/40 bg-[#18E0C0]/15 text-[#18E0C0]"
                          : "border-subtle bg-[var(--chip-bg)] text-muted"
                      }`}
                    >
                      {isOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="sw-text-reveal border-t border-subtle px-5 pt-3.5 pb-5 text-sm leading-relaxed text-muted sm:px-6">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
