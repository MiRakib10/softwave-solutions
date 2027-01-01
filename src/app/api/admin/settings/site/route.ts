import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateSiteSettings } from "@/lib/cache/revalidate";

const patchSiteSchema = z
  .object({
    companyName: z.string().trim().min(2).max(120).optional(),
    availabilityBadge: z.string().trim().min(2).max(120).optional(),
    workingHoursLabel: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().optional(),
    phone: z.string().trim().min(4).max(40).optional(),
    whatsappNumber: z.string().trim().min(4).max(30).optional(),
    whatsappTemplate: z.string().trim().max(500).optional(),
    showWhatsappWidget: z.boolean().optional(),
    showLiveChatWidget: z.boolean().optional(),
    chatOfflineMessage: z.string().trim().max(300).optional(),
    bdtPerUsdRate: z.coerce.number().min(50).max(500).optional(),
    socialLinks: z
      .object({
        facebook: z.string().trim().url().max(300).optional().or(z.literal("")),
        instagram: z.string().trim().url().max(300).optional().or(z.literal("")),
        linkedin: z.string().trim().url().max(300).optional().or(z.literal("")),
      })
      .optional(),
  })
  .strict();

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "global")
    .maybeSingle();

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  return NextResponse.json({ data }, { status: 200, headers: { "Cache-Control": "no-store" } });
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

  const parsed = patchSiteSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (dto.companyName !== undefined) update.company_name = dto.companyName;
  if (dto.availabilityBadge !== undefined) update.availability_badge = dto.availabilityBadge;
  if (dto.workingHoursLabel !== undefined) update.working_hours_label = dto.workingHoursLabel;
  if (dto.email !== undefined) update.email = dto.email;
  if (dto.phone !== undefined) update.phone = dto.phone;
  if (dto.whatsappNumber !== undefined) update.whatsapp_number = dto.whatsappNumber;
  if (dto.whatsappTemplate !== undefined) update.whatsapp_template = dto.whatsappTemplate;
  if (dto.showWhatsappWidget !== undefined) update.show_whatsapp_widget = dto.showWhatsappWidget;
  if (dto.showLiveChatWidget !== undefined) update.show_live_chat_widget = dto.showLiveChatWidget;
  if (dto.chatOfflineMessage !== undefined) update.chat_offline_message = dto.chatOfflineMessage;
  if (dto.bdtPerUsdRate !== undefined) {
    update.bdt_per_usd_rate = dto.bdtPerUsdRate;
    update.fx_updated_at = new Date().toISOString();
  }
  if (dto.socialLinks !== undefined) {
    const cleaned: Record<string, string> = {};
    if (dto.socialLinks.facebook) cleaned.facebook = dto.socialLinks.facebook;
    if (dto.socialLinks.instagram) cleaned.instagram = dto.socialLinks.instagram;
    if (dto.socialLinks.linkedin) cleaned.linkedin = dto.socialLinks.linkedin;
    update.social_links = cleaned;
  }

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("site_settings")
    .update(update)
    .eq("id", "global")
    .select("*")
    .single();

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  revalidateSiteSettings();
  revalidatePath("/");
  revalidatePath("/admin/settings");

  return NextResponse.json(
    { data: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
