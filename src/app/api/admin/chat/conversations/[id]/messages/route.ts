import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(200);

  if (error) return apiError(500, "INTERNAL_ERROR", "Failed to load messages.");

  return NextResponse.json(
    {
      data: (data || []).map((m) => ({
        id: m.id,
        senderType: m.sender_type,
        body: m.body,
        createdAt: m.created_at,
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  const raw = (await req.json().catch(() => ({}))) as { body?: string };
  const text = (raw.body || "").trim();
  if (!text || text.length > 2000) {
    return apiError(400, "VALIDATION_ERROR", "Message body must be 1–2000 characters.");
  }

  const supabase = await createServerSupabase();
  const { data: msg, error } = await supabase
    .from("chat_messages")
    .insert({
      conversation_id: id,
      sender_type: "ADMIN",
      sender_id: gate.user.id,
      body: text,
    })
    .select("*")
    .single();

  if (error || !msg) return apiError(500, "INTERNAL_ERROR", "Failed to send message.");

  await supabase
    .from("chat_conversations")
    .update({
      last_message_at: msg.created_at,
      last_message_preview: text.slice(0, 140),
      unread_admin_count: 0,
      updated_at: msg.created_at,
    })
    .eq("id", id);

  return NextResponse.json(
    {
      id: msg.id,
      conversationId: id,
      senderType: msg.sender_type,
      body: msg.body,
      createdAt: msg.created_at,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
