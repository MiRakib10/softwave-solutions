import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Calendar, MessageCircle } from "lucide-react";
import { verifyConfirmationToken } from "@/lib/security/tokens";
import { connectDB } from "@/lib/db/mongoose";
import { Lead, Meeting, Service } from "@/lib/db/models";
import { getPublicSiteSettings } from "@/lib/services/public-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking Confirmation",
  robots: { index: false, follow: false },
};

export default async function ConfirmedPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { code } = await params;
  const { token } = await searchParams;

  const valid = token ? verifyConfirmationToken(code, token) : false;

  if (!valid) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-[#040e26]">
          This confirmation link is not valid.
        </h1>
        <p className="mt-3 text-sm text-slate-600">
          The link may have expired or been altered. Please check your email receipt or start a new
          inquiry.
        </p>
        <Link
          href="/book"
          className="mt-6 inline-block rounded-full bg-[#040e26] px-6 py-2.5 text-sm font-semibold text-white"
        >
          Back to Booking
        </Link>
      </div>
    );
  }

  const settings = await getPublicSiteSettings();
  let firstName = "there";
  let serviceTitle: string | undefined;
  let meeting: { startsAt?: Date; meetingUrl?: string; status?: string } | null = null;

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const lead = await Lead.findOne({ referenceCode: code }).lean<{
        _id: unknown;
        name: string;
        serviceId?: unknown;
      }>();
      if (lead) {
        firstName = lead.name.split(" ")[0] || "there";
        if (lead.serviceId) {
          const svc = await Service.findById(lead.serviceId).lean<{ title?: string }>();
          serviceTitle = svc?.title;
        }
        meeting = await Meeting.findOne({ leadId: lead._id, status: "CONFIRMED" })
          .sort({ startsAt: -1 })
          .lean<{ startsAt?: Date; meetingUrl?: string; status?: string }>();
      }
    } catch {
      // show generic confirmation without PII
    }
  }

  const whatsappLink = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello Softwave Solutions! Following up on reference ${code}.`
  )}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#040e26]">
          Thank you, {firstName}.
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your request has been logged under reference{" "}
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono font-semibold text-[#040e26]">
            {code}
          </span>
          .
        </p>

        <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm">
          {serviceTitle && (
            <p>
              <span className="font-semibold text-[#040e26]">Service:</span> {serviceTitle}
            </p>
          )}
          {meeting?.startsAt ? (
            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-[#0ea5e9]" />
              <div>
                <p className="font-semibold text-[#040e26]">Discovery Call Confirmed</p>
                <p className="text-xs text-slate-600">
                  {new Date(meeting.startsAt).toUTCString()}
                </p>
                {meeting.meetingUrl && (
                  <a
                    href={meeting.meetingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-[#0ea5e9] underline"
                  >
                    Open Google Meet Link
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              We have sent a confirmation receipt to your email. If you booked a time slot on
              Cal.com, your calendar invite and Google Meet link arrive directly from Cal.com.
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          {settings.showWhatsappWidget && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#040e26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0ea5e9]"
            >
              <MessageCircle className="h-4 w-4 text-[#00e5b4]" />
              Message us on WhatsApp ({code})
            </a>
          )}
          <Link
            href="/"
            className="rounded-full border border-slate-300 px-5 py-2.5 text-xs font-semibold text-[#040e26] hover:bg-slate-50"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
