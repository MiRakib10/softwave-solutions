import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Softwave Solutions collects, uses, and protects inquiry and booking data.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#040e26]">Privacy Policy</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 27, 2026</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-slate-700">
        <p>
          Softwave Solutions collects only the information you voluntarily submit through our
          discovery call intake form or live chat drawer (name, email, optional company/phone,
          project brief, and timezone).
        </p>
        <p>
          We use privacy-friendly, cookie-less web analytics and store first-touch campaign
          attribution strictly in your browser&apos;s temporary <code>sessionStorage</code>. We do
          not sell or rent your data to third parties.
        </p>
        <p>
          To request deletion or anonymization of your inquiry records under GDPR or applicable
          data protection laws, email{" "}
          <a href="mailto:hello@softwavesolution.com" className="font-semibold text-[#0ea5e9]">
            hello@softwavesolution.com
          </a>
          .
        </p>
      </div>
    </div>
  );
}
