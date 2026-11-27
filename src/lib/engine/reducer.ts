import {
  clamp,
  deriveMood,
  getEvidence,
  getSuspect,
  strikesFor,
} from "@/lib/casebook/utils";
import type {
  CaseFile,
  Claim,
  Difficulty,
  Evidence,
  Secret,
  Suspect,
  Tone,
} from "@/lib/casebook/types";
import type { LlmPort, LlmTurnRequest } from "@/lib/llm/types";
import { fallbackLine } from "@/lib/llm/fallback";
import { sanitizeTurn } from "@/lib/llm/guardrails";
import type {
  Ending,
  GameAction,
  GameEvent,
  GameState,
  ReduceOptions,
  ReduceResult,
  ScoreBreakdown,
  SuspectState,
} from "./types";

const MAX_LOG = 120;
const MAX_TEXT = 400;

let eventSeq = 0;
function eid(): string {
  eventSeq = (eventSeq + 1) % 1_000_000;
  return `e_${Date.now().toString(36)}_${eventSeq}`;
}

function event(e: Omit<GameEvent, "id" | "at">, at: number): GameEvent {
  return { id: eid(), at, ...e };
}

export function createGame(
  c: CaseFile,
  playerName = "Detective",
  difficulty: Difficulty = c.difficulty,
  now = Date.now(),
): GameState {
  const suspects: Record<string, SuspectState> = {};
  for (const s of c.suspects) {
    suspects[s.id] = {
      mood: deriveMood(s.baseline.stress),
      trust: s.baseline.trust,
      stress: s.baseline.stress,
      turn: 0,
      askedTopics: [],
      contradictedClaims: [],
      revealedSecrets: [],
      flags: [],
    };
  }
  return {
    version: 1,
    caseId: c.id,
    difficulty,
    phase: "briefing",
    playerName: playerName.trim().slice(0, 40) || "Detective",
    activeSuspectId: c.suspects[0]?.id ?? "",
    evidenceFound: c.evidence.map((e) => e.id),
    suspects,
    journal: [],
    log: [
      event(
        {
          kind: "system",
          actor: "system",
          text: `Case opened: ${c.title}. ${c.briefing}`,
        },
        now,
      ),
    ],
    strikes: 0,
    maxStrikes: strikesFor(c, difficulty),
    irrelevantPresents: 0,
    score: 0,
    startedAt: now,
    updatedAt: now,
  };
}

/* ── helpers ─────────────────────────────────────────────────────────────── */

function addEvent(state: GameState, e: Omit<GameEvent, "id" | "at">, at: number) {
  state.log.push(event(e, at));
  if (state.log.length > MAX_LOG) state.log = state.log.slice(-MAX_LOG);
}

function addFlags(ss: SuspectState, flags?: string[]) {
  if (!flags) return;
  for (const f of flags) if (!ss.flags.includes(f)) ss.flags.push(f);
}

function requirementsMet(
  req: { flags?: string[]; minTrust?: number; minStress?: number },
  ss: SuspectState,
): boolean {
  if (req.flags && !req.flags.every((f) => ss.flags.includes(f))) return false;
  if (req.minTrust != null && ss.trust < req.minTrust) return false;
  if (req.minStress != null && ss.stress < req.minStress) return false;
  return true;
}

function revealSecret(
  c: CaseFile,
  state: GameState,
  suspect: Suspect,
  secret: Secret,
  at: number,
): boolean {
  const ss = state.suspects[suspect.id];
  if (ss.revealedSecrets.includes(secret.id)) return false;
  if (!requirementsMet(secret.requires, ss)) return false;
  ss.revealedSecrets.push(secret.id);
  addFlags(ss, secret.flags);
  state.journal.push({
    suspectId: suspect.id,
    id: secret.id,
    label: secret.label,
    text: secret.text,
    at,
  });
  addEvent(
    state,
    {
      kind: "secret",
      actor: "system",
      suspectId: suspect.id,
      text: `NEW SECRET — ${secret.label}: ${secret.text}`,
      reveals: [secret.id],
    },
    at,
  );
  return true;
}

function revealAvailableSecrets(
  c: CaseFile,
  state: GameState,
  suspect: Suspect,
  at: number,
): string[] {
  const out: string[] = [];
  for (const s of suspect.secrets) {
    if (revealSecret(c, state, suspect, s, at)) out.push(s.id);
  }
  return out;
}

function applyDeltas(
  ss: SuspectState,
  trust: number,
  stress: number,
): { trust: number; stress: number } {
  const before = { trust: ss.trust, stress: ss.stress };
  ss.trust = clamp(ss.trust + trust);
  ss.stress = clamp(ss.stress + stress);
  ss.mood = deriveMood(ss.stress);
  return {
    trust: ss.trust - before.trust,
    stress: ss.stress - before.stress,
  };
}

function moodEvent(
  state: GameState,
  suspect: Suspect,
  at: number,
): GameEvent | null {
  const ss = state.suspects[suspect.id];
  const prev = state.log
    .slice()
    .reverse()
    .find((e) => e.suspectId === suspect.id && e.mood);
  if (prev && prev.mood !== ss.mood) {
    return event(
      {
        kind: "mood",
        actor: "system",
        suspectId: suspect.id,
        mood: ss.mood,
        text: `${suspect.name} is now ${ss.mood}. ${suspect.tells[ss.mood]}`,
      },
      at,
    );
  }
  return null;
}

function pushMoodEvent(state: GameState, suspect: Suspect, at: number) {
  const e = moodEvent(state, suspect, at);
  if (e) addEvent(state, e, at);
}

/* ── scoring ─────────────────────────────────────────────────────────────── */

export function computeScore(c: CaseFile, state: GameState): ScoreBreakdown {
  const secrets = Object.values(state.suspects).reduce(
    (n, s) => n + s.revealedSecrets.length,
    0,
  );
  const contradictions = Object.values(state.suspects).reduce(
    (n, s) => n + s.contradictedClaims.length,
    0,
  );
  const turns = Object.values(state.suspects).reduce((n, s) => n + s.turn, 0);
  const timeBonus = Math.max(
    0,
    c.scoring.maxTimeBonus - Math.max(0, turns - 8) * 6,
  );
  const total = Math.max(
    0,
    c.scoring.base +
      secrets * c.scoring.perSecret +
      contradictions * c.scoring.perContradiction -
      state.strikes * c.scoring.perWrongDeduction -
      state.irrelevantPresents * c.scoring.perIrrelevantEvidence +
      timeBonus,
  );
  return {
    base: c.scoring.base,
    secrets: secrets * c.scoring.perSecret,
    contradictions: contradictions * c.scoring.perContradiction,
    wrongDeductions: -state.strikes * c.scoring.perWrongDeduction,
    irrelevantEvidence: -state.irrelevantPresents * c.scoring.perIrrelevantEvidence,
    timeBonus,
    total,
  };
}

function rankFor(total: number): Ending["rank"] {
  if (total >= 1600) return "S";
  if (total >= 1300) return "A";
  if (total >= 1000) return "B";
  return "C";
}

/* ── LLM turn ────────────────────────────────────────────────────────────── */

type DialogueAction = Extract<
  GameAction,
  { type: "ask" | "present" | "tone" }
>;

async function generateLine(
  c: CaseFile,
  state: GameState,
  suspect: Suspect,
  action: DialogueAction,
  opts: ReduceOptions,
  extra: { playerText?: string; justRevealed?: string; alreadyAsked?: boolean } = {},
): Promise<{ line: string; trust: number; stress: number }> {
  const ss = state.suspects[suspect.id];
  const fallback = fallbackLine(c, suspect, ss, action, extra);
  if (!opts.llm) return { line: fallback, trust: 0, stress: 0 };

  const recent = state.log
    .filter((e) => e.suspectId === suspect.id && e.kind === "dialogue")
    .slice(-4)
    .map((e) => e.text);

  const req: LlmTurnRequest = {
    caseTitle: c.title,
    suspect: {
      id: suspect.id,
      name: suspect.name,
      role: suspect.role,
      bio: suspect.bio,
      alibi: suspect.alibi,
      style: suspect.style,
      forbidden: suspect.forbidden,
    },
    state: {
      mood: ss.mood,
      trust: ss.trust,
      stress: ss.stress,
      flags: ss.flags,
      revealedSecrets: suspect.secrets
        .filter((s) => ss.revealedSecrets.includes(s.id))
        .map((s) => ({ id: s.id, label: s.label })),
    },
    action: {
      type: action.type,
      tone: action.type === "tone" ? action.tone : undefined,
      playerText: extra.playerText,
      topicHint:
        action.type === "ask" && action.topicId
          ? suspect.topics.find((t) => t.id === action.topicId)?.hint
          : undefined,
    },
    allowedFlags: [],
    justRevealed: extra.justRevealed,
    alreadyAsked: extra.alreadyAsked,
    recentLines: recent,
  };

  try {
    const raw = await opts.llm.generateTurn(req);
    const checked = sanitizeTurn(raw, {
      forbidden: suspect.forbidden,
      maxLen: 600,
    });
    if (checked.ok) {
      return {
        line: checked.line,
        trust: checked.trustDelta,
        stress: checked.stressDelta,
      };
    }
    return { line: fallback, trust: 0, stress: 0 };
  } catch {
    return { line: fallback, trust: 0, stress: 0 };
  }
}

