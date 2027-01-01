import {
  getPublicSiteSettings,
  getPublishedCaseStudies,
  getPublishedFaqs,
  getPublishedIndustries,
  getPublishedServices,
} from "@/lib/services/public-data";
import { HomeInteractive } from "@/components/public/HomeInteractive";

export default async function HomePage() {
  const [settings, services, caseStudies, industries, faqs] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
    getPublishedCaseStudies(),
    getPublishedIndustries(),
    getPublishedFaqs(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://softwavesolution.com",
    email: settings.email,
    sameAs: Object.values(settings.socialLinks).filter(Boolean),
  };

  const faqJsonLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: f.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}
      <HomeInteractive
        settings={settings}
        services={services}
        caseStudies={caseStudies}
        industries={industries}
        faqs={faqs}
      />
    </>
  );
}
