import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db/mongoose";
import { ChatMessage } from "@/lib/db/models";
import { verifyChatToken } from "@/lib/integrations/chat-jwt";
import { apiError } from "@/lib/security/errors";
import { OBJECT_ID_RE } from "@/lib/db/constants";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!OBJECT_ID_RE.test(id)) {
    return apiError(400, "VALIDATION_ERROR", "Invalid conversation ID.");
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const verified = await verifyChatToken(token);
  if (!verified || verified.role !== "VISITOR" || verified.sub !== id) {
    return apiError(403, "FORBIDDEN", "Not authorized to read this conversation.");
  }

  try {
    await connectDB();
  } catch {
    return apiError(503, "SERVICE_UNAVAILABLE", "Database unavailable.");
  }

  const msgs = await ChatMessage.find({ conversationId: id })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean<Array<{ _id: { toString(): string }; senderType: string; body: string; createdAt: Date }>>();

  return NextResponse.json(
    {
      data: msgs.map((m) => ({
        id: m._id.toString(),
        senderType: m.senderType,
        body: m.body,
        createdAt: m.createdAt.toISOString(),
      })),
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
