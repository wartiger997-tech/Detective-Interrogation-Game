"use client";

import { CheckCircle2, Circle, KeyRound, Quote } from "lucide-react";
import type { PublicCase } from "@/lib/casebook/types";
import type { GameState } from "@/lib/engine/types";
import { visibleClaims } from "@/lib/game/selectors";

export function Notebook({
  c,
  state,
  suspectId,
}: {
  c: PublicCase;
  state: GameState;
  suspectId: string;
}) {
  const suspect = c.suspects.find((s) => s.id === suspectId);
  const claims = visibleClaims(c, state, suspectId);
  const secrets = state.journal.filter((j) => j.suspectId === suspectId);
  const ss = state.suspects[suspectId];

  return (
    <div className="panel p-3">
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="label flex items-center gap-1.5">
          <Quote className="h-3 w-3" /> Notebook
        </span>
        <span className="text-[10px] text-muted">
          {ss?.contradictedClaims.length ?? 0} broken
        </span>
      </div>

      <div className="max-h-[38vh] space-y-2 overflow-y-auto pr-0.5 lg:max-h-[34vh]">
        <div>
          <p className="label mb-1 px-1">On the record</p>
          {claims.length === 0 ? (
            <p className="px-1 text-[10px] text-muted/70">
              Ask {suspect?.name.split(" ")[0] ?? "the suspect"} a question to take a statement.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {claims.map((cl) => (
                <li
                  key={cl.id}
                  className={`rounded-lg border px-2.5 py-2 text-[11px] leading-relaxed ${
                    cl.contradicted
                      ? "border-blood/30 bg-blood/[0.05] text-muted line-through decoration-blood/50"
                      : "border-line bg-panel2/50 text-parchment/85"
                  }`}
                >
                  <span className="mr-1.5 inline-flex align-middle">
                    {cl.contradicted ? (
                      <CheckCircle2 className="h-3 w-3 text-blood" />
                    ) : (
                      <Circle className="h-3 w-3 text-muted/50" />
                    )}
                  </span>
                  “{cl.text}”
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="label mb-1 mt-2 px-1">Secrets</p>
          {secrets.length === 0 ? (
            <p className="px-1 text-[10px] text-muted/70">
              No secrets yet. Contradictions and trust loosen tongues.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {secrets.map((s) => (
                <li
                  key={s.id}
                  className="rounded-lg border border-teal/30 bg-teal/[0.05] px-2.5 py-2"
                >
                  <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-teal">
                    <KeyRound className="h-3 w-3" /> {s.label}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-parchment/85">{s.text}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}