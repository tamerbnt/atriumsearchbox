# Deliverable Templates Pack

Copy the matching template sections and remove unused optional blocks (*Type 2 fast track* omits PR/FAQ Lite and Global Holdout). Every claim must include `[Observed]`, `[Benchmarked]`, `[Inferred]`, or `[Hypothesis]`.

## 1. Decision-First Executive Report *(Primary Output)*

```markdown
# Feature Research Report: <Feature / Area Name>

**Verdict:** `SHIP` | `TEST FIRST` | `DEFER` | `CUT`
**Door Type:** `Type 1 (One-Way)` | `Type 2 (Two-Way)`
**Contexts:** `<codebase-audit | mobile-ios | mobile-android | web-saas | greenfield-concept>`
**DRI Role:** `<Single accountable owner role>`
**Why (1 sentence):** <Evidence-backed rationale for the verdict.>

## Stage 1 — Diagnosis
- **Problem Statement (non-solution):** <User segment + situation + friction + root cause + measurable cost> `[Tag]`
- **Top Findings / Heuristic Issues:**
  | ID | Flow / Screen | Finding | Severity (0–4) | Tag & Source |
  | :--- | :--- | :--- | :---: | :--- |

## Stage 2 — Research & Evidence
- **Evidence Summary:** (Note *"Offline mode — no external benchmarks fetched"* if web search was unavailable.)
- **Themes / OST / JTBD 4 Forces:**
  | Opportunity / Force | Evidence / Excerpt (PII-redacted) | Frequency | Confidence Tag & Source |
  | :--- | :--- | :---: | :--- |
- **Key Unverified Assumptions (Feeding Stage 5):**
  1. <Assumption> `[Hypothesis]`

## Stage 3 — Align & Prioritize
- **Kano Class:** `Must-Be` | `Performance` | `Delighter` | `Indifferent` | `Reverse`
- **RICE Score:** Reach `<R>` × Impact `<I>` × Confidence `<C>%` ÷ Effort `<E>` − Risk `<P>` = **`<Score>`** *(verdict cap check applied)*
- **Metrics (HEART / GSM):**
  - **Primary Metric:** `<Metric + baseline -> target + window>`
  - **Guardrail Metric(s):** `<Crash / latency / churn / ethics + halt threshold>`

## Stage 4 — Concept & Craft (3 Tiers)
| Option | Scope | Effort | Upside | Guardrail / Privacy Risk | Decision |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **Minimal** | | | | | |
| **Recommended** | | | | | **Selected** |
| **Bold** | | | | | |

- **Recommended Pixel-Level Spec:** Entry point, hierarchy/layout, exact copy, motion/reduced-motion, latency/retry.

## Stage 5 — Validation & Pretotype Plan
- **XYZ Hypothesis:** At least `<X>%` of `<Y>` will `<Z>` within `<Timeframe>`.
- **Pretotype / Test Method:** `<Fake Door / Wizard of Oz / Concierge / Usability / Tree Test>`
- **Non-Leading Task Scenarios:** 1. ... 2. ...
- **Pass / Fail Threshold:** `<Metric / SEQ >= 5.0 / SUS >= 68>`
- **Rainbow Synthesis Schema:** Rows = tasks/hypotheses, Cols = `P1..P5 | Count | Severity | Action`.

## Stage 6 — Execution & Rollout
- **Thin Vertical Slice:** <Smallest end-to-end scope>
- **State Matrix:**
  - Loading: ...
  - Empty: ...
  - Onboarding: ...
  - Offline: ...
  - Error: ...
  - Permission Denied: ...
  - Destructive Confirm: ...
  - Undo / Recovery: ...
- **Internal Funnel & Rollout:** Fishfood → Teamfood → Dogfood → Canary `1% → 5% → 25% → 100%` (Feature Flag: `<flag_name>`)
- **Instant Kill-Switch Trigger:** <Exact numeric condition>

## Stage 7 — Measurement, Rigor & Lifecycle
- **Experiment Checks:** MDE pre-check | SRM check (`p < 0.01` invalidates test) | Full weekly cycle (Novelty/Primacy) | Twyman's Law sanity check | Global Holdout (`Type 1` only)
- **Follow-Up Survey / PMF:** `<SEQ / SUS / Sean Ellis 40% rule if applicable>`
- **Sunset / Deprecation Criteria:** <Condition, notice window, flag cleanup>
- **Platform, Accessibility & Ethics Audit Notes:** <HIG / MD3 / WCAG 2.2 AA / dark-pattern status>
```

---

## 2. PR/FAQ Lite *(Type 1 Only)*

```markdown
## PR/FAQ Lite *(Draft)*
**Headline:** <Clear user outcome in <=12 words>
**Problem:** <Current painful reality>
**Solution:** <How the new capability solves it>
**Draft Customer Quote** `[Draft — Not Real User Quote]`: "<Outcome in user voice>"
**External FAQ:** 1. Price/cost? 2. Setup time? 3. Privacy/data control?
**Internal FAQ:** 1. Build cost/risk? 2. Biggest dependency? 3. Alternatives rejected & why?
```

---

## 3. Rainbow Spreadsheet Starter Matrix (CSV-Ready)

```csv
Observation / Hypothesis,P1,P2,P3,P4,P5,Count,Severity (0-4),Action
Example: Hesitates finding billing cancellation,,,,,,0,3,Move link to primary Settings row
```
