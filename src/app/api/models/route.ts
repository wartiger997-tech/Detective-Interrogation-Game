import { NextResponse } from "next/server";
import { FREE_MODEL_CANDIDATES, llmHealth, modelCandidates } from "@/lib/llm/openrouter";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Public model manifest. No secrets. Useful for the landing page status badge
 * and for verifying the free-tier route in production.
 */
export async function GET() {
  const health = llmHealth();
  return NextResponse.json({
    ok: true,
    provider: "openrouter",
    freeTier: true,
    primary: modelCandidates()[0],
    candidates: modelCandidates(),
    freeCandidates: FREE_MODEL_CANDIDATES,
    configured: health.configured,
    note: "Free models are rate-limited. The engine falls back to authored dialogue if every route is unavailable.",
  });
}