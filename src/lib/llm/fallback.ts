import type { CaseFile, Suspect } from "@/lib/casebook/types";
import type { GameAction, SuspectState } from "@/lib/engine/types";

/**
 * Deterministic dialogue. Used when no LLM is configured, when the provider
 * fails, or when the guardrail pipeline rejects a generation.
 *
 * The game is fully playable in this mode — which is also how CI and offline
 * demos run.
 */
export function fallbackLine(
  _c: CaseFile,
  suspect: Suspect,
  ss: SuspectState,
  action: GameAction,
  extra: { playerText?: string; justRevealed?: string; alreadyAsked?: boolean } = {},
): string {
  const n = ss.turn;
  const name = suspect.name.split(" ")[0];

  if (extra.justRevealed) {
    return `${name} looks away. "I've told you more than I meant to. Don't make me regret it."`;
  }

  if (action.type === "present") {
    const lines = [
      `"That proves nothing about me," ${name} says, too quickly.`,
      `${name} studies the ${extra.playerText ?? "evidence"} without touching it. "You'll have to do better than that."`,
      `"I don't see what that has to do with anything." A pause. "Do you?"`,
    ];
    return lines[n % lines.length];
  }

  if (action.type === "tone") {
    if (action.tone === "empathize") {
      return `${name}'s shoulders drop a fraction. "You're the first person tonight who's asked instead of accused."`;
    }
    if (action.tone === "press") {
      return `${name}'s jaw tightens. "I've told you where I was. I don't care for your tone."`;
    }
    return `${name} goes very still. "Careful. That is a serious thing to say in this house."`;
  }

  if (extra.alreadyAsked) {
    return `"I've already told you," ${name} says. "I was where I said I was."`;
  }

  const byMood: Record<SuspectState["mood"], string[]> = {
    composed: [
      `"Ask what you came to ask," ${name} says. "I have nothing to hide."`,
      `${name} folds ${suspect.pronouns === "she/her" ? "her" : "his"} hands. "You have my statement."`,
    ],
    nervous: [
      `"I've been over this already," ${name} says, not quite meeting your eye.`,
      `${name} starts to answer, stops, and tries again. "It was a difficult evening."`,
    ],
    defensive: [
      `"You're wasting your time," ${name} says. "And mine."`,
      `${name} answers a question you didn't ask. "I hardly think that's relevant."`,
    ],
    breaking: [
      `"I can't— I don't know what you want me to say." ${name}'s voice thins.`,
      `${name} presses a hand to ${suspect.pronouns === "she/her" ? "her" : "his"} mouth. "Please."`,
    ],
  };

  const pool = byMood[ss.mood] ?? byMood.composed;
  return pool[n % pool.length];
}