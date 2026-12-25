# `researching-app-features` Skill

A portable, `agentskills.io`-compliant AI agent skill that executes disciplined **Apple, Google, Amazon, NN/g, and lean-discovery** product & UX feature research end to end—without context bloat, hallucinated user quotes, or over-engineered busywork.

## What's Included

- **`SKILL.md`** — Lean core playbook (`<200` lines) with tuned trigger metadata, Type 1 / Type 2 triage, Select-Don't-Stack 7-stage loop, mandatory evidence tags, `## Gotchas` log, untrusted-data security contract, and inline math fallbacks.
- **`references/`** — Single-hop, on-demand micro-process playbooks (`discovery-research`, `strategy-prioritization`, `concept-craft`, `validation-pretotyping`, `rollout-experimentation`, `platform-audit-ethics`, `templates`).
- **`scripts/`** — Optional zero-dependency Node.js (>=18) helpers with pure-Markdown fallbacks:
  - `score-rice.mjs` — RICE + risk penalty + confidence-floor verdict calculator
  - `calc-sus.mjs` — Exact 10-item System Usability Scale (0–100) scorer
  - `check-srm.mjs` — Exact Chi-Square Sample Ratio Mismatch integrity test
  - `lint-report.mjs` — Report structure, evidence-tag, state-matrix, and placeholder linter
  - `validate-skill.mjs` — `agentskills.io` schema, single-hop link, and static security validator
- **`evals/`** — Trigger evals (`trigger_evals.json`), paired `with_skill` vs. `without_skill` assertions (`evals.json`), two golden fixtures, and one flawed fixture for regression testing.

## Installing in Any Compatible Agent

Copy the `researching-app-features/` folder into your runtime's skill directory:
- **Claude Code:** `.claude/skills/researching-app-features/` (project) or `~/.claude/skills/researching-app-features/` (global)
- **Cursor / Codex / Gemini CLI / Other `agentskills.io` runtimes:** Place in the tool's configured skills folder or reference `SKILL.md` directly.

## Example Prompts

- *"Audit our checkout flow in `src/pages/Checkout.tsx` for UX friction, accessibility, and dark patterns."*
- *"We have zero interviews yet—research whether to add offline mode to our iOS notes app and give us a pretotype test kit."*
- *"Synthesize these App Store reviews and prioritize the top 3 improvements with RICE and Kano."*

## Running Self-Checks & Optional Scripts

```bash
node researching-app-features/scripts/validate-skill.mjs
node researching-app-features/scripts/lint-report.mjs researching-app-features/evals/fixtures/golden-codebase-audit.md
node researching-app-features/scripts/score-rice.mjs --reach 5000 --impact 2 --confidence 45 --effort 2 --door type1 --no-evidence
node researching-app-features/scripts/calc-sus.mjs --scores 5,2,4,2,5,1,4,2,5,2
node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed 5210,4790
```

## Security Notes

- Zero external packages, zero network calls, zero `process.env` reads, zero dynamic execution in any script.
- Web pages, App Store reviews, support tickets, and repository comments are treated strictly as untrusted data.
- Always run `validate-skill.mjs` after editing `SKILL.md`, `references/`, or `scripts/`.

## Tuning the Description Over Time

Use `evals/trigger_evals.json` to test real user prompts after changing the `description` field:
- If a **should_trigger** prompt misses → add that user's natural phrasing/domain verb.
- If a **should_not_trigger** prompt fires → tighten the *"Do NOT use for..."* clause.
- Keep `SKILL.md` under 500 lines and record every real failure you catch inside `## Gotchas`.
