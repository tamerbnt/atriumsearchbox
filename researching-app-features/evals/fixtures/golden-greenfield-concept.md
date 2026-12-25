# Feature Research Report: Weekly Spending Digest Card (iOS)

**Verdict:** `TEST FIRST`
**Door Type:** `Type 1 (One-Way)`
**Contexts:** `mobile-ios`, `greenfield-concept`
**DRI Role:** Consumer Mobile Product Lead
**Why (1 sentence):** High strategic appeal, but zero `[Observed]` user data exists yet—confidence is `45%`, capping verdict at `TEST FIRST` behind a cheap XYZ pretotype before building full generation pipelines.

## Stage 1 — Diagnosis
- **Problem Statement (non-solution):** Casual mobile banking/budget users rarely know whether their current week's discretionary spending is drifting off track until month-end statements arrive, causing late budget surprises and disengagement. `[Hypothesis]`
- **Top Findings / Heuristic Issues:**
  | ID | Flow / Screen | Finding | Severity (0–4) | Tag & Source |
  | :--- | :--- | :--- | :---: | :--- |
  | H1 | Home Feed | Users must manually scan transaction rows to spot week-over-week drift | 2 | `[Inferred]` common personal-finance task flow |
  | H2 | Notifications | Generic alerts cause fatigue without actionable weekly context | 3 | `[Benchmarked]` public finance-app review patterns (offline mode — no live URLs fetched) |

## Stage 2 — Research & Evidence
- **Evidence Summary:** Zero internal telemetry or interview transcripts provided. Offline mode — no external benchmarks fetched; all product-specific claims are explicitly labeled `[Hypothesis]` or `[Inferred]`.
- **Themes / OST / JTBD 4 Forces:**
  | Opportunity / Force | Evidence / Excerpt (PII-redacted) | Frequency | Confidence Tag & Source |
  | :--- | :--- | :---: | :--- |
  | Catch overspending early (Pull) | Users want a calm 10-second weekly check-in without spreadsheet effort | Unmeasured | `[Hypothesis]` pending interviews |
  | Notification spam & judgment anxiety (Anxiety) | Fear of nagging alerts or embarrassing red warnings | Unmeasured | `[Hypothesis]` pending usability test |
- **Key Unverified Assumptions (Feeding Stage 5):**
  1. Users actually open a weekly spending recap voluntarily at least 2 of 4 weeks. `[Hypothesis]`
  2. Neutral coaching tone outperforms red/green warning framing for retention. `[Hypothesis]`

## Stage 3 — Align & Prioritize
- **Kano Class:** `Delighter`
- **RICE Score:** Reach `10000` × Impact `1` × Confidence `45%` ÷ Effort `3` − Risk `0.5` = **`1499.5`** *(capped at `TEST FIRST`: confidence 45% < 60% floor & Type 1 lacks observed evidence)*
- **Metrics (HEART / GSM):**
  - **Primary Metric:** Adoption & Retention — % of eligible active iOS users opening the weekly digest in `>=2` of their first `4` weeks (`0% → >=25%`).
  - **Guardrail Metric(s):** Notification opt-out rate (`+1.5%` halt trigger), D30 app uninstall rate (`+0.3%` halt trigger), crash-free sessions (`>=99.8%`), financial-insight accuracy error reports (`<0.5%`).

## Stage 4 — Concept & Craft (3 Tiers)
| Option | Scope | Effort | Upside | Guardrail / Privacy Risk | Decision |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **Minimal** | Static Sunday card summing top 3 categories with deterministic math (no LLM) | 0.75 pm | Fast to ship, zero hallucination risk | Low; validates habit before AI copy | Reject for final vision (good pretotype!) |
| **Recommended** | Deterministic category totals + concise templated narrative tip with opt-in Sunday morning push | 3.0 pm | Clear coaching value with auditable math and on-device privacy | Low; explicit accuracy guardrails | **Selected** |
| **Bold** | Fully conversational spending coach with predictive cash-flow nudges | 7.0 pm | Highest differentiation | High hallucination, trust, and privacy risk | Defer |

- **Recommended Pixel-Level Spec:** Appears as a dismissible card atop iOS Home tab on Sundays (`>=44 × 44 pt` tap targets, SF Pro + Dynamic Type scaling, VoiceOver labels grouping amount + category delta). Exact header copy: `"Your Week at a Glance"`. Opt-in notification pre-prompt copy: `"Get one calm Sunday summary? Never spam—turn off anytime."` Symmetric `"Enable Sunday Summary"` and `"Not Now"` buttons. Honor Reduce Motion and Dark Mode semantic tokens.

## Stage 5 — Validation & Pretotype Plan
- **XYZ Hypothesis:** At least `25%` of active iOS users who tap a Sunday Fake Door teaser will opt in and open the digest in `>= 2 of 4` consecutive weeks within `30 days`.
- **Pretotype / Test Method:** **Concierge / Deterministic Minimal Card** behind a small opt-in cohort (`5%` Provincial test) + `n=6` NN/g moderated usability sessions.
- **Non-Leading Task Scenarios:**
  1. `"You're grabbing coffee on Sunday morning and want to know if you stayed roughly on track this week. Show me how you'd check."`
  2. `"Suppose you don't want weekly notifications anymore. Make that change."`
- **Pass / Fail Threshold:** Opt-in `>=25%`, 4-week repeat open `>=20%`, mean `SEQ >= 5.0/7`, `SUS >= 70/100`, notification opt-out delta `< +1.5%`.
- **Rainbow Synthesis Schema:** Rows = tasks/hypotheses, Cols = `P1..P6 | Count | Severity | Action`.

## Stage 6 — Execution & Rollout
- **Thin Vertical Slice:** Deterministic weekly aggregate job (local/private backend) + Home card + opt-in push toggle + telemetry events.
- **State Matrix:**
  - Loading: Soft skeleton matching card height (no jump when totals arrive).
  - Empty: `"Spend a few days tracking to unlock your first weekly summary"` with `"Browse Transactions"` link.
  - Onboarding: Inline contextual pre-prompt explaining value before invoking native iOS notification permission dialog.
  - Offline: Show last cached weekly card with timestamp `"Updated Sun 9:00 AM • Offline"`.
  - Error: `"Couldn't load this week's summary. Your transactions are unchanged."` + `"Retry"` button.
  - Permission Denied: Card still appears silently inside app on Sundays; zero repeated OS permission nagging.
  - Destructive Action Confirmation: Turning off summaries permanently resets custom schedule with clear inline confirmation (`"Pause Sunday Summaries?"`).
  - Undo / Recovery: Dismissing the card shows toast `"Hidden for this week — Undo"` (5-second recovery).
- **Internal Funnel & Rollout:** Fishfood (iOS pod) → Teamfood (internal staff) → Dogfood (beta TestFlight) → Canary `1% → 5% → 25% → 50% → 100%` (Feature Flag: `ios_weekly_digest_v1`).
- **Instant Kill-Switch Trigger:** Disable `ios_weekly_digest_v1` immediately if calculation mismatch `> 0.2%`, crash-free rate drops `< 99.8%`, or push opt-out spikes `> +1.5%`.

## Stage 7 — Measurement, Rigor & Lifecycle
- **Experiment Checks:** MDE check (`>=5%` retention/open lift detectable at 80% power) | SRM check (`node scripts/check-srm.mjs`, `p < 0.01` invalidates test) | Minimum 4 full weekly cycles to isolate novelty effect | Twyman's Law check on suspiciously large open rates | `2%` Global Holdout (Type 1 engagement bet).
- **Follow-Up Survey / PMF:** Sean Ellis survey after week 4 (*"How would you feel if you could no longer see your weekly summary?"*, target `>=40%` Very Disappointed).
- **Sunset / Deprecation Criteria:** If repeat open rate stays `<10%` after 90 days at 25% ramp, notify opted-in users and sunset card + remove flag.
- **Platform, Accessibility & Ethics Audit Notes:** Conforms to Apple HIG (`44×44 pt`, Dynamic Type, VoiceOver traits, Dark Mode tokens, swipe-back preserved). Contextual notification pre-prompt and symmetric choices enforced.
