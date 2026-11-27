"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, KeyRound, Scale } from "lucide-react";
import type { PublicCase } from "@/lib/casebook/types";
import type { GameEvent } from "@/lib/engine/types";
import { MoodBadge, Portrait } from "./atoms";

export function DialogueFeed({
  c,
  events,
  busy,
}: {
  c: PublicCase;
  events: GameEvent[];
  busy: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [events.length, busy]);

  return (
    <div className="panel flex min-h-0 flex-col">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-teal breathe" />
          <span className="label">Interview log</span>
        </div>
        <span className="text-[10px] text-muted">Server-authoritative · v{events.length}</span>
      </div>

      <div
        ref={ref}
        className="max-h-[52vh] min-h-[320px] space-y-3 overflow-y-auto px-3 py-4 lg:max-h-[calc(100vh-320px)]"
        aria-live="polite"
        aria-relevant="additions"
      >
        {events.map((e) => (
          <motion.div
            key={e.id}
            layout="position"
            initial={{ opacity: 0, y: 10, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <EventRow e={e} c={c} />
          </motion.div>
        ))}

        {busy && (
          <div className="flex items-center gap-2 pl-2 text-[11px] text-muted">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber" />
            </span>
            waiting for a reply…
          </div>
        )}
      </div>
    </div>
  );
}

function EventRow({ e, c }: { e: GameEvent; c: PublicCase }) {
  const suspect = e.suspectId
    ? c.suspects.find((s) => s.id === e.suspectId)
    : undefined;

  if (e.kind === "dialogue" && e.actor === "player") {
    return (
      <div className="rise flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-amber/25 bg-amber/[0.07] px-3.5 py-2.5">
          <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber/80">
            You
          </p>
          <p className="text-[13px] leading-relaxed text-parchment/95">{e.text}</p>
        </div>
      </div>
    );
  }

  if (e.kind === "dialogue" && e.actor === "suspect" && suspect) {
    return (
      <div className="rise flex gap-2.5">
        <Portrait suspect={suspect} size={30} />
        <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-line bg-panel2/80 px-3.5 py-2.5">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-parchment/80">
              {suspect.name}
            </span>
            {e.mood && <MoodBadge mood={e.mood} />}
          </div>
          <p className="text-[13px] leading-relaxed text-parchment/95">{e.text}</p>
          {e.deltas && (e.deltas.trust || e.deltas.stress) ? (
            <p className="mt-1.5 text-[9px] uppercase tracking-wider text-muted/70">
              {e.deltas.trust ? `trust ${signed(e.deltas.trust)} ` : ""}
              {e.deltas.stress ? `stress ${signed(e.deltas.stress)}` : ""}
            </p>
          ) : null}
        </div>
      </div>
    );
  }

  if (e.kind === "contradiction") {
    return (
      <div className="rise rounded-xl border border-blood/40 bg-blood/[0.06] p-3.5">
        <div className="mb-1.5 flex items-center gap-2">
          <AlertTriangle className="h-3.5 w-3.5 text-blood" />
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-blood">
            Contradiction
          </span>
          {suspect && <span className="text-[10px] text-muted">· {suspect.name}</span>}
        </div>
        <p className="text-[13px] leading-relaxed text-parchment/95">{e.text}</p>
      </div>
    );
  }

  if (e.kind === "secret") {
    return (
      <div className="rise rounded-xl border border-teal/40 bg-teal/[0.06] p-3.5">
        <div className="mb-1.5 flex items-center gap-2">
          <KeyRound className="h-3.5 w-3.5 text-teal" />
          <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-teal">
            Secret unlocked
          </span>
        </div>
        <p className="text-[13px] leading-relaxed text-parchment/95">{e.text}</p>
      </div>
    );
  }

  if (e.kind === "mood") {
    return (
      <p className="rise px-2 text-center text-[10px] italic leading-relaxed text-muted/80">
        {e.text}
      </p>
    );
  }

  if (e.kind === "ending") {
    return (
      <div className="rise flex items-center gap-2 rounded-xl border border-amber/40 bg-amber/[0.06] p-3.5">
        <Scale className="h-4 w-4 text-amber" />
        <p className="text-[13px] leading-relaxed text-parchment/95">{e.text}</p>
      </div>
    );
  }

  // system
  const danger = e.text.startsWith("Deduction rejected");
  return (
    <p
      className={`rise px-2 text-center text-[10px] leading-relaxed ${
        danger ? "text-blood/90" : "text-muted/80"
      }`}
    >
      {e.text}
    </p>
  );
}

function signed(n: number): string {
  return n > 0 ? `+${n}` : `${n}`;
}