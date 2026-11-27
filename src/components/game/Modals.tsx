"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  X,
  Scale,
  Trophy,
  RotateCcw,
  ArrowLeft,
  Check,
  AlertTriangle,
  FileText,
} from "lucide-react";
import type { PublicCase } from "@/lib/casebook/types";
import type { Ending, GameState, Theory } from "@/lib/engine/types";
import { strikesLeft } from "@/lib/game/selectors";

function Overlay({
  children,
  onClose,
  wide = false,
}: {
  children: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/80 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 14, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 280, damping: 26 }}
        className={`panel w-full ${wide ? "max-w-2xl" : "max-w-lg"} p-5`}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export function BriefModal({
  c,
  onClose,
}: {
  c: PublicCase;
  onClose: () => void;
}) {
  return (
    <Overlay onClose={onClose} wide>
      <div className="flex items-start justify-between">
        <div>
          <p className="label">Case brief · {c.era}</p>
          <h2 className="display mt-1 text-2xl">{c.title}</h2>
        </div>
        <button type="button" onClick={onClose} className="btn-ghost p-1" aria-label="Close brief">
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-4 text-[13px] leading-relaxed text-parchment/85">{c.briefing}</p>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="panel-2 p-3">
          <p className="label">Victim</p>
          <p className="mt-1 text-xs text-parchment/90">
            {c.victim.name}, {c.victim.age}
          </p>
          <p className="text-[11px] text-muted">{c.victim.role}</p>
          <p className="mt-2 text-[11px] text-muted">
            <span className="text-parchment/70">Cause:</span> {c.victim.cause}
          </p>
          <p className="text-[11px] text-muted">
            <span className="text-parchment/70">Found:</span> {c.victim.foundAt} by {c.victim.foundBy}
          </p>
        </div>
        <div className="panel-2 p-3">
          <p className="label">Objectives</p>
          <ul className="mt-1 space-y-1.5">
            {c.objectives.map((o) => (
              <li key={o} className="flex gap-2 text-[11px] leading-relaxed text-parchment/85">
                <Check className="mt-0.5 h-3 w-3 shrink-0 text-amber" />
                {o}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <p className="mt-4 text-[10px] text-muted/70">
        Content warnings: {c.contentWarnings.join(" · ")}
      </p>

      <button type="button" onClick={onClose} className="btn-primary mt-4 w-full">
        Back to the interview
      </button>
    </Overlay>
  );
}

export function DeductionModal({
  c,
  state,
  busy,
  onClose,
  onSubmit,
}: {
  c: PublicCase;
  state: GameState;
  busy: boolean;
  onClose: () => void;
  onSubmit: (t: Omit<Theory, "evidenceIds"> & { evidenceIds: string[] }) => void;
}) {
  const [culpritId, setCulpritId] = useState("");
  const [methodId, setMethodId] = useState("");
  const [motiveId, setMotiveId] = useState("");
  const [evidenceIds, setEvidenceIds] = useState<string[]>([]);

  const ready =
    !!culpritId && !!methodId && !!motiveId && evidenceIds.length >= 3;

  function toggleEvidence(id: string) {
    setEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  return (
    <Overlay onClose={onClose} wide>
      <div className="flex items-start justify-between">
        <div>
          <p className="label flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5" /> Make your case
          </p>
          <h2 className="display mt-1 text-2xl">Name the killer.</h2>
          <p className="mt-1 text-[11px] text-muted">
            {strikesLeft(state)} strike{strikesLeft(state) === 1 ? "" : "s"} left. A wrong
            deduction costs one.
          </p>
        </div>
        <button type="button" onClick={onClose} className="btn-ghost p-1" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4">
        <p className="label mb-1.5">Who killed Lord Blackthorn?</p>
        <div className="grid grid-cols-2 gap-1.5">
          {c.suspects.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setCulpritId(s.id)}
              className={`rounded-lg border px-3 py-2 text-left text-[11px] transition-colors ${
                culpritId === s.id
                  ? "border-amber/60 bg-amber/[0.08] text-parchment"
                  : "border-line bg-panel2/50 text-muted hover:text-parchment"
              }`}
            >
              {s.name}
              <span className="block text-[9px] text-muted">{s.role}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="label mb-1.5">Method</p>
          <div className="space-y-1">
            {c.deductionOptions.methods.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethodId(m.id)}
                className={`w-full rounded-md border px-2.5 py-1.5 text-left text-[11px] ${
                  methodId === m.id
                    ? "border-amber/60 bg-amber/[0.08] text-parchment"
                    : "border-line bg-panel2/40 text-muted hover:text-parchment"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label mb-1.5">Motive</p>
          <div className="space-y-1">
            {c.deductionOptions.motives.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMotiveId(m.id)}
                className={`w-full rounded-md border px-2.5 py-1.5 text-left text-[11px] ${
                  motiveId === m.id
                    ? "border-amber/60 bg-amber/[0.08] text-parchment"
                    : "border-line bg-panel2/40 text-muted hover:text-parchment"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3">
        <div className="mb-1.5 flex items-center justify-between">
          <p className="label flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> Supporting evidence
          </p>
          <span className={`text-[10px] ${evidenceIds.length >= 3 ? "text-teal" : "text-muted"}`}>
            {evidenceIds.length} selected · min 3
          </span>
        </div>
        <div className="grid max-h-40 grid-cols-2 gap-1 overflow-y-auto sm:grid-cols-3">
          {c.evidence.map((e) => {
            const on = evidenceIds.includes(e.id);
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => toggleEvidence(e.id)}
                className={`flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-left text-[10px] ${
                  on
                    ? "border-teal/50 bg-teal/[0.07] text-parchment"
                    : "border-line bg-panel2/40 text-muted hover:text-parchment"
                }`}
              >
                <span
                  className={`grid h-3.5 w-3.5 shrink-0 place-items-center rounded-sm border ${
                    on ? "border-teal bg-teal text-ink" : "border-line"
                  }`}
                >
                  {on && <Check className="h-2.5 w-2.5" />}
                </span>
                <span className="truncate">{e.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {state.strikes > 0 && (
        <p className="mt-3 flex items-center gap-1.5 text-[10px] text-blood/80">
          <AlertTriangle className="h-3 w-3" /> Previous deductions rejected: {state.strikes}
        </p>
      )}

      <button
        type="button"
        disabled={!ready || busy}
        onClick={() => onSubmit({ culpritId, methodId, motiveId, evidenceIds })}
        className="btn-primary mt-4 w-full"
      >
        {busy ? "Presenting…" : "Submit deduction"}
      </button>
      {!ready && (
        <p className="mt-1.5 text-center text-[10px] text-muted/70">
          Choose a culprit, method, motive, and at least three exhibits.
        </p>
      )}
    </Overlay>
  );
}

export function EndingOverlay({
  ending,
  onReset,
  busy,
}: {
  ending: Ending;
  onReset: () => void;
  busy: boolean;
}) {
  const b = ending.breakdown;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/85 p-4 backdrop-blur-sm sm:items-center"
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 24 }}
        className="panel w-full max-w-xl p-6"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="label flex items-center gap-1.5">
              {ending.won ? <Trophy className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
              {ending.won ? "Case closed" : "Case gone cold"}
            </p>
            <h2 className="display mt-1 text-3xl">{ending.title}</h2>
          </div>
          <div
            className={`display grid h-16 w-16 place-items-center rounded-full border text-3xl ${
              ending.won
                ? "border-amber/60 bg-amber/10 text-amber"
                : "border-blood/50 bg-blood/10 text-blood"
            }`}
          >
            {ending.rank}
          </div>
        </div>

        <p className="mt-4 text-[13px] leading-relaxed text-parchment/85">{ending.text}</p>

        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-xl border border-line bg-ink/40 p-4 text-[11px]">
          <Row label="Base" value={b.base} />
          <Row label="Secrets" value={b.secrets} />
          <Row label="Contradictions" value={b.contradictions} />
          <Row label="Wrong deductions" value={b.wrongDeductions} />
          <Row label="Irrelevant evidence" value={b.irrelevantEvidence} />
          <Row label="Time bonus" value={b.timeBonus} />
          <div className="col-span-2 mt-2 flex items-center justify-between border-t border-line pt-2">
            <span className="label">Final score</span>
            <span className="display text-xl text-amber">{b.total}</span>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <button type="button" onClick={onReset} disabled={busy} className="btn-primary flex-1">
            <RotateCcw className="h-4 w-4" /> Play again
          </button>
          <Link href="/" className="btn flex-1">
            <ArrowLeft className="h-4 w-4" /> Back to the manor
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted">{label}</span>
      <span className={`tabular-nums ${value < 0 ? "text-blood/90" : "text-parchment/90"}`}>
        {value > 0 ? `+${value}` : value}
      </span>
    </div>
  );
}