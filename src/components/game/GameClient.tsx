"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Scale,
  Volume2,
  VolumeX,
  Fingerprint,
  AlertCircle,
} from "lucide-react";
import type { Evidence, PublicCase } from "@/lib/casebook/types";
import type { GameAction, GameEvent, GameState } from "@/lib/engine/types";
import { strikesLeft } from "@/lib/game/selectors";
import { SuspectRail } from "./SuspectRail";
import { DialogueFeed } from "./DialogueFeed";
import { Composer } from "./Composer";
import { EvidenceLocker } from "./EvidenceLocker";
import { Notebook } from "./Notebook";
import { BriefModal, DeductionModal, EndingOverlay } from "./Modals";
import { Scene3D } from "@/components/fx/Scene3D";

export default function GameClient({
  sessionId,
  initialState,
  publicCase,
}: {
  sessionId: string;
  initialState: GameState;
  publicCase: PublicCase;
}) {
  const [state, setState] = useState<GameState>(initialState);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [briefOpen, setBriefOpen] = useState(initialState.phase === "briefing");
  const [deductionOpen, setDeductionOpen] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const lastSpoken = useRef<string | null>(
    initialState.log.at(-1)?.id ?? null,
  );

  const active =
    publicCase.suspects.find((s) => s.id === state.activeSuspectId) ??
    publicCase.suspects[0];
  const selectedEvidence: Evidence | null =
    publicCase.evidence.find((e) => e.id === selectedId) ?? null;

  const act = useCallback(
    async (action: GameAction) => {
      if (busy) return;
      setBusy(true);
      setError(null);
      try {
        const res = await fetch(`/api/sessions/${sessionId}/actions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, version: state.updatedAt }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.state) setState(data.state);
          throw new Error(data.error?.message ?? "The action failed.");
        }
        setState(data.state as GameState);
        if (action.type === "deduce") setDeductionOpen(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        setBusy(false);
      }
    },
    [busy, sessionId, state.updatedAt],
  );

  // Optional voice: speak only new suspect lines.
  useEffect(() => {
    if (!voiceOn || typeof window === "undefined" || !window.speechSynthesis) return;
    const fresh = state.log.filter(
      (e) =>
        e.id !== lastSpoken.current &&
        e.actor === "suspect" &&
        (e.kind === "dialogue" || e.kind === "contradiction"),
    );
    const last = fresh.at(-1);
    if (last) {
      lastSpoken.current = last.id;
      const u = new SpeechSynthesisUtterance(last.text);
      u.rate = 0.95;
      u.pitch = 0.9;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    } else {
      lastSpoken.current = state.log.at(-1)?.id ?? null;
    }
  }, [state.log, voiceOn]);

  function presentSelected() {
    if (!selectedEvidence || !active) return;
    void act({
      type: "present",
      suspectId: active.id,
      evidenceId: selectedEvidence.id,
    });
    setSelectedId(null);
  }

  const ending = state.ending;
  const progressPct = Math.min(
    100,
    (Object.values(state.suspects).reduce(
      (n, s) => n + s.contradictedClaims.length + s.revealedSecrets.length,
      0,
    ) /
      (publicCase.suspects.length * 2)) *
      100,
  );

  return (
    <div className="relative min-h-screen">
      <Scene3D dim />
      <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-2.5">
          <Link href="/" className="btn-ghost p-1.5" aria-label="Back to cases">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="hidden items-center gap-2 sm:flex">
            <Fingerprint className="h-4 w-4 text-amber" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
              The Last Alibi
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-parchment">{publicCase.title}</p>
            <p className="truncate text-[10px] text-muted">
              {state.playerName} · {state.difficulty} · {publicCase.era}
            </p>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right">
              <p className="label">Score</p>
              <p className="display text-sm text-amber tabular-nums">{state.score}</p>
            </div>
            <div className="text-right">
              <p className="label">Strikes</p>
              <div className="mt-1 flex gap-1">
                {Array.from({ length: state.maxStrikes }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-1.5 w-1.5 rounded-full ${
                      i < state.strikes ? "bg-blood" : "bg-line"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setVoiceOn((v) => !v)}
            className="btn-ghost p-1.5"
            aria-label={voiceOn ? "Mute voice" : "Enable voice"}
            title={voiceOn ? "Mute voice" : "Enable voice"}
          >
            {voiceOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setBriefOpen(true)}
            className="btn px-2.5 py-1.5 text-[11px]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Brief</span>
          </button>
          <button
            type="button"
            onClick={() => setDeductionOpen(true)}
            disabled={busy || state.phase === "solved" || state.phase === "failed"}
            className="btn-primary px-3 py-1.5 text-[11px]"
          >
            <Scale className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Make your case</span>
            <span className="sm:hidden">Accuse</span>
          </button>
        </div>
        <div className="h-0.5 w-full bg-line">
          <motion.div
            className="h-full bg-gradient-to-r from-amber to-teal"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          />
        </div>
      </header>

      <AnimatePresence>
        {error && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="mx-auto mt-3 flex max-w-[1500px] items-start gap-2 px-4"
        >
          <div className="flex w-full items-center gap-2 rounded-lg border border-blood/40 bg-blood/10 px-3 py-2 text-xs text-blood">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="flex-1">{error}</span>
            <button type="button" onClick={() => setError(null)} className="text-xs underline">
              dismiss
            </button>
          </div>
        </motion.div>
        )}
      </AnimatePresence>

      <main className="relative z-10 mx-auto grid max-w-[1500px] gap-3 px-4 py-3 lg:grid-cols-[280px_minmax(0,1fr)_360px]">
        <aside className="min-w-0">
          <SuspectRail
            c={publicCase}
            state={state}
            busy={busy}
            onSwitch={(id) => void act({ type: "switch", suspectId: id })}
          />
        </aside>

        <section className="flex min-w-0 flex-col">
          <DialogueFeed c={publicCase} events={state.log} busy={busy} />
          <Composer
            c={publicCase}
            state={state}
            busy={busy}
            selectedEvidence={selectedEvidence}
            onClearEvidence={() => setSelectedId(null)}
            onAction={(a) => void act(a)}
          />
        </section>

        <aside className="min-w-0 space-y-3">
          <EvidenceLocker
            c={publicCase}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId((cur) => (cur === id ? null : id))}
            suspectName={active?.name.split(" ")[0] ?? "suspect"}
            onPresent={presentSelected}
            busy={busy}
          />
          <Notebook c={publicCase} state={state} suspectId={state.activeSuspectId} />
          <div className="panel flex items-center justify-between px-3 py-2 text-[10px] text-muted">
            <span>
              {strikesLeft(state)} strike{strikesLeft(state) === 1 ? "" : "s"} left
            </span>
            <span>Case progress</span>
          </div>
        </aside>
      </main>

      <AnimatePresence>
        {briefOpen && (
          <BriefModal key="brief" c={publicCase} onClose={() => setBriefOpen(false)} />
        )}

        {deductionOpen && !ending && (
          <DeductionModal
            key="deduction"
            c={publicCase}
            state={state}
            busy={busy}
            onClose={() => setDeductionOpen(false)}
            onSubmit={(t) => void act({ type: "deduce", ...t })}
          />
        )}

        {ending && (
          <EndingOverlay
            key="ending"
            ending={ending}
            busy={busy}
            onReset={() => {
              setDeductionOpen(false);
              setSelectedId(null);
              void act({ type: "reset" });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}