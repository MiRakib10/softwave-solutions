import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { createServerSupabase } from "@/lib/supabase/server";
import { apiError } from "@/lib/security/errors";
import { generateReferenceCode } from "@/lib/security/tokens";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const { id } = await params;
  const supabase = await createServerSupabase();

  const { data: conv } = await supabase
    .from("chat_conversations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!conv) return apiError(404, "NOT_FOUND", "Conversation not found.");

  if (conv.lead_id) {
    const { data: existing } = await supabase
      .from("leads")
      .select("id, reference_code, stage, source")
      .eq("id", conv.lead_id)
      .single();
    return NextResponse.json(
      {
        id: existing?.id,
        referenceCode: existing?.reference_code,
        stage: existing?.stage,
        source: existing?.source,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data: recentMsgs } = await supabase
    .from("chat_messages")
    .select("sender_type, body")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true })
    .limit(10);

  const transcript =
    (recentMsgs || [])
      .map((m) => `${m.sender_type}: ${m.body}`)
      .join("\n")
      .slice(0, 4800) || "Converted from live chat.";

  const referenceCode = generateReferenceCode();
  const { data: lead, error } = await supabase
    .from("leads")
    .insert({
      reference_code: referenceCode,
      source: "LIVE_CHAT",
      needs_review: false,
      name: conv.visitor_name,
      email: conv.visitor_email,
      project_brief: transcript,
      stage: "NEW",
      currency: "USD",
      utm_source: conv.utm_source ?? null,
      assigned_to: gate.user.id,
    })
    .select("id, reference_code, stage, source")
    .single();

  if (error || !lead) return apiError(500, "INTERNAL_ERROR", "Could not convert chat to lead.");

  await supabase.from("chat_conversations").update({ lead_id: lead.id }).eq("id", id);
  await supabase.from("lead_activities").insert({
    lead_id: lead.id,
    author_id: gate.user.id,
    type: "NOTE",
    body: `Converted from live chat conversation ${id}`,
  });

  return NextResponse.json(
    {
      id: lead.id,
      referenceCode: lead.reference_code,
      stage: lead.stage,
      source: lead.source,
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
