import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { revalidateFaqs } from "@/lib/cache/revalidate";

const updateFaqSchema = z
  .object({
    question: z.string().trim().min(5).max(300).optional(),
    answer: z.string().trim().min(5).max(3000).optional(),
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
  const parsed = updateFaqSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (dto.question !== undefined) updatePayload.question = dto.question;
  if (dto.answer !== undefined) updatePayload.answer = dto.answer;
  if (dto.sortOrder !== undefined) updatePayload.sort_order = dto.sortOrder;
  if (dto.isPublished !== undefined) updatePayload.is_published = dto.isPublished;

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("faqs")
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error || !updated) {
    return apiError(404, "NOT_FOUND", error?.message || "FAQ not found.");
  }

  revalidateFaqs();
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
  const { error } = await supabase.from("faqs").delete().eq("id", id);

  if (error) {
    return apiError(500, "INTERNAL_ERROR", error.message || "Could not delete FAQ.");
  }

  revalidateFaqs();
  return NextResponse.json({ ok: true }, { status: 200 });
}
