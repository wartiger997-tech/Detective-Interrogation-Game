import type {
  CaseFile,
  Difficulty,
  Mood,
  PublicCase,
  PublicSuspect,
  Suspect,
} from "./types";

export const MOODS: Mood[] = ["composed", "nervous", "defensive", "breaking"];

export function deriveMood(stress: number): Mood {
  if (stress >= 75) return "breaking";
  if (stress >= 50) return "defensive";
  if (stress >= 25) return "nervous";
  return "composed";
}

export function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function getSuspect(c: CaseFile, id: string): Suspect {
  const s = c.suspects.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown suspect: ${id}`);
  return s;
}

export function getEvidence(c: CaseFile, id: string) {
  const e = c.evidence.find((x) => x.id === id);
  if (!e) throw new Error(`Unknown evidence: ${id}`);
  return e;
}

/** Strip canon: no solution, no secret text, no contradiction wiring. */
export function toPublicSuspect(s: Suspect): PublicSuspect {
  return {
    id: s.id,
    name: s.name,
    role: s.role,
    age: s.age,
    pronouns: s.pronouns,
    portrait: s.portrait,
    bio: s.bio,
    alibi: s.alibi,
    style: s.style,
    topics: s.topics,
    claims: s.claims.map((c) => ({
      id: c.id,
      text: c.text,
      topicId: c.topicId,
      requiresFlags: c.requiresFlags,
    })),
    tells: s.tells,
  };
}

export function toPublicCase(c: CaseFile): PublicCase {
  return {
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    difficulty: c.difficulty,
    minutes: c.minutes,
    era: c.era,
    location: c.location,
    contentWarnings: c.contentWarnings,
    victim: c.victim,
    briefing: c.briefing,
    objectives: c.objectives,
    evidence: c.evidence,
    suspects: c.suspects.map(toPublicSuspect),
    deductionOptions: c.deductionOptions,
    scoring: c.scoring,
    strikes: c.scoring.strikes,
  };
}

export function strikesFor(c: CaseFile, d: Difficulty): number {
  return c.scoring.strikes[d] ?? c.scoring.strikes.detective;
}