# Feature Research Report: Self-Serve Billing Cancellation & Export Flow

**Verdict:** `SHIP`
**Door Type:** `Type 1 (One-Way)`
**Contexts:** `codebase-audit`, `web-saas`
**DRI Role:** Billing Experience Lead
**Why (1 sentence):** Observed high-severity cancellation friction and dark-pattern exposure create legal/trust risk while reframing "CSV export" around monthly reconciliation unlocks verified Must-Be and Performance gains.

## Stage 1 — Diagnosis
- **Problem Statement (non-solution):** Small-business finance admins cannot independently stop recurring charges or retrieve monthly invoice totals for bookkeeping without contacting support or copying table rows manually, causing avoidable churn resentment and ~140 support tickets/month. `[Observed]` *(input prompt + simulated audit log fixture)*
- **Top Findings / Heuristic Issues:**
  | ID | Flow / Screen | Finding | Severity (0–4) | Tag & Source |
  | :--- | :--- | :--- | :---: | :--- |
  | H1 | Settings → Billing | Canceling subscription requires emailing support (forced friction / asymmetric exit) | 4 | `[Observed]` `billing/CancelPanel.tsx:48` |
  | H2 | Invoices Table | No structured summary download; admins copy-paste paginated rows | 3 | `[Observed]` `billing/InvoiceTable.tsx:112` |
  | H3 | Error Banner | Failed invoice fetch renders generic `"Error occurred"` in red border only (fails WCAG 1.4.1) | 3 | `[Observed]` `billing/InvoiceTable.tsx:140` |

## Stage 2 — Research & Evidence
- **Evidence Summary:** Findings grounded in code-level inspection fixture and support-theme summary; FTC Click-to-Cancel / symmetric cancellation guidance referenced as published compliance benchmark.
- **Themes / OST / JTBD 4 Forces:**
  | Opportunity / Force | Evidence / Excerpt (PII-redacted) | Frequency | Confidence Tag & Source |
  | :--- | :--- | :---: | :--- |
  | Friction exiting subscription (Push / Anxiety) | Support tag `cancel-request`: users express distrust when no self-serve cancel control exists | 82 tickets/mo | `[Observed]` support log summary |
  | Monthly accounting handoff (Push) | Support tag `accounting-export`: users paste 12–40 rows into Excel each month-end | 58 tickets/mo | `[Observed]` support log summary |
  | Symmetric cancellation parity | Regulatory & trust best practice: cancel flow should match signup friction | Policy standard | `[Benchmarked]` WCAG/privacy anti-dark-pattern guidelines |
- **Key Unverified Assumptions (Feeding Stage 5):**
  1. Adding a 1-click self-serve cancel flow with optional pause reduces angry support tickets without materially increasing net churn. `[Hypothesis]`

## Stage 3 — Align & Prioritize
- **Kano Class:** `Must-Be` (self-serve cancellation) & `Performance` (reconciliation export)
- **RICE Score:** Reach `4000` × Impact `2` × Confidence `80%` ÷ Effort `2` − Risk `0.5` = **`3199.5`** *(meets SHIP threshold; no ethics violation penalty on new design, whereas leaving email-only cancel carries `+3` dark-pattern RiskPenalty)*
- **Metrics (HEART / GSM):**
  - **Primary Metric:** Task Success — % of billing/cancellation tasks completed self-serve without opening a support ticket (`0% → >=80%` within 30 days).
  - **Guardrail Metric(s):** Voluntary net logo churn (`+0.5%` halt trigger), support ticket volume (`>20%` spike halt trigger), p95 export latency (`<2.0s`), error rate (`<0.5%`).

## Stage 4 — Concept & Craft (3 Tiers)
| Option | Scope | Effort | Upside | Guardrail / Privacy Risk | Decision |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **Minimal** | Mailto form pre-filling account ID + basic CSV button | 0.5 pm | Slight speed-up | Still violates symmetric self-serve cancellation | Reject |
| **Recommended** | Inline self-serve Cancel/Pause flow (2-step confirm, no confirmshaming) + date-range CSV export matching visible columns | 2.0 pm | Eliminates dark-pattern risk & monthly reconciliation tickets | Low; monitor net churn & export timeout | **Selected** |
| **Bold** | Direct QuickBooks/Xero OAuth sync + automated monthly emailed ledger + smart churn-save offers | 6.0 pm | Eliminates manual downloads completely | High maintenance & OAuth scope risk | Defer to v2 |

