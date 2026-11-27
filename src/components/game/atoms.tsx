import { motion } from "framer-motion";
import type { Mood, PublicSuspect } from "@/lib/casebook/types";
import { moodColor, moodLabel } from "@/lib/game/selectors";

export function Portrait({
  suspect,
  size = 44,
  active = false,
}: {
  suspect: PublicSuspect;
  size?: number;
  active?: boolean;
}) {
  const { hue, initials, emoji } = suspect.portrait;
  return (
    <span
      className="relative grid shrink-0 place-items-center rounded-full border font-semibold"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 25%, hsl(${hue} 50% 30%), hsl(${hue} 45% 14%))`,
        borderColor: active ? `hsl(${hue} 70% 62%)` : `hsl(${hue} 40% 32%)`,
        color: `hsl(${hue} 75% 86%)`,
        fontSize: Math.max(10, size * 0.3),
        boxShadow: active ? `0 0 0 3px hsl(${hue} 60% 50% / 0.18)` : undefined,
      }}
      aria-hidden
    >
      {initials}
      <span
        className="absolute -bottom-1 -right-1 grid place-items-center rounded-full border border-line bg-panel"
        style={{ width: size * 0.38, height: size * 0.38, fontSize: size * 0.18 }}
      >
        {emoji}
      </span>
    </span>
  );
}

export function MoodBadge({ mood }: { mood: Mood }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium ${moodColor(mood)}`}
    >
      <span className="h-1 w-1 rounded-full bg-current" />
      {moodLabel(mood)}
    </span>
  );
}

export function Meter({
  label,
  value,
  tone = "amber",
}: {
  label: string;
  value: number;
  tone?: "amber" | "teal" | "blood";
}) {
  const bar =
    tone === "teal"
      ? "bg-teal"
      : tone === "blood"
        ? "bg-blood"
        : "bg-amber";
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[10px]">
        <span className="uppercase tracking-[0.16em] text-muted">{label}</span>
        <span className="tabular-nums text-parchment/80">{Math.round(value)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-ink">
        <motion.div
          className={`h-full rounded-full ${bar}`}
          initial={false}
          animate={{ width: `${Math.max(2, Math.min(100, value))}%` }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}