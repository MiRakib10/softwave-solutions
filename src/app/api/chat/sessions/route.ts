import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createPublicSupabase } from "@/lib/supabase/server";
import { apiError, zodToApiError } from "@/lib/security/errors";
import { getClientIp } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/integrations/ratelimit";
import { verifyTurnstileToken } from "@/lib/integrations/turnstile";

const sessionSchema = z
  .object({
    visitorName: z.string().trim().min(1).max(120),
    visitorEmail: z.string().trim().toLowerCase().email().max(254),
    turnstileToken: z.string().min(1),
    initialMessage: z.string().trim().min(1).max(2000).optional(),
    utmSource: z.string().max(200).optional(),
  })
  .strict();

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rl = await checkRateLimit("chat-session", ip);
  if (!rl.allowed) {
    return apiError(429, "RATE_LIMITED", "Too many chat sessions.", {
      headers: { "Retry-After": String(rl.retryAfterSeconds ?? 3600) },
    });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return apiError(400, "VALIDATION_ERROR", "Invalid JSON body.");
  }

  const parsed = sessionSchema.safeParse(raw);
  if (!parsed.success) return zodToApiError(parsed.error);
  const dto = parsed.data;

  const human = await verifyTurnstileToken(dto.turnstileToken, ip);
  if (!human) return apiError(400, "BOT_CHECK_FAILED", "Bot verification failed.");

  const supabase = createPublicSupabase();
  if (!supabase) return apiError(503, "SERVICE_UNAVAILABLE", "Supabase not configured.");

  const conversationId = crypto.randomUUID();
  const { error: convErr } = await supabase.from("chat_conversations").insert({
    id: conversationId,
    visitor_name: dto.visitorName,
    visitor_email: dto.visitorEmail,
    status: "OPEN",
    utm_source: dto.utmSource ?? null,
    last_message_preview: dto.initialMessage ? dto.initialMessage.slice(0, 140) : "",
    unread_admin_count: dto.initialMessage ? 1 : 0,
  });

  if (convErr) {
    return apiError(500, "INTERNAL_ERROR", "Could not start chat session.");
  }

  if (dto.initialMessage) {
    await supabase.from("chat_messages").insert({
      conversation_id: conversationId,
      sender_type: "VISITOR",
      body: dto.initialMessage,
    });
  }

  return NextResponse.json(
    { conversationId },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
