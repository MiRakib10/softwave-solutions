import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing the use of the Softwave Solutions website and discovery booking.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-[#040e26]">Terms of Service</h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 27, 2026</p>
      <div className="mt-8 space-y-5 text-sm leading-relaxed text-slate-700">
        <p>
          Submitting a project inquiry or scheduling a discovery call through Softwave Solutions does
          not create a binding commercial contract. All engineering engagements are governed by a
          mutually signed Master Services Agreement (MSA) and Statement of Work (SOW).
        </p>
        <p>
          Starting prices listed on this website are indicative estimates in USD and BDT and are
          finalized after technical scoping.
        </p>
      </div>
    </div>
  );
}
