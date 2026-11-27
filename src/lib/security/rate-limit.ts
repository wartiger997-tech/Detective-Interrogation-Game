import type { StorePort } from "@/lib/store/types";

export interface RateResult {
  ok: boolean;
  remaining: number;
  retryAfter: number;
}

/**
 * Fixed-window counter. Good enough for a game; swap for a sliding window if
 * abuse becomes an issue.
 */
export async function rateLimit(
  store: StorePort,
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateResult> {
  const count = await store.incr(key, windowSeconds);
  if (count > limit) {
    return { ok: false, remaining: 0, retryAfter: windowSeconds };
  }
  return { ok: true, remaining: limit - count, retryAfter: 0 };
}

export function clientIp(req: Request): string {
  const h = req.headers;
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local"
  );
}

export function cleanText(input: unknown, max: number): string {
  if (typeof input !== "string") return "";
  return input
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}