import OpenAI from "openai";
import { z } from "zod";
import { buildMessages } from "./prompt";
import type { LlmHealth, LlmPort, LlmTurnRequest, LlmTurnResult } from "./types";

const TurnSchema = z.object({
  line: z.string().min(1),
  trustDelta: z.number().optional(),
  stressDelta: z.number().optional(),
});

/**
 * Free-tier OpenRouter models, in priority order.
 *
 * OpenRouter's `:free` variants are rate-limited (roughly 20 req/min and a
 * daily cap that depends on account credit). The engine treats a rate-limit or
 * unavailable model as a soft failure: it tries the next candidate, then falls
 * back to authored dialogue. The game never blocks.
 *
 * Override with OPENROUTER_MODEL to pin a model (free or paid).
 */
export const FREE_MODEL_CANDIDATES = [
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-31b-it:free",
  "inclusionai/ling-3.2-flash:free",
] as const;

export function modelCandidates(): string[] {
  const configured = process.env.OPENROUTER_MODEL?.trim();
  const list = configured ? [configured, ...FREE_MODEL_CANDIDATES] : [...FREE_MODEL_CANDIDATES];
  return Array.from(new Set(list));
}

export class OpenRouterLlm implements LlmPort {
  private readonly client: OpenAI | null;
  private readonly candidates: string[];

  constructor() {
    const apiKey = process.env.OPENROUTER_API_KEY;
    this.candidates = modelCandidates();
    this.client = apiKey
      ? new OpenAI({
          apiKey,
          baseURL: "https://openrouter.ai/api/v1",
          timeout: 20_000,
          maxRetries: 0,
          defaultHeaders: {
            "HTTP-Referer":
              process.env.NEXT_PUBLIC_SITE_URL || "https://the-last-alibi.vercel.app",
            "X-Title": "The Last Alibi",
          },
        })
      : null;
  }

  get health(): LlmHealth {
    return {
      configured: !!this.client,
      model: this.candidates[0],
      freeTier: true,
      candidates: this.candidates,
    };
  }

  async generateTurn(req: LlmTurnRequest): Promise<LlmTurnResult> {
    if (!this.client) throw new Error("LLM not configured");
    const { system, user } = buildMessages(req);
    const messages = [
      { role: "system" as const, content: system },
      { role: "user" as const, content: user },
    ];

    let lastError: unknown;
    for (const model of this.candidates) {
      const isReasoning = /nemotron|reason|r1|o1|o3/i.test(model);
      const isFree = model.endsWith(":free");
      // Free reasoning models can return `content: null` under strict JSON
      // mode, so they use prompt-enforced JSON + zod validation instead.
      const modes = isFree || isReasoning ? [false] : [true, false];

      for (const strict of modes) {
        try {
          const res = await this.client.chat.completions.create({
            model,
            temperature: 0.85,
            // Reasoning models spend tokens before the answer.
            max_tokens: 1200,
            ...(strict ? { response_format: { type: "json_object" as const } } : {}),
            ...(isReasoning ? { reasoning: { effort: "low" } } : {}),
            messages,
          });

          const content = res.choices[0]?.message?.content?.trim() ?? "";
          if (!content) throw new Error("empty completion");
          const parsed = TurnSchema.parse(JSON.parse(content));
          return {
            line: parsed.line,
            trustDelta: parsed.trustDelta ?? 0,
            stressDelta: parsed.stressDelta ?? 0,
          };
        } catch (err) {
          lastError = err;
          const status = (err as { status?: number })?.status;
          if (status === 429 || status === 404 || status === 402 || status === 503) {
            console.warn(`[llm] ${model} unavailable (${status}); trying next route`);
            break;
          }
          if (strict) {
            console.warn(`[llm] ${model} strict JSON failed; retrying plain`);
            continue;
          }
          console.warn(`[llm] ${model} failed: ${(err as Error)?.message}`);
          break;
        }
      }
    }
    throw lastError instanceof Error ? lastError : new Error("All models failed");
  }
}

let cached: LlmPort | null | undefined;

/** Returns null when no key is configured — the engine then uses authored fallback. */
export function getLlm(): LlmPort | null {
  if (cached !== undefined) return cached;
  const llm = new OpenRouterLlm();
  cached = llm.health.configured ? llm : null;
  return cached;
}

export function llmHealth(): LlmHealth {
  return new OpenRouterLlm().health;
}