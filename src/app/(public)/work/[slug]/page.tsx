import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublishedCaseStudies, getPublishedServices } from "@/lib/services/public-data";
import { CATEGORY_LABELS } from "@/lib/db/constants";
import { SafeMarkdown } from "@/components/public/SafeMarkdown";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const studies = await getPublishedCaseStudies();
  const study = studies.find((c) => c.slug === slug);
  if (!study) return { title: "Case Study Not Found" };

  return {
    title: study.seoTitle || study.title,
    description: study.seoDescription || study.summary,
    openGraph: {
      title: study.seoTitle || study.title,
      description: study.seoDescription || study.summary,
      type: "article",
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [studies, services] = await Promise.all([
    getPublishedCaseStudies(),
    getPublishedServices(),
  ]);
  const study = studies.find((c) => c.slug === slug);
  if (!study) notFound();

  const relatedService = services.find((s) => s.id === study.serviceId);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: study.title,
    headline: study.headlineMetric || study.title,
    description: study.summary,
    datePublished: study.publishedAt,
    creator: { "@type": "Organization", name: "Softwave Solutions" },
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/work"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#040e26]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All Case Studies
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
          <span className="rounded-full bg-[#040e26] px-3 py-1 text-[#00e5b4]">
            {CATEGORY_LABELS[study.category]}
          </span>
          <span className="text-slate-500">{study.year}</span>
          {study.clientName && <span className="text-slate-500">· {study.clientName}</span>}
        </div>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-[#040e26] sm:text-5xl">
          {study.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600">{study.summary}</p>
      </header>

      <div
        className={`relative mt-8 flex h-64 items-end overflow-hidden rounded-2xl p-8 text-white sm:h-80 ${
          study.coverImageUrl ? "bg-[#040e26]" : study.coverPreset || "preset-navy"
        }`}
      >
        {study.coverImageUrl && (
          <Image
            src={study.coverImageUrl}
            alt={study.title}
            fill
            sizes="(max-width: 1024px) 100vw, 900px"
            className="object-cover opacity-65"
            priority
          />
        )}
        {study.headlineMetric && (
          <div className="relative z-10 rounded-xl bg-[#040e26]/80 px-5 py-3 backdrop-blur">
            <p className="text-[11px] font-semibold tracking-wider text-slate-300 uppercase">
              Key Outcome
            </p>
            <p className="font-display text-2xl font-bold text-[#00e5b4]">{study.headlineMetric}</p>
          </div>
        )}
      </div>

      <div className="mt-12 space-y-10">
        {study.challenge && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#040e26]">The Challenge</h2>
            <div className="mt-3">
              <SafeMarkdown content={study.challenge} />
            </div>
          </section>
        )}

        {study.solution && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#040e26]">
              Architecture &amp; Solution
            </h2>
            <div className="mt-3">
              <SafeMarkdown content={study.solution} />
            </div>
          </section>
        )}

        {study.impact && (
          <section>
            <h2 className="font-display text-2xl font-bold text-[#040e26]">Measured Impact</h2>
            <div className="mt-3">
              <SafeMarkdown content={study.impact} />
            </div>
          </section>
        )}

        {study.stack.length > 0 && (
          <section className="border-t border-slate-200 pt-8">
            <h2 className="font-display text-sm font-bold tracking-wider text-slate-500 uppercase">
              Technology Stack
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {study.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#040e26]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#040e26] p-8 text-white sm:flex-row sm:items-center">
        <div>
          <h3 className="font-display text-xl font-bold">Building something similar?</h3>
          <p className="mt-1 text-sm text-slate-300">
            Let&apos;s scope your architecture, timeline, and budget on a discovery call.
          </p>
        </div>
        <Link
          href={relatedService ? `/book?service=${relatedService.slug}` : "/book"}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#00e5b4] px-6 py-3 text-sm font-semibold text-[#040e26] transition hover:bg-white"
        >
          Build Something Similar <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
