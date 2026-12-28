import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  const raw = (await req.json().catch(() => ({}))) as { status?: string; markRead?: boolean };
  const supabase = await createServerSupabase();

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (raw.status === "OPEN" || raw.status === "CLOSED") update.status = raw.status;
  if (raw.markRead) update.unread_admin_count = 0;

  const { error } = await supabase.from("chat_conversations").update(update).eq("id", id);
  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to update conversation.");

  return NextResponse.json({ id, ok: true }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
