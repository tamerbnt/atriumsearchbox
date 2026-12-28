# Atrium Restructuring Verbs — Feature & Micro-KPI Research Report

**Verdict:** `SHIP` *(Wave 1 Micro-KPIs & Guardrails: R1–R8)* | `TEST FIRST` *(Big Restructuring Modules: R9–R14)*
**Door Type:** `Type 2` *(Micro-KPIs & Blind Cash Count: R1–R8)* / `Type 1` *(Forecast, Governance & Diagnostic OS: R9–R14)*
**DRI Role:** Product Lead (Atrium Core Analytics & Governance)

> **Scope:** Pure product & UX research aligning **Atrium ERP/CRM** to the 32 restructuring verbs and 144 owner problem questions in `/public/assets/aistudio/atrium_verbs_and_problems_02ab4d9e.csv`. Zero application source code was modified.
> **Context Flags:** `codebase-audit` | `web-saas` | **Archive:** Follows `01–07` reports in `atrium feature search/`.

---

## Stage 1 — Diagnosis (Non-Solution Problem Statement)

- **User Segment:** Algerian / MENA SME owners and their restructuring advisors operating across 16 verticals (`Customers`, `Money`, `Owner and people`, `Systems and growth`).
- **Situation:** Owners already record daily sales, invoices, stock movements, staff attendance, parcels, and tasks inside operational screens, yet still enter weekly reviews unable to answer fundamental diagnostic questions (*"Why is there no cash left?"*, *"Who counts the drawer?"*, *"Which customer makes up most of my sales?"*, *"How much cash did COD returns burn?"*).
- **Friction:** Existing tools track **activity counts and totals** rather than **leakage, risk, delay, and dependency**. Several critical answers either sit buried across separate tabs or cannot be computed at all because a single missing field (e.g., discount reason, backup supplier, blind count, last price change date) is never captured.
- **Root Cause:** Operational modules were designed for record-keeping first, not for answering the 144 diagnostic questions used during business restructuring.
- **Cost:** Invisible cash erosion (COD returns, unapproved discounts, dead stock, unrecorded owner draws), fragile single-person operations, and slow diagnostic discovery during advisory engagements.

---

## Stage 2 — Research & Evidence

### 2.1 Codebase Audit (`[Observed]`)

1. **Cash closure pre-fills expected drawer total:** In `src/components/modals/CashClosureModal.tsx:39-42`, `b2000` and `b1000` initialize directly from `closure.theoreticalCashDzd`, allowing a cashier to save a `0 DZD` discrepancy without physically counting cash (`Money / Guard / Q1`). `[Observed]`
2. **Canonical BI registry has 9 KPIs, missing restructuring metrics:** `src/utils/biKpiRegistry.ts:64-162` defines `gross_invoiced_revenue`, `cash_collections`, `receivables_outstanding`, `collection_efficiency_pct`, `inventory_valuation_cmup`, `expiring_stock_risk`, `workforce_payroll_cost`, `operating_expenses_scf`, and `net_operating_margin_pct`. It lacks break-even point, cash runway, DSO/DPO cash-gap days, dead-stock value, stock shrinkage value, customer concentration %, and discount leakage %. `[Observed]`
3. **Zero matches for 4 core restructuring primitives across `src/`:** Codebase search returned `0` hits for `blindCount`, `secondSupplier`, `lastPriceIncrease`, and `ownerDrawSeparation` (Compte 455 / *prélèvement exploitant*). `[Observed]`
4. **Strong existing foundations to reuse (avoid rebuilding):**
   - `computePartyRfmScore` already exists in `src/utils/crmPartyEngine.ts:1188-1236` (`Customers / Keep / Q5`). `[Observed]`
   - `computeTvaG50AidReport` and `computeBankCashReconciliation` exist in `src/utils/scfAccountingEngine.ts:1147-1250` (`Systems and growth / Formalise`). `[Observed]`
   - AR aging (`arAging`: 54 file refs), AP aging (`apAging`: 3 refs), `lostLeadReason` (3 refs), and `machineDowntime` (3 refs) already exist partially and only need surfaced KPI cards or lightweight UI completion. `[Observed]`
   - Prior research reports (`01–07` in `atrium feature search/README.md`) already cover Offline Sync, Bulk Import, AR/AP Aging, Accountant ZIP Pack, Law 90-11 Leave/Handover, CSAT/NPS, and Shared Price Lists. `[Observed]`
