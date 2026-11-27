import type { Difficulty, Mood, Tone } from "@/lib/casebook/types";

export type Phase = "briefing" | "active" | "solved" | "failed";

export interface SuspectState {
  mood: Mood;
  trust: number;
  stress: number;
  turn: number;
  askedTopics: string[];
  contradictedClaims: string[];
  revealedSecrets: string[];
  flags: string[];
}

export type EventKind =
  | "dialogue"
  | "contradiction"
  | "secret"
  | "system"
  | "mood"
  | "ending";

export interface GameEvent {
  id: string;
  at: number;
  kind: EventKind;
  actor: "player" | "suspect" | "system";
  text: string;
  suspectId?: string;
  mood?: Mood;
  tone?: Tone;
  evidenceId?: string;
  deltas?: { trust?: number; stress?: number };
  reveals?: string[];
}

export interface Theory {
  culpritId: string;
  methodId: string;
  motiveId: string;
  evidenceIds: string[];
}

export interface ScoreBreakdown {
  base: number;
  secrets: number;
  contradictions: number;
  wrongDeductions: number;
  irrelevantEvidence: number;
  timeBonus: number;
  total: number;
}

export interface Ending {
  won: boolean;
  rank: "S" | "A" | "B" | "C" | "F";
  title: string;
  text: string;
  breakdown: ScoreBreakdown;
}

export interface JournalEntry {
  suspectId: string;
  id: string;
  label: string;
  text: string;
  at: number;
}

export interface GameState {
  version: 1;
  caseId: string;
  difficulty: Difficulty;
  phase: Phase;
  playerName: string;
  activeSuspectId: string;
  evidenceFound: string[];
  suspects: Record<string, SuspectState>;
  journal: JournalEntry[];
  log: GameEvent[];
  strikes: number;
  maxStrikes: number;
  irrelevantPresents: number;
  score: number;
  startedAt: number;
  updatedAt: number;
  theory?: Theory;
  ending?: Ending;
}

export type GameAction =
  | { type: "ask"; suspectId: string; topicId?: string; text?: string }
  | { type: "present"; suspectId: string; evidenceId: string }
  | { type: "tone"; suspectId: string; tone: Tone }
  | { type: "switch"; suspectId: string }
  | {
      type: "deduce";
      culpritId: string;
      methodId: string;
      motiveId: string;
      evidenceIds: string[];
    }
  | { type: "reset" };

export interface ReduceOptions {
  now?: number;
  llm?: import("@/lib/llm/types").LlmPort | null;
}

export interface ReduceResult {
  state: GameState;
  events: GameEvent[];
}