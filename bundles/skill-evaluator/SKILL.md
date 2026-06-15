---
name: skill-evaluator
description: Grades a candidate's answer to a technical question (0–5) on correctness, clarity, and depth.
inputs:
  - name: input
    type: string
    description: The candidate's answer text.
outputs:
  - name: output
    type: string
    description: "Score: X/5" followed by a two-line justification.
runtime: node
entry: agent.ts
---

# Skill Evaluator (platform-hosted bundle)

This is the **bundle** form of the Skill Evaluator agent — the artifact a future
SkillsHome sandbox would run for the `platform_hosted` delivery model. Until the
sandbox runtime is enabled (`SANDBOX_RUNNER_ENABLED`), the platform-hosted showcase
falls back to a recorded replay.

The same logic is also exposed as a live builder-hosted route
(`POST /agents/skill-evaluator`) so it's demoable today.
