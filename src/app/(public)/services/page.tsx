import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { getPublishedServices } from "@/lib/services/public-data";
import { PriceBadge } from "@/components/public/PriceBadge";

export const metadata: Metadata = {
  title: "Engineering Services",
  description:
    "Explore Softwave Solutions's B2B engineering capabilities: Web & SaaS, Mobile Apps, AI & ML, and Backend & Cloud.",
};

export default async function ServicesPage() {
  const services = await getPublishedServices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-widest text-[#0ea5e9] uppercase">
          Capabilities &amp; Scope
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#040e26] sm:text-5xl">
          Engineering Services
        </h1>
        <p className="mt-4 text-base text-slate-600">
          Transparent starting ranges in USD and BDT, senior engineering ownership, and weekly
          production milestones.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {services.map((s) => (
          <article
            key={s.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#040e26]">
                  <Link href={`/services/${s.slug}`} className="hover:text-[#0ea5e9]">
                    {s.title}
                  </Link>
                </h2>
                <span className="rounded-full bg-[#040e26] px-3 py-1 text-xs font-semibold text-[#00e5b4]">
                  <PriceBadge usd={s.startingPriceUsd} bdt={s.startingPriceBdt} />
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{s.shortDesc}</p>

              {s.deliverables.length > 0 && (
                <ul className="mt-5 space-y-2 text-sm text-slate-700">
                  {s.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 flex flex-wrap gap-1.5">
                {s.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Clock className="h-4 w-4" />
                {s.minWeeks}–{s.maxWeeks} weeks typical
              </span>
              <div className="flex items-center gap-3">
                <Link
                  href={`/services/${s.slug}`}
                  className="text-xs font-semibold text-slate-600 hover:text-[#040e26]"
                >
                  Full details
                </Link>
                <Link
                  href={`/book?service=${s.slug}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#040e26] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0ea5e9]"
                >
                  Scope Project <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
