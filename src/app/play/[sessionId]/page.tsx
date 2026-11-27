import { notFound } from "next/navigation";
import { getCase, toPublicCase } from "@/lib/casebook";
import { loadSession } from "@/lib/store";
import GameClient from "@/components/game/GameClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function PlayPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const state = await loadSession(sessionId);
  if (!state) notFound();

  const c = getCase(state.caseId);
  if (!c) notFound();

  return (
    <GameClient
      sessionId={sessionId}
      initialState={state}
      publicCase={toPublicCase(c)}
    />
  );
}