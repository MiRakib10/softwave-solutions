import type { Metadata } from "next";
import { getPublicSiteSettings, getPublishedServices } from "@/lib/services/public-data";
import { BookingClient } from "@/components/public/BookingClient";

export const metadata: Metadata = {
  title: "Book a Discovery Call",
  description:
    "Scope your SaaS, mobile, or AI engineering project with Softwave Solutions in your local timezone.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; model?: string }>;
}) {
  const { service, model } = await searchParams;
  const [settings, services] = await Promise.all([
    getPublicSiteSettings(),
    getPublishedServices(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold tracking-widest text-[#0ea5e9] uppercase">
          Start a Conversation
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-[#040e26]">
          Book a Discovery Call
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          Share a brief overview first so our engineers arrive prepared, then pick a convenient
          slot in your local timezone ({settings.workingHoursLabel}).
        </p>
      </div>

      <BookingClient
        services={services}
        initialServiceSlug={service}
        initialModel={model}
      />
    </div>
  );
}
