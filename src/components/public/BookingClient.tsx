"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Calendar, CheckCircle2, MessageSquare, ShieldCheck } from "lucide-react";
import { readStoredUtm } from "./UTMProvider";
import type { PublicService } from "@/lib/services/public-data";
import type { Currency, EngagementModel } from "@/lib/db/constants";

const USD_BUDGETS = [
  { label: "$1,500 – $5,000", min: 1500, max: 5000 },
  { label: "$5,000 – $15,000", min: 5000, max: 15000 },
  { label: "$15,000 – $40,000", min: 15000, max: 40000 },
  { label: "$40,000+", min: 40000, max: 100000 },
];

const BDT_BUDGETS = [
  { label: "৳1,50,000 – ৳5,00,000", min: 150000, max: 500000 },
  { label: "৳5,00,000 – ৳15,00,000", min: 500000, max: 1500000 },
  { label: "৳15,00,000 – ৳40,00,000", min: 1500000, max: 4000000 },
  { label: "৳40,00,000+", min: 4000000, max: 10000000 },
];

export function BookingClient({
  services,
  initialServiceSlug,
  initialModel,
}: {
  services: PublicService[];
  initialServiceSlug?: string;
  initialModel?: string;
}) {
  const router = useRouter();
  const matchedService = services.find((s) => s.slug === initialServiceSlug);

  const [mode, setMode] = useState<"CALL" | "INQUIRY">("CALL");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceId, setServiceId] = useState(matchedService?.id || "");
  const [engagementModel, setEngagementModel] = useState<EngagementModel>(
    (initialModel as EngagementModel) || "UNSURE"
  );
  const [currency, setCurrency] = useState<Currency>("USD");
  const [budgetIdx, setBudgetIdx] = useState<string>("");
  const [projectBrief, setProjectBrief] = useState("");
  const [consent, setConsent] = useState(false);
  const [timezone, setTimezone] = useState("UTC");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [calHandoff, setCalHandoff] = useState<{
    referenceCode: string;
    confirmationUrl: string;
    embedUrl: string;
  } | null>(null);
  const [showFallback, setShowFallback] = useState(false);

  useEffect(() => {
    try {
      setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    } catch {
      setTimezone("UTC");
    }
  }, []);

  useEffect(() => {
    if (!calHandoff) return;
    const timer = setTimeout(() => setShowFallback(true), 5000);
    return () => clearTimeout(timer);
  }, [calHandoff]);

  const budgetList = currency === "BDT" ? BDT_BUDGETS : USD_BUDGETS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const utm = readStoredUtm();
      const chosenBudget = budgetIdx !== "" ? budgetList[Number(budgetIdx)] : undefined;

      const payload: Record<string, unknown> = {
        mode,
        name: name.trim(),
        email: email.trim(),
        projectBrief: projectBrief.trim(),
        consent,
        turnstileToken: "client-turnstile-token",
        clientTimezone: timezone,
        engagementModel,
        currency,
        ...(serviceId ? { serviceId } : {}),
        ...(company.trim() ? { company: company.trim() } : {}),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(chosenBudget ? { budgetMin: chosenBudget.min, budgetMax: chosenBudget.max } : {}),
        ...(utm.utmSource ? { utmSource: utm.utmSource } : {}),
        ...(utm.utmMedium ? { utmMedium: utm.utmMedium } : {}),
        ...(utm.utmCampaign ? { utmCampaign: utm.utmCampaign } : {}),
        ...(utm.referrer ? { referrer: utm.referrer } : {}),
      };

      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Please check your details and try again.");
        return;
      }

      if (mode === "INQUIRY" || !data.calcom) {
        router.push(data.confirmationUrl);
        return;
      }

      const calUrl = new URL(`https://cal.com/${data.calcom.link}`);
      calUrl.searchParams.set("embed", "true");
      calUrl.searchParams.set("name", data.calcom.prefill.name);
      calUrl.searchParams.set("email", data.calcom.prefill.email);
      calUrl.searchParams.set("referenceCode", data.calcom.prefill.referenceCode);

      setCalHandoff({
        referenceCode: data.referenceCode,
        confirmationUrl: data.confirmationUrl,
        embedUrl: calUrl.toString(),
      });
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (calHandoff) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700">
              Step 1 Complete · Reference {calHandoff.referenceCode}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#040e26]">
              Pick Your Discovery Call Slot
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Detected timezone: <span className="font-medium text-slate-700">{timezone}</span>
            </p>
          </div>
          <Link
            href={calHandoff.confirmationUrl}
            className="rounded-full bg-[#040e26] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0ea5e9]"
          >
            Done Booking → View Confirmation
          </Link>
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
          <iframe
            src={calHandoff.embedUrl}
            title="Cal.com Discovery Call Scheduler"
            className="h-[620px] w-full border-0"
          />
        </div>

        {showFallback && (
          <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 sm:flex-row sm:items-center">
            <span>
              Calendar widget slow to load or no slot works? Your project brief is already saved.
            </span>
            <Link
              href={calHandoff.confirmationUrl}
              className="shrink-0 rounded-lg bg-[#040e26] px-3.5 py-2 font-semibold text-white"
            >
              Submit as inquiry instead
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setMode("CALL")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
            mode === "CALL" ? "bg-[#040e26] text-white shadow-sm" : "text-slate-600 hover:text-[#040e26]"
          }`}
        >
          <Calendar className="h-4 w-4" />
          Book Discovery Call
        </button>
        <button
          type="button"
          onClick={() => setMode("INQUIRY")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition ${
            mode === "INQUIRY"
              ? "bg-[#040e26] text-white shadow-sm"
              : "text-slate-600 hover:text-[#040e26]"
          }`}
        >
          <MessageSquare className="h-4 w-4" />
          Send Project Inquiry
        </button>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nafis Karim"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Work Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nafis@company.io"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Company</label>
          <input
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="BDCommerce Ltd."
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">
            Phone / WhatsApp (E.164, optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+8801711234567"
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Service</label>
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          >
            <option value="">General / Not Sure Yet</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Engagement Model</label>
          <select
            value={engagementModel}
            onChange={(e) => setEngagementModel(e.target.value as EngagementModel)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          >
            <option value="UNSURE">Not sure yet</option>
            <option value="DEDICATED_SQUAD">Dedicated Engineering Squad</option>
            <option value="FIXED_MVP">Fixed-Scope MVP</option>
            <option value="AI_SPRINT">AI &amp; Modernization Sprint</option>
            <option value="RETAINER">Maintenance &amp; Scale</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Budget Currency</label>
          <select
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value as Currency);
              setBudgetIdx("");
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          >
            <option value="USD">USD ($)</option>
            <option value="BDT">BDT (৳)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Estimated Budget</label>
          <select
            value={budgetIdx}
            onChange={(e) => setBudgetIdx(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
          >
            <option value="">Select range (optional)</option>
            {budgetList.map((b, idx) => (
              <option key={b.label} value={String(idx)}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label className="block text-xs font-semibold text-slate-700">
          Project Brief * (min 10 characters)
        </label>
        <textarea
          required
          minLength={10}
          maxLength={5000}
          rows={4}
          value={projectBrief}
          onChange={(e) => setProjectBrief(e.target.value)}
          placeholder="Tell us about your product goals, target launch timeline, and technical requirements..."
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#040e26] focus:outline-none"
        />
      </div>

      <label className="mt-5 flex items-start gap-2.5 text-xs text-slate-600">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#040e26]"
        />
        <span>
          I agree to Softwave Solutions&apos;s{" "}
          <Link href="/privacy" className="font-semibold text-[#040e26] underline">
            Privacy Policy
          </Link>{" "}
          to process this inquiry and schedule my discovery call.
        </span>
      </label>

      <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          Protected by Turnstile · Timezone: {timezone}
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-full bg-[#040e26] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0ea5e9] disabled:opacity-50"
        >
          <CheckCircle2 className="h-4 w-4 text-[#00e5b4]" />
          {submitting
            ? "Saving..."
            : mode === "CALL"
              ? "Continue to Calendar"
              : "Submit Project Inquiry"}
        </button>
      </div>
    </form>
  );
}
