import { describe, expect, it } from "vitest";
import { createHmac } from "node:crypto";
import {
  generateReferenceCode,
  signConfirmationToken,
  verifyConfirmationToken,
  verifyHmacHex,
} from "@/lib/security/tokens";
import { sanitizeCsvCell } from "@/lib/security/csv";
import { intakeSchema } from "@/lib/validators/schemas";
import { normalizeBudget } from "@/lib/services/intake";
import {
  signAdminChatToken,
  signVisitorChatToken,
  verifyChatToken,
} from "@/lib/integrations/chat-jwt";
import { REFERENCE_CODE_RE } from "@/lib/db/constants";

describe("Security, Validation & Domain Rules", () => {
  it("generates unambiguous 6-char SW reference codes", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateReferenceCode();
      expect(REFERENCE_CODE_RE.test(code)).toBe(true);
    }
  });

  it("TC-11: signs, verifies, and rejects tampered or expired confirmation tokens", () => {
    const token = signConfirmationToken("SW-7K4M9P", 300);
    expect(verifyConfirmationToken("SW-7K4M9P", token)).toBe(true);
    expect(verifyConfirmationToken("SW-3HX8QD", token)).toBe(false);
    expect(verifyConfirmationToken("SW-7K4M9P", `${token}x`)).toBe(false);
    const expired = signConfirmationToken("SW-7K4M9P", -10);
    expect(verifyConfirmationToken("SW-7K4M9P", expired)).toBe(false);
  });

  it("TC-06: verifies Cal.com raw-body HMAC signatures in constant time", () => {
    const raw = JSON.stringify({ triggerEvent: "BOOKING_CREATED", uid: "cal_1" });
    const secret = "test-webhook-secret";
    const validSig = createHmac("sha256", secret).update(raw).digest("hex");
    expect(verifyHmacHex(raw, validSig, secret)).toBe(true);
    expect(verifyHmacHex(raw, `sha256=${validSig}`, secret)).toBe(true);
    expect(verifyHmacHex(raw, "0000bad", secret)).toBe(false);
  });

  it("TC-08 & TC-09: blocks NoSQL $ operator objects, unknown keys, and missing consent", () => {
    const nosqlAttempt = intakeSchema.safeParse({
      mode: "CALL",
      name: "Test User",
      email: { $ne: "" },
      projectBrief: "Valid project brief description.",
      consent: true,
      turnstileToken: "tok",
    });
    expect(nosqlAttempt.success).toBe(false);

    const noConsent = intakeSchema.safeParse({
      mode: "INQUIRY",
      name: "Test User",
      email: "user@example.com",
      projectBrief: "Valid project brief description.",
      consent: false,
      turnstileToken: "tok",
    });
    expect(noConsent.success).toBe(false);

    const unknownField = intakeSchema.safeParse({
      mode: "INQUIRY",
      name: "Test User",
      email: "user@example.com",
      projectBrief: "Valid project brief description.",
      consent: true,
      turnstileToken: "tok",
      extraInjectedField: "bad",
    });
    expect(unknownField.success).toBe(false);
  });

  it("TC-10: normalizes BDT budgets to USD using bdtPerUsdRate while preserving originals", () => {
    const bdt = normalizeBudget({
      currency: "BDT",
      budgetMin: 600000,
      budgetMax: 1200000,
      bdtPerUsdRate: 120,
    });
    expect(bdt).toEqual({
      currency: "BDT",
      budgetMinOriginal: 600000,
      budgetMaxOriginal: 1200000,
      fxRateUsed: 120,
      budgetMinUsd: 5000,
      budgetMaxUsd: 10000,
    });

    const usd = normalizeBudget({
      currency: "USD",
      budgetMin: 10000,
      budgetMax: 20000,
      bdtPerUsdRate: 120,
    });
    expect(usd.budgetMinUsd).toBe(10000);
    expect(usd.budgetMaxUsd).toBe(20000);
  });

  it("TC-15: escapes CSV formula injection prefixes", () => {
    expect(sanitizeCsvCell("=CMD|' /C calc'!A0")).toBe("'=CMD|' /C calc'!A0");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell("@evil")).toBe("'@evil");
    expect(sanitizeCsvCell("Normal, Company")).toBe('"Normal, Company"');
  });

  it("TC-25: signs and verifies scoped visitor & admin Socket.IO JWTs", async () => {
    const vTok = await signVisitorChatToken("65a0000000000000000000f1");
    const vVerified = await verifyChatToken(vTok);
    expect(vVerified).toEqual({ sub: "65a0000000000000000000f1", role: "VISITOR" });

    const aTok = await signAdminChatToken("65a000000000000000000001", "OWNER");
    const aVerified = await verifyChatToken(aTok);
    expect(aVerified).toEqual({ sub: "65a000000000000000000001", role: "OWNER" });

    expect(await verifyChatToken("invalid.jwt.token")).toBeNull();
  });
});
