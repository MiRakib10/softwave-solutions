import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Compass,
  Cpu,
  Eye,
  HeartHandshake,
  Linkedin,
  Mail,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { getPublishedTeamMembers } from "@/lib/services/public-data";

export const metadata: Metadata = {
  title: "About Us — Softwave Solutions",
  description:
    "Meet the Softwave Solutions team, and discover our Mission, Vision, and Core Values powering SaaS, Mobile, AI & Agentic Systems, and Digital Growth.",
};

const CORE_VALUES = [
  {
    num: "01",
    title: "Engineering Rigor",
    description:
      "We treat architecture, type safety, security, and observability as non-negotiable foundations—never afterthoughts.",
    icon: ShieldCheck,
  },
  {
    num: "02",
    title: "AI-First Pragmatism",
    description:
      "We deploy Machine Learning, Deep Learning, and Agentic AI where they create real speed, accuracy, and ROI—not hype.",
    icon: Cpu,
  },
  {
    num: "03",
    title: "Radical Transparency",
    description:
      "Clear weekly sprints, honest estimates, direct access to the engineers building your product, and zero hidden surprises.",
    icon: HeartHandshake,
  },
  {
    num: "04",
    title: "Velocity With Craft",
    description:
      "We ship investor-ready MVPs and production features rapidly without sacrificing visual polish or long-term maintainability.",
    icon: Zap,
  },
  {
    num: "05",
    title: "Ownership Mindset",
    description:
      "We think like co-founders—challenging assumptions, spotting bottlenecks early, and optimizing for measurable business outcomes.",
    icon: Rocket,
  },
  {
    num: "06",
    title: "Continuous Evolution",
    description:
      "Technology shifts fast. Our studio constantly benchmarks modern frameworks, cloud patterns, and AI tooling to keep clients ahead.",
    icon: Sparkles,
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SW";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default async function AboutPage() {
  const team = await getPublishedTeamMembers();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* HERO INTRO */}
      <div className="max-w-3xl">
        <div className="surface-card mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs">
          <span className="h-2 w-2 rounded-full bg-[#18E0C0]" />
          <span className="text-muted">About Softwave Solutions • Dhaka &amp; Global</span>
        </div>

        <h1 className="font-display text-4xl leading-[1.02] font-bold tracking-tight sm:text-6xl">
          Engineers, AI builders &amp;{" "}
          <span className="sw-gradient-text bg-gradient-to-r from-[#18E0C0] to-[#22B8F6] bg-clip-text text-transparent">
            product thinkers
          </span>{" "}
          obsessed with scale.
        </h1>

        <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
          Softwave Solutions is a full-cycle software engineering and applied AI studio partnering
          with ambitious founders and enterprises worldwide to design, build, and grow digital
          products that last.
        </p>

        {/* Quick Section Navigation Pills */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <a
            href="#team"
            className="surface-card inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors hover:border-[#18E0C0]/60"
          >
            <Users className="h-3.5 w-3.5 text-[#18E0C0]" /> 01. Our Team
          </a>
          <a
            href="#mission-vision"
            className="surface-card inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors hover:border-[#18E0C0]/60"
          >
            <Compass className="h-3.5 w-3.5 text-[#22B8F6]" /> 02. Mission &amp; Vision
          </a>
          <a
            href="#values"
            className="surface-card inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-semibold transition-colors hover:border-[#18E0C0]/60"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#18E0C0]" /> 03. Core Values
          </a>
        </div>
      </div>

      {/* SECTION 1: OUR TEAM */}
      <section id="team" className="scroll-mt-24 border-t border-subtle pt-16 pb-20 sm:pt-20 sm:pb-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
              // 01 • The People Behind The Code
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Our Team
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Senior architects, full-stack engineers, AI researchers, and growth specialists working
            together as one integrated studio.
          </p>
        </div>

        {team.length === 0 ? (
          <div className="surface-card mt-10 rounded-3xl p-10 text-center sm:p-12">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#18E0C0]/12 text-[#18E0C0]">
              <Users className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl font-bold">Meet the Softwave Studio Team</h3>
            <p className="mx-auto mt-2.5 max-w-lg text-sm leading-relaxed text-muted">
              Our team profiles are being updated right now. Ready to collaborate directly with our
              engineering leads? Book a discovery call or explore our open roles.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/#book"
                className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
              >
                Book a Call <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/careers"
                className="surface-card inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold hover:border-[#18E0C0]/60"
              >
                Explore Careers
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((member) => (
              <article
                key={member.id}
                className="surface-card sw-spotlight group flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="always-dark relative aspect-[4/3] w-full overflow-hidden bg-[#061829]">
                  {member.photoUrl ? (
                    <Image
                      src={member.photoUrl}
                      alt={`${member.name} — ${member.role}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                      className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="cover-cyber-lime flex h-full w-full items-center justify-center">
                      <span className="flex h-20 w-20 items-center justify-center rounded-3xl border border-[#18E0C0]/40 bg-[#040e26]/80 font-display text-2xl font-bold text-[#18E0C0] shadow-[0_0_30px_rgba(24,224,192,0.25)]">
                        {getInitials(member.name)}
                      </span>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040e26]/85 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 rounded-full border border-[#18E0C0]/40 bg-[#040e26]/80 px-3 py-1 font-mono text-[10px] font-semibold text-[#18E0C0] backdrop-blur-sm">
                    {member.department}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-display text-xl font-bold tracking-tight">{member.name}</h3>
                    <p className="mt-1 font-mono text-xs font-medium text-[#18E0C0]">
                      {member.role}
                    </p>
                    {member.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">{member.bio}</p>
                    )}
                  </div>

                  {(member.linkedinUrl || member.email) && (
                    <div className="mt-5 flex items-center gap-2.5 border-t border-subtle pt-4">
                      {member.linkedinUrl && (
                        <a
                          href={member.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--chip-bg)] px-3 py-1 font-mono text-[11px] font-medium transition-colors hover:text-[#18E0C0]"
                        >
                          <Linkedin className="h-3.5 w-3.5 text-[#22B8F6]" /> LinkedIn
                        </a>
                      )}
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--chip-bg)] px-3 py-1 font-mono text-[11px] font-medium transition-colors hover:text-[#18E0C0]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#18E0C0]" /> Email
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: OUR MISSION & VISION */}
      <section
        id="mission-vision"
        className="scroll-mt-24 border-t border-subtle py-20 sm:py-24"
      >
        <div className="max-w-3xl">
          <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
            // 02 • Purpose &amp; Direction
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
            Our Mission &amp; Vision
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Mission Card */}
          <div className="surface-card sw-spotlight relative overflow-hidden rounded-3xl p-8 sm:p-10">
            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#18E0C0]/12 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-[#18E0C0]/35 bg-[#18E0C0]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#18E0C0] uppercase">
                  Our Mission
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#18E0C0]/12 text-[#18E0C0]">
                  <Target className="h-5 w-5" />
                </div>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Turn bold ideas into resilient, scalable software &amp; AI systems.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                We exist to help startups and growing enterprises ship production-grade SaaS
                platforms, mobile applications, autonomous Agentic AI workflows, and high-impact
                digital marketing funnels—combining senior engineering rigor with transparent agile
                execution so every sprint drives measurable growth.
              </p>
            </div>
          </div>

          {/* Vision Card */}
          <div className="surface-card sw-spotlight relative overflow-hidden rounded-3xl p-8 sm:p-10">
            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#22B8F6]/14 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-[#22B8F6]/35 bg-[#22B8F6]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#22B8F6] uppercase">
                  Our Vision
                </span>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#22B8F6]/12 text-[#22B8F6]">
                  <Eye className="h-5 w-5" />
                </div>
              </div>
              <h3 className="mt-6 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                Be the most trusted global software &amp; applied AI studio built from Bangladesh.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                We envision a world where teams anywhere on earth can partner seamlessly with
                world-class engineers in Dhaka to build intelligent, dependable products—setting a
                new benchmark for engineering quality, explainable AI adoption, and long-term client
                trust.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR CORE VALUES */}
      <section id="values" className="scroll-mt-24 border-t border-subtle pt-20 sm:pt-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs tracking-[0.2em] text-[#18E0C0] uppercase">
              // 03 • Principles We Live By
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl">
              Our Core Values
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Six operating principles that guide every architecture review, line of code, design
            decision, and client conversation.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CORE_VALUES.map((val) => {
            const Icon = val.icon;
            return (
              <div
                key={val.num}
                className="surface-card sw-spotlight rounded-3xl p-6 sm:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#18E0C0]">{val.num}</span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#18E0C0]/10 text-[#18E0C0]">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight">{val.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{val.description}</p>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="surface-card mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl p-7 sm:flex-row sm:items-center sm:p-10">
          <div>
            <span className="font-mono text-xs tracking-widest text-[#18E0C0] uppercase">
              // Work With Softwave Solutions
            </span>
            <h3 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
              Ready to build your next product with our team?
            </h3>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/#book"
              className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Book Free Consultation <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/careers"
              className="surface-card inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold hover:border-[#18E0C0]/60"
            >
              Join Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
