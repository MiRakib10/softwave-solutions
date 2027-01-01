import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateIndustries } from "@/lib/cache/revalidate";

const updateIndustrySchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    subtitle: z.string().trim().min(2).max(140).optional(),
    categoryLabel: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().min(5).max(1000).optional(),
    features: z.array(z.string().trim().min(1).max(80)).max(16).optional(),
    iconKey: z.string().trim().min(1).max(40).optional(),
    accentColor: z.string().trim().min(1).max(24).optional(),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
    isPublished: z.boolean().optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const raw = await req.json().catch(() => null);
  const parsed = updateIndustrySchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (dto.name !== undefined) updatePayload.name = dto.name;
  if (dto.subtitle !== undefined) updatePayload.subtitle = dto.subtitle;
  if (dto.categoryLabel !== undefined)
    updatePayload.category_label = dto.categoryLabel.toUpperCase();
  if (dto.description !== undefined) updatePayload.description = dto.description;
  if (dto.features !== undefined) updatePayload.features = dto.features;
  if (dto.iconKey !== undefined) updatePayload.icon_key = dto.iconKey;
  if (dto.accentColor !== undefined) updatePayload.accent_color = dto.accentColor;
  if (dto.sortOrder !== undefined) updatePayload.sort_order = dto.sortOrder;
  if (dto.isPublished !== undefined) updatePayload.is_published = dto.isPublished;

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("industries")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return apiError(404, "NOT_FOUND", error?.message || "Industry not found.");
  }

  revalidateIndustries();
  return NextResponse.json({ data: updated }, { status: 200 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const supabase = await createServerSupabase();
  const { error } = await supabase.from("industries").delete().eq("id", id);

  if (error) {
    return apiError(500, "INTERNAL_ERROR", error.message || "Could not delete industry.");
  }

  revalidateIndustries();
  return NextResponse.json({ ok: true }, { status: 200 });
}
