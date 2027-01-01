import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";

const APP_STATUSES = ["NEW", "REVIEWING", "SHORTLISTED", "HIRED", "REJECTED"] as const;

const updateAppSchema = z
  .object({
    status: z.enum(APP_STATUSES),
  })
  .strict();

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const raw = await req.json().catch(() => null);
  const parsed = updateAppSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const supabase = await createServerSupabase();
  const { data: updated, error } = await supabase
    .from("job_applications")
    .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select("id, status")
    .single();

  if (error || !updated) {
    return apiError(404, "NOT_FOUND", "Application not found.");
  }

  return NextResponse.json({ data: updated }, { status: 200 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await context.params;
  const supabase = await createServerSupabase();

  const { data: existing } = await supabase
    .from("job_applications")
    .select("resume_object_key")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("job_applications").delete().eq("id", id);

  if (error) {
    return apiError(500, "INTERNAL_ERROR", "Failed to delete application.");
  }

  if (existing?.resume_object_key) {
    await supabase.storage.from("career-resumes").remove([existing.resume_object_key]);
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
