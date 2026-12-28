import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import { getPublishedCaseStudies, getPublishedServices } from "@/lib/services/public-data";
import { SafeMarkdown } from "@/components/public/SafeMarkdown";
import { PriceBadge } from "@/components/public/PriceBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const services = await getPublishedServices();
  const service = services.find((s) => s.slug === slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.shortDesc,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [services, caseStudies] = await Promise.all([
    getPublishedServices(),
    getPublishedCaseStudies(),
  ]);
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();

  const related = caseStudies.filter((c) => c.serviceId === service.id);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.shortDesc,
    provider: {
      "@type": "Organization",
      name: "Softwave Solutions",
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#040e26]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Services
      </Link>

      <div className="mt-6 flex flex-col justify-between gap-6 border-b border-slate-200 pb-8 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#040e26]">
            {service.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">{service.shortDesc}</p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          <span className="rounded-full bg-[#040e26] px-4 py-1.5 text-sm font-semibold text-[#00e5b4]">
            <PriceBadge usd={service.startingPriceUsd} bdt={service.startingPriceBdt} />
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {service.minWeeks}–{service.maxWeeks} weeks
          </span>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SafeMarkdown content={service.fullDesc} />
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-display text-sm font-bold tracking-wider text-[#040e26] uppercase">
              Deliverables
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {service.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-500 uppercase">Tech Stack</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {service.stack.map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href={`/book?service=${service.slug}`}
              className="mt-6 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#040e26] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0ea5e9]"
            >
              Book Discovery Call <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-slate-200 pt-12">
          <h2 className="font-display text-2xl font-bold text-[#040e26]">Related Case Studies</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {related.map((study) => (
              <Link
                key={study.id}
                href={`/work/${study.slug}`}
                className="rounded-2xl border border-slate-200 p-6 transition hover:border-[#040e26]"
              >
                <p className="text-xs font-semibold text-[#0ea5e9]">{study.headlineMetric}</p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#040e26]">
                  {study.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{study.summary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
