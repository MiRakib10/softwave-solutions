import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";
import { z } from "zod";
import { STAGES } from "@/lib/db/constants";

const patchSchema = z
  .object({
    stage: z.enum(STAGES).optional(),
    needsReview: z.boolean().optional(),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  const raw = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(raw);
  if (!parsed.success) return apiError(400, "VALIDATION_ERROR", "Invalid payload.");

  const supabase = await createServerSupabase();
  const { data: existing } = await supabase
    .from("leads")
    .select("id, stage")
    .eq("id", id)
    .maybeSingle();

  if (!existing) return apiError(404, "NOT_FOUND", "Lead not found.");

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.stage) update.stage = parsed.data.stage;
  if (parsed.data.needsReview !== undefined) update.needs_review = parsed.data.needsReview;

  const { error } = await supabase.from("leads").update(update).eq("id", id);
  if (error) return apiError(500, "INTERNAL_ERROR", "Update failed.");

  if (parsed.data.stage && parsed.data.stage !== existing.stage) {
    await supabase.from("lead_activities").insert({
      lead_id: id,
      author_id: gate.user.id,
      type: "STAGE_CHANGE",
      body: `${existing.stage} -> ${parsed.data.stage}`,
    });
  }

  return NextResponse.json(
    { id, stage: parsed.data.stage ?? existing.stage },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
