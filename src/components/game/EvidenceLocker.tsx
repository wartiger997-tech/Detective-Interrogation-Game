"use client";

import { motion } from "framer-motion";
import { Paperclip, Search } from "lucide-react";
import type { PublicCase } from "@/lib/casebook/types";

export function EvidenceLocker({
  c,
  selectedId,
  onSelect,
  suspectName,
  onPresent,
  busy,
}: {
  c: PublicCase;
  selectedId: string | null;
  onSelect: (id: string) => void;
  suspectName: string;
  onPresent: () => void;
  busy: boolean;
}) {
  const selected = c.evidence.find((e) => e.id === selectedId) ?? null;

  return (
    <div className="panel p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="label flex items-center gap-1.5">
          <Search className="h-3 w-3" /> Evidence locker
        </span>
        <span className="text-[10px] text-muted">{c.evidence.length} exhibits</span>
      </div>

      <div className="grid max-h-[34vh] grid-cols-2 gap-1.5 overflow-y-auto pr-0.5 lg:max-h-[30vh]">
        {c.evidence.map((e) => {
          const active = e.id === selectedId;
          return (
            <motion.button
              key={e.id}
              type="button"
              onClick={() => onSelect(e.id)}
              layout
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className={`rounded-lg border p-2 text-left transition-colors ${
                active
                  ? "border-amber/60 bg-amber/[0.08]"
                  : "border-line bg-panel2/50 hover:border-amber/30"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-sm" aria-hidden>
                  {e.icon}
                </span>
                <span className="truncate text-[11px] font-medium text-parchment/90">
                  {e.name}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-[9px] leading-snug text-muted">
                {e.summary}
              </p>
            </motion.button>
          );
        })}
      </div>

      {selected ? (
        <div className="mt-2 rounded-lg border border-amber/30 bg-amber/[0.05] p-2.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber/80">
            {selected.name}
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-parchment/80">
            {selected.detail}
          </p>
          <p className="mt-1.5 text-[10px] leading-relaxed text-teal/90">
            Proves: {selected.proves}
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={onPresent}
            className="btn-primary mt-2 w-full py-1.5 text-[11px]"
          >
            <Paperclip className="h-3.5 w-3.5" /> Present to {suspectName}
          </button>
        </div>
      ) : (
        <p className="mt-2 px-1 text-[10px] text-muted/70">
          Select an exhibit, then present it to the suspect you&apos;re questioning.
        </p>
      )}
    </div>
  );
}