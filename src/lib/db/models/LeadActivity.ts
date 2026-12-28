import { Schema, model, models, type InferSchemaType } from "mongoose";
import { ACTIVITY_TYPES } from "../constants";

const LeadActivitySchema = new Schema(
  {
    leadId: { type: Schema.Types.ObjectId, ref: "Lead", required: true },
    authorId: { type: Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    body: { type: String, required: true, maxlength: 2000 },
  },
  { timestamps: { createdAt: true, updatedAt: false }, collection: "lead_activities" }
);

LeadActivitySchema.index({ leadId: 1, createdAt: -1 });

export type LeadActivityDoc = InferSchemaType<typeof LeadActivitySchema>;
export const LeadActivity = models.LeadActivity || model("LeadActivity", LeadActivitySchema);