/* ── reducer ─────────────────────────────────────────────────────────────── */

export async function reduceGame(
  c: CaseFile,
  prev: GameState,
  action: GameAction,
  opts: ReduceOptions = {},
): Promise<ReduceResult> {
  const at = opts.now ?? Date.now();
  const state: GameState = structuredClone(prev);
  const events: GameEvent[] = [];
  const emit = (e: Omit<GameEvent, "id" | "at">) => {
    const ev = event(e, at);
    state.log.push(ev);
    if (state.log.length > MAX_LOG) state.log = state.log.slice(-MAX_LOG);
    events.push(ev);
  };

  if (action.type === "reset") {
    const fresh = createGame(c, state.playerName, state.difficulty, at);
    return { state: fresh, events: fresh.log.slice(-1) };
  }

  if (state.phase === "solved" || state.phase === "failed") {
    return { state, events: [] };
  }

  if (action.type === "switch") {
    if (!state.suspects[action.suspectId]) {
      return { state, events: [] };
    }
    state.activeSuspectId = action.suspectId;
    state.updatedAt = at;
    return { state, events };
  }

  if (action.type === "deduce") {
    const r = reduceDeduce(c, state, action, at, emit);
    return { state: r.state, events };
  }

  const suspect = getSuspect(c, action.suspectId);
  const ss = state.suspects[suspect.id];
  if (!ss) return { state, events: [] };
  state.activeSuspectId = suspect.id;

  if (action.type === "ask") {
    const topic = action.topicId
      ? suspect.topics.find((t) => t.id === action.topicId)
      : undefined;
    const playerText = (action.text ?? topic?.prompt ?? "").slice(0, MAX_TEXT);
    if (!playerText.trim()) return { state, events: [] };

    if (topic) {
      if (topic.requiresFlags && !topic.requiresFlags.every((f) => ss.flags.includes(f))) {
        emit({
          kind: "system",
          actor: "system",
          suspectId: suspect.id,
          text: `${suspect.name} won't answer that yet. You need leverage.`,
        });
        return { state, events };
      }
      if (topic.minTrust != null && ss.trust < topic.minTrust) {
        emit({
          kind: "system",
          actor: "system",
          suspectId: suspect.id,
          text: `${suspect.name} isn't ready to trust you with that.`,
        });
        return { state, events };
      }
    }

    const alreadyAsked = !!topic && ss.askedTopics.includes(topic.id);
    if (topic && !alreadyAsked) ss.askedTopics.push(topic.id);

    emit({
      kind: "dialogue",
      actor: "player",
      suspectId: suspect.id,
      text: playerText,
    });

    let justRevealed: string | undefined;
    if (topic?.revealsSecretId) {
      const secret = suspect.secrets.find((s) => s.id === topic.revealsSecretId);
      if (secret && revealSecret(c, state, suspect, secret, at)) {
        justRevealed = secret.text;
      }
    }
    // Any secret whose requirements are now met can surface deterministically.
    const revealed = revealAvailableSecrets(c, state, suspect, at);
    if (!justRevealed && revealed.length > 0) {
      justRevealed = suspect.secrets.find((s) => s.id === revealed[0])?.text;
    }

    const gen = await generateLine(c, state, suspect, action, opts, {
      playerText,
      justRevealed,
      alreadyAsked,
    });
    const decay = state.difficulty === "inspector" ? -1 : 0;
    const applied = applyDeltas(ss, gen.trust + decay, gen.stress + 2);
    ss.turn += 1;

    emit({
      kind: "dialogue",
      actor: "suspect",
      suspectId: suspect.id,
      mood: ss.mood,
      text: gen.line,
      deltas: { trust: applied.trust, stress: applied.stress },
    });
    pushMoodEvent(state, suspect, at);
    state.updatedAt = at;
    state.score = computeScore(c, state).total;
    return { state, events };
  }

  if (action.type === "present") {
    const ev = getEvidence(c, action.evidenceId);
    if (!state.evidenceFound.includes(ev.id)) {
      emit({
        kind: "system",
        actor: "system",
        text: "You haven't examined that yet.",
      });
      return { state, events };
    }

    const claim = suspect.claims.find(
      (cl) =>
        cl.evidenceIds.includes(ev.id) &&
        !ss.contradictedClaims.includes(cl.id),
    );

    if (claim?.contradiction) {
      ss.contradictedClaims.push(claim.id);
      addFlags(ss, claim.contradiction.flags);
      const applied = applyDeltas(
        ss,
        claim.contradiction.trust,
        claim.contradiction.stress,
      );
      ss.turn += 1;
      emit({
        kind: "contradiction",
        actor: "suspect",
        suspectId: suspect.id,
        mood: ss.mood,
        evidenceId: ev.id,
        text: claim.contradiction.line,
        deltas: { trust: applied.trust, stress: applied.stress },
      });
      for (const sid of claim.contradiction.revealsSecrets ?? []) {
        const secret = suspect.secrets.find((s) => s.id === sid);
        if (secret) revealSecret(c, state, suspect, secret, at);
      }
      revealAvailableSecrets(c, state, suspect, at);
      pushMoodEvent(state, suspect, at);
      state.updatedAt = at;
      state.score = computeScore(c, state).total;
      return { state, events };
    }

    // Wrong evidence: the suspect deflects. No strike, but trust drops.
    const decay = state.difficulty === "inspector" ? -1 : 0;
    const applied = applyDeltas(ss, -4 + decay, 3);
    ss.turn += 1;
    state.irrelevantPresents += 1;
    const gen = await generateLine(c, state, suspect, action, opts, {
      playerText: ev.name,
    });
    emit({
      kind: "dialogue",
      actor: "suspect",
      suspectId: suspect.id,
      mood: ss.mood,
      evidenceId: ev.id,
      text: gen.line,
      deltas: { trust: applied.trust, stress: applied.stress },
    });
    pushMoodEvent(state, suspect, at);
    state.updatedAt = at;
    state.score = computeScore(c, state).total;
    return { state, events };
  }

  if (action.type === "tone") {
    const table: Record<Tone, { trust: number; stress: number }> = {
      empathize: { trust: 8, stress: -4 },
      press: { trust: -6, stress: 10 },
      accuse: { trust: -14, stress: 16 },
    };
    const d = table[action.tone];
    const decay = state.difficulty === "inspector" ? -1 : 0;
    const applied = applyDeltas(ss, d.trust + decay, d.stress);
    ss.turn += 1;
    const gen = await generateLine(c, state, suspect, action, opts);
    emit({
      kind: "dialogue",
      actor: "suspect",
      suspectId: suspect.id,
      mood: ss.mood,
      tone: action.tone,
      text: gen.line,
      deltas: { trust: applied.trust, stress: applied.stress },
    });
    const revealed = revealAvailableSecrets(c, state, suspect, at);
    if (revealed.length > 0) {
      // The authored secret event is already in the log; nothing else to do.
    }
    pushMoodEvent(state, suspect, at);
    state.updatedAt = at;
    state.score = computeScore(c, state).total;
    return { state, events };
  }

  return { state, events };
}

