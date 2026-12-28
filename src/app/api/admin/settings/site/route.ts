import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { SiteSettings } from "@/lib/db/models";
import { patchSiteSettingsSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateSiteSettings } from "@/lib/cache/revalidate";

function serializeSiteSettings(doc: Record<string, unknown>) {
  const fxDate = doc.fxUpdatedAt ? new Date(String(doc.fxUpdatedAt)) : new Date(0);
  const ageDays = (Date.now() - fxDate.getTime()) / (1000 * 3600 * 24);
  return {
    companyName: doc.companyName,
    availabilityBadge: doc.availabilityBadge,
    workingHoursLabel: doc.workingHoursLabel,
    email: doc.email,
    phone: doc.phone,
    whatsappNumber: doc.whatsappNumber,
    whatsappTemplate: doc.whatsappTemplate,
    showWhatsappWidget: Boolean(doc.showWhatsappWidget),
    showLiveChatWidget: Boolean(doc.showLiveChatWidget),
    chatOfflineMessage: doc.chatOfflineMessage,
    socialLinks: doc.socialLinks ?? {},
    bdtPerUsdRate: doc.bdtPerUsdRate,
    fxUpdatedAt: fxDate.toISOString(),
    fxStale: ageDays > 30,
  };
}

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const doc = await SiteSettings.findByIdAndUpdate(
    "global",
    { $setOnInsert: { _id: "global" } },
    { upsert: true, new: true }
  ).lean<Record<string, unknown>>();

  return NextResponse.json(serializeSiteSettings(doc || {}), {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PATCH(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchSiteSettingsSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const update: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.bdtPerUsdRate !== undefined) {
    update.fxUpdatedAt = new Date();
  }

  const doc = await SiteSettings.findByIdAndUpdate(
    "global",
    { $set: update },
    { upsert: true, new: true }
  ).lean<Record<string, unknown>>();

  revalidateSiteSettings();
  return NextResponse.json(serializeSiteSettings(doc || {}), {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
