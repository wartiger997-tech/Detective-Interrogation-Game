import { NextResponse } from "next/server";
import { getCase, toPublicCase } from "@/lib/casebook";
import { loadSession } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const state = await loadSession(id);
    if (!state) {
      return NextResponse.json(
        { ok: false, error: { code: "session_not_found", message: "Session expired or not found." } },
        { status: 404 },
      );
    }
    const c = getCase(state.caseId);
    if (!c) {
      return NextResponse.json(
        { ok: false, error: { code: "case_not_found", message: "Unknown case." } },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true, state, publicCase: toPublicCase(c) });
  } catch (err) {
    console.error("[sessions:get]", err);
    return NextResponse.json(
      { ok: false, error: { code: "internal", message: "Could not load the session." } },
      { status: 500 },
    );
  }
}