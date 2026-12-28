import { z } from "zod";
import {
  CATEGORIES,
  CASE_STATUSES,
  CURRENCIES,
  E164_RE,
  ENGAGEMENT_MODELS,
  OBJECT_ID_RE,
  ROLES,
  SLUG_RE,
  STAGES,
} from "@/lib/db/constants";

export const intakeSchema = z
  .object({
    mode: z.enum(["CALL", "INQUIRY"]),
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    projectBrief: z.string().trim().min(10).max(5000),
    consent: z.literal(true),
    turnstileToken: z.string().min(1),
    clientTimezone: z.string().max(64).optional(),
    serviceId: z.string().regex(OBJECT_ID_RE, "Invalid serviceId").optional(),
    engagementModel: z.enum(ENGAGEMENT_MODELS).optional(),
    company: z.string().trim().max(160).optional(),
    phone: z.string().regex(E164_RE, "Phone must be E.164 format (e.g. +8801700000000)").optional(),
    currency: z.enum(CURRENCIES).default("USD"),
    budgetMin: z.number().min(0).optional(),
    budgetMax: z.number().min(0).optional(),
    utmSource: z.string().max(200).optional(),
    utmMedium: z.string().max(200).optional(),
    utmCampaign: z.string().max(200).optional(),
    referrer: z.string().max(500).optional(),
  })
  .strict()
  .refine(
    (v) =>
      (v.budgetMin === undefined && v.budgetMax === undefined) ||
      (v.budgetMin !== undefined && v.budgetMax !== undefined && v.budgetMin <= v.budgetMax),
    { message: "Provide both budgetMin and budgetMax with budgetMin <= budgetMax", path: ["budgetMin"] }
  );

export const manualLeadSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().toLowerCase().email().max(254),
    projectBrief: z.string().trim().min(1).max(5000),
    clientTimezone: z.string().max(64).optional(),
    serviceId: z.string().regex(OBJECT_ID_RE).optional(),
    engagementModel: z.enum(ENGAGEMENT_MODELS).optional(),
    company: z.string().trim().max(160).optional(),
    phone: z.string().regex(E164_RE).optional(),
    currency: z.enum(CURRENCIES).default("USD"),
    budgetMin: z.number().min(0).optional(),
    budgetMax: z.number().min(0).optional(),
    utmSource: z.string().max(200).optional(),
    utmCampaign: z.string().max(200).optional(),
  })
  .strict();

export const patchLeadSchema = z
  .object({
    stage: z.enum(STAGES).optional(),
    assignedTo: z.string().regex(OBJECT_ID_RE).nullable().optional(),
    needsReview: z.boolean().optional(),
    name: z.string().trim().min(1).max(120).optional(),
    company: z.string().trim().max(160).optional(),
    phone: z.string().regex(E164_RE).optional(),
    serviceId: z.string().regex(OBJECT_ID_RE).optional(),
    engagementModel: z.enum(ENGAGEMENT_MODELS).optional(),
  })
  .strict();

export const leadNoteSchema = z
  .object({
    body: z.string().trim().min(1).max(2000),
  })
  .strict();

export const anonymizeLeadSchema = z
  .object({
    confirm: z.string().min(1),
  })
  .strict();

export const patchMeetingSchema = z
  .object({
    status: z.enum(["COMPLETED", "NO_SHOW"]),
  })
  .strict();

export const createWorkSchema = z
  .object({
    slug: z.string().trim().regex(SLUG_RE, "Slug must be lowercase kebab-case"),
    serviceId: z.string().regex(OBJECT_ID_RE).optional(),
    title: z.string().trim().min(1).max(140),
    clientName: z.string().trim().max(120).optional(),
    category: z.enum(CATEGORIES),
    year: z.number().int().min(2000).max(2100),
    headlineMetric: z.string().trim().max(120).optional(),
    summary: z.string().trim().min(1).max(300),
    challenge: z.string().max(20000).optional(),
    solution: z.string().max(20000).optional(),
    impact: z.string().max(20000).optional(),
    stack: z.array(z.string().max(80)).default([]),
    coverImageUrl: z.string().url().startsWith("https://").optional(),
    coverObjectKey: z.string().max(300).optional(),
    coverPreset: z.string().max(60).optional(),
    seoTitle: z.string().max(70).optional(),
    seoDescription: z.string().max(160).optional(),
    status: z.enum(CASE_STATUSES).default("DRAFT"),
  })
  .strict();

