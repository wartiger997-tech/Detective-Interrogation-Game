"use client";

import { motion } from "framer-motion";
import {
  Fingerprint,
  Search,
  MessageSquareWarning,
  Scale,
  ShieldCheck,
  BrainCircuit,
  Lock,
  Gauge,
  ArrowRight,
  Clock,
  Users,
  MapPin,
  Sparkles,
  Cpu,
} from "lucide-react";
import type { PublicCase } from "@/lib/casebook/types";
import { Scene3D } from "@/components/fx/Scene3D";
import { Tilt } from "@/components/fx/Tilt";
import { Reveal, easeOut } from "@/components/fx/Reveal";
import StartCase from "@/components/StartCase";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 22, filter: "blur(8px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.65, ease: easeOut },
  },
};

export default function Landing({ gameCase }: { gameCase: PublicCase }) {
  return (
    <div className="relative">
      <Scene3D />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-16">
        <header className="flex items-center justify-between py-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-amber/40 bg-amber/10">
              <Fingerprint className="h-5 w-5 text-amber" />
            </span>
            <div className="leading-tight">
              <p className="display text-sm font-semibold tracking-[0.2em] text-parchment">
                THE LAST ALIBI
              </p>
              <p className="text-[10px] uppercase tracking-[0.24em] text-muted">
                AI murder mystery
              </p>
            </div>
          </div>
          <nav className="hidden items-center gap-6 text-xs text-muted sm:flex">
            <a href="#how" className="transition-colors hover:text-parchment">How it works</a>
            <a href="#guardrails" className="transition-colors hover:text-parchment">Guardrails</a>
            <a href="#case" className="transition-colors hover:text-parchment">The case</a>
            <a
              href="/api/models"
              className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/5 px-2.5 py-1 text-[10px] text-teal transition-colors hover:bg-teal/10"
            >
              <Cpu className="h-3 w-3" /> free-tier AI
            </a>
          </nav>
        </header>

        <main>
          {/* Hero */}
          <section className="grid items-start gap-10 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-16">
            <motion.div variants={container} initial="hidden" animate="show" className="min-w-0">
              <motion.div variants={item}>
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/5 px-3 py-1 text-[11px] text-teal">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal breathe" />
                  Strict-state LLM suspects · no hallucinated clues
                </div>
              </motion.div>

              <h1 className="display text-[2.7rem] leading-[1.02] text-parchment sm:text-6xl lg:text-[4.2rem]">
                <motion.span variants={item} className="block">Four suspects.</motion.span>
                <motion.span variants={item} className="block">One storm.</motion.span>
                <motion.span variants={item} className="block text-amber">
                  One lie that doesn&apos;t hold.
                </motion.span>
              </h1>

              <motion.p
                variants={item}
                className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted"
              >
                Interrogate four AI suspects with real memory, hidden secrets, and
                emotional tells. Present evidence. Break alibis. Watch them crack.
                The model can lie —{" "}
                <span className="text-parchment">it can&apos;t change the facts.</span>
              </motion.p>

              <motion.div
                variants={item}
                className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber" /> {gameCase.minutes} min
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-amber" /> {gameCase.suspects.length} suspects
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-amber" /> {gameCase.location}
                </span>
              </motion.div>

              <motion.div variants={item} className="mt-8 flex flex-wrap gap-3">
                <motion.a
                  href="#case"
                  className="btn-primary"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Open the case <ArrowRight className="h-4 w-4" />
                </motion.a>
                <motion.a
                  href="#guardrails"
                  className="btn"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ShieldCheck className="h-4 w-4" /> How we stop hallucinations
                </motion.a>
              </motion.div>

              <motion.div
                variants={item}
                className="mt-8 flex items-center gap-3 text-[10px] text-muted/70"
              >
                <span className="flex -space-x-2">
                  {gameCase.suspects.map((s) => (
                    <span
                      key={s.id}
                      className="grid h-7 w-7 place-items-center rounded-full border border-ink text-[9px] font-semibold"
                      style={{
                        background: `hsl(${s.portrait.hue} 45% 20%)`,
                        color: `hsl(${s.portrait.hue} 75% 82%)`,
                      }}
                    >
                      {s.portrait.initials}
                    </span>
                  ))}
                </span>
                Four alibis. Four secrets. One killer.
              </motion.div>
            </motion.div>

            {/* 3D dossier */}
            <motion.div
              id="case"
              initial={{ opacity: 0, y: 30, rotateX: 8 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.8, ease: easeOut, delay: 0.15 }}
              className="min-w-0 lg:sticky lg:top-6"
            >
              <Tilt max={7} className="relative w-full min-w-0">
                <div className="panel relative overflow-hidden">
                  {/* red string */}
                  <svg
                    aria-hidden
                    viewBox="0 0 400 200"
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
                  >
                    <path
                      d="M40 40 C120 90 180 30 250 80 S340 120 370 60"
                      fill="none"
                      stroke="#b91c1c"
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                    <circle cx="40" cy="40" r="3" fill="#b91c1c" />
                    <circle cx="250" cy="80" r="3" fill="#b91c1c" />
                    <circle cx="370" cy="60" r="3" fill="#b91c1c" />
                  </svg>

                  <div className="relative border-b border-line bg-gradient-to-br from-amber/10 via-transparent to-teal/5 px-5 py-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="label">Case 001 · {gameCase.era}</p>
                        <h2 className="display mt-1 text-2xl text-parchment">
                          {gameCase.title}
                        </h2>
                        <p className="mt-1 text-xs text-muted">{gameCase.subtitle}</p>
                      </div>
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-amber/50 bg-amber/10 text-[9px] font-semibold uppercase tracking-widest text-amber">
                        Case
                        <br />
                        file
                      </div>
                    </div>
                  </div>

                  <div className="relative px-5 py-4">
                    <p className="text-[13px] leading-relaxed text-parchment/80">
                      {gameCase.briefing}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
                      <div className="panel-2 px-3 py-2">
                        <p className="label">Victim</p>
                        <p className="mt-0.5 text-parchment/90">{gameCase.victim.name}</p>
                      </div>
                      <div className="panel-2 px-3 py-2">
                        <p className="label">Time of death</p>
                        <p className="mt-0.5 text-parchment/90">
                          {gameCase.victim.timeOfDeath}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-1.5">
                      {gameCase.evidence.slice(0, 4).map((e, i) => (
                        <motion.div
                          key={e.id}
                          className="panel-2 min-w-0 flex-1 px-2 py-1.5 text-center"
                          style={{ rotate: `${(i - 1.5) * 1.2}deg` }}
                          whileHover={{ y: -3, rotate: 0 }}
                        >
                          <span className="text-sm">{e.icon}</span>
                          <p className="mt-0.5 truncate text-[8px] text-muted">{e.name}</p>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="relative px-5 pb-5">
                    <StartCase gameCase={gameCase} />
                  </div>
                </div>
              </Tilt>
            </motion.div>
          </section>

          {/* Suspects */}
          <section className="py-10">
            <Reveal>
              <div className="mb-5 flex items-end justify-between">
                <div>
                  <p className="label">Persons of interest</p>
                  <h2 className="display mt-1 text-3xl">
                    Everyone is guilty of something.
                  </h2>
                </div>
                <span className="hidden text-xs text-muted sm:block">
                  Only one is guilty of murder.
                </span>
              </div>
            </Reveal>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {gameCase.suspects.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.07}>
                  <Tilt max={10} className="h-full">
                    <div className="panel group h-full p-4 transition-colors hover:border-amber/40">
                      <div className="flex items-center gap-3">
                        <span
                          className="grid h-12 w-12 shrink-0 place-items-center rounded-full border text-sm font-semibold shadow-lg"
                          style={{
                            background: `radial-gradient(circle at 30% 25%, hsl(${s.portrait.hue} 50% 32%), hsl(${s.portrait.hue} 45% 14%))`,
                            borderColor: `hsl(${s.portrait.hue} 50% 42%)`,
                            color: `hsl(${s.portrait.hue} 75% 86%)`,
                          }}
                        >
                          {s.portrait.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-parchment">
                            {s.name}
                          </p>
                          <p className="truncate text-[11px] text-muted">{s.role}</p>
                        </div>
                      </div>
                      <p className="mt-3 line-clamp-3 text-[11px] leading-relaxed text-muted">
                        {s.bio}
                      </p>
                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-amber/80">
                        <Lock className="h-3 w-3" /> 1 hidden secret
                      </div>
                    </div>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </section>

          {/* How it works */}
          <section id="how" className="py-14">
            <Reveal>
              <p className="label">The loop</p>
              <h2 className="display mt-1 text-3xl">Interrogate. Contradict. Deduce.</h2>
            </Reveal>

            <div className="relative mt-7 grid gap-4 md:grid-cols-3">
              <div
                aria-hidden
                className="absolute left-0 right-0 top-16 hidden h-px bg-gradient-to-r from-transparent via-amber/40 to-transparent md:block"
              />
              {[
                {
                  icon: Search,
                  title: "Work the room",
                  body: "Read the evidence locker. Every exhibit is fair game. Ask the right question and a polished alibi starts to fray.",
                },
                {
                  icon: MessageSquareWarning,
                  title: "Break the story",
                  body: "Present the one fact that cannot be true. Stress spikes, mood shifts, and a new secret surfaces.",
                },
                {
                  icon: Scale,
                  title: "Make your case",
                  body: "Name the killer, method, motive, and the three exhibits that prove it. Wrong deductions cost strikes.",
                },
              ].map((s, i) => (
                <Reveal key={s.title} delay={i * 0.1}>
                  <Tilt max={6}>
                    <div className="panel h-full p-6">
                      <div className="flex items-center justify-between">
                        <motion.span
                          className="grid h-11 w-11 place-items-center rounded-xl border border-amber/30 bg-amber/10"
                          whileHover={{ rotate: 8, scale: 1.08 }}
                        >
                          <s.icon className="h-5 w-5 text-amber" />
                        </motion.span>
                        <span className="display text-3xl text-line">0{i + 1}</span>
                      </div>
                      <h3 className="mt-5 text-sm font-semibold text-parchment">
                        {s.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted">{s.body}</p>
                    </div>
                  </Tilt>
                </Reveal>
              ))}
            </div>
          </section>

          {/* Guardrails */}
          <section id="guardrails" className="py-14">
            <Reveal>
              <div className="panel overflow-hidden">
                <div className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
                  <div className="border-b border-line p-7 lg:border-b-0 lg:border-r">
                    <div className="inline-flex items-center gap-2 rounded-full border border-teal/30 bg-teal/5 px-3 py-1 text-[11px] text-teal">
                      <BrainCircuit className="h-3.5 w-3.5" /> Controlled hallucination
                    </div>
                    <h2 className="display mt-4 text-3xl leading-tight">
                      The AI is an actor.
                      <br />
                      <span className="text-amber">Never the playwright.</span>
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      Most AI games let the model invent the mystery. We don&apos;t.
                      The case bible is canon; the model writes only the dialogue.
                      Every claim, contradiction, secret, and verdict is resolved by
                      a deterministic state machine.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2 text-[10px]">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel2 px-2.5 py-1 text-muted">
                        <Sparkles className="h-3 w-3 text-amber" /> free-tier OpenRouter
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel2 px-2.5 py-1 text-muted">
                        <Cpu className="h-3 w-3 text-teal" /> 4-model fallback
                      </span>
                    </div>
                    <p className="mt-4 text-[11px] leading-relaxed text-muted/70">
                      Built for game studios and ed-tech buyers who need to know an
                      LLM can be shipped without shipping a plot hole.
                    </p>
                  </div>

                  <div className="grid gap-px bg-line sm:grid-cols-2">
                    {[
                      {
                        icon: Lock,
                        title: "Closed fact set",
                        body: "The prompt sees a redacted, role-scoped projection — never the solution or other suspects' secrets.",
                      },
                      {
                        icon: ShieldCheck,
                        title: "7-layer guardrails",
                        body: "Schema validation, reveal filtering, forbidden-phrase scans, delta clamping, retry, authored fallback.",
                      },
                      {
                        icon: Gauge,
                        title: "Server-authoritative",
                        body: "Trust, stress, mood, and flags live in Redis. The client can't edit the truth.",
                      },
                      {
                        icon: BrainCircuit,
                        title: "Graceful degradation",
                        body: "No API key? The full case runs in scripted mode. The game never blocks on a model.",
                      },
                    ].map((f, i) => (
                      <Reveal key={f.title} delay={i * 0.06}>
                        <div className="h-full bg-panel p-5">
                          <f.icon className="h-4 w-4 text-amber" />
                          <h3 className="mt-3 text-sm font-semibold text-parchment">
                            {f.title}
                          </h3>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
                            {f.body}
                          </p>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </section>

          <Reveal className="py-12 text-center">
            <p className="display text-2xl text-parchment">
              The butler didn&apos;t do it.{" "}
              <span className="text-amber">Did he?</span>
            </p>
            <p className="mt-2 text-xs text-muted">
              Content warnings: {gameCase.contentWarnings.join(" · ")}
            </p>
          </Reveal>
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-line py-6 text-[11px] text-muted sm:flex-row">
          <p>THE LAST ALIBI · a strict-state AI detective game</p>
          <p>Next.js · Framer Motion · Upstash Redis · free-tier OpenRouter · Vercel</p>
        </footer>
      </div>
    </div>
  );
}