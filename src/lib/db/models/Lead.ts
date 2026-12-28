import { Schema, model, models, type InferSchemaType } from "mongoose";
import {
  SOURCES,
  STAGES,
  ENGAGEMENT_MODELS,
  CURRENCIES,
  REFERENCE_CODE_RE,
  E164_RE,
  EMAIL_RE,
} from "../constants";

const LeadSchema = new Schema(
  {
    referenceCode: { type: String, required: true, match: REFERENCE_CODE_RE },
    source: { type: String, enum: SOURCES, required: true, default: "WEBSITE" },
    needsReview: { type: Boolean, required: true, default: false },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service" },
    engagementModel: { type: String, enum: ENGAGEMENT_MODELS, required: true, default: "UNSURE" },

    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: EMAIL_RE,
      maxlength: 254,
    },
    phone: { type: String, match: E164_RE },
    company: { type: String, trim: true, maxlength: 160 },

    currency: { type: String, enum: CURRENCIES, required: true, default: "USD" },
    budgetMinOriginal: { type: Number, min: 0 },
    budgetMaxOriginal: { type: Number, min: 0 },
    fxRateUsed: { type: Number, min: [0.0001, "fxRateUsed must be > 0"] },
    budgetMinUsd: { type: Number, min: 0 },
    budgetMaxUsd: { type: Number, min: 0 },

    projectBrief: { type: String, required: true, trim: true, maxlength: 5000 },
    stage: { type: String, enum: STAGES, required: true, default: "NEW" },
    clientTimezone: { type: String, maxlength: 64 },

    utmSource: { type: String, maxlength: 200 },
    utmMedium: { type: String, maxlength: 200 },
    utmCampaign: { type: String, maxlength: 200 },
    referrer: { type: String, maxlength: 500 },

    consentAt: {
      type: Date,
      required: [
        function (this: { source: string }) {
          return this.source === "WEBSITE";
        },
        "consentAt is required for website leads",
      ],
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
    anonymizedAt: Date,
  },
  { timestamps: true, collection: "leads" }
);

LeadSchema.pre("validate", function (next) {
  const hasOriginal = this.budgetMinOriginal != null || this.budgetMaxOriginal != null;
  if (
    this.budgetMinOriginal != null &&
    this.budgetMaxOriginal != null &&
    this.budgetMinOriginal > this.budgetMaxOriginal
  ) {
    return next(new Error("budgetMinOriginal must be <= budgetMaxOriginal"));
  }
  if (hasOriginal && (this.budgetMinUsd == null || this.budgetMaxUsd == null)) {
    return next(new Error("normalised USD budget is required when an original budget is set"));
  }
  if (this.currency === "BDT" && hasOriginal && !this.fxRateUsed) {
    return next(new Error("fxRateUsed is required for BDT budgets"));
  }
  next();
});

LeadSchema.index({ referenceCode: 1 }, { unique: true });
LeadSchema.index({ stage: 1, createdAt: -1 });
LeadSchema.index({ email: 1, createdAt: -1 });
LeadSchema.index({ serviceId: 1 });
LeadSchema.index({ needsReview: 1, createdAt: -1 });

export type LeadDoc = InferSchemaType<typeof LeadSchema>;
export const Lead = models.Lead || model("Lead", LeadSchema);
