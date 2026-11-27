import type { LlmTurnResult } from "./types";

export interface SanitizeContext {
  forbidden: string[];
  maxLen?: number;
}

export type SanitizeResult =
  | {
      ok: true;
      line: string;
      trustDelta: number;
      stressDelta: number;
      blocked: string[];
    }
  | { ok: false; errors: string[]; blocked: string[] };

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function clampDelta(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * The last line of defence before a model sentence reaches the player.
 *
 * - schema shape
 * - length
 * - forbidden phrases (canon leaks)
 * - control characters / whitespace
 * - delta clamping
 * - mood is advisory and ignored by the engine
 */
export function sanitizeTurn(
  raw: LlmTurnResult,
  ctx: SanitizeContext,
): SanitizeResult {
  const errors: string[] = [];
  const blocked: string[] = [];
  const maxLen = ctx.maxLen ?? 600;

  if (!raw || typeof raw !== "object") {
    return { ok: false, errors: ["not an object"], blocked };
  }

  let line = typeof raw.line === "string" ? raw.line : "";
  line = line.replace(CONTROL, " ").replace(/\s+/g, " ").trim();

  if (line.length < 2) errors.push("empty line");
  if (line.length > maxLen) {
    blocked.push("length");
    line = `${line.slice(0, maxLen - 1).trimEnd()}…`;
  }

  const lower = line.toLowerCase();
  for (const phrase of ctx.forbidden) {
    const p = phrase.trim().toLowerCase();
    if (p && lower.includes(p)) {
      blocked.push(phrase);
      errors.push(`forbidden phrase: ${phrase}`);
    }
  }

  // A model that narrates a confession in the first person is leaking canon.
  if (/\b(i killed|i murdered|i did it|i confess)\b/i.test(line)) {
    // Only a hard block when the suspect's own forbidden list doesn't already
    // cover it; the engine treats this as a canon leak.
    if (!ctx.forbidden.some((f) => /kill|murder/i.test(f))) {
      blocked.push("first-person-confession");
      errors.push("first-person confession");
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors, blocked };
  }

  return {
    ok: true,
    line,
    trustDelta: clampDelta(Number(raw.trustDelta ?? 0), -10, 10),
    stressDelta: clampDelta(Number(raw.stressDelta ?? 0), -10, 15),
    blocked,
  };
}

/** Case-insensitive forbidden phrase check used by tests and the fact scanner. */
export function containsForbidden(line: string, forbidden: string[]): string | null {
  const lower = line.toLowerCase();
  for (const p of forbidden) {
    if (p.trim() && lower.includes(p.trim().toLowerCase())) return p;
  }
  return null;
}