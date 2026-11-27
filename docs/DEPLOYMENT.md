# Deployment — Vercel

The app is a single Next.js 15 deployable. No separate FastAPI service, no local disk,
no long-running server.

---

## 1. Prerequisites

- Node **20.9+** (Vercel default is fine)
- A Vercel account
- **Upstash Redis** (free tier) — required for production sessions
- **OpenRouter API key** — optional; without it the game runs in authored scripted mode

---

## 2. Environment variables

Set these in **Vercel → Project → Settings → Environment Variables**:

| Name | Required | Purpose |
|---|---|---|
| `OPENROUTER_API_KEY` | optional | Free-tier LLM dialogue. Without it, scripted mode. |
| `OPENROUTER_MODEL` | optional | Pin a model. Default: `nvidia/nemotron-3-ultra-550b-a55b:free` |
| `UPSTASH_REDIS_REST_URL` | **production** | Upstash Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | **production** | Upstash Redis token |
| `FORCE_MEMORY_STORE` | optional | `true` forces in-memory (not for production) |
| `ELEVENLABS_API_KEY` | optional | Voice acting |
| `ELEVENLABS_VOICE_ID` | optional | Voice acting |
| `NEXT_PUBLIC_SITE_URL` | optional | Canonical URL for OG + OpenRouter attribution |
| `SENTRY_DSN` | optional | Error tracking |

> Never prefix secrets with `NEXT_PUBLIC_`. The case bible and solution are server-only.

---

## 3. Upstash Redis

1. Create a database at [upstash.com](https://upstash.com) (Redis, free tier).
2. Copy the **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN**.
3. Add them to Vercel.
4. Sessions are stored as `session:{id}` with a **24h TTL**. No migrations.

Local dev without Redis works automatically (global in-memory fallback). Do **not** use
`FORCE_MEMORY_STORE=true` in production: serverless instances don't share memory.

---

## 4. OpenRouter free tier

1. Create an account at [openrouter.ai](https://openrouter.ai) and generate a key.
2. Add `OPENROUTER_API_KEY` to Vercel.
3. Leave `OPENROUTER_MODEL` unset to use the default free route, or pin one.

The app tries these free models in order:

```
nvidia/nemotron-3-ultra-550b-a55b:free
nvidia/nemotron-3.5-lightning:free
google/gemma-4-31b-it:free
inclusionai/ling-3.2-flash:free
```

Free routes are rate-limited upstream. On 429/404/402/503 the engine tries the next
model, then falls back to authored dialogue. The player never sees an error.

Check the live manifest at `https://your-app.vercel.app/api/models`.

> Free model slugs change. Update `FREE_MODEL_CANDIDATES` in
> `src/lib/llm/openrouter.ts` and redeploy. No other changes.

---

## 5. Deploy

### Option A — Vercel dashboard

1. Import the Git repository.
2. Framework preset: **Next.js**.
3. Build command: `npm run build` (default).
4. Install command: `npm install` (default).
5. Add environment variables.
6. Deploy.

### Option B — CLI

```bash
npm i -g vercel
vercel
vercel --prod
```

`vercel.json` pins the region to `iad1` and sets `maxDuration: 60` for API routes.

---

## 6. Optional: ElevenLabs voice

1. Create a key and voice ID at [elevenlabs.io](https://elevenlabs.io).
2. Add `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`.
3. The client uses the browser's free Web Speech API by default; the `/api/voice`
   route is available for higher-quality server-side TTS.

---

## 7. Security headers

`next.config.ts` sets:

- `Content-Security-Policy` (self + OpenRouter API)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`

The CSP includes `'unsafe-eval'` for Next.js dev; tighten it if your security review
requires (Next production builds generally don't need it).

---

## 8. Pre-deploy checks

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

E2E runs in scripted mode, so it needs no API key and no Redis.

---

## 9. Observability

- `GET /api/health` — store + LLM status (no secrets)
- `GET /api/models` — free-model manifest
- Structured `console.error` / `console.warn` in route handlers
- Optional Sentry via `SENTRY_DSN`
- Vercel Analytics / Speed Insights can be enabled in the dashboard

Key metrics to watch: action p95 latency, guardrail block rate, fallback rate,
429 rate from OpenRouter, Redis error rate.

---

## 10. Cost

| Item | Cost |
|---|---|
| Vercel Hobby | $0 |
| Upstash free tier | $0 (10k commands/day) |
| OpenRouter free models | $0 (rate-limited) |
| ElevenLabs | optional |

A full playthrough is ~40 turns. On free models the marginal cost is **$0**; on paid
models budget **< $0.003/turn**.

---

## 11. Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| "Session storage isn’t configured" | Production without Upstash env vars | Add `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`, redeploy |
| "Session expired" immediately | Redis env missing / memory store reset | Set Upstash env vars; redeploy |
| Replies feel scripted | No `OPENROUTER_API_KEY` or all free routes 429 | Add key / wait / update model slugs |
| 500 on action | Redis down | Check `/api/health`; Upstash status |
| 429 from app | Rate limit (60 actions/min/IP) | Wait a minute |
| Build fails on `framer-motion` | Node < 20 | Use Node 20.9+ |
| Voice does nothing | Browser TTS unavailable | Use Chrome/Edge; or configure ElevenLabs |

---

## 12. Self-hosted / FastAPI variant

The engine is pure TypeScript with two ports (`LlmPort`, `StorePort`). If you need a
Python service (GPU, self-hosted), reimplement the reducer against the same case JSON
and keep Next.js on Vercel for UI. The API contract is documented in
[ARCHITECTURE.md](ARCHITECTURE.md) §8. For Vercel, the Next.js route handlers are the
recommended production path.