"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowDownRight,
  Bot,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  Cloud,
  Code2,
  Cpu,
  Database,
  Layers,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";

interface PosterTarget {
  left: string;
  top: string;
  label: string;
}

interface CodeBlueprint {
  id: string;
  code: string;
  label: string;
  headlineHighlight: string;
  headlineEnd: string;
  subtext: string;
  filename: string;
  lines: string[];
  blocks: [
    { title: string; subtitle: string; badge: string },
    { title: string; subtitle: string; badge: string },
    { title: string; subtitle: string; badge: string }
  ];
  chartBars: number[];
  shipStatus: string;
  posterTargets: PosterTarget[];
  icon: "saas" | "agent" | "ml" | "cloud";
}

const BLUEPRINTS: CodeBlueprint[] = [
  {
    id: "saas",
    code: "01",
    label: "Web & SaaS",
    headlineHighlight: "Web & SaaS platforms",
    headlineEnd: " that scale.",
    subtext:
      "Softwave Solutions partners with startups and enterprises globally to engineer high-speed Next.js SaaS portals, multi-tenant APIs, and resilient cloud software.",
    filename: "softwave-solutions/saas.ts",
    lines: [
      'const api = createEdgeAPI({ auth: "supabase-rls", region: "global" });',
      'const db  = connectPostgres({ pool: "pooled", latency: "24ms" });',
      'const ui  = mountWorkspace({ theme: "obsidian-lime", realtime: true });',
      'await deploy.production({ zeroDowntime: true, sla: "99.98%" });',
    ],
    blocks: [
      { title: "Edge API & RLS", subtitle: "Typed REST + Postgres 17", badge: "24ms" },
      { title: "Realtime Engine", subtitle: "Live Sync & Webhooks", badge: "ACTIVE" },
      { title: "Editorial SaaS UI", subtitle: "Next.js 15 • Dark/Light", badge: "LIVE" },
    ],
    chartBars: [42, 65, 58, 82, 76, 95],
    shipStatus: "Production SaaS Deployed • 99.98% SLA",
    posterTargets: [
      { left: "66.5%", top: "41%", label: "Web Development" },
      { left: "74.8%", top: "41%", label: "Backend & API" },
    ],
    icon: "saas",
  },
  {
    id: "agent",
    code: "02",
    label: "Agentic AI",
    headlineHighlight: "Agentic AI systems",
    headlineEnd: " that execute.",
    subtext:
      "We architect autonomous multi-agent workflows, RAG knowledge pipelines, and tool-calling AI automations with enterprise guardrails and 24/7 execution.",
    filename: "softwave-solutions/agentic-ai.ts",
    lines: [
      'const tools = bindTools(["crm", "rag-search", "calendar", "slack"]);',
      'const agent = createOrchestrator({ memory: "vector", guardrails: true });',
      'const flow  = agent.stream({ autonomy: "supervised", retries: 3 });',
      'await flow.launch({ throughput: "24/7", evalScore: "99.1%" });',
    ],
    blocks: [
      { title: "Tool Connectors", subtitle: "CRM • RAG • Webhooks", badge: "4 TOOLS" },
      { title: "Agent Orchestrator", subtitle: "Reasoning + Guardrails", badge: "99.1%" },
      { title: "Live Ops Console", subtitle: "Autonomous Execution", badge: "24/7" },
    ],
    chartBars: [35, 54, 72, 86, 91, 99],
    shipStatus: "Agentic AI Workflow Running • 4 Tools Connected",
    posterTargets: [
      { left: "66.5%", top: "58%", label: "AI Solutions" },
      { left: "74.8%", top: "58%", label: "Agentic AI" },
    ],
    icon: "agent",
  },
  {
    id: "ml",
    code: "03",
    label: "ML & Deep Learning",
    headlineHighlight: "ML & Deep Learning",
    headlineEnd: " built for real data.",
    subtext:
      "From computer vision classifiers and NLP intelligence to quantized edge models—we curate datasets, benchmark accuracy, and ship low-latency inference APIs.",
    filename: "softwave-solutions/vision-ml.py",
    lines: [
      'dataset = curate_pipeline(source="field-images", augment=True)',
      'model   = train_mobilenet_v3(dataset, precision="int8", epochs=40)',
      'metrics = benchmark(model, target="edge-android", f1_min=0.98)',
      'export_inference_api(model, format="tflite+onnx", latency_ms=14)',
    ],
    blocks: [
      { title: "Data Pipeline", subtitle: "Curated & Augmented", badge: "CLEAN" },
      { title: "Deep Learning Core", subtitle: "Quantized INT8 Model", badge: "F1 98.4%" },
      { title: "Edge Inference", subtitle: "Android + Cloud API", badge: "14ms" },
    ],
    chartBars: [50, 68, 79, 88, 94, 98],
    shipStatus: "ML Model Quantized & Exported • 14ms Inference",
    posterTargets: [
      { left: "58%", top: "58%", label: "ML & Deep Learning" },
      { left: "66.5%", top: "58%", label: "AI Solutions" },
    ],
    icon: "ml",
  },
  {
    id: "cloud",
    code: "04",
    label: "Mobile & Cloud",
    headlineHighlight: "Mobile & Cloud apps",
    headlineEnd: " built to last.",
    subtext:
      "Native Android and cross-platform mobile experiences backed by Dockerized microservices, automated CI/CD pipelines, and proactive SLA monitoring.",
    filename: "softwave-solutions/mobile-cloud.ts",
    lines: [
      'const app   = buildMobile({ targets: ["android", "ios"], offline: true });',
      'const cloud = provisionCluster({ docker: true, autoscaling: "edge" });',
      'const ci    = attachPipeline({ tests: "vitest+e2e", preview: true });',
      'await release.ship(app, cloud, { monitoring: "realtime" });',
    ],
    blocks: [
      { title: "Mobile App Core", subtitle: "Offline-First Native UX", badge: "iOS/AND" },
      { title: "Docker Cloud", subtitle: "Auto-Scaled Microservices", badge: "HEALTHY" },
      { title: "CI/CD Release", subtitle: "Automated Observability", badge: "PASS" },
    ],
    chartBars: [48, 60, 74, 80, 92, 97],
    shipStatus: "Mobile + Cloud Cluster Live • Zero Downtime",
    posterTargets: [
      { left: "58%", top: "41%", label: "Mobile Apps" },
      { left: "83.2%", top: "41%", label: "Cloud & Deployment" },
    ],
    icon: "cloud",
  },
];

