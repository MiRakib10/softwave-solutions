import { Schema, model, models, type InferSchemaType } from "mongoose";
import { SLUG_RE } from "../constants";

const ServiceSchema = new Schema(
  {
    slug: { type: String, required: true, trim: true, match: SLUG_RE },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    shortDesc: { type: String, required: true, trim: true, maxlength: 240 },
    fullDesc: { type: String, maxlength: 20000 },
    deliverables: { type: [{ type: String, maxlength: 80 }], default: [] },
    stack: { type: [{ type: String, maxlength: 80 }], default: [] },
    startingPriceUsd: { type: Number, required: true, min: 0 },
    startingPriceBdt: { type: Number, min: 0 },
    minWeeks: { type: Number, required: true, min: 1, max: 104 },
    maxWeeks: {
      type: Number,
      required: true,
      min: 1,
      max: 104,
      validate: {
        validator(this: { minWeeks: number }, v: number) {
          return v >= this.minWeeks;
        },
        message: "maxWeeks must be >= minWeeks",
      },
    },
    sortOrder: { type: Number, required: true, default: 0 },
    isPublished: { type: Boolean, required: true, default: false },
    archivedAt: Date,
  },
  { timestamps: true, collection: "services" }
);

ServiceSchema.index({ slug: 1 }, { unique: true });
ServiceSchema.index({ isPublished: 1, archivedAt: 1, sortOrder: 1 });

export type ServiceDoc = InferSchemaType<typeof ServiceSchema>;
export const Service = models.Service || model("Service", ServiceSchema);
