# The Last Alibi

**A fair-play AI murder mystery where four suspects lie, remember, and crack under pressure — but can never change the facts.**

The model is an actor, not the playwright. The case bible is canon; the LLM only writes dialogue. Every claim, contradiction, secret, mood shift, and verdict is resolved by a deterministic, server-authoritative state machine.

🔗 Live: _add your Vercel URL_ · 📄 [Research](docs/RESEARCH.md) · [Game design](docs/GAME_DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md) · [Deployment](docs/DEPLOYMENT.md)

---

## Why this exists

Most "AI detective" games are chatbots with a murder skin: the model invents clues, forgets alibis, and can be talked into confessing. This project ships the opposite:

- **Closed fact set** — the prompt receives a redacted, role-scoped projection of the case. Never the solution, never other suspects' secrets.
- **7-layer guardrail pipeline** — zod schema, reveal filtering, forbidden-phrase scan, first-person-confession block, delta clamping, retry, authored fallback.
- **Deterministic contradiction engine** — evidence → claim → authored reveal → new secret. The LLM never writes a reveal.
- **Server-authoritative state** — trust, stress, mood, flags, and score live in Redis. The client can't edit the truth.
- **Graceful degradation** — no API key? The full case runs in scripted mode. Free model rate-limited? It falls back to the next free route, then to authored dialogue. The game never blocks.

**Fiverr/gig hook:** a production-grade demonstration that you can control LLM hallucinations with strict state machines and guardrail prompts — the exact stack game studios and ed-tech buyers ask about.

---

## The case

**Case 001 — The Midnight Bell.** Blackthorn Manor, November 1927. Lord Edmund Blackthorn is found dead in his study at 11:47 PM, the back of his skull caved in. The brass hand-bell from the mantel is missing. A storm has cut the causeway. Four people had reason to want Edmund quiet.

| Suspect | Role | Secret |
|---|---|---|
| Vivian Blackthorn | The widow | The divorce |
| Dr. Julian Vane | The family physician | The forged prescriptions |
| Clara Finch | The housemaid | The letter |
| Arthur Penrose | The business partner | The second ledger |

Everyone is guilty of something. Only one is guilty of murder.

---

## Quick start

```bash
npm install
cp .env.example .env.local
# optional: add OPENROUTER_API_KEY for free-tier AI dialogue
npm run dev
```

Open **http://localhost:3000**. No Redis or API key is required for local play — the app uses an in-memory store and authored fallback dialogue.

### Scripts

| Command | What |
|---|---|
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest: engine, guardrails, case integrity |
| `npm run test:e2e` | Playwright: desktop + mobile full playthrough |
| `npm run test:watch` | Vitest watch |

---

## Free-tier AI (OpenRouter)

The default route is **`nvidia/nemotron-3-ultra-550b-a55b:free`**, with automatic fallback across:

1. `nvidia/nemotron-3-ultra-550b-a55b:free`
2. `nvidia/nemotron-3.5-lightning:free`
3. `google/gemma-4-31b-it:free`
4. `inclusionai/ling-3.2-flash:free`

Free routes are rate-limited by OpenRouter (shared upstream pool). The engine treats 429/404/402/503 as a soft failure and tries the next model. If every route is unavailable, authored dialogue takes over. **Cost per playthrough: $0.**

Override with `OPENROUTER_MODEL` to pin any model (free or paid). Check the live manifest at **`/api/models`**.

> The free-model catalog changes. If a slug disappears, update `FREE_MODEL_CANDIDATES` in `src/lib/llm/openrouter.ts` — no other code changes needed.

---

## How to play

1. **Read the brief** and the evidence locker.
2. **Ask questions** (topic chips or free text). Watch trust and stress.
3. **Present evidence** that contradicts a statement. A contradiction spikes stress, shifts mood, and unlocks a secret.
4. **Use tone**: empathize to build trust, press to raise stress, accuse to push toward breaking.
5. **Make your case**: culprit + method + motive + three exhibits. Wrong deductions cost strikes (3 by default).

Mood is derived from stress, never from the model:

```
stress ≥ 75 → breaking
stress ≥ 50 → defensive
stress ≥ 25 → nervous
else        → composed
```

---

## Architecture at a glance

```
Browser (React 19 + Framer Motion)
   │  HTTPS
Next.js 15 route handlers (Node runtime, maxDuration 60)
   ├── zod action schema + rate limit
   ├── GameEngine (pure reducer, deterministic)
   ├── GuardrailPipeline (schema → reveal filter → fact scan → clamp → retry → fallback)
   ├── StorePort → Upstash Redis (prod) / MemoryStore (dev)
   └── LlmPort → OpenRouter free-tier with model fallback
```

Full detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Key files

```
src/
  app/
    page.tsx                    landing (server)
    play/[sessionId]/page.tsx   hardcoded play route (server)
    api/
      sessions/route.ts         create session
      sessions/[id]/route.ts    hydrate
      sessions/[id]/actions/    ask | present | tone | switch | deduce | reset
      models/route.ts           free-model manifest
      voice/route.ts            optional ElevenLabs TTS
      health/route.ts           store + LLM health
  components/
    Landing.tsx               marketing + 3D dossier
    StartCase.tsx
    game/                     GameClient, DialogueFeed, Composer, Modals…
    fx/                       Scene3D, Tilt, Reveal (Framer Motion + CSS 3D)
  lib/
    casebook/                 case bible types, content, integrity checks
    engine/                   pure reducer, scoring, selectors
    llm/                      prompt, guardrails, fallback, OpenRouter
    store/                    Redis + memory ports
    security/                 rate limit, input cleaning
tests/                        engine, guardrails, case integrity
docs/                         research, design, architecture, roadmap, deployment
```

### Hardcoded route

The play route is intentionally **hardcoded** at `/play/[sessionId]` and the case is a typed, versioned content file (`src/lib/casebook/cases/midnight-bell.ts`). No CMS, no runtime content generation, no model-authored canon. This is what makes the mystery fair and testable.

---

## Testing

```bash
npm test
```

- **Engine invariants** — mood derivation, contradiction graph, reveal gating, scoring, win/fail.
- **Guardrails** — schema rejection, forbidden phrases, first-person confession block, delta clamping, prompt-injection labeling, no canon leak in prompts.
- **Case integrity** — every claim breakable, every secret reachable, solution flags produced, public projection strips canon.

No test calls the real LLM. The `LlmPort` is faked; a separate manual eval can hit the free route.

E2E runs in scripted mode (`FORCE_MEMORY_STORE=true`, no API key) so it is fast and deterministic:

```bash
npx playwright install chromium
npm run test:e2e
```

---

## Deployment

Vercel-ready. See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for:

- env vars and Upstash Redis setup
- free-tier OpenRouter configuration
- optional ElevenLabs voice
- CSP/security headers
- local dev without Redis
- troubleshooting

---

## License

Apache 2.0 — see [LICENSE](LICENSE). Case content is original.