# Local end-to-end testing — sample agents × SkillsHome

How to exercise the SkillsHome Agent Skills Showcase feature, end to end, on localhost,
using the agents in this repo. Each step has **Do** and **Expect**.

You will run three things:
- **SkillsHome app** — `http://localhost:3001`
- **This sample-agents server** — `http://localhost:8080`
- **A tunnel** (https) — *only needed for the live/scripted tiers* (see §2)

> The full SkillsHome-side runbook is `skillshome-app/docs/agent-skills-showcase-qa.md`.
> This doc focuses on driving it with these sample agents.

---

## ⚠️ The one thing to understand first: SSRF + https

SkillsHome's demo gateway **refuses non-https / localhost / private endpoints** (SSRF guard).
So for the tiers where SkillsHome *proxies to your agent at run time* — **live** and **scripted** —
the agent must be reachable at a **public https URL**. A bare `http://localhost:8080` will be
**rejected (502) by design**.

| Tier | Gateway hits your agent at run time? | Works with pure-local agents? |
|---|---|---|
| Recorded replay | No (trace is uploaded ahead of time) | ✅ Yes |
| Output + artifact | No (browser opens a link) | ✅ Yes |
| Attestation | No (admin verify only) | ✅ Yes |
| **Live / Scripted** | **Yes (proxied)** | ❌ Needs public https (tunnel) |

So: test replay/artifact/attestation with everything local; for live/scripted, expose this
server via a tunnel (§2) or use a deployed copy.

---

## 0. Prerequisites

**SkillsHome (see its QA doc for detail):**
- Running at `http://localhost:3001` (`./scripts/docker-up.sh --build` or `npm run dev`). Migrations auto-apply on boot.
- Logged in with a profile. For **live/scripted** showcases your account needs `pro_plus` — set `User.subscriptionTier = pro_plus` in Prisma Studio (`npm run db:studio`) and re-login. For **attestation**, use an account in `ADMIN_EMAILS`.
- Have your **profile id** and an **access token** ready (QA doc §1 and §3).

**This repo:**
```bash
cp .env.example .env       # set ANTHROPIC_API_KEY
npm install
```

## 1. Start the sample-agents server

```bash
npm run dev                # http://localhost:8080
```
- **Expect:** `skillshome-sample-agents listening on :8080`. `curl http://localhost:8080/healthz` → `{"ok":true}`.
- **Smoke test one agent:**
  ```bash
  curl -s -X POST http://localhost:8080/agents/skill-extractor \
    -H 'Content-Type: application/json' -d '{"input":"Built a RAG search with pgvector in TypeScript"}'
  ```
  **Expect:** `{ "output": "…skills…" }` (needs `ANTHROPIC_API_KEY`).

## 2. Expose the server for live/scripted (public https)

Pick one:

- **Tunnel (keeps agents local — recommended for local testing):**
  ```bash
  cloudflared tunnel --url http://localhost:8080      # or: ngrok http 8080
  ```
  Copy the `https://…` URL it prints — that's your `PUBLIC_BASE_URL`.
- **Deployed copy:** point `PUBLIC_BASE_URL` at your Render URL instead.
- **Only testing replay/artifact/attestation?** You can skip the tunnel and set
  `PUBLIC_BASE_URL=http://localhost:8080` (the artifact link still opens in your browser).

## 3. Register the showcases in SkillsHome

Set in `.env`:
```
SKILLSHOME_BASE_URL=http://localhost:3001
SKILLSHOME_TOKEN=<pro_plus+ access token>
SKILLSHOME_PROFILE_ID=<your profile id>
PUBLIC_BASE_URL=<the https tunnel URL from §2>   # or http://localhost:8080 for non-live only
```
Then:
```bash
npm run capture-trace     # optional — refreshes the Profile Builder replay trace (a sample already ships)
npm run register          # creates the 6 showcases + uploads the replay trace
```
- **Expect:** `✓ Skill Extractor → <id>` … one line per showcase, plus `↳ replay trace added` for Profile Builder, then a "verify at …/dashboard/showcases" line.
- If a live/scripted create returns **403**, your account isn't `pro_plus` (see §0).

## 4. Walk the scenarios (in the SkillsHome UI)

Open `http://localhost:3001/dashboard/showcases` (and the public profile `/lively/<slug>`).

| Agent | Do | Expect |
|---|---|---|
| **Skill Extractor** (live) | Type a résumé line → **Run demo** | Extracted skills returned; **Self-hosted** badge *(needs tunnel)* |
| **Recruiter Q&A** (scripted) | Run an **allowed** prompt, then an off-script one | Allowed → answer; off-script → 400 "only accepts its listed prompts" *(needs tunnel)* |
| **Profile Builder** (replay) | Click **View replay** | Steps through reasoning → tool calls → output *(local OK)* |
| **CV / Profile Report** (artifact) | Click **View artifact** | Opens the report markdown *(local OK)* |
| **Skill Evaluator** (platform-hosted) | **Run demo** | 503 → falls back to a recorded run (sandbox disabled) *(no endpoint needed)* |
| **Reference Verifier** (attestation) | As admin: `POST /api/showcases/<id>/verify {"status":"assessed"}` | Badge becomes **Assessed**; agent never publicly reachable |

## 5. Security / negative tests

- **SSRF (why the tunnel matters):** create a live showcase whose `endpointUrl` is
  `http://127.0.0.1:8080/agents/skill-extractor` and Run it → **502** (gateway blocks
  localhost/non-https).
- **Faults:** point a live showcase at the tunnel + `/agents/_error`, `/_timeout`, `/_oversize`:
  - `_error` → gateway returns **502**
  - `_timeout` → **502** "did not respond" (>20s)
  - `_oversize` → output **truncated** to ~100KB
- **Caps:** hit `/run` for one showcase >30×/hour from one IP → **429**.

## 6. Cleanup

- Delete the test showcases from `/dashboard/showcases`.
- Stop the tunnel and `npm run dev`.

## Troubleshooting

- **502 on a live run** → endpoint isn't public https (use the tunnel), or the agent server is down.
- **400 creating live/scripted** → missing `endpointUrl`/`deliveryModel`; the `register` script sets these, so check `PUBLIC_BASE_URL` is set.
- **403 creating live/scripted** → account below `pro_plus`.
- **`ANTHROPIC_API_KEY is not set`** → set it in `.env`.
- **First live call is slow / times out** → cold start (tunnel + model). Retry once warm.
- **Artifact link 404** → `PUBLIC_BASE_URL` doesn't match where the server actually serves `/artifacts`.
