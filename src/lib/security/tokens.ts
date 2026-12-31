import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const REF_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

export function generateReferenceCode(): string {
  let out = "SW-";
  for (let i = 0; i < 6; i++) {
    out += REF_ALPHABET[randomInt(REF_ALPHABET.length)];
  }
  return out;
}

function getConfirmationSecret(): string {
  const secret =
    process.env.CONFIRMATION_TOKEN_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    process.env.SUPABASE_JWT_SECRET;
  if (secret) return secret;
  const projectSeed =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    "local";
  return `sw-confirmation-v1:${projectSeed}`;
}

export function signConfirmationToken(referenceCode: string, ttlSeconds = 86400): string {
  const expiry = Math.floor(Date.now() / 1000) + ttlSeconds;
  const expiryStr = String(expiry);
  const sig = createHmac("sha256", getConfirmationSecret())
    .update(`${referenceCode}.${expiryStr}`)
    .digest("base64url");
  const expB64 = Buffer.from(expiryStr, "utf8").toString("base64url");
  return `${expB64}.${sig}`;
}

export function verifyConfirmationToken(referenceCode: string, token: string): boolean {
  if (!token || !referenceCode) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [expB64, providedSig] = parts;
  let expiryStr: string;
  try {
    expiryStr = Buffer.from(expB64, "base64url").toString("utf8");
  } catch {
    return false;
  }
  const expiry = Number(expiryStr);
  if (!Number.isFinite(expiry) || expiry < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expectedSig = createHmac("sha256", getConfirmationSecret())
    .update(`${referenceCode}.${expiryStr}`)
    .digest("base64url");
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function verifyHmacHex(rawBody: string | Buffer, signatureHeader: string, secret: string): boolean {
  if (!signatureHeader || !secret) return false;
  const cleaned = signatureHeader.replace(/^sha256=/i, "").trim();
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(cleaned, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
