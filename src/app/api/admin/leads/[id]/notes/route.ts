import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { leadNoteSchema } from "@/lib/validators/schemas";
import { apiError, zodToApiError } from "@/lib/security/errors";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  if (!UUID_RE.test(id)) return apiError(400, "VALIDATION_ERROR", "Invalid lead ID.");

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = leadNoteSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);

  const supabase = await createServerSupabase();
  const { data: lead } = await supabase
    .from("leads")
    .select("id, anonymized_at")
    .eq("id", id)
    .maybeSingle();

  if (!lead) return apiError(404, "NOT_FOUND", "Lead not found.");
  if (lead.anonymized_at) {
    return apiError(422, "BUSINESS_RULE", "Cannot add notes to an anonymised lead.");
  }

  const { data: activity, error } = await supabase
    .from("lead_activities")
    .insert({
      lead_id: id,
      author_id: gate.user.id,
      type: "NOTE",
      body: parsed.data.body,
    })
    .select("id, type, body, author_id, created_at")
    .single();

  if (error) return apiError(500, "INTERNAL_ERROR", error.message);

  return NextResponse.json(
    {
      id: activity.id,
      type: activity.type,
      body: activity.body,
      authorId: activity.author_id,
      createdAt: activity.created_at,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
