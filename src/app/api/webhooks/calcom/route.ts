import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { SiteSettings } from "@/lib/db/models";
import { verifyHmacHex } from "@/lib/security/tokens";
import { apiError } from "@/lib/security/errors";
import { applyCalcomBooking, type ParsedCalcomBooking } from "@/lib/services/calcom-webhook";
import { getGlobalFxAndSettings } from "@/lib/services/intake";
import { sendEmailSafe } from "@/lib/integrations/resend";

export async function POST(req: NextRequest) {
  const secret = process.env.CALCOM_WEBHOOK_SECRET || "";
  const sig = req.headers.get("x-cal-signature-256") || "";
  const rawBody = await req.text();

  if (!secret || !verifyHmacHex(rawBody, sig, secret)) {
    return apiError(401, "INVALID_SIGNATURE", "Invalid webhook signature.");
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(rawBody) as Record<string, unknown>;
  } catch {
    return apiError(400, "INVALID_PAYLOAD", "Malformed webhook JSON.");
  }

  const triggerEvent = String(body.triggerEvent || "");
  if (
    triggerEvent !== "BOOKING_CREATED" &&
    triggerEvent !== "BOOKING_RESCHEDULED" &&
    triggerEvent !== "BOOKING_CANCELLED"
  ) {
    return NextResponse.json({ result: "ignored" }, { status: 200 });
  }

  const p = (body.payload || {}) as Record<string, unknown>;
  const attendees = Array.isArray(p.attendees) ? (p.attendees as Array<Record<string, unknown>>) : [];
  const firstAttendee = attendees[0] || {};
  const metadata = (p.metadata || {}) as Record<string, unknown>;
  const responses = (p.responses || {}) as Record<string, { value?: unknown }>;

  const uid = typeof p.uid === "string" ? p.uid : "";
  const startTime = typeof p.startTime === "string" ? new Date(p.startTime) : null;
  const endTime = typeof p.endTime === "string" ? new Date(p.endTime) : null;
  const attendeeEmail = typeof firstAttendee.email === "string" ? firstAttendee.email : "";
  const attendeeName = typeof firstAttendee.name === "string" ? firstAttendee.name : "Cal.com Booker";

  if (!uid || !startTime || !endTime || Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime()) || !attendeeEmail) {
    return apiError(400, "INVALID_PAYLOAD", "Missing required booking fields in webhook payload.");
  }

  const refFromResponses = responses?.referenceCode?.value;
  const refFromMeta = metadata?.referenceCode;
  const referenceCode =
    typeof refFromResponses === "string"
      ? refFromResponses
      : typeof refFromMeta === "string"
        ? refFromMeta
        : undefined;

  const parsed: ParsedCalcomBooking = {
    event: triggerEvent,
    externalBookingId: uid,
    rescheduledFromId: typeof p.rescheduleUid === "string" ? p.rescheduleUid : undefined,
    startsAt: startTime,
    endsAt: endTime,
    timezone: typeof firstAttendee.timeZone === "string" ? firstAttendee.timeZone : undefined,
    meetingUrl:
      typeof metadata.videoCallUrl === "string"
        ? metadata.videoCallUrl
        : typeof p.videoCallUrl === "string"
          ? p.videoCallUrl
          : undefined,
    referenceCode,
    attendeeName,
    attendeeEmail,
  };

  try {
    await connectDB();
    const outcome = await applyCalcomBooking(parsed);

    await SiteSettings.findByIdAndUpdate("global", {
      $set: {
        webhookLastReceivedAt: new Date(),
        webhookLastResult: outcome.result,
      },
    }).catch(() => {});

    if (outcome.result === "confirmed" || outcome.result === "conflict") {
      const { adminAlertEmails } = await getGlobalFxAndSettings();
      await sendEmailSafe({
        to: adminAlertEmails,
        subject: `[Cal.com ${outcome.result.toUpperCase()}] ${outcome.referenceCode || uid}`,
        html: `<p>Booking <strong>${outcome.result}</strong> for ${attendeeName} (${attendeeEmail}) at ${startTime.toISOString()}.</p>${
          outcome.needsReview ? "<p><strong>Needs Review flagged.</strong></p>" : ""
        }`,
      });
    }

    return NextResponse.json({ result: outcome.result }, { status: 200 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Failed to process webhook.");
  }
}