export const patchWorkSchema = createWorkSchema.partial().strict();

export const createServiceSchema = z
  .object({
    slug: z.string().trim().regex(SLUG_RE),
    title: z.string().trim().min(1).max(120),
    shortDesc: z.string().trim().min(1).max(240),
    fullDesc: z.string().max(20000).optional(),
    deliverables: z.array(z.string().max(80)).default([]),
    stack: z.array(z.string().max(80)).default([]),
    startingPriceUsd: z.number().min(0),
    startingPriceBdt: z.number().min(0).optional(),
    minWeeks: z.number().int().min(1).max(104),
    maxWeeks: z.number().int().min(1).max(104),
    sortOrder: z.number().int().default(0),
    isPublished: z.boolean().default(false),
  })
  .strict()
  .refine((v) => v.maxWeeks >= v.minWeeks, {
    message: "maxWeeks must be >= minWeeks",
    path: ["maxWeeks"],
  });

export const patchServiceSchema = z
  .object({
    slug: z.string().trim().regex(SLUG_RE).optional(),
    title: z.string().trim().min(1).max(120).optional(),
    shortDesc: z.string().trim().min(1).max(240).optional(),
    fullDesc: z.string().max(20000).optional(),
    deliverables: z.array(z.string().max(80)).optional(),
    stack: z.array(z.string().max(80)).optional(),
    startingPriceUsd: z.number().min(0).optional(),
    startingPriceBdt: z.number().min(0).optional(),
    minWeeks: z.number().int().min(1).max(104).optional(),
    maxWeeks: z.number().int().min(1).max(104).optional(),
    sortOrder: z.number().int().optional(),
    isPublished: z.boolean().optional(),
    archived: z.boolean().optional(),
  })
  .strict();

export const presignUploadSchema = z
  .object({
    caseStudyId: z.string().regex(OBJECT_ID_RE),
    mimeType: z.string().min(1),
    sizeBytes: z.number().int().positive(),
  })
  .strict();

export const patchSiteSettingsSchema = z
  .object({
    companyName: z.string().trim().min(1).max(120).optional(),
    availabilityBadge: z.string().trim().max(80).optional(),
    workingHoursLabel: z.string().trim().max(120).optional(),
    email: z.string().trim().toLowerCase().email().optional(),
    phone: z.string().trim().max(30).optional(),
    whatsappNumber: z.string().regex(/^\d{7,15}$/).optional(),
    whatsappTemplate: z.string().max(300).optional(),
    showWhatsappWidget: z.boolean().optional(),
    showLiveChatWidget: z.boolean().optional(),
    chatOfflineMessage: z.string().max(240).optional(),
    bdtPerUsdRate: z.number().positive().optional(),
    socialLinks: z
      .object({
        linkedin: z.string().url().optional().or(z.literal("")),
        github: z.string().url().optional().or(z.literal("")),
        instagram: z.string().url().optional().or(z.literal("")),
        x: z.string().url().optional().or(z.literal("")),
      })
      .strict()
      .optional(),
  })
  .strict();

export const patchIntegrationSettingsSchema = z
  .object({
    calcomEventSlug: z.string().trim().min(1).max(160).optional(),
    adminAlertEmails: z.array(z.string().trim().toLowerCase().email()).min(1).max(10).optional(),
  })
  .strict();

export const inviteUserSchema = z
  .object({
    email: z.string().trim().toLowerCase().email().max(254),
    name: z.string().trim().min(1).max(120),
    role: z.enum(ROLES),
  })
  .strict();

export const patchUserSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    role: z.enum(ROLES).optional(),
    isActive: z.boolean().optional(),
  })
  .strict();

export const createChatSessionSchema = z
  .object({
    visitorName: z.string().trim().min(1).max(120),
    visitorEmail: z.string().trim().toLowerCase().email().max(254),
    turnstileToken: z.string().min(1),
    initialMessage: z.string().trim().min(1).max(2000).optional(),
    utmSource: z.string().max(200).optional(),
  })
  .strict();

export const patchChatConversationSchema = z
  .object({
    status: z.enum(["OPEN", "CLOSED"]).optional(),
    assignedTo: z.string().regex(OBJECT_ID_RE).nullable().optional(),
    markRead: z.boolean().optional(),
  })
  .strict();
