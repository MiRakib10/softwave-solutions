import type { Metadata } from "next";
import { getPublicSiteSettings, getPublishedJobs } from "@/lib/services/public-data";
import { CareersInteractive } from "@/components/public/CareersInteractive";

export const metadata: Metadata = {
  title: "Careers — Softwave Solutions",
  description:
    "Join Softwave Solutions. Explore open roles in Full-Stack Engineering, AI & Agentic Systems, Mobile Apps, Cloud, and Digital Marketing.",
};

export default async function CareersPage() {
  const [settings, jobs] = await Promise.all([getPublicSiteSettings(), getPublishedJobs()]);

  return <CareersInteractive jobs={jobs} contactEmail={settings.email} />;
}
