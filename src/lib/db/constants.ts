export const ROLES = ["OWNER", "ADMIN", "EDITOR"] as const;
export type UserRole = (typeof ROLES)[number];

export const STAGES = [
  "NEW",
  "QUALIFIED",
  "CALL_BOOKED",
  "PROPOSAL_SENT",
  "WON",
  "LOST",
] as const;
export type LeadStage = (typeof STAGES)[number];

export const OPEN_STAGES = [
  "NEW",
  "QUALIFIED",
  "CALL_BOOKED",
  "PROPOSAL_SENT",
] as const;

export const SOURCES = ["WEBSITE", "CAL_DIRECT", "MANUAL", "LIVE_CHAT"] as const;
export type LeadSource = (typeof SOURCES)[number];

export const ENGAGEMENT_MODELS = [
  "DEDICATED_SQUAD",
  "FIXED_MVP",
  "AI_SPRINT",
  "RETAINER",
  "UNSURE",
] as const;
export type EngagementModel = (typeof ENGAGEMENT_MODELS)[number];

export const CURRENCIES = ["USD", "BDT"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const MEETING_STATUSES = [
  "CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
  "CONFLICT",
] as const;
export type MeetingStatus = (typeof MEETING_STATUSES)[number];

export const ACTIVITY_TYPES = [
  "NOTE",
  "STAGE_CHANGE",
  "EMAIL_SENT",
  "EMAIL_FAILED",
  "CALL_BOOKED",
  "CALL_RESCHEDULED",
  "CALL_CANCELLED",
  "CALL_CONFLICT",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const CATEGORIES = [
  "WEB_SAAS",
  "MOBILE",
  "AI_ML",
  "BACKEND_CLOUD",
] as const;
export type CaseCategory = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<CaseCategory, string> = {
  WEB_SAAS: "Web & SaaS",
  MOBILE: "Mobile Apps",
  AI_ML: "AI & ML",
  BACKEND_CLOUD: "Backend & Cloud",
};

export const CASE_STATUSES = ["DRAFT", "PUBLISHED", "ARCHIVED"] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

export const CHAT_STATUSES = ["OPEN", "CLOSED"] as const;
export type ChatStatus = (typeof CHAT_STATUSES)[number];

export const CHAT_SENDER_TYPES = ["VISITOR", "ADMIN", "SYSTEM"] as const;
export type ChatSenderType = (typeof CHAT_SENDER_TYPES)[number];

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const REFERENCE_CODE_RE = /^SW-[2-9A-HJ-KM-NP-Z]{6}$/;
export const E164_RE = /^\+[1-9]\d{6,14}$/;
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const OBJECT_ID_RE = /^[a-f\d]{24}$/i;
