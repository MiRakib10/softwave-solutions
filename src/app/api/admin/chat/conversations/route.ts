import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";

export async function GET(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("chat_conversations")
    .select("*")
    .order("last_message_at", { ascending: false })
    .limit(50);

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load conversations.");

  return NextResponse.json(
    {
      data: (data || []).map((d) => ({
        id: d.id,
        visitorName: d.visitor_name,
        visitorEmail: d.visitor_email,
        status: d.status,
        leadId: d.lead_id,
        lastMessageAt: d.last_message_at,
        lastMessagePreview: d.last_message_preview,
        unreadAdminCount: d.unread_admin_count,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
