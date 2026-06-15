# skillshome-sample-agents

Real, LLM-backed **sample agents** used to exercise and demo the SkillsHome Agent
Skills Showcase end to end — one agent per showcase scenario, plus negative-test
fixtures. Single Node/TypeScript (Hono) service, deployable to public https.

These are **test fixtures**: simplified, standalone recreations of the *types* of
agents SkillsHome runs (résumé/profile/recruiting themed). They do not import real
production prompts/logic or touch real data. See the full spec in
`../sample-agents-project-spec.md`.

## Agents

| Route | Scenario | Recreates |
|---|---|---|
| `POST /agents/skill-extractor` | live / builder_hosted | SkillExtractorAgent |
| `POST /agents/recruiter-qa` | scripted / builder_hosted | Recruiter RAG chat |
| `POST /agents/profile-builder` | replay (offline capture) | ingestion pipeline |
| `POST /agents/profile-report` | artifact | ProfileScoring / PDF |
| `POST /agents/skill-evaluator` | platform_hosted | Evaluation grader |
| (internal) Reference Verifier | attestation | private agent |
| `POST /agents/_error` · `/_timeout` · `/_oversize` | negative tests | — |

All agent routes accept `{ "input": string, "scenario"?: string }` and return
`{ "output": string }` (the SkillsHome gateway contract). Artifacts are served at
`/artifacts/*`. Health check at `/healthz`.

## Run locally

```bash
cp .env.example .env        # set ANTHROPIC_API_KEY
npm install
npm run dev                 # http://localhost:8080/healthz
```

## Deploy (Render)

One Web Service, Node env, build `npm install`, start `npm start`. Set
`ANTHROPIC_API_KEY`, `MODEL`, `MAX_TOKENS`, `AGENT_DAILY_REQUEST_CAP`, `PUBLIC_BASE_URL`.
Public https URL → use in SkillsHome showcase `endpointUrl`s.

## Register showcases in SkillsHome

```bash
# set SKILLSHOME_BASE_URL, SKILLSHOME_TOKEN (pro_plus+), SKILLSHOME_PROFILE_ID in .env
npm run capture-trace       # generate the Profile Builder replay trace
npm run register            # create the matching showcases via the SkillsHome API
```

Then walk `skillshome-app/docs/agent-skills-showcase-qa.md` to verify every scenario.
