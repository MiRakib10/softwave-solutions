import { Schema, model, models, type InferSchemaType } from "mongoose";
import { MEETING_STATUSES } from "../constants";

const MeetingSchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true },
    status: { type: String, enum: MEETING_STATUSES, required: true, default: "CONFIRMED" },
    startsAt: { type: Date, required: true },
    endsAt: {
      type: Date,
      required: true,
      validate: {
        validator(this: { startsAt: Date }, v: Date) {
          return v > this.startsAt;
        },
        message: "endsAt must be after startsAt",
      },
    },
    clientTimezone: { type: String, maxlength: 64 },
    externalBookingId: { type: String },
    meetingUrl: { type: String, match: /^https:\/\// },
  },
  { timestamps: true, collection: "meetings" }
);

// Equality-only partial filter ($ne is NOT supported by MongoDB partial indexes)
MeetingSchema.index(
  { startsAt: 1 },
  { unique: true, partialFilterExpression: { status: "CONFIRMED" } }
);
MeetingSchema.index({ externalBookingId: 1 }, { unique: true, sparse: true });
MeetingSchema.index({ leadId: 1, startsAt: -1 });
MeetingSchema.index({ status: 1, startsAt: 1, endsAt: 1 });

export type MeetingDoc = InferSchemaType<typeof MeetingSchema>;
export const Meeting = models.Meeting || model("Meeting", MeetingSchema);
