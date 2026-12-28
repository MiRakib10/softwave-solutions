import { Schema, model, models, type InferSchemaType } from "mongoose";
import { CATEGORIES, CASE_STATUSES, SLUG_RE } from "../constants";

const mdField = { type: String, maxlength: 20000 };

const CaseStudySchema = new Schema(
  {
    slug: { type: String, required: true, trim: true, match: SLUG_RE },
    serviceId: { type: Schema.Types.ObjectId, ref: "Service" },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    clientName: { type: String, trim: true, maxlength: 120 },
    category: { type: String, enum: CATEGORIES, required: true },
    year: { type: Number, required: true, min: 2000, max: 2100 },
    headlineMetric: { type: String, trim: true, maxlength: 120 },
    summary: { type: String, required: true, trim: true, maxlength: 300 },
    challenge: mdField,
    solution: mdField,
    impact: mdField,
    stack: { type: [String], default: [] },
    coverImageUrl: { type: String, match: /^https?:\/\// },
    coverObjectKey: String,
    coverPreset: { type: String, default: "preset-navy" },
    seoTitle: { type: String, maxlength: 70 },
    seoDescription: { type: String, maxlength: 160 },
    status: { type: String, enum: CASE_STATUSES, required: true, default: "DRAFT" },
    publishedAt: Date,
  },
  { timestamps: true, collection: "case_studies" }
);

CaseStudySchema.pre("save", function (next) {
  if (this.status === "PUBLISHED" && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

CaseStudySchema.index({ slug: 1 }, { unique: true });
CaseStudySchema.index({ status: 1, category: 1, publishedAt: -1 });
CaseStudySchema.index({ serviceId: 1, status: 1 });

export type CaseStudyDoc = InferSchemaType<typeof CaseStudySchema>;
export const CaseStudy = models.CaseStudy || model("CaseStudy", CaseStudySchema);
