import { SignJWT, jwtVerify } from "jose";

function getChatJwtSecret(): Uint8Array {
  const secret = process.env.CHAT_JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CHAT_JWT_SECRET is required in production");
    }
    return new TextEncoder().encode("dev-chat-jwt-secret-change-me-32b");
  }
  return new TextEncoder().encode(secret);
}

export async function signVisitorChatToken(conversationId: string): Promise<string> {
  return new SignJWT({ role: "VISITOR" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(conversationId)
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getChatJwtSecret());
}

export async function signAdminChatToken(userId: string, role: "OWNER" | "ADMIN"): Promise<string> {
  return new SignJWT({ role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(getChatJwtSecret());
}

export async function verifyChatToken(
  token: string
): Promise<{ sub: string; role: "VISITOR" | "OWNER" | "ADMIN" } | null> {
  try {
    const { payload } = await jwtVerify(token, getChatJwtSecret(), { algorithms: ["HS256"] });
    if (
      typeof payload.sub !== "string" ||
      (payload.role !== "VISITOR" && payload.role !== "OWNER" && payload.role !== "ADMIN")
    ) {
      return null;
    }
    return { sub: payload.sub, role: payload.role };
  } catch {
    return null;
  }
}
