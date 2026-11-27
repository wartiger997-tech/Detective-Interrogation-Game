"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Fingerprint, ShieldCheck } from "lucide-react";
import type { Difficulty, PublicCase } from "@/lib/casebook/types";

export default function StartCase({ gameCase }: { gameCase: PublicCase }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>(gameCase.difficulty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function begin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseId: gameCase.id,
          playerName: name.trim() || "Detective",
          difficulty,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.sessionId) {
        throw new Error(data.error?.message ?? "Could not open the case.");
      }
      router.push(`/play/${data.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={begin} className="panel w-full p-5">
      <div className="mb-4 flex items-center gap-2">
        <Fingerprint className="h-4 w-4 text-amber" />
        <span className="label">Detective on record</span>
      </div>

      <label className="label" htmlFor="detective-name">
        Your name
      </label>
      <input
        id="detective-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={40}
        placeholder="Detective"
        autoComplete="off"
        className="mt-1.5 w-full rounded-lg border border-line bg-ink/70 px-3 py-2.5 text-sm text-parchment outline-none placeholder:text-muted/60 focus:border-amber/70"
      />

      <div className="mt-4">
        <span className="label">Difficulty</span>
        <div className="mt-1.5 grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-ink/50 p-1">
          {(["rookie", "detective", "inspector"] as Difficulty[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-md px-2 py-2 text-xs font-medium capitalize transition-colors ${
                difficulty === d
                  ? "bg-amber text-ink"
                  : "text-muted hover:text-parchment"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-muted">
          {difficulty === "rookie"
            ? "5 strikes. A forgiving first case."
            : difficulty === "detective"
              ? "3 strikes. The intended experience."
              : "2 strikes. Trust decays each turn. No mercy."}
        </p>
      </div>

      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-blood/40 bg-blood/10 px-3 py-2 text-xs text-blood">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-primary mt-5 w-full">
        {busy ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Opening the case…
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" /> Begin investigation
          </>
        )}
      </button>
      <p className="mt-2 text-center text-[10px] text-muted/70">
        No account. No downloads. Your session lives for 24 hours.
      </p>
    </form>
  );
}