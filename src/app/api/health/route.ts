import { NextResponse } from "next/server";
import { llmHealth } from "@/lib/llm/openrouter";
import {
  isProduction,
  isRedisConfigured,
  storeHealth,
  storeMode,
} from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const [store, llm] = await Promise.all([
    storeHealth(),
    Promise.resolve(llmHealth()),
  ]);
  return NextResponse.json({
    ok: store,
    store: store ? "up" : "down",
    storeMode: storeMode(),
    production: isProduction(),
    redisConfigured: isRedisConfigured(),
    llm: llm.configured
      ? { status: "configured", model: llm.model }
      : { status: "scripted" },
    time: new Date().toISOString(),
  });
}