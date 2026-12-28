import { Schema, model, models, type InferSchemaType } from "mongoose";

const SocialLinksSchema = new Schema(
  {
    linkedin: String,
    github: String,
    instagram: String,
    x: String,
  },
  { _id: false }
);

const SiteSettingsSchema = new Schema(
  {
    _id: { type: String, default: "global", immutable: true },
    companyName: { type: String, required: true, default: "Softwave Solutions", trim: true },
    availabilityBadge: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "Accepting Q1 2027 projects",
    },
    workingHoursLabel: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Sun–Thu, 10 AM – 7 PM (GMT+6)",
    },
    calcomEventSlug: {
      type: String,
      required: true,
      trim: true,
      default: "softwave-solution/discovery-call",
    },
    bdtPerUsdRate: { type: Number, required: true, default: 120, min: [0.0001, "rate must be > 0"] },
    fxUpdatedAt: { type: Date, required: true, default: () => new Date() },
    email: { type: String, lowercase: true, trim: true, default: "hello@softwavesolution.com" },
    phone: { type: String, trim: true, default: "+8801700000000" },
    whatsappNumber: { type: String, match: /^\d{7,15}$/, default: "8801700000000" },
    whatsappTemplate: {
      type: String,
      maxlength: 300,
      default: "Hello Softwave Solutions! I would like to discuss a project.",
    },
    showWhatsappWidget: { type: Boolean, required: true, default: true },
    showLiveChatWidget: { type: Boolean, required: true, default: false },
    chatOfflineMessage: {
      type: String,
      maxlength: 240,
      default: "We are offline right now. Leave a message and we will email you back.",
    },
    socialLinks: { type: SocialLinksSchema, default: () => ({}) },
    adminAlertEmails: {
      type: [String],
      required: true,
      default: ["hello@softwavesolution.com"],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length >= 1,
        message: "at least one alert email is required",
      },
    },
    webhookLastReceivedAt: Date,
    webhookLastResult: String,
  },
  { timestamps: { createdAt: false, updatedAt: true }, collection: "site_settings" }
);

export type SiteSettingsDoc = InferSchemaType<typeof SiteSettingsSchema>;
export const SiteSettings = models.SiteSettings || model("SiteSettings", SiteSettingsSchema);
