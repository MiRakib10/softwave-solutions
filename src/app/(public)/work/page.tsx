import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getPublishedCaseStudies } from "@/lib/services/public-data";
import { CATEGORIES, CATEGORY_LABELS, type CaseCategory } from "@/lib/db/constants";

export const metadata: Metadata = {
  title: "Case Studies",
  description:
    "Explore Softwave Solutions's published engineering case studies across Web & SaaS, Mobile, AI/ML, and Cloud.",
};

export default async function WorkPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const allStudies = await getPublishedCaseStudies();

  // Only render category filter pills with >= 1 published case study (FR-3.1)
  const counts = new Map<CaseCategory, number>();
  for (const s of allStudies) {
    counts.set(s.category, (counts.get(s.category) ?? 0) + 1);
  }
  const availableCategories = CATEGORIES.filter((cat) => (counts.get(cat) ?? 0) > 0);

  const activeCategory =
    category && availableCategories.includes(category as CaseCategory)
      ? (category as CaseCategory)
      : null;

  const filtered = activeCategory
    ? allStudies.filter((s) => s.category === activeCategory)
    : allStudies;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold tracking-widest text-[#0ea5e9] uppercase">Portfolio</p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#040e26] sm:text-5xl">
          Case Studies
        </h1>
        <p className="mt-4 text-base text-slate-600">
          Dedicated engineering breakdowns—real challenges, architectural decisions, and measurable
          outcomes.
        </p>
      </div>

      {availableCategories.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2" role="navigation" aria-label="Category filters">
          <Link
            href="/work"
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              !activeCategory
                ? "bg-[#040e26] text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#040e26]"
            }`}
          >
            All ({allStudies.length})
          </Link>
          {availableCategories.map((cat) => (
            <Link
              key={cat}
              href={`/work?category=${cat}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                activeCategory === cat
                  ? "bg-[#040e26] text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-[#040e26]"
              }`}
            >
              {CATEGORY_LABELS[cat]} ({counts.get(cat)})
            </Link>
          ))}
        </div>
      )}

      <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((study) => (
          <Link
            key={study.id}
            href={`/work/${study.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:border-[#040e26]"
          >
            <div
              className={`relative flex h-48 flex-col justify-between p-5 text-white ${
                study.coverImageUrl ? "bg-[#040e26]" : study.coverPreset || "preset-navy"
              }`}
            >
              {study.coverImageUrl && (
                <Image
                  src={study.coverImageUrl}
                  alt={study.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover opacity-55 transition group-hover:scale-105"
                />
              )}
              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="rounded-full bg-white/15 px-2.5 py-1 font-medium backdrop-blur">
                  {CATEGORY_LABELS[study.category]}
                </span>
                <span className="font-mono text-white/80">{study.year}</span>
              </div>
              {study.headlineMetric && (
                <p className="relative z-10 font-display text-lg font-bold text-[#00e5b4]">
                  {study.headlineMetric}
                </p>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h2 className="font-display text-xl font-bold text-[#040e26] group-hover:text-[#0ea5e9]">
                  {study.title}
                </h2>
                {study.clientName && (
                  <p className="mt-1 text-xs font-medium text-slate-500">{study.clientName}</p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{study.summary}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-[#040e26]">
                <span>Read full breakdown</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