/* ── deduction ───────────────────────────────────────────────────────────── */

function reduceDeduce(
  c: CaseFile,
  state: GameState,
  action: Extract<GameAction, { type: "deduce" }>,
  at: number,
  emit: (e: Omit<GameEvent, "id" | "at">) => void,
): ReduceResult {
  const sol = c.solution;
  const allFlags = new Set<string>();
  for (const s of Object.values(state.suspects)) {
    for (const f of s.flags) allFlags.add(f);
  }
  const hasRequiredEvidence = sol.requiredEvidence.every((id) =>
    action.evidenceIds.includes(id),
  );
  const hasRequiredFlags = sol.requiredFlags.every((f) => allFlags.has(f));
  const culpritOk = action.culpritId === sol.culpritId;
  const methodOk = action.methodId === sol.methodId;
  const motiveOk = action.motiveId === sol.motiveId;

  state.theory = {
    culpritId: action.culpritId,
    methodId: action.methodId,
    motiveId: action.motiveId,
    evidenceIds: action.evidenceIds,
  };

  if (culpritOk && methodOk && motiveOk && hasRequiredEvidence && hasRequiredFlags) {
    state.phase = "solved";
    const breakdown = computeScore(c, state);
    const rank = rankFor(breakdown.total);
    state.score = breakdown.total;
    state.ending = {
      won: true,
      rank,
      title: "Case closed",
      text: sol.explanation,
      breakdown,
    };
    state.updatedAt = at;
    emit({
      kind: "ending",
      actor: "system",
      text: `CASE CLOSED — ${sol.explanation}`,
    });
    return { state, events: [] };
  }

  state.strikes += 1;
  const suspect = c.suspects.find((s) => s.id === action.culpritId);
  let hint: string;
  if (!culpritOk) {
    hint = `The evidence does not place ${suspect?.name ?? "that suspect"} in the study at 11:32.`;
  } else if (!methodOk) {
    hint = "The wound is blunt force. Something heavy, with an edge.";
  } else if (!motiveOk) {
    hint = "Follow the money — but ask whose reputation was about to be ruined.";
  } else if (!hasRequiredFlags) {
    hint = "You haven't broken the right alibi yet. The official timeline is still standing.";
  } else {
    hint = "Your theory needs the weapon, the time of death, and the appointment.";
  }

  const ending: Ending | undefined =
    state.strikes >= state.maxStrikes
      ? {
          won: false,
          rank: "F",
          title: "Case gone cold",
          text: "Too many wrong accusations. The killer walks, and the storm covers the road.",
          breakdown: computeScore(c, state),
        }
      : undefined;

  if (ending) {
    state.phase = "failed";
    state.ending = ending;
  }
  state.score = computeScore(c, state).total;
  state.updatedAt = at;

  emit({
    kind: "system",
    actor: "system",
    text: `Deduction rejected. ${hint}`,
  });
  if (ending) {
    emit({ kind: "ending", actor: "system", text: ending.text });
  }
  return { state, events: [] };
}