5. **Logistics depth files lack explicit COD return-rate / RTO cost formulas:** `grep` across `src/utils/logisticsDepth.ts` and `src/utils/logisticsRules.ts` returned `0` matches for `returnRate|rto|refused|retour` (`Customers / Ship / Q1, Q4`). `[Observed]`

### 2.2 Market & Regional Benchmarks (`[Benchmarked]`)

- **COD dominance in Algeria:** Cash-on-delivery represents **90–95%** of e-commerce transactions in Algeria (`codrocket.com`). `[Benchmarked]`
- **COD return (*retour*) rate gap:** Unoptimized operations average **30–35%** returns, whereas structured phone/WhatsApp confirmation and pickup incentives drop returns to **12–18%** (`inersialab.com`). `[Benchmarked]`
- **True cash cost per refused parcel:** Outbound (~600 DZD) + return penalty (~300 DZD) + wasted ad CPA (~500–600 DZD) burns roughly **1,400–1,500 DZD** per refused box (`inersialab.com`). `[Benchmarked]`
- **Courier cash remittance lag:** Delivery partners remit collected cash **J+3 to J+14 days** post-delivery, meaning 12-week cash forecasts must count *remitted* cash, not gross orders (`inersialab.com`, `rakmanati.com`). `[Benchmarked]`
- **Unverified assumptions (`[Hypothesis]`):** Exact SME adoption rate of weekly diagnostic views, advisor preference for CSV vs. in-app restructuring checklists, and baseline discount/rework loss percentages across Atrium's 16 categories require real customer pilots (see Stage 5). `[Hypothesis]`

---

## Stage 3 — Align & Prioritize (32-Verb Map + RICE Scoring)

### 3.1 Full 32-Verb Coverage Summary (CSV → Atrium Today → Small KPI / Big Feature)