function BlueprintIcon({ icon }: { icon: CodeBlueprint["icon"] }) {
  if (icon === "agent") return <Bot className="h-3.5 w-3.5 text-[#C8FF3E]" />;
  if (icon === "ml") return <BrainCircuit className="h-3.5 w-3.5 text-[#C8FF3E]" />;
  if (icon === "cloud") return <Cloud className="h-3.5 w-3.5 text-[#C8FF3E]" />;
  return <Layers className="h-3.5 w-3.5 text-[#C8FF3E]" />;
}

/** Lightweight syntax highlighter for the live typing code preview */
function renderHighlightedLine(line: string) {
  const tokenRegex =
    /(".*?"|\b(?:const|await|true|false|True|False)\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_]\w*(?=\())/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIdx) {
      parts.push(
        <span key={`t-${lastIdx}`} className="text-slate-300">
          {line.slice(lastIdx, match.index)}
        </span>
      );
    }
    const token = match[0];
    let cls = "text-sky-300";
    if (token.startsWith('"')) cls = "text-[#C8FF3E]";
    else if (/^(const|await|true|false|True|False)$/.test(token)) cls = "text-violet-400";
    else if (/^\d/.test(token)) cls = "text-amber-300";
    else cls = "text-emerald-300";

    parts.push(
      <span key={`m-${match.index}`} className={cls}>
        {token}
      </span>
    );
    lastIdx = match.index + token.length;
  }

  if (lastIdx < line.length) {
    parts.push(
      <span key={`end-${lastIdx}`} className="text-slate-300">
        {line.slice(lastIdx)}
      </span>
    );
  }
  return parts;
}

