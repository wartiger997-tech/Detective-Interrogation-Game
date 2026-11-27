import type { Mood, Tone } from "@/lib/casebook/types";

export interface LlmTurnRequest {
  caseTitle: string;
  suspect: {
    id: string;
    name: string;
    role: string;
    bio: string;
    alibi: string;
    style: string;
    forbidden: string[];
  };
  state: {
    mood: Mood;
    trust: number;
    stress: number;
    flags: string[];
    revealedSecrets: { id: string; label: string }[];
  };
  action: {
    type: "ask" | "present" | "tone";
    tone?: Tone;
    playerText?: string;
    topicHint?: string;
  };
  /** Secrets the engine has already authorised. Always empty in practice:
   *  reveals are deterministic and never LLM-authored. */
  allowedFlags: string[];
  justRevealed?: string;
  alreadyAsked?: boolean;
  recentLines: string[];
}

export interface LlmTurnResult {
  line: string;
  mood?: Mood;
  trustDelta?: number;
  stressDelta?: number;
  revealedSecretIds?: string[];
  flags?: string[];
}

export interface LlmPort {
  generateTurn(req: LlmTurnRequest): Promise<LlmTurnResult>;
}

export interface LlmHealth {
  configured: boolean;
  model?: string;
  freeTier?: boolean;
  candidates?: string[];
}