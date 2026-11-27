import { getCase, toPublicCase } from "@/lib/casebook";
import { isProduction, isRedisConfigured, loadSession } from "@/lib/store";
import GameClient from "@/components/game/GameClient";
import SessionMissing from "@/components/SessionMissing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function PlayPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  const state = await loadSession(sessionId);

  if (!state) {
    return (
      <SessionMissing
        production={isProduction()}
        redisConfigured={isRedisConfigured()}
      />
    );
  }

  const c = getCase(state.caseId);
  if (!c) {
    return (
      <SessionMissing
        production={isProduction()}
        redisConfigured={isRedisConfigured()}
      />
    );
  }

  return (
    <GameClient
      sessionId={sessionId}
      initialState={state}
      publicCase={toPublicCase(c)}
    />
  );
}