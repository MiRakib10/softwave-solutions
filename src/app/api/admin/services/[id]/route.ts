import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateServices } from "@/lib/cache/revalidate";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const patchServiceSchema = z
  .object({
    title: z.string().trim().min(2).max(120).optional(),
    shortDesc: z.string().trim().min(5).max(280).optional(),
    fullDesc: z.string().trim().max(4000).optional(),
    deliverables: z.array(z.string().trim().min(1).max(120)).max(20).optional(),
    stack: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
    startingPriceUsd: z.coerce.number().int().min(0).optional(),
    minWeeks: z.coerce.number().int().min(1).max(52).optional(),
    maxWeeks: z.coerce.number().int().min(1).max(104).optional(),
    sortOrder: z.coerce.number().int().min(0).max(999).optional(),
    isPublished: z.boolean().optional(),
    archived: z.boolean().optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid service ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = patchServiceSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (dto.title !== undefined) update.title = dto.title;
  if (dto.shortDesc !== undefined) update.short_desc = dto.shortDesc;
  if (dto.fullDesc !== undefined) update.full_desc = dto.fullDesc;
  if (dto.deliverables !== undefined) update.deliverables = dto.deliverables;
  if (dto.stack !== undefined) update.stack = dto.stack;
  if (dto.startingPriceUsd !== undefined) update.starting_price_usd = dto.startingPriceUsd;
  if (dto.minWeeks !== undefined) update.min_weeks = dto.minWeeks;
  if (dto.maxWeeks !== undefined) update.max_weeks = dto.maxWeeks;
  if (dto.sortOrder !== undefined) update.sort_order = dto.sortOrder;
  if (dto.isPublished !== undefined) update.is_published = dto.isPublished;
  if (dto.archived !== undefined) {
    update.archived_at = dto.archived ? new Date().toISOString() : null;
  }

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("services")
    .update(update)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  revalidateServices(updated.slug);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/admin/services");

  return NextResponse.json(
    { data: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN", "EDITOR"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid service ID.");

  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("services")
    .select("slug")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  revalidateServices(existing?.slug);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/admin/services");

  return NextResponse.json({ ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
