export async function verifyTurnstileToken(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim();

  // If Turnstile is not fully configured (or uses Cloudflare's test keys),
  // gracefully allow valid non-empty client tokens instead of blocking bookings.
  if (
    !secret ||
    !siteKey ||
    secret.startsWith("1x0000000000000000000000000000000AA") ||
    siteKey.startsWith("1x00000000000000000000AA")
  ) {
    return typeof token === "string" && token.trim().length > 0;
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      remoteip: ip,
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
