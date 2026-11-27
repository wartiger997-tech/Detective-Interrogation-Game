# Roadmap — *The Last Alibi*

Status legend: ✅ done · 🚧 in progress · ⬜ planned

---

## Phase 0 — Foundations (Week 1)

| # | Deliverable | Status |
|---|---|---|
| 0.1 | Repo, TypeScript strict, Next.js 15 App Router, Tailwind v4 | ✅ |
| 0.2 | Case bible schema + *The Midnight Bell* content | ✅ |
| 0.3 | Pure game engine (reducer, mood derivation, contradiction graph, scoring) | ✅ |
| 0.4 | Guardrail pipeline (schema, reveal filter, fact scan, fallback) | ✅ |
| 0.5 | Store port: Redis (Upstash) + memory fallback | ✅ |
| 0.6 | LLM port: OpenRouter + scripted fake for tests | ✅ |
| 0.7 | Vitest suite: engine invariants + case integrity | ✅ |
| 0.8 | Research, design, architecture docs | ✅ |

**Exit criteria:** `npm test` green; a full playthrough is winnable in scripted mode.

---

## Phase 1 — Playable vertical slice (Week 2)

| # | Deliverable | Status |
|---|---|---|
| 1.1 | Session create / hydrate / action API with zod validation + rate limit | ✅ |
| 1.2 | Noir UI: briefing, evidence locker, interrogation room, meters | ✅ |
| 1.3 | Deduction board + ending screen + score breakdown | ✅ |
| 1.4 | Keyboard play, ARIA live regions, reduced motion | ✅ |
| 1.5 | Mobile responsive pass (390px) | ✅ |
| 1.7 | Framer Motion + CSS-3D scene, tilt cards, spring modals | ✅ |
| 1.8 | Free-tier OpenRouter routing with 4-model fallback + `/api/models` | ✅ |
| 1.6 | Playwright happy-path E2E (desktop + mobile) | ✅ |

**Exit criteria:** a new player can finish the case without reading docs.

---

## Phase 2 — Production hardening (Week 3)

| # | Deliverable | Status |
|---|---|---|
| 2.1 | Rate limiting (Upstash) + input caps + security headers | ✅ |
| 2.2 | Structured logging + `/api/health` | ✅ |
| 2.3 | LLM eval harness (50-turn regression, cost/latency report) | ⬜ |
| 2.4 | Sentry + Vercel Analytics | ⬜ |
| 2.5 | Load test: 100 concurrent sessions (k6) | ⬜ |
| 2.6 | Accessibility audit (axe) | ⬜ |

**Exit criteria:** p95 < 2.5s, zero P0s, guardrail block rate < 2%.

---

## Phase 3 — Content & retention (Week 4–5)

| # | Deliverable | Status |
|---|---|---|
| 3.1 | Case #2 (new culprit, new contradiction graph) | ⬜ |
| 3.2 | Difficulty tiers (Rookie / Detective / Inspector) | ⬜ |
| 3.3 | Daily case seed + shareable result card | ⬜ |
| 3.4 | Hint system (idle-turn nudges) | ⬜ |
| 3.5 | Localized strings (i18n scaffold) | ⬜ |

**Exit criteria:** 2 cases, 3 difficulties, D1 retention > 25% (internal playtest).

---

## Phase 4 — Voice & polish (Week 6)

| # | Deliverable | Status |
|---|---|---|
| 4.1 | Web Speech API TTS toggle (free, client-side) | ⬜ |
| 4.2 | ElevenLabs route + per-suspect voice IDs | ⬜ |
| 4.3 | Ambient audio + stings (licensed/CC0) | ⬜ |
| 4.4 | Suspect portraits (AI-assisted, consistent style) | ⬜ |
| 4.5 | Motion pass (framer-motion, reduced-motion aware) | ⬜ |

**Exit criteria:** "would pay for this" from 10/12 playtesters.

---

## Phase 5 — Launch (Week 7)

| # | Deliverable | Status |
|---|---|---|
| 5.1 | Vercel production deploy + custom domain + OG images | ⬜ |
| 5.2 | Landing page, pricing (free / $4.99 case pack), privacy | ⬜ |
| 5.3 | Stripe checkout (optional) + license keys | ⬜ |
| 5.4 | Fiverr gig assets: 60s demo, architecture one-pager | ⬜ |
| 5.5 | Status page + uptime monitor | ⬜ |

**Exit criteria:** public launch, < 1% error rate, cost/session < $0.20.

---

## Post-launch backlog

- Multiplayer "two detectives, one case" (shared session, turn ownership).
- Authoring studio (web UI to build cases; schema export).
- Replay with a different culprit (procedural variant from the same bible).
- Mobile app wrapper (Capacitor).
- Enterprise: private deployment, BYO model, audit logs.

---

## Risks & mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| LLM reveals solution | Medium | High | 7-layer guardrail + reveal filter + evals |
| Cost blowout | Medium | Medium | token caps, small model, fallback, per-session budget |
| Vercel function timeout | Low | High | 60s max, 20s LLM timeout, fallback |
| Redis cold start / outage | Low | High | in-memory fallback + retry + health check |
| Content too easy/hard | High | Medium | playtest telemetry, difficulty tiers |
| Prompt injection | Medium | Medium | delimiting, system rules, output validation |
| Vendor deprecation | Low | Medium | provider port, env-based model swap |

---

## Definition of done (MVP)

- [ ] `npm run build` passes on Vercel.
- [ ] `npm test` covers engine + guardrails + case integrity.
- [ ] A full playthrough works with **no** LLM key (scripted mode).
- [ ] A full playthrough works with a real model and no guardrail blocks.
- [ ] Mobile 390px and keyboard-only both playable.
- [ ] README + DEPLOYMENT + ARCHITECTURE + RESEARCH + GAME_DESIGN complete.
- [ ] No secrets in the client bundle.