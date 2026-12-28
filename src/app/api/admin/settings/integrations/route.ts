import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { SiteSettings } from "@/lib/db/models";
import { patchIntegrationSettingsSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateSiteSettings } from "@/lib/cache/revalidate";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  const doc = await SiteSettings.findById("global").lean<{
    calcomEventSlug?: string;
    adminAlertEmails?: string[];
    webhookLastReceivedAt?: Date;
    webhookLastResult?: string;
  }>();

  return NextResponse.json(
    {
      calcomEventSlug: doc?.calcomEventSlug || "",
      adminAlertEmails: doc?.adminAlertEmails || [],
      webhook: {
        lastReceivedAt: doc?.webhookLastReceivedAt || null,
        lastResult: doc?.webhookLastResult || null,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER"]);
  if ("error" in gate) return gate.error;

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchIntegrationSettingsSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const doc = await SiteSettings.findByIdAndUpdate(
    "global",
    { $set: parsed.data },
    { upsert: true, new: true }
  ).lean<{
    calcomEventSlug?: string;
    adminAlertEmails?: string[];
    webhookLastReceivedAt?: Date;
    webhookLastResult?: string;
  }>();

  revalidateSiteSettings();
  return NextResponse.json(
    {
      calcomEventSlug: doc?.calcomEventSlug || "",
      adminAlertEmails: doc?.adminAlertEmails || [],
      webhook: {
        lastReceivedAt: doc?.webhookLastReceivedAt || null,
        lastResult: doc?.webhookLastResult || null,
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
