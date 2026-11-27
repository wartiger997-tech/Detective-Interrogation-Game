"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, HeartHandshake, Flame, Gavel, X, Paperclip } from "lucide-react";
import type { Evidence, PublicCase, Tone } from "@/lib/casebook/types";
import type { GameAction, GameState } from "@/lib/engine/types";
import { availableTopics, stateOf } from "@/lib/game/selectors";

export function Composer({
  c,
  state,
  busy,
  selectedEvidence,
  onClearEvidence,
  onAction,
}: {
  c: PublicCase;
  state: GameState;
  busy: boolean;
  selectedEvidence: Evidence | null;
  onClearEvidence: () => void;
  onAction: (a: GameAction) => void;
}) {
  const [text, setText] = useState("");
  const suspect = c.suspects.find((s) => s.id === state.activeSuspectId);
  const ss = suspect ? stateOf(state, suspect.id) : undefined;
  const topics = suspect ? availableTopics(c, state, suspect.id) : [];

  if (!suspect || !ss) return null;

  function send() {
    const t = text.trim();
    if (!t || busy) return;
    onAction({ type: "ask", suspectId: suspect!.id, text: t });
    setText("");
  }

  const tones: { tone: Tone; label: string; icon: typeof HeartHandshake }[] = [
    { tone: "empathize", label: "Empathize", icon: HeartHandshake },
    { tone: "press", label: "Press", icon: Flame },
    { tone: "accuse", label: "Accuse", icon: Gavel },
  ];

  return (
    <div className="panel mt-3 p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="label">Question {suspect.name.split(" ")[0]}</span>
        <span className="text-[10px] text-muted">
          trust {ss.trust} · stress {ss.stress}
        </span>
      </div>

      {topics.length > 0 && (
        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {topics.map((t) => {
            const asked = ss.askedTopics.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                disabled={busy}
                onClick={() => onAction({ type: "ask", suspectId: suspect.id, topicId: t.id })}
                className={`chip ${asked ? "opacity-50" : ""}`}
              >
                {asked ? "✓ " : ""}
                {t.label}
              </button>
            );
          })}
        </div>
      )}

      {selectedEvidence && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="mb-2.5 flex items-center justify-between gap-2 overflow-hidden rounded-lg border border-amber/40 bg-amber/[0.07] px-3 py-2"
        >
          <span className="flex min-w-0 items-center gap-2 text-[11px] text-amber-soft">
            <Paperclip className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Present <strong className="font-semibold">{selectedEvidence.name}</strong> to{" "}
              {suspect.name.split(" ")[0]}
            </span>
          </span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                onAction({
                  type: "present",
                  suspectId: suspect.id,
                  evidenceId: selectedEvidence.id,
                });
                onClearEvidence();
              }}
              className="btn-primary px-2.5 py-1 text-[11px]"
            >
              Present
            </button>
            <button
              type="button"
              onClick={onClearEvidence}
              className="btn-ghost p-1"
              aria-label="Clear selected evidence"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}

      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          maxLength={400}
          placeholder="Ask your own question…"
          aria-label="Ask the suspect a question"
          className="min-w-0 flex-1 rounded-lg border border-line bg-ink/70 px-3 py-2.5 text-sm text-parchment outline-none placeholder:text-muted/60 focus:border-amber/70"
        />
        <button
          type="button"
          onClick={send}
          disabled={busy || !text.trim()}
          className="btn-primary px-3 py-2.5"
          aria-label="Send question"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-[10px] uppercase tracking-[0.16em] text-muted">Tone</span>
        {tones.map((t) => (
          <button
            key={t.tone}
            type="button"
            disabled={busy}
            onClick={() => onAction({ type: "tone", suspectId: suspect.id, tone: t.tone })}
            className="btn px-2.5 py-1.5 text-[11px]"
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
        <span className="ml-auto hidden text-[10px] text-muted/60 sm:block">
          Empathy opens doors. Pressure breaks them.
        </span>
      </div>
    </div>
  );
}