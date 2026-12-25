# Strategy, Framing & Prioritization Playbook (Stage 3)

Align on reversibility, user value, priority order, and success/guardrail metrics before exploring UI solutions.

## 1. One-Way vs. Two-Way Door Triage (Amazon Type 1 / Type 2)

| Door Type | Definition | Research Depth |
| :--- | :--- | :--- |
| **Type 1 (One-Way)** | Hard to reverse: new product line, core nav rewrite, billing/pricing change, data schema migration, sensitive privacy/permission change | Full track: PR/FAQ Lite, Kano + RICE, 3-tier concepts, XYZ pretotype, MDE/SRM/holdout, sunset plan |
| **Type 2 (Two-Way)** | Easy to reverse behind a flag: copy tweak, empty state, secondary sort option, visual polish, onboarding tooltip | Fast track: problem statement, heuristic/UX check, RICE check, state matrix, canary + rollback; act at ~70% confidence |

## 2. Working Backwards PR/FAQ Lite *(Type 1 / Major Bets Only)*
Skip for Type 2 tweaks. Keep under ~1.5 pages:
- **Launch Headline & Date** *(draft)*
- **Customer Problem & Solution Paragraph** — written from the user's perspective on launch day.
- **Draft Customer Quote** — MUST carry explicit label `[Draft — Not Real User Quote]`.
- **External FAQ (3–5 Qs):** Pricing, setup effort, data privacy, edge cases, why switch from current workaround.
- **Internal FAQ (4–6 Qs):** Unit cost/effort, dependencies, failure modes, security/legal risk, alternatives rejected, success criteria.

## 3. Kano Model Classification
Classify every candidate feature before scoring:
- **Must-Be (Basic):** Expected by default; missing = failure, present = neutral. Never ship Delighters while Must-Bes are broken.
- **Performance (Linear):** More/faster/clearer directly raises satisfaction (e.g., load speed, search accuracy).
- **Delighter (Excitement):** Unspoken wow factor; absent = neutral, present = disproportionate lift.
- **Indifferent:** Users don't care → candidate for `DEFER` or `CUT`.
- **Reverse:** Actively annoys users or increases clutter/friction → `CUT`.

## 4. RICE Prioritization + Risk Penalty
Formula (prefer `node scripts/score-rice.mjs`):

```text
Base RICE = (Reach * Impact * (Confidence / 100)) / Effort
Adjusted  = Base RICE - RiskPenalty
```

**Scales:**
- `Reach`: Estimated affected users per quarter (normalize across competing items).
- `Impact`: `0.25` minimal | `0.5` low | `1` medium | `2` high | `3` massive.
- `Confidence`: `20–100%` (`>=80%` requires strong `[Observed]` data; `50–79%` partial/benchmarked; `<50%` pure `[Hypothesis]`).
- `Effort`: Person-months (minimum `0.25` for small tweaks).
- `RiskPenalty`: `0` clean | `0.5` minor complexity/support | `1–5+` privacy, dark-pattern, or core-simplicity risk.

**Deterministic Verdict Caps:**
- Confidence `< 60%` → **Cap at `TEST FIRST`** (cannot auto-promote to `SHIP`).
- `door = type1` without `[Observed]`/`[Benchmarked]` evidence → **Cap at `TEST FIRST`**.
- Kano `Reverse` or dark-pattern/ethics violation → Force `CUT`.

## 5. Google HEART + Goals-Signals-Metrics (GSM)
Pick **1–2 relevant HEART dimensions** (not all five):
- **H — Happiness:** Attitudinal (CSAT, CES, NPS, post-task SEQ/SUS). *Requires surveying users, not logs alone.*
- **E — Engagement:** Depth/frequency among active users (actions/session, weekly active days).
- **A — Adoption:** New users/accounts trying the feature in a time window.
- **R — Retention:** Cohort return vs. churn (D7/D30 retention).
- **T — Task Success:** Effectiveness, efficiency, error rate (completion %, time-on-task, retries).

Translate each chosen dimension via **GSM**:
1. **Goal:** Plain-language user outcome (*"New users reach first value without external help"*).
2. **Signal:** Observable behavior/attitude indicating progress (*"User completes first workflow inside session 1"*).
3. **Metric:** Exact formula + baseline + target + timeframe (*"% of signups completing step 3 within 15 min"*).

**Mandatory Guardrail Pair:** Every **Primary Metric** must be paired with at least one **Guardrail Metric** (e.g., crash rate, p95 latency, uninstall/churn, support ticket volume, battery drain, accidental clicks) with explicit stop thresholds.

## Exit Gate
- Door Type assigned (`Type 1` or `Type 2`).
- Kano + RICE score computed (with confidence cap respected).
- At least one **Primary Metric** paired with at least one **Guardrail Metric**.