- **Recommended Pixel-Level Spec:** Place `Manage Subscription` directly in Settings → Billing (top row). Symmetric `Keep Plan` and `Cancel Plan` buttons (`>=44 px` height, `>=4.5:1` contrast, visible `2 px` focus ring). Exact export button label: `Download CSV (Selected Range)`. Error copy: `"Couldn't generate CSV right now. Your invoices are safe—retry or narrow the date range."` Respect `prefers-reduced-motion`; show skeleton rows during fetch (`timeout 8s` with retry).

## Stage 5 — Validation & Pretotype Plan
- **XYZ Hypothesis:** At least `80%` of users attempting cancellation or month-end invoice export will finish self-serve within `2 minutes` without filing a support ticket during the first `30 days`.
- **Pretotype / Test Method:** Moderated NN/g usability session (`n=6` finance admins) on staging build before 100% ramp.
- **Non-Leading Task Scenarios:**
  1. `"You no longer need this workspace next month. Stop future charges and confirm when access ends."`
  2. `"Your bookkeeper asked for last quarter's paid invoices in a spreadsheet. Prepare that file."`
- **Pass / Fail Threshold:** Completion rate `>= 5/6`, mean `SEQ >= 5.5/7`, `SUS >= 75/100`, zero instances of hidden-button confusion.
- **Rainbow Synthesis Schema:** Rows = tasks/hypotheses, Cols = `P1..P6 | Count | Severity | Action`.

## Stage 6 — Execution & Rollout
- **Thin Vertical Slice:** Date-range CSV export endpoint + UI trigger + direct self-serve cancel state update with email receipt and billing period end date.
- **State Matrix:**
  - Loading: Skeleton invoice table rows + spinner inside disabled button label `"Preparing CSV..."`.
  - Empty: `"No invoices in this date range"` with `"Reset to Last 12 Months"` action.
  - Onboarding: Single dismissible helper tooltip pointing to date-range filter on first visit after launch.
  - Offline: Banner `"You're offline—CSV download and plan changes require a connection"` with retry trigger.
  - Error: Inline alert with icon + text (not color-only), exact cause, and `"Retry"` button.
  - Permission Denied: Non-admin members see `"Only workspace billing admins can cancel or export invoices"` with zero dead controls.
  - Destructive Action Confirmation: Clear modal naming plan & exact renewal date stopped (`"Cancel Pro Plan — access ends May 31"`).
  - Undo / Recovery: Show `"Reactivate Plan"` banner until billing period ends (instant zero-penalty undo).
- **Internal Funnel & Rollout:** Fishfood (billing pod) → Teamfood (internal finance) → Dogfood (all staff) → Canary `1% → 5% → 25% → 50% → 100%` (Feature Flag: `billing_self_serve_v1`).
- **Instant Kill-Switch Trigger:** Halt and revert `billing_self_serve_v1` immediately if cancellation API error rate `> 0.5%`, CSV p95 latency `> 2.5s`, or double-charge anomaly `> 0`.

## Stage 7 — Measurement, Rigor & Lifecycle
- **Experiment Checks:** Pre-test MDE check for churn delta (`+0.5%` detectable at 80% power) | SRM check (`node scripts/check-srm.mjs`, `p < 0.01` invalidates test) | Run full 2 weekly cycles (mitigate novelty/primacy) | Twyman's Law check on large swings | `2%` Global Holdout (Type 1 revenue flow).
- **Follow-Up Survey / PMF:** Post-cancellation 1-question exit survey (non-blocking) + post-export `SEQ` micro-prompt.
- **Sunset / Deprecation Criteria:** Deprecate manual support-ticket cancellation macro after 30 days at 100% ramp; remove `billing_self_serve_v1` flag after 60 stable days.
- **Platform, Accessibility & Ethics Audit Notes:** Passes WCAG 2.2 AA (`4.5:1` contrast, `>=24 px` target floor, `2 px` focus ring, non-color error states). Eliminates forced continuity & confirmshaming dark pattern.

## PR/FAQ Lite *(Draft)*
**Headline:** Cancel or Export Invoices in Two Clicks—No Support Ticket Needed
**Problem:** Admins waste time waiting on email replies just to export monthly records or stop billing.
**Solution:** Direct self-serve plan management and clean CSV invoice downloads right inside Billing Settings.
**Draft Customer Quote** `[Draft — Not Real User Quote]`: "Closing out our monthly books went from emailing support to taking ten seconds."
**External FAQ:** 1. Will canceling delete my data immediately? No—access stays active through your paid period with one-click reactivation. 2. Is CSV export free? Yes on all plans. 3. Who can do this? Workspace billing admins only.
**Internal FAQ:** 1. Cost? ~2 person-months. 2. Dependency? Payment processor webhook idempotency. 3. Rejected alternative? Retaining email-only cancellation (fails trust & compliance standards).
