import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/rbac";
import { signAdminChatToken } from "@/lib/integrations/chat-jwt";

export async function POST(req: NextRequest) {
  const gate = await requireAdminApi(req, ["OWNER", "ADMIN"]);
  if ("error" in gate) return gate.error;

  const adminToken = await signAdminChatToken(
    gate.user.id,
    gate.user.role as "OWNER" | "ADMIN"
  );
  const socketUrl = process.env.NEXT_PUBLIC_CHAT_WS_URL || "http://localhost:4001";

  return NextResponse.json(
    { adminToken, socketUrl, expiresInSeconds: 900 },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