export function SoftwaveHeroStage({ availabilityBadge }: { availabilityBadge: string }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [posterIdx, setPosterIdx] = useState(0);
  const [typedChars, setTypedChars] = useState(0);
  const [posterTilt, setPosterTilt] = useState({ rx: 0, ry: 0 });

  const blueprint = BLUEPRINTS[activeIdx];
  const posterBlueprint = BLUEPRINTS[posterIdx];
  const fullText = useMemo(() => blueprint.lines.join("\n"), [blueprint]);
  const totalChars = fullText.length;

  // Live character-by-character code typing engine (finishes smoothly in ~3s within each 15s auto-cycle)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setTypedChars(totalChars);
      return;
    }

    setTypedChars(0);
    const charsPerTick = Math.max(2, Math.ceil(totalChars / 120));
    const interval = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= totalChars) {
          window.clearInterval(interval);
          return totalChars;
        }
        return Math.min(totalChars, prev + charsPerTick);
      });
    }, 24);

    return () => window.clearInterval(interval);
  }, [activeIdx, totalChars]);

  // Automatic 15-second transition cycle for Headline + Live Code-to-Product section
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setTimeout(() => {
      setActiveIdx((prev) => (prev + 1) % BLUEPRINTS.length);
    }, 15000);

    return () => window.clearTimeout(timer);
  }, [activeIdx]);

  // Independent 8-second transition cycle for the Softwave Poster spotlights
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setTimeout(() => {
      setPosterIdx((prev) => (prev + 1) % BLUEPRINTS.length);
    }, 8000);

    return () => window.clearTimeout(timer);
  }, [posterIdx]);

  // Slice visible code lines + compute architecture stage (0..3)
  const visibleSlice = fullText.slice(0, typedChars);
  const visibleLines = visibleSlice.split("\n");
  const progressPct = Math.min(100, Math.round((typedChars / Math.max(1, totalChars)) * 100));

  const block1Lit = progressPct >= 26;
  const block2Lit = progressPct >= 58;
  const block3Lit = progressPct >= 92;

  const replayCurrent = () => {
    setTypedChars(0);
  };

  const handlePosterMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setPosterTilt({ rx: -y * 4.5, ry: x * 5.5 });
  };

  const resetPosterTilt = () => setPosterTilt({ rx: 0, ry: 0 });

  return (
    <div className="space-y-12">
      {/* TOP SPLIT: EDITORIAL HERO COPY + LIVE CODE-TO-PRODUCT ANIMATION */}
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-5">
          <div
            data-sw-reveal="fade-up"
            data-sw-delay="30"
            className="mb-6 flex flex-wrap items-center gap-2.5"
          >
            <div className="surface-card inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-xs tracking-wide">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8FF3E] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8FF3E]" />
              </span>
              <span className="text-muted">{availabilityBadge} • Dhaka &amp; Global</span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C8FF3E]/30 bg-[#C8FF3E]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#C8FF3E]">
              <span>{blueprint.code}</span>
              <span className="opacity-45">/ 04 •</span>
              <span>{blueprint.label}</span>
            </div>
          </div>

          {/* Synchronized Auto-Rotating Editorial Headline + Subtext */}
          <div className="min-h-[225px] sm:min-h-[245px]">
            <h1
              data-sw-reveal="fade-up"
              data-sw-delay="90"
              className="font-display text-[2.45rem] leading-[1.02] font-bold tracking-[-0.035em] sm:text-5xl lg:text-[3.55rem]"
            >
              We engineer{" "}
              <span className="inline-block">
                <span
                  key={`hl-${blueprint.id}`}
                  className="sw-text-reveal inline-block text-[#C8FF3E]"
                >
                  {blueprint.headlineHighlight}
                </span>
                <span className="sw-caret ml-0.5 inline-block font-mono font-normal text-[#C8FF3E]">
                  _
                </span>
              </span>
              <span key={`end-${blueprint.id}`} className="sw-text-reveal inline">
                {blueprint.headlineEnd}
              </span>
            </h1>

            <p
              key={`sub-${blueprint.id}`}
              className="sw-text-reveal mt-5 text-base leading-relaxed text-muted sm:text-lg"
            >
              {blueprint.subtext}
            </p>
          </div>

          {/* Dual CTAs */}
          <div
            data-sw-reveal="fade-up"
            data-sw-delay="210"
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
              className="surface-card inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold transition-all hover:border-[#C8FF3E]/60 sm:text-base"
            >
              <span>View Our Work</span>
              <ArrowDownRight className="h-4 w-4 text-[#C8FF3E]" />
            </a>
          </div>

          {/* 4 Auto-Rotating Blueprint Selector Pills with Live Progress Bars */}
          <div
            data-sw-reveal="fade-up"
            data-sw-delay="260"
            className="mt-8"
          >
            <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-widest text-muted uppercase">
              <span>Live Capabilities • Auto 15s</span>
              <span className="text-[#C8FF3E]">AUTO-SYNC</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {BLUEPRINTS.map((bp, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={bp.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`surface-card relative overflow-hidden rounded-xl px-3 py-2.5 text-left transition-all ${
                      isActive
                        ? "border-[#C8FF3E]/65 bg-[#C8FF3E]/[0.07]"
                        : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <BlueprintIcon icon={bp.icon} />
                        <span className="truncate font-display text-xs font-semibold">
                          {bp.label}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? "font-bold text-[#C8FF3E]" : "text-muted"
                        }`}
                      >
                        {bp.code}
                      </span>
                    </div>
                    <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
                      {isActive && (
                        <div
                          key={`pill-prog-${activeIdx}`}
                          className="sw-progress-fill-15s h-full w-full bg-[#C8FF3E]"
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE CODE-TO-PRODUCT ANIMATION ENGINE */}
        <div
          data-sw-reveal="scale"
          data-sw-delay="140"
          className="relative lg:col-span-7"
        >
          {/* Ambient glow behind Code-to-Product machine */}
          <div className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-br from-[#C8FF3E]/12 via-emerald-500/8 to-sky-500/10 blur-2xl" />

          <div className="relative space-y-0">
            {/* 1. LIVE ANIMATED CODE EDITOR WINDOW */}
            <div
              data-cursor="CODE"
              className="overflow-hidden rounded-2xl border border-white/12 bg-[#0c0d12] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7)]"
            >
              {/* Editor Titlebar */}
              <div className="flex items-center justify-between border-b border-white/10 bg-[#12131a] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#C8FF3E]" />
                  <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] text-slate-300">
                    <Code2 className="h-3.5 w-3.5 text-[#C8FF3E]" />
                    {blueprint.filename}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-[10px] font-semibold text-[#C8FF3E]">
                    {progressPct < 100 ? `COMPILING ${progressPct}%` : "COMPILED ✓"}
                  </span>
                  <button
                    type="button"
                    onClick={replayCurrent}
                    aria-label="Replay code animation"
                    className="flex h-6 w-6 items-center justify-center rounded-md border border-white/10 text-slate-400 transition-colors hover:border-[#C8FF3E]/60 hover:text-[#C8FF3E]"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Typing Code Area */}
              <div className="min-h-[138px] overflow-x-auto px-4 py-3.5 font-mono text-[11.5px] leading-6 sm:text-xs">
                {blueprint.lines.map((_, lineIdx) => {
                  const text = visibleLines[lineIdx] ?? "";
                  const isCurrentLine =
                    lineIdx === visibleLines.length - 1 && typedChars < totalChars;
                  return (
                    <div key={`${blueprint.id}-l-${lineIdx}`} className="flex items-start gap-3">
                      <span className="w-5 shrink-0 select-none text-right text-[10px] text-slate-600">
                        {String(lineIdx + 1).padStart(2, "0")}
                      </span>
                      <div className="whitespace-pre">
                        {renderHighlightedLine(text)}
                        {isCurrentLine && (
                          <span className="sw-caret ml-0.5 inline-block h-3.5 w-1.5 translate-y-0.5 bg-[#C8FF3E]" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Build Progress Hairline */}
              <div className="h-[2px] w-full bg-white/5">
                <div
                  className="h-full bg-[#C8FF3E] shadow-[0_0_12px_rgba(200,255,62,0.85)] transition-all duration-100"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* 2. ANIMATED SIGNAL CONDUITS (CODE -> PRODUCT ARCHITECTURE) */}
            <div className="grid grid-cols-3 px-8" aria-hidden="true">
              {[block1Lit, block2Lit, block3Lit].map((lit, idx) => (
                <div key={idx} className="relative flex h-8 items-center justify-center">
                  <div
                    className={`relative h-full w-[2px] overflow-hidden transition-colors duration-500 ${
                      lit ? "bg-[#C8FF3E]/45" : "bg-white/10"
                    }`}
                  >
                    {lit && (
                      <span
                        className="sw-pulse-beam absolute inset-x-0 top-0 h-4 bg-[#C8FF3E] shadow-[0_0_10px_#C8FF3E]"
                        style={{ animationDelay: `${idx * 220}ms` }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* 3. LIVE ASSEMBLING UI & AI ARCHITECTURE BOARD */}
            <div className="surface-card sw-spotlight rounded-2xl p-4 sm:p-5">
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-muted uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#C8FF3E]" />
                  <span>Live Product &amp; AI Architecture Output</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-all duration-500 ${
                    block3Lit
                      ? "bg-[#C8FF3E] text-[#0A0A0C]"
                      : "border border-subtle bg-white/5 text-muted"
                  }`}
                >
                  {block3Lit ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> READY
                    </>
                  ) : (
                    <>
                      <Zap className="h-3 w-3 text-[#C8FF3E]" /> BUILDING…
                    </>
                  )}
                </span>
              </div>

              {/* 3 Synchronized Architecture Blocks that light up as code types */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* Block 1: Edge / Data */}
                <div
                  key={`b1-${blueprint.id}-${block1Lit}`}
                  className={`rounded-xl border p-3.5 transition-all duration-500 ${
                    block1Lit
                      ? "sw-block-ignite border-[#C8FF3E]/55 bg-[#C8FF3E]/[0.07] opacity-100"
                      : "border-dashed border-subtle bg-white/[0.015] opacity-40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Database
                      className={`h-4 w-4 ${block1Lit ? "text-[#C8FF3E]" : "text-muted"}`}
                    />
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        block1Lit
                          ? "bg-[#C8FF3E]/20 text-[#C8FF3E]"
                          : "bg-white/5 text-muted"
                      }`}
                    >
                      {blueprint.blocks[0].badge}
                    </span>
                  </div>
                  <div className="mt-2.5 font-display text-xs font-bold">
                    {blueprint.blocks[0].title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    {blueprint.blocks[0].subtitle}
                  </div>
                </div>

                {/* Block 2: AI / Engine */}
                <div
                  key={`b2-${blueprint.id}-${block2Lit}`}
                  className={`rounded-xl border p-3.5 transition-all duration-500 ${
                    block2Lit
                      ? "sw-block-ignite border-[#C8FF3E]/55 bg-[#C8FF3E]/[0.07] opacity-100"
                      : "border-dashed border-subtle bg-white/[0.015] opacity-40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Cpu className={`h-4 w-4 ${block2Lit ? "text-[#C8FF3E]" : "text-muted"}`} />
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        block2Lit
                          ? "bg-[#C8FF3E]/20 text-[#C8FF3E]"
                          : "bg-white/5 text-muted"
                      }`}
                    >
                      {blueprint.blocks[1].badge}
                    </span>
                  </div>
                  <div className="mt-2.5 font-display text-xs font-bold">
                    {blueprint.blocks[1].title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    {blueprint.blocks[1].subtitle}
                  </div>
                </div>

                {/* Block 3: Product UI + Animated Live Bars */}
                <div
                  key={`b3-${blueprint.id}-${block3Lit}`}
                  className={`rounded-xl border p-3.5 transition-all duration-500 ${
                    block3Lit
                      ? "sw-block-ignite border-[#C8FF3E]/65 bg-[#C8FF3E]/[0.09] opacity-100"
                      : "border-dashed border-subtle bg-white/[0.015] opacity-40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-4 items-end gap-0.5">
                      {blueprint.chartBars.map((h, i) => (
                        <span
                          key={i}
                          className={`w-1 rounded-t-sm ${
                            block3Lit ? "sw-bar-grow bg-[#C8FF3E]" : "bg-white/20"
                          }`}
                          style={{
                            height: `${Math.max(25, h)}%`,
                            animationDelay: `${i * 60}ms`,
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        block3Lit
                          ? "bg-[#C8FF3E] text-[#0A0A0C]"
                          : "bg-white/5 text-muted"
                      }`}
                    >
                      {blueprint.blocks[2].badge}
                    </span>
                  </div>
                  <div className="mt-2.5 font-display text-xs font-bold">
                    {blueprint.blocks[2].title}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    {blueprint.blocks[2].subtitle}
                  </div>
                </div>
              </div>

              {/* Bottom Live Ship Status Strip */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-3 font-mono text-[11px]">
                <span className={block3Lit ? "text-[#C8FF3E]" : "text-muted"}>
                  {block3Lit ? `✓ ${blueprint.shipStatus}` : "↳ Synthesizing architecture modules…"}
                </span>
                <span className="text-[10px] text-muted">
                  Softwave Solutions • {blueprint.code}/04
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-WIDTH INTERACTIVE ANIMATED SOFTWAVE SOLUTIONS STUDIO POSTER */}
      <div
        data-sw-reveal="scale"
        data-sw-delay="120"
        onMouseMove={handlePosterMove}
        onMouseLeave={resetPosterTilt}
        style={{ perspective: "1400px" }}
      >
        <div
          data-cursor="EXPLORE"
          style={{
            transform: `rotateX(${posterTilt.rx}deg) rotateY(${posterTilt.ry}deg)`,
            transition: "transform 0.3s ease-out",
          }}
          className="surface-card sw-spotlight relative overflow-hidden rounded-3xl p-2.5 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.65)] sm:p-3.5"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#040e26]">
            <Image
              src="/images/cover-softwave.png"
              alt="Softwave Solutions — Mobile Apps, Web Development, Backend & API, Cloud, ML & Deep Learning, AI Solutions, Agentic AI & Maintenance"
              fill
              sizes="(max-width: 1280px) 100vw, 1240px"
              className="object-contain transition-transform duration-700"
              priority
            />

            {/* Synchronized Glowing Spotlight Target Rings directly over the active poster icons (8s cycle) */}
            {posterBlueprint.posterTargets.map((target) => (
              <div
                key={`${posterBlueprint.id}-${target.label}`}
                aria-hidden="true"
                style={{ left: target.left, top: target.top }}
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <span className="absolute -inset-6 animate-ping rounded-full bg-[#C8FF3E]/20 [animation-duration:2.2s]" />
                <span className="relative block h-14 w-14 rounded-2xl border border-[#C8FF3E]/80 bg-[#C8FF3E]/10 shadow-[0_0_28px_rgba(200,255,62,0.55)] backdrop-blur-[1px] sm:h-20 sm:w-20 md:h-24 md:w-24" />
              </div>
            ))}

            {/* Soft kinetic cyber-lime scanline beam */}
            <div
              aria-hidden="true"
              className="sw-scanline pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-[#C8FF3E]/12 to-transparent"
            />

            {/* Bottom Synchronized Live HUD Overlay inside Poster (8s independent cycle) */}
            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/12 bg-[#070b16]/80 px-3.5 py-2.5 backdrop-blur-md sm:inset-x-5 sm:bottom-4 sm:px-4">
              <div key={`poster-hud-${posterBlueprint.id}`} className="sw-text-reveal flex items-center gap-2.5">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#C8FF3E] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#C8FF3E]" />
                </span>
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#C8FF3E] uppercase sm:text-xs">
                  {posterBlueprint.code} • {posterBlueprint.label}
                </span>
                <span className="hidden text-xs text-slate-300 md:inline">
                  — {posterBlueprint.posterTargets.map((t) => t.label).join(" + ")}
                </span>
              </div>

              {/* Interactive 4-Dot Poster Rotation Controls (8s fill) */}
              <div className="ml-auto flex items-center gap-1.5" role="tablist" aria-label="Poster capability spotlight">
                {BLUEPRINTS.map((bp, idx) => {
                  const isActive = idx === posterIdx;
                  return (
                    <button
                      key={`poster-dot-${bp.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Highlight ${bp.label} on poster`}
                      onClick={() => setPosterIdx(idx)}
                      className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                        isActive ? "w-8 bg-white/20" : "w-2 bg-white/30 hover:bg-[#C8FF3E]/70"
                      }`}
                    >
                      {isActive && (
                        <span
                          key={`poster-prog-${posterIdx}`}
                          className="sw-progress-fill-8s absolute inset-0 rounded-full bg-[#C8FF3E]"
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
