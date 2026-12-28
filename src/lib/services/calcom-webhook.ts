import mongoose from "mongoose";
import { Lead, LeadActivity, Meeting } from "@/lib/db/models";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { generateReferenceCode } from "@/lib/security/tokens";

export interface ParsedCalcomBooking {
  event: "BOOKING_CREATED" | "BOOKING_RESCHEDULED" | "BOOKING_CANCELLED";
  externalBookingId: string;
  rescheduledFromId?: string;
  startsAt: Date;
  endsAt: Date;
  timezone?: string;
  meetingUrl?: string;
  referenceCode?: string;
  attendeeName: string;
  attendeeEmail: string;
}

export type BookingApplyResult = {
  result: "confirmed" | "conflict" | "duplicate" | "cancelled" | "unknown";
  leadId?: string;
  referenceCode?: string;
  needsReview?: boolean;
};

export async function applyCalcomBooking(b: ParsedCalcomBooking): Promise<BookingApplyResult> {
  try {
    return await runBookingTx(b, false);
  } catch (err) {
    if (isDuplicateKeyError(err, "externalBookingId")) {
      return { result: "duplicate" };
    }
    if (isDuplicateKeyError(err, "startsAt")) {
      return await runBookingTx(b, true);
    }
    throw err;
  }
}

async function runBookingTx(
  b: ParsedCalcomBooking,
  forceConflict: boolean
): Promise<BookingApplyResult> {
  return mongoose.connection.transaction(async (session) => {
    if (b.event === "BOOKING_CANCELLED") {
      const m = await Meeting.findOneAndUpdate(
        { externalBookingId: b.externalBookingId },
        { status: "CANCELLED" },
        { session, new: true }
      );
      if (m) {
        await LeadActivity.create(
          [{ leadId: m.leadId, type: "CALL_CANCELLED", body: "Booking cancelled in Cal.com" }],
          { session }
        );
        return { result: "cancelled", leadId: m.leadId.toString() };
      }
      return { result: "unknown" };
    }

    const exists = await Meeting.exists({ externalBookingId: b.externalBookingId }).session(session);
    if (exists) {
      return { result: "duplicate" };
    }

    let lead = b.referenceCode
      ? await Lead.findOne({ referenceCode: b.referenceCode }).session(session)
      : null;

    if (!lead) {
      const [created] = await Lead.create(
        [
          {
            referenceCode: generateReferenceCode(),
            source: "CAL_DIRECT",
            needsReview: true,
            name: b.attendeeName,
            email: b.attendeeEmail.toLowerCase().trim(),
            projectBrief: "Booked directly on Cal.com (no intake form).",
            stage: "NEW",
            currency: "USD",
            ...(b.timezone ? { clientTimezone: b.timezone } : {}),
          },
        ],
        { session }
      );
      lead = created;
    }

    if (b.event === "BOOKING_RESCHEDULED" && b.rescheduledFromId) {
      await Meeting.updateOne(
        { externalBookingId: b.rescheduledFromId },
        { status: "RESCHEDULED" },
        { session }
      );
    }

    const overlap = await Meeting.findOne({
      status: "CONFIRMED",
      startsAt: mongoose.trusted({ $lt: b.endsAt }),
      endsAt: mongoose.trusted({ $gt: b.startsAt }),
    }).session(session);

    const status = forceConflict || overlap ? "CONFLICT" : "CONFIRMED";

    await Meeting.create(
      [
        {
          leadId: lead._id,
          status,
          startsAt: b.startsAt,
          endsAt: b.endsAt,
          ...(b.timezone ? { clientTimezone: b.timezone } : {}),
          externalBookingId: b.externalBookingId,
          ...(b.meetingUrl ? { meetingUrl: b.meetingUrl } : {}),
        },
      ],
      { session }
    );

    if (status === "CONFIRMED" && (lead.stage === "NEW" || lead.stage === "QUALIFIED")) {
      lead.stage = "CALL_BOOKED";
    }
    if (status === "CONFLICT") {
      lead.needsReview = true;
    }
    await lead.save({ session });

    const activityType =
      status === "CONFLICT"
        ? "CALL_CONFLICT"
        : b.event === "BOOKING_RESCHEDULED"
          ? "CALL_RESCHEDULED"
          : "CALL_BOOKED";

    await LeadActivity.create(
      [
        {
          leadId: lead._id,
          type: activityType,
          body: `Meeting ${status.toLowerCase()} for ${b.startsAt.toISOString()}`,
        },
      ],
      { session }
    );

    return {
      result: status === "CONFLICT" ? "conflict" : "confirmed",
      leadId: lead._id.toString(),
      referenceCode: lead.referenceCode,
      needsReview: lead.needsReview,
    };
  });
}