#### Family 1: Customers (7 verbs, 32 questions)
| Verb (FR) | Batch | Atrium Today | Small Metric / KPI (Quick Win) | Big Feature (If Needed) |
| :--- | :---: | :--- | :--- | :--- |
| **Attract** *(Attirer)* | A | Website Studio + `utmSource` hints | **Customers by Channel** count + **Ad Spend ÷ New Customers (CAC)** | Attribution link builder + channel ROI strip |
| **Price** *(Fixer les prix)* | A | Price lists, invoices, margins | **Discount % of Gross Sales**, **Jobs Below Floor Margin (#)**, **Days Since Last Price Change** | Cost-per-job estimator + margin floor guard |
| **Win** *(Convaincre)* | A | CRM leads, WhatsApp, `lostLeadReason` partial | **Median First-Response Time (min)**, **Quote-to-Sale %**, **Unfollowed Quotes > 48h (#)** | Quote follow-up cadence + objection playbook snippets |
| **Keep** *(Fidéliser)* | A | `computePartyRfmScore`, Customer 360 | **Lost Customers (60d+ inactive)**, **Top 20 VIP Names** card, **Complaint Reply Time** | Automated win-back trigger + post-sale CSAT ping |
| **Stand out** *(Se démarquer)* | B | Website Studio copy overrides | **% Sales Won Without Discount** | Positioning card + proof-point block inside Quotes |
| **Renew** *(Renouveler)* | B | Catalog items + sales history | **% Revenue from Items Launched < 12 mo**, **Dead-Demand SKUs (0 sales 90d)** | Offer refresh calendar + small-batch test tracker |
| **Ship** *(Expédier)* | B | Logistics manifests, SFP-01, wilaya tariffs | **COD Return Rate %**, **Cash Burned by Returns (DZD)**, **Avg Order→Delivery Hours** | Wilaya profitability heatmap + OTP/WhatsApp pre-confirm gate |

#### Family 2: Money (7 verbs, 32 questions)
| Verb (FR) | Batch | Atrium Today | Small Metric / KPI (Quick Win) | Big Feature (If Needed) |
| :--- | :---: | :--- | :--- | :--- |
| **Diagnose** *(Diagnostiquer)* | A | SCF ledger, `net_operating_margin_pct` | **Profit vs. Cash Gap (DZD)**, **Fixed Costs/Month**, **Unprofitable SKUs/Clients (#)** | One-page Ranked Leaks Sheet (top 5 dinar drains) |
| **Collect** *(Encaisser)* | A | AR aging, `collection_efficiency_pct` | **Same-Day Invoice %**, **Cash Gap Days (`DSO − DPO`)**, **Deposit % Collected** | Overdue escalation ladder + deposit rule on quotes |
| **Buy** *(Acheter)* | A | `inventory_valuation_cmup`, `expiring_stock_risk` | **Cash on Shelf (Days of Stock)**, **Dead Stock > 90d (DZD)**, **Single-Source SKUs (%)** | Backup supplier field (`2nd supplier`) + price comparison sheet |
| **Budget** *(Budgétiser)* | A | None (`breakEven`: 1 ref, `cashRunway`: 1 ref) | **Monthly Break-Even Revenue**, **Cash Runway (Months)**, **Planned Owner Pay %** | **12-Week Remitted Cash Forecast** (remittance-lag aware) |
| **Guard** *(Sécuriser)* | B | `CashClosureModal` **pre-fills expected total!** | **Cash Variance (DZD/mo)**, **Stock Shrinkage (DZD)**, **Unapproved Discounts/Refunds (#)** | **Blind Cash Count** + maker-checker variance sign-off |
| **Negotiate** *(Négocier)* | B | Supplier docs | **Days Since Last Supplier Term Review**, **Weighted Avg Supplier Payment Days (DPO)** | Negotiation brief PDF (spend, alternatives, target terms) |
| **Fund** *(Financer)* | B | SCF balances | **Working Capital Needed for +20% Growth**, **Payback Months per CapEx** | Growth funding calculator + public scheme checklist (NESDA/ANGEM/CNAC) |

#### Family 3: Owner and people (8 verbs, 36 questions)
| Verb (FR) | Batch | Atrium Today | Small Metric / KPI (Quick Win) | Big Feature (If Needed) |
| :--- | :---: | :--- | :--- | :--- |
| **Reorganise** *(Réorganiser)* | A | Roles, tasks, branches | **% Jobs Blocked > 24h**, **Repeat Mistake Count**, **Single-Owner Tasks (%)** | Role handover sheet + bottleneck stage view |
| **Delegate** *(Déléguer)* | A | Tasks workspace | **Urgent/Unplanned Tasks %**, **Owner-Assigned Routine Tasks (#)** | Outcome-based task briefs (*"What done looks like"*) |
| **Train** *(Former)* | A | Tasks + Guide system | **Roles With a Trained Backup (%)**, **Repeated Questions Log Count** | Reusable SOP checklists + Day 1–14 onboarding plan |
| **Hire** *(Recruter)* | A | Staff records, payroll, attendance | **Annual Staff Turnover %**, **Est. Replacement Cost (DZD)** | Role scorecard + weekly staff output strip |
| **Align** *(Aligner)* | B | Multi-user RBAC | **Decisions Waiting on Co-Owner > 48h** | Decision rights matrix + written governance summary |
| **Hand down** *(Transmettre)* | B | None dedicated | **Critical Knowledge Items Documented %** | Key-person / 6-month absence continuity binder |
| **Decide** *(Décider)* | B | Approvals partial | **Decisions Below Spending Limit Escalated (#)** | Configurable spending-limit matrix + weekly decision log |
| **Rest** *(Se ménager)* | B | Owner activity timestamps | **Owner Active Days Without Full Break**, **After-Hours Actions/Week** | Backup-owner delegation mode for planned leave |

#### Family 4: Systems and growth (10 verbs, 44 questions)
| Verb (FR) | Batch | Atrium Today | Small Metric / KPI (Quick Win) | Big Feature (If Needed) |
| :--- | :---: | :--- | :--- | :--- |
| **Connect** *(Relier)* | A | Unified ERP/CRM + Workspace | **Weekly Review Completion (Yes/No)**, **Late-Entered Records (> 24h %)** | **Weekly Owner Morning View** (10 numbers, 1 page) |
| **Anticipate** *(Anticiper)* | A | Historical sales | **Top 2 Customers % of Revenue**, **12-Month Seasonality Index** | Concentration alert (> 30% from 1 client) + slow-month planner |
| **Grow** *(Développer)* | A | `WorkspaceBranchMetricsRow` | **Profit per Branch**, **Cash Needed per +10% Sales** | Branch replication template + keep-3 focus matrix |
| **Protect** *(Protéger)* | A | Audit logs, RBAC, MFA, backups | **Users With MFA %**, **Docs Missing Legal/Backup Attachment (%)** | Monthly access audit digest + dispute evidence pack |
| **Fill** *(Remplir)* | B | Scheduler / Venue / Salon / Gym | **Slot Utilization %**, **No-Show Rate %**, **Off-Peak Empty Hours** | Peak/off-peak pricing tags + no-show deposit toggle |
| **Deliver** *(Livrer)* | B | Production / Orders | **On-Time Delivery %**, **Rework Count & Cost (DZD)** | Pre-delivery quality checklist + post-delivery CSAT ping |
| **Maintain** *(Entretenir)* | B | `manufacturingService` partial | **Downtime Hours/Month**, **Repair Cost per Machine** | Preventive maintenance calendar + spare-parts owner |
| **Formalise** *(Formaliser)* | B | G50 Aid, SCF, templates | **% Sales With Issued Invoice**, **Unsigned Contracts (#)** | Accountant readiness checklist + missing-paper counter |
| **Coordinate** *(Coordonner)* | B | Tasks + WhatsApp buttons | **Orders Modified After Dispatch (#)**, **Avg Approval Wait Time (h)** | Job-scoped comment thread + daily branch briefing card |
| **Locate** *(Implanter)* | B | Multi-branch + Maps | **Rent-to-Sales %** per branch, **Revenue per m²** | Branch lease/site comparison calculator |

### 3.2 RICE Prioritization (Computed via `scripts/score-rice.mjs`)

| ID | Proposal | Door | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Base RICE | Verdict |
| :--- | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **R1** | **Blind Cash Count** (`CashClosureModal` starts at 0, hides expected until submit) | Type 2 | Must-Be | 100 | 2 | 90% | 0.25 | 0 | **720.00** | `SHIP` |
| **R6** | **Customer Concentration & Top 20 VIP** card (reuses `computePartyRfmScore`) | Type 2 | Performance | 90 | 2 | 85% | 0.25 | 0 | **612.00** | `SHIP` |
| **R2** | **Owner BI Micro-KPI Pack (6 metrics)** (`breakEven`, `cashRunway`, `DSO−DPO`, `deadStock`, `fixedCosts`, `sameDayInvoice%`) | Type 2 | Performance | 100 | 2 | 85% | 0.50 | 0 | **340.00** | `SHIP` |
| **R3** | **COD Return Rate, DZD Cash Burn & Lead-Time KPI** (wilaya-level) | Type 2 | Must-Be | 60 | 3 | 80% | 0.50 | 0 | **288.00** | `SHIP` |
| **R5** | **Price History & Days Since Last Raise** badge | Type 2 | Performance | 80 | 1 | 80% | 0.25 | 0 | **256.00** | `SHIP` |
| **R4** | **Discount Reason & Margin-Floor Guard** | Type 2 | Performance | 80 | 2 | 75% | 0.50 | 0.25 | **240.00** | `SHIP` |
| **R7** | **Lead First-Response SLA & Unfollowed Quotes > 48h** | Type 2 | Performance | 75 | 2 | 70% | 0.75 | 0 | **140.00** | `SHIP` |
| **R13** | **Weekly Owner Morning View** (single-page 10-KPI restructuring brief) | Type 1 | Delighter | 100 | 3 | 70% | 1.50 | 0.5 | **140.00** | `TEST FIRST` |
| **R8** | **Dead Stock > 90d & Second-Supplier Field** | Type 2 | Performance | 65 | 2 | 75% | 0.75 | 0 | **130.00** | `SHIP` |
| **R10** | **Owner-Draw Separation (`Compte 455`)** | Type 1 | Must-Be | 80 | 2 | 70% | 1.00 | 0.5 | **112.00** | `SHIP` |
| **R9** | **12-Week Remitted Cash Forecast** (courier remittance lag aware) | Type 1 | Must-Be | 90 | 3 | 65% | 2.00 | 0.5 | **87.75** | `SHIP` |
| **R11** | **SOP Checklists, Backup-per-Role & Handover Pack** | Type 1 | Performance | 75 | 2 | 60% | 1.50 | 0.5 | **60.00** | `TEST FIRST` |
| **R14** | **Restructuring Verbs Diagnostic Scorecard Wizard** (interactive 144-Q audit) | Type 1 | Delighter | 100 | 3 | 50% | 2.50 | 1.0 | **60.00** | `TEST FIRST` |
| **R12** | **Rework Log & Machine Downtime KPI** | Type 2 | Performance | 40 | 2 | 55% | 1.00 | 0.5 | **44.00** | `TEST FIRST` |

### 3.3 HEART + GSM Metrics & Mandatory Guardrail Pair

- **Primary Metric:** `% active tenants reviewing >= 1 diagnostic KPI card weekly` (target `>= 65%` within 30 days) and `% cash closures with blind count completed` (target `>= 90%`).
- **Guardrail Metric:** `p95 cash-closure / checkout time delta <= +15s` and `support tickets on closure/discount errors <= +2%`.

| Dimension | Goal | Signal | Metric (Formula + Target) |
| :--- | :--- | :--- | :--- |
| **Task Success (Primary)** | Owners immediately spot cash, pricing, and return leaks | Opening Owner BI / Cash Closure / Logistics KPIs weekly | **% active tenants reviewing ≥1 diagnostic KPI card weekly** (target `>= 65%` within 30 days) |
| **Engagement (Primary)** | Blind counts and discount reasons become routine | Submitted blind counts & tagged discounts | **% cash closures with blind count completed (non-zero variance detection)** (target `>= 90%`) |
| **Guardrail (Mandatory)** | Metrics help without slowing down cashiers or cluttering screens | Checkout duration & support tickets | **p95 cash-closure / checkout time delta <= +15s**; **support tickets on closure/discount errors <= +2%** |

---

## Stage 4 — Concept & Craft (3-Tier Exploration)

**DRI Role:** Product Lead (Atrium Core Analytics & Governance).

### 4.1 Three-Tier Concept Comparison

| Tier | Scope | Effort | Upside | Risk |
| :--- | :--- | :--- | :--- | :--- |
| **Minimal** | Blind cash count (`CashClosureModal`) + 6 new formulas in `src/utils/biKpiRegistry.ts` + Top 20 VIP / 60d-inactive badges | ~1.5 weeks | Answers ~40 of 144 CSV questions inside existing screens | Scattered across tabs without a single summary |
| **Recommended** | **Minimal** + COD return rate & DZD burn (`R3`), discount reason/floor (`R4`), last price raise (`R5`), unfollowed quotes (`R7`), backup supplier (`R8`), and **Weekly Morning View** (`R13`) | ~4 weeks | Turns Atrium into the advisor's weekly restructuring cockpit | Medium effort; needs clean progressive disclosure |
| **Bold** | **Recommended** + 12-week remitted cash forecast (`R9`), `Compte 455` owner-draw lane (`R10`), SOP handover binder (`R11`), and interactive 144-Q diagnostic wizard (`R14`) | ~10+ weeks | Strong moat vs. generic POS/ERP apps | High schema & UX complexity; validate `TEST FIRST` |

### Key UX / Copy Spec (Recommended Tier)
- **Plain-language card titles** (no accounting jargon): *"Cash left before buffer runs out (months)"*, *"Money trapped on shelves > 90 days"*, *"Cash burned by refused COD orders"*, *"Share of sales from your top 2 clients"*.
- **Blind Count state flow:** Cash input defaults to `0` → Submit locks counted amount → Reveal modal shows `Counted vs. Expected` + `Variance` → If `|variance| > threshold`, require justification note + manager PIN sign-off.
- **Zero-pill clutter:** Surface new KPIs inside existing `DashboardPod` / `BiAnalyticsWorkspace` cards with progressive drill-down to underlying records.

---

## Stage 5 — Validate & Pretotype

- **XYZ Hypothesis 1 (`R13` Weekly Morning View):** *At least **60%** of pilot SME owners (N >= 10) will open the Weekly Morning View at least once per week for 4 consecutive weeks without advisor prompting.*
- **XYZ Hypothesis 2 (`R14` 144-Q Diagnostic Wizard):** *At least **50%** of restructuring advisors using Atrium will complete an initial verb-scorecard session inside 45 minutes and convert >= 3 flagged verbs into assigned tasks.*
- **Lightest Pretotype:** **Concierge** — For 2 weeks, export the 10-number Morning View from existing data as a 1-page PDF for 5 real clients and track which 3 numbers trigger immediate action during weekly meetings.
- **Non-Leading NN/g Usability Tasks (n = 5–8 SME owners):**
  1. *"It's the end of the shift. Count and close today's cash drawer."* (Observe hesitation/errors on blind count.)
  2. *"Tell me which product or customer puts your cash most at risk this month."* (Measure time-to-answer.)
  3. *"A supplier just raised prices. Show me who else you could buy from."* (Validate backup-supplier discovery.)
- **Pass/Fail Thresholds:** Task completion `>= 85%`, median time-to-answer `< 45s`, SUS `>= 68` (excellent `>= 80`).
- **Rainbow Synthesis Table (to populate during pilot):** `Participant | Blind Count Pass | Top-Risk Answer <45s | Requested Missing KPI | Verbatim Friction`. *(No pilot data exists yet — do NOT mark validated.)*

---

## Stage 6 — Execute & Roll Out

- **Thin Vertical Slice (First PR):**
  1. `CashClosureModal` blind count toggle (default ON behind feature flag).
  2. 6 new KPI evaluators in `src/utils/biKpiRegistry.ts` (`break_even_monthly`, `cash_runway_months`, `cash_conversion_gap_days`, `dead_stock_90d_dzd`, `customer_concentration_top2_pct`, `same_day_invoice_pct`).
  3. COD Return Rate % + DZD Burn calculator in `src/utils/logisticsDepth.ts`.
- **Mandatory 8-State Matrix:**

| State | Behavior |
| :--- | :--- |
| `loading` | Skeleton KPI card matching `DashboardPod` height; zero layout shift |
| `empty` | Plain-language prompt explaining the 1 missing input (*"Add monthly rent/fixed costs to calculate break-even"*) |
| `onboarding` | Single dismissible tooltip on first blind cash count explaining why expected cash stays hidden until submit |
| `offline` | Compute KPIs from cached local records; queue blind closure for sync with explicit offline banner |
| `error` | Graceful fallback value (`—`) with retry button; never display `NaN` or `Infinity` (e.g., division by 0) |
| `permission-denied` | Staff cashiers can submit blind count without seeing expected variance history or owner net margin |
| `destructive-confirm` | Changing price floor or resetting diagnostic scorecard requires confirmation modal |
| `undo` | Discount reason edits and backup-supplier assignments support toast undo (`10s`); blind count submission is immutable once signed (requires corrective adjustment entry) |

- **Rollout Funnel:** `Fishfood` (internal team) → `Teamfood` (advisors) → `Dogfood` (2–3 pilot businesses) → `Canary` (10% of tenants via feature flag `VITE_ATRIUM_ENABLE_DIAGNOSTIC_KPIS`, instant kill switch reverts `CashClosureModal` and hides new KPI cards).
- **Rollback Trigger:** Crash/error rate `> 0.5%`, cash-closure completion drop `> 10%`, or p95 closure time increase `> +30s`.

---

## Stage 7 — Measure & Lifecycle

- **Experiment Integrity (Type 1 — `R9`, `R13`, `R14`):**
  - **MDE:** Detect `>= +15%` absolute lift in weekly owner metric review rate (`alpha = 0.05`, `power = 80%`).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs` on assignment split; halt analysis if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Require at least **2–4 full weekly cycles** before evaluating adoption (owners open new dashboards heavily in Week 1).
  - **Twyman's Law:** Any extreme jump (e.g., COD return rate dropping 20 pts overnight) must be audited for status-mapping bugs before celebrating.
  - **Holdout:** Keep 10% advisor/tenant holdout for 60 days on `R13`/`R14` to measure genuine restructuring retention lift.
- **Post-Launch Follow-Up:** Run Sean Ellis PMF question (*"How disappointed would you be if the Weekly Morning View disappeared?"*) after 6 weeks (target `>= 40%` "very disappointed").
- **Sunset Criteria:** Any individual micro-KPI with `< 5%` monthly view/drill-down rate after 90 days (and zero advisor dependency) is collapsed into the *Advanced* drawer to keep the interface calm and minimal.
