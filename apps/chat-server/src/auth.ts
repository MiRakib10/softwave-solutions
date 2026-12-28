import { jwtVerify } from "jose";

export interface SocketIdentity {
  sub: string;
  role: "VISITOR" | "OWNER" | "ADMIN";
}

function getSecret(): Uint8Array {
  const secret = process.env.CHAT_JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("CHAT_JWT_SECRET is required in production");
    }
    return new TextEncoder().encode("dev-chat-jwt-secret-change-me-32b");
  }
  return new TextEncoder().encode(secret);
}

export async function verifyHandshakeToken(token: unknown): Promise<SocketIdentity | null> {
  if (typeof token !== "string" || !token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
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
