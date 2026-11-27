"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { PublicCase } from "@/lib/casebook/types";
import type { GameState } from "@/lib/engine/types";
import { stateOf } from "@/lib/game/selectors";
import { Meter, MoodBadge, Portrait } from "./atoms";

export function SuspectRail({
  c,
  state,
  busy,
  onSwitch,
}: {
  c: PublicCase;
  state: GameState;
  busy: boolean;
  onSwitch: (id: string) => void;
}) {
  const active = c.suspects.find((s) => s.id === state.activeSuspectId) ?? c.suspects[0];
  const ss = active ? stateOf(state, active.id) : undefined;

  return (
    <div className="panel p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="label">Suspects</span>
        <span className="text-[10px] text-muted">{c.suspects.length} in the house</span>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {c.suspects.map((s) => {
          const st = stateOf(state, s.id);
          const isActive = s.id === state.activeSuspectId;
          return (
            <motion.button
              key={s.id}
              type="button"
              disabled={busy}
              onClick={() => onSwitch(s.id)}
              layout
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.99 }}
              className={`relative flex min-w-[190px] items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors lg:min-w-0 ${
                isActive
                  ? "border-amber/50 bg-amber/5"
                  : "border-transparent hover:border-line hover:bg-panel2/60"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="active-suspect"
                  className="absolute inset-0 rounded-xl border border-amber/40 bg-amber/[0.06]"
                  transition={{ type: "spring", stiffness: 260, damping: 26 }}
                />
              )}
              <Portrait suspect={s} size={38} active={isActive} />
              <div className="relative min-w-0 flex-1">
                <p className="truncate text-[13px] font-medium text-parchment">{s.name}</p>
                <p className="truncate text-[10px] text-muted">{s.role}</p>
              </div>
              {st && (
                <span className="relative">
                  <MoodBadge mood={st.mood} />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {active && ss && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="mt-3 border-t border-line px-1 pt-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-medium text-parchment/90">{active.name}</p>
              <MoodBadge mood={ss.mood} />
            </div>
            <div className="mt-2.5 space-y-2">
              <Meter label="Trust" value={ss.trust} tone="teal" />
              <Meter label="Stress" value={ss.stress} tone="blood" />
            </div>
            <p className="mt-3 text-[10px] leading-relaxed text-muted">
              <span className="text-parchment/70">Alibi:</span> {active.alibi}
            </p>
            <p className="mt-2 text-[10px] italic leading-relaxed text-muted/70">
              {active.tells[ss.mood]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}