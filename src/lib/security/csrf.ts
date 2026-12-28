import { NextRequest } from "next/server";

export function verifyCsrfOrigin(req: NextRequest): boolean {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return true;
  }
  const originHeader = req.headers.get("origin");
  if (!originHeader) return false;

  let incomingOrigin: string;
  try {
    incomingOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  const allowed = new Set<string>();

  // 1. Same-origin check using incoming Host / X-Forwarded-Host (works on all Vercel URLs & custom domains)
  const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    allowed.add(`${forwardedProto}://${forwardedHost}`);
    if (forwardedHost.startsWith("localhost") || forwardedHost.startsWith("127.0.0.1")) {
      allowed.add(`http://${forwardedHost}`);
    }
  }
  if (req.nextUrl?.origin) {
    allowed.add(req.nextUrl.origin);
  }

  // 2. Configured canonical / Vercel env origins
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.AUTH_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
  ];
  for (const c of candidates) {
    if (!c) continue;
    try {
      allowed.add(new URL(c).origin);
    } catch {
      // ignore invalid URL
    }
  }

  return allowed.has(incomingOrigin);
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
