import { NextResponse } from "next/server";
import { z } from "zod";
import { getCase } from "@/lib/casebook";
import { reduceGame } from "@/lib/engine/reducer";
import type { GameAction } from "@/lib/engine/types";
import { getLlm } from "@/lib/llm/openrouter";
import { getStore, loadSession, saveSession, withSessionLock } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const ActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("ask"),
    suspectId: z.string().min(1),
    topicId: z.string().optional(),
    text: z.string().max(400).optional(),
  }),
  z.object({
    type: z.literal("present"),
    suspectId: z.string().min(1),
    evidenceId: z.string().min(1),
  }),
  z.object({
    type: z.literal("tone"),
    suspectId: z.string().min(1),
    tone: z.enum(["empathize", "press", "accuse"]),
  }),
  z.object({ type: z.literal("switch"), suspectId: z.string().min(1) }),
  z.object({
    type: z.literal("deduce"),
    culpritId: z.string().min(1),
    methodId: z.string().min(1),
    motiveId: z.string().min(1),
    evidenceIds: z.array(z.string().min(1)).max(20),
  }),
  z.object({ type: z.literal("reset") }),
]);

const BodySchema = z.object({
  action: ActionSchema,
  version: z.number().int().optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const ip = clientIp(req);
    const limit = await rateLimit(getStore(), `act:${ip}`, 60, 60);
    if (!limit.ok) {
      return NextResponse.json(
        { ok: false, error: { code: "rate_limited", message: "Slow down, detective." } },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: { code: "invalid_action", message: "Invalid action." } },
        { status: 400 },
      );
    }

    const result = await withSessionLock(id, async () => {
      const current = await loadSession(id);
      if (!current) {
        return { kind: "not_found" as const };
      }
      if (parsed.data.version != null && parsed.data.version !== current.updatedAt) {
        return { kind: "conflict" as const, state: current };
      }
      const c = getCase(current.caseId);
      if (!c) return { kind: "not_found" as const };

      const reduced = await reduceGame(
        c,
        current,
        parsed.data.action as GameAction,
        { llm: getLlm() },
      );
      await saveSession(id, reduced.state);
      return { kind: "ok" as const, ...reduced };
    });

    if (result.kind === "not_found") {
      return NextResponse.json(
        { ok: false, error: { code: "session_not_found", message: "Session expired." } },
        { status: 404 },
      );
    }
    if (result.kind === "conflict") {
      return NextResponse.json(
        {
          ok: false,
          error: { code: "version_conflict", message: "Session changed in another tab." },
          state: result.state,
        },
        { status: 409 },
      );
    }

    return NextResponse.json({
      ok: true,
      state: result.state,
      events: result.events,
    });
  } catch (err) {
    console.error("[sessions:action]", err);
    return NextResponse.json(
      { ok: false, error: { code: "internal", message: "The action failed." } },
      { status: 500 },
    );
  }
}