import { NextResponse } from "next/server";
import { z } from "zod";
import { getCase, toPublicCase } from "@/lib/casebook";
import { createGame } from "@/lib/engine/reducer";
import { saveSession } from "@/lib/store";
import { getStore, isProduction, isRedisConfigured } from "@/lib/store";
import { clientIp, cleanText, rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CreateSchema = z.object({
  caseId: z.string().min(1).max(64),
  playerName: z.string().max(40).optional(),
  difficulty: z.enum(["rookie", "detective", "inspector"]).optional(),
});

export async function POST(req: Request) {
  try {
    const ip = clientIp(req);

    // On Vercel, serverless instances do not share memory. Without Redis a
    // session created here cannot be loaded by the /play render. Fail loudly
    // with the exact fix instead of creating a dead session.
    if (isProduction() && !isRedisConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "storage_not_configured",
            message:
              "Session storage is not configured. Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel → Settings → Environment Variables, then redeploy.",
          },
        },
        { status: 503 },
      );
    }

    const limit = await rateLimit(getStore(), `create:${ip}`, 20, 3600);
    if (!limit.ok) {
      return NextResponse.json(
        { ok: false, error: { code: "rate_limited", message: "Too many cases. Try again later." } },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = CreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "invalid_request", message: "Invalid case request." } },
        { status: 400 },
      );
    }

    const c = getCase(parsed.data.caseId);
    if (!c) {
      return NextResponse.json(
        { ok: false, error: { code: "case_not_found", message: "Unknown case." } },
        { status: 404 },
      );
    }

    const sessionId = crypto.randomUUID();
    const state = createGame(
      c,
      cleanText(parsed.data.playerName, 40) || "Detective",
      parsed.data.difficulty ?? c.difficulty,
    );
    await saveSession(sessionId, state);

    return NextResponse.json({
      ok: true,
      sessionId,
      state,
      publicCase: toPublicCase(c),
    });
  } catch (err) {
    console.error("[sessions:create]", err);
    return NextResponse.json(
      { ok: false, error: { code: "internal", message: "Could not open the case." } },
      { status: 500 },
    );
  }
}