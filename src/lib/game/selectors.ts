import type {
  Mood,
  PublicCase,
  PublicClaim,
  PublicSuspect,
  Topic,
} from "@/lib/casebook/types";
import type { GameState, SuspectState } from "@/lib/engine/types";

export function suspectOf(
  c: PublicCase,
  id: string,
): PublicSuspect | undefined {
  return c.suspects.find((s) => s.id === id);
}

export function stateOf(
  state: GameState,
  id: string,
): SuspectState | undefined {
  return state.suspects[id];
}

export function availableTopics(
  c: PublicCase,
  state: GameState,
  suspectId: string,
): Topic[] {
  const s = suspectOf(c, suspectId);
  const ss = stateOf(state, suspectId);
  if (!s || !ss) return [];
  return s.topics.filter((t) => {
    if (t.requiresFlags && !t.requiresFlags.every((f) => ss.flags.includes(f)))
      return false;
    if (t.minTrust != null && ss.trust < t.minTrust) return false;
    return true;
  });
}

export function visibleClaims(
  c: PublicCase,
  state: GameState,
  suspectId: string,
): (PublicClaim & { contradicted: boolean })[] {
  const s = suspectOf(c, suspectId);
  const ss = stateOf(state, suspectId);
  if (!s || !ss) return [];
  return s.claims
    .filter(
      (cl) =>
        (!cl.requiresFlags ||
          cl.requiresFlags.every((f) => ss.flags.includes(f))) &&
        (ss.askedTopics.includes(cl.topicId) ||
          ss.contradictedClaims.includes(cl.id)),
    )
    .map((cl) => ({
      ...cl,
      contradicted: ss.contradictedClaims.includes(cl.id),
    }));
}

export function revealedSecrets(
  c: PublicCase,
  state: GameState,
  suspectId: string,
): string[] {
  return stateOf(state, suspectId)?.revealedSecrets ?? [];
}

export function moodLabel(m: Mood): string {
  return m.charAt(0).toUpperCase() + m.slice(1);
}

export function moodColor(m: Mood): string {
  switch (m) {
    case "composed":
      return "text-teal border-teal/30 bg-teal/5";
    case "nervous":
      return "text-amber border-amber/30 bg-amber/5";
    case "defensive":
      return "text-orange-300 border-orange-400/30 bg-orange-400/5";
    case "breaking":
      return "text-blood border-blood/30 bg-blood/5";
  }
}

export function strikesLeft(state: GameState): number {
  return Math.max(0, state.maxStrikes - state.strikes);
}

export function progress(state: GameState): number {
  const total =
    Object.values(state.suspects).reduce(
      (n, s) => n + s.contradictedClaims.length + s.revealedSecrets.length,
      0,
    ) + state.evidenceFound.length;
  const goal = 4 + 4 + 10;
  return Math.min(100, Math.round((total / goal) * 100));
}