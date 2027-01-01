import {
  getPublicSiteSettings,
  getPublishedCaseStudies,
  getPublishedIndustries,
  getPublishedServices,
} from "@/lib/services/public-data";
import { HomeInteractive } from "@/components/public/HomeInteractive";

export default async function HomePage() {
  const [settings, services, caseStudies, industries] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
    getPublishedCaseStudies(),
    getPublishedIndustries(),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://softwavesolution.com",
    email: settings.email,
    sameAs: Object.values(settings.socialLinks).filter(Boolean),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />
      <HomeInteractive
        settings={settings}
        services={services}
        caseStudies={caseStudies}
        industries={industries}
      />
    </>
  );
}