/* ── selectors used by UI ────────────────────────────────────────────────── */

export function availableTopics(
  c: CaseFile,
  state: GameState,
  suspectId: string,
) {
  const s = getSuspect(c, suspectId);
  const ss = state.suspects[suspectId];
  if (!ss) return [];
  return s.topics.filter((t) => {
    if (t.requiresFlags && !t.requiresFlags.every((f) => ss.flags.includes(f)))
      return false;
    if (t.minTrust != null && ss.trust < t.minTrust) return false;
    return true;
  });
}

export function visibleClaims(c: CaseFile, state: GameState, suspectId: string) {
  const s = getSuspect(c, suspectId);
  const ss = state.suspects[suspectId];
  if (!ss) return [];
  return s.claims.filter(
    (cl) =>
      (!cl.requiresFlags ||
        cl.requiresFlags.every((f) => ss.flags.includes(f))) &&
      (ss.askedTopics.includes(cl.topicId) || ss.contradictedClaims.includes(cl.id)),
  );
}

export function contradictionsFor(
  c: CaseFile,
  state: GameState,
  suspectId: string,
): Claim[] {
  const ss = state.suspects[suspectId];
  if (!ss) return [];
  return getSuspect(c, suspectId).claims.filter((cl) =>
    ss.contradictedClaims.includes(cl.id),
  );
}

export function evidenceById(c: CaseFile, id: string): Evidence | undefined {
  return c.evidence.find((e) => e.id === id);
}