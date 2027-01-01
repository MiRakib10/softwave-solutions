import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateTeam } from "@/lib/cache/revalidate";

const updateTeamSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    role: z.string().trim().min(2).max(120).optional(),
    department: z.string().trim().min(2).max(80).optional(),
    bio: z.string().trim().max(1000).optional(),
    photoUrl: z.string().trim().url().max(500).nullable().optional().or(z.literal("")),
    photoObjectKey: z.string().trim().max(300).nullable().optional().or(z.literal("")),
    linkedinUrl: z.string().trim().url().max(400).nullable().optional().or(z.literal("")),
    email: z.string().trim().email().max(254).nullable().optional().or(z.literal("")),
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
  const parsed = updateTeamSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("team_members")
    .select("photo_object_key")
    .eq("id", id)
    .maybeSingle();

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (dto.name !== undefined) updatePayload.name = dto.name;
  if (dto.role !== undefined) updatePayload.role = dto.role;
  if (dto.department !== undefined) updatePayload.department = dto.department;
  if (dto.bio !== undefined) updatePayload.bio = dto.bio;
  if (dto.photoUrl !== undefined) updatePayload.photo_url = dto.photoUrl || null;
  if (dto.photoObjectKey !== undefined) updatePayload.photo_object_key = dto.photoObjectKey || null;
  if (dto.linkedinUrl !== undefined) updatePayload.linkedin_url = dto.linkedinUrl || null;
  if (dto.email !== undefined) updatePayload.email = dto.email || null;
  if (dto.sortOrder !== undefined) updatePayload.sort_order = dto.sortOrder;
  if (dto.isPublished !== undefined) updatePayload.is_published = dto.isPublished;

  const { data: updated, error } = await supabase
    .from("team_members")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return apiError(404, "NOT_FOUND", error?.message || "Team member not found.");
  }

  // Delete replaced photo from Storage if changed
  if (
    existing?.photo_object_key &&
    dto.photoObjectKey !== undefined &&
    existing.photo_object_key !== (dto.photoObjectKey || null)
  ) {
    await supabase.storage.from("portfolio-media").remove([existing.photo_object_key]);
  }

  revalidateTeam();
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

  const { data: existing } = await supabase
    .from("team_members")
    .select("photo_object_key")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) {
    return apiError(500, "INTERNAL_ERROR", error.message || "Could not delete team member.");
  }

  if (existing?.photo_object_key) {
    await supabase.storage.from("portfolio-media").remove([existing.photo_object_key]);
  }

  revalidateTeam();
  return NextResponse.json({ ok: true }, { status: 200 });
}
