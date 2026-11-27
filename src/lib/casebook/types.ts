/**
 * Case bible types — the canon.
 *
 * The LLM never receives this file. It receives a role-scoped, redacted
 * projection built by `toPublicCase()` / `buildPromptContext()`.
 */

export type Mood = "composed" | "nervous" | "defensive" | "breaking";
export type Tone = "empathize" | "press" | "accuse";
export type Difficulty = "rookie" | "detective" | "inspector";
export type EvidenceKind = "physical" | "document" | "testimony" | "digital";

export interface Evidence {
  id: string;
  name: string;
  kind: EvidenceKind;
  icon: string;
  /** One-line, player-facing. */
  summary: string;
  /** Longer examine text. */
  detail: string;
  /** What it establishes, in plain language. */
  proves: string;
  foundAt: string;
}

export interface Contradiction {
  /** Authored, canonical reaction. The LLM never writes this. */
  line: string;
  stress: number;
  trust: number;
  revealsSecrets?: string[];
  flags?: string[];
}

export interface Claim {
  id: string;
  topicId: string;
  /** The statement, as the suspect says it. */
  text: string;
  /** Evidence ids that break this claim. Empty = witness statement. */
  evidenceIds: string[];
  contradiction?: Contradiction;
  /** Only show this claim in the notebook after this flag is set. */
  requiresFlags?: string[];
}

export interface Secret {
  id: string;
  label: string;
  /** Player-facing reveal text. */
  text: string;
  requires: {
    flags?: string[];
    minTrust?: number;
    minStress?: number;
  };
  /** Flags added when revealed. */
  flags?: string[];
}

export interface Topic {
  id: string;
  label: string;
  /** What the player asks. */
  prompt: string;
  /** Guidance for the LLM, not shown to the player. */
  hint: string;
  minTrust?: number;
  requiresFlags?: string[];
  /** Deterministic secret reveal when requirements are met. */
  revealsSecretId?: string;
}

export interface Suspect {
  id: string;
  name: string;
  role: string;
  age: number;
  pronouns: string;
  portrait: { initials: string; hue: number; emoji: string };
  bio: string;
  alibi: string;
  baseline: { trust: number; stress: number };
  style: string;
  topics: Topic[];
  claims: Claim[];
  secrets: Secret[];
  /** Facts/phrases this suspect must never state. */
  forbidden: string[];
  tells: Record<Mood, string>;
}

export interface DeductionOption {
  id: string;
  label: string;
}

export interface Solution {
  culpritId: string;
  methodId: string;
  motiveId: string;
  requiredEvidence: string[];
  requiredFlags: string[];
  explanation: string;
}

export interface CaseFile {
  id: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  minutes: number;
  era: string;
  location: string;
  contentWarnings: string[];
  victim: {
    name: string;
    age: number;
    role: string;
    cause: string;
    timeOfDeath: string;
    foundAt: string;
    foundBy: string;
  };
  briefing: string;
  objectives: string[];
  evidence: Evidence[];
  suspects: Suspect[];
  deductionOptions: {
    methods: DeductionOption[];
    motives: DeductionOption[];
  };
  solution: Solution;
  scoring: {
    base: number;
    perSecret: number;
    perContradiction: number;
    perWrongDeduction: number;
    perIrrelevantEvidence: number;
    maxTimeBonus: number;
    strikes: Record<Difficulty, number>;
  };
}

/* ── Client-safe projections ─────────────────────────────────────────────── */

export interface PublicClaim {
  id: string;
  text: string;
  topicId: string;
  requiresFlags?: string[];
}

export interface PublicSuspect {
  id: string;
  name: string;
  role: string;
  age: number;
  pronouns: string;
  portrait: Suspect["portrait"];
  bio: string;
  alibi: string;
  style: string;
  topics: Topic[];
  claims: PublicClaim[];
  tells: Record<Mood, string>;
}

export interface PublicCase {
  id: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  minutes: number;
  era: string;
  location: string;
  contentWarnings: string[];
  victim: CaseFile["victim"];
  briefing: string;
  objectives: string[];
  evidence: Evidence[];
  suspects: PublicSuspect[];
  deductionOptions: CaseFile["deductionOptions"];
  scoring: CaseFile["scoring"];
  strikes: Record<Difficulty, number>;
}