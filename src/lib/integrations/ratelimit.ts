import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || url.includes("your-redis")) return null;
  return new Redis({ url, token });
}

let intakeLimiter: Ratelimit | null | undefined;
let presignLimiter: Ratelimit | null | undefined;
let adminLimiter: Ratelimit | null | undefined;

export async function checkRateLimit(
  bucket: "intake" | "chat-session" | "presign" | "admin",
  identifier: string
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const redis = getRedis();
  if (!redis) {
    // Graceful dev fallback when Upstash Redis is not configured
    return { allowed: true };
  }

  let limiter: Ratelimit;
  if (bucket === "intake" || bucket === "chat-session") {
    intakeLimiter ??= new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(5, "1 h"),
      prefix: "sw:rl:intake",
    });
    limiter = intakeLimiter;
  } else if (bucket === "presign") {
    presignLimiter ??= new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 m"),
      prefix: "sw:rl:presign",
    });
    limiter = presignLimiter;
  } else {
    adminLimiter ??= new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(120, "1 m"),
      prefix: "sw:rl:admin",
    });
    limiter = adminLimiter;
  }

  const res = await limiter.limit(`${bucket}:${identifier}`);
  if (res.success) return { allowed: true };
  const retryAfterSeconds = Math.max(1, Math.ceil((res.reset - Date.now()) / 1000));
  return { allowed: false, retryAfterSeconds };
}
