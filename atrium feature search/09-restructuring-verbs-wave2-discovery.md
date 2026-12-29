# Atrium Restructuring Verbs — Wave 2 Feature, Screen, Modal & Settings Discovery

**Verdict:** `SHIP` *(W2-1, W2-2, W2-3, W2-4, W2-5, W2-6, W2-10, W2-7)* | `DEFER` *(W2-8, W2-9)* | `TEST FIRST` *(W2-11, W2-12)* | `CUT` *(W2-CUT)*
**Door Type:** `Type 2` *(W2-1–W2-6, W2-8, W2-10, W2-11)* / `Type 1` *(W2-7, W2-9, W2-12, W2-CUT)*
**DRI Role:** Product Lead (Atrium Operations, Risk & Controls)

> **Scope:** Honest Wave 2 discovery across all **32 restructuring verbs** (144 problem questions) after Wave 1 (`08-restructuring-verbs-feature-research.md`) and the full Dev Mode Review Studio (`src/components/dev/reviewStudio/`). Explicitly identifies which **19 verbs already have everything high-impact covered** (*no filler features proposed*) and isolates the **12 real Wave 2 screens, modals, settings, and exception controls** with equal or higher operational impact. Zero application source code was modified.
> **Context Flags:** `codebase-audit` | `web-saas` | **Archive:** Follows `01–08` in `atrium feature search/`.
> **De-Duplication Check:** Excludes features already documented in `01–07` (Offline Sync Queue, Bulk CSV Import, Law 18-07 DSAR, Unified Approvals Inbox, Client Portal, CIB/Edahabia Payment Links & Bank CSV Recon, Saved Views, Quick-Create `+`, Push Opt-In, Recurring Invoices, Accountant ZIP Pack, Webhooks Studio, Recycle Bin, AR Aging, Active Sessions, Treasury Transfer, Law 90-11 Leave, Receipt OCR, Duplicate Guard, Shortcut Sheet, Favorites, `.ics` Feed, Diagnostics, Print Batch Queue, `@Mentions`, AP Aging, `SignaturePad`, Expense Claims, CSAT/NPS, Shared Price Lists, Staff Solde de tout compte).

---

## Stage 1 — Diagnosis (Non-Solution Problem Statement)

- **User Segment:** Algerian / MENA SME owners, branch managers, cashiers, and restructuring advisors operating across 16 verticals (`Customers`, `Money`, `Owner and people`, `Systems and growth`).
- **Situation:** Owners can inspect weekly KPIs, calculators, and checklists once they choose to review them, yet operational leakage continues *inside* live day-to-day shifts, checkout moments, staff departures, supplier billing, and courier settlements.
- **Friction:** Passive diagnostic visibility does not prevent mid-shift fraud where drawer totals still balance, repeat cash-on-delivery refusals by the same phone number, silent margin erosion between quarterly price reviews, unanswered inbound enquiries, orphaned access when staff leave, courier settlement short-pays, or late filing rejections caused by malformed fiscal identifiers.
- **Root Cause:** Wave 1 solved **awareness and post-hoc visibility** (*"show me the problem on a card"*), while several **real-time enforcement, reconciliation, exception-push, and lifecycle-transition** gaps remain absent from operational settings and day-to-day workflows.
- **Cost:** Hidden in-shift shrinkage even with balanced registers, avoidable shipping/return losses from serial refusers and unverified courier deductions, lost deals from slow first response, unrecovered price inflation, security exposure from ex-staff credentials, and rejected monthly tax/social filings.

---

## Stage 2 — Research & Evidence

### 2.1 Verified Codebase Audit (`[Observed]`)

1. **Zero enforcement controls for role-based discount caps, price floors, or price-change history:** Word-boundary search across `src/` (excluding `reviewStudio/`) returned `0` matches for `lastPriceChange`, `priceHistory`, `marginFloor`, `priceFloor`, and `maxDiscount`. `[Observed]`
2. **Cash closure still initializes expected cash instead of blind entry:** `src/components/modals/CashClosureModal.tsx:41-42` initializes `b2000` and `b1000` directly from `closure.theoreticalCashDzd`, allowing a zero-discrepancy save without counting. `[Observed]`
3. **Only 3 hardcoded anomaly rules exist today:** `src/components/common/workspace/WorkspaceStrategyAndControlTabs.tsx:1725-1768` defines only `branch_paused`, `low_stock_items` (`<= reorderLevel ?? 5`), and `overdue_receivables_60d` (`> 60 days overdue`) — with zero configurable thresholds for cash variance, void outliers, discount spikes, COD return spikes, margin breaches, or VIP silence. `[Observed]`
4. **No COD serial-refuser / refusal-score check or bulk price-adjustment tooling:** Exact `src/` search returned `0` matches for `codBlacklist`, `refusalScore`, `returnLimit`, `bulkPrice`, `priceAdjust`, and `priceIncrease`. `[Observed]`
5. **Courier remittance primitives exist, but reconciliation matching does not:** `src/utils/logisticsDepth.ts:425` validates Algérie Poste CCP `Clé 97` checksums and `src/components/screens/logistics/logisticsData.ts:965` adds `MerchantRemittanceBatch` records, while `SettingsBusinessFiscalTab.tsx:2000` configures `COD Remittance Fee (%)` — yet there is no line-by-line courier payout settlement matcher (*delivered vs. remitted vs. return penalty vs. missing parcel*). `[Observed]`
6. **Zero atomic offboarding, backup restore drills, fiscal pre-flight validators, or off-peak pricing rules:** Exact `src/` search returned `0` matches for `offboarding`, `backupTest`, `restoreDrill`, `disasterRecovery`, `backupVerify`, `preFlight`, `fiscalValidator`, `invoiceGap`, `gapCheck`, `offPeak`, and `dynamicPrice`. `[Observed]`
7. **Speed-to-lead / quote-expiry and RFQ/3-way-match primitives are minimal:** `src/` returned only `4` matches for `firstResponse|speedToLead|quoteExpiry|quoteExpiration`, `3` matches for `rfq|quoteCompare|bidComparison`, and `0` matches for `spendingLimit|approvalThreshold`. `[Observed]`
8. **Reusable foundations already present (avoid rebuilding):**
   - `quietHours` scheduling and timezone logic exist in `src/components/common/reminders/ReminderEngineWorkspace.tsx:91-198` and `src/utils/reminderEngine.ts:1204-1335`. `[Observed]`
   - `waitlist` capacity enforcement exists in `MembershipSchedulerView.tsx:1191` and `EducationCohortsView.tsx:1357` (though `waitlist.*notify|autoWaitlist|waitlistOffer` returned `0` hits). `[Observed]`
   - Deposit forfeiture on `NoShow` is already implemented (`evaluateDepositCancellationPolicy` in `src/utils/verticalDepthAndPresets.test.ts:420-453`). `[Observed]`
   - Repair warranty logic exists inside one vertical only (`src/components/screens/garage/AutoGaragePurchasingPanel.tsx:117-519` and `SettingsBusinessFiscalTab.tsx:1877-1886`). `[Observed]`
   - `leadVerbs` coverage across 16 Atrium categories (`src/components/dev/reviewStudio/categoryProfiles.ts:392-977`) confirms `price` leads 12/16, `collect` 9/16, `fill` 7/16, `maintain` 6/16, `buy`/`keep`/`win`/`deliver`/`protect` 5/16, and `hire`/`coordinate`/`anticipate`/`formalise` 4/16. `[Observed]`

### 2.2 Market & Operational Benchmarks (`[Benchmarked]`)

- **In-shift POS fraud evades end-of-day balancing:** Post-total voids, manual price overrides, and "no sale" drawer opens leave the register balanced while cash disappears; industry controls enforce role discount caps (`0–5%` cashier), mandatory reason codes, manager PIN on voids/price overrides, blind inventory counts, and daily exception reports flagging outlier cashiers (`dohassist.com`, `i3international.com`, `consensusintl.com`). `[Benchmarked]`
- **Algeria COD refusal fraud & courier reconciliation:** Local e-commerce stacks pair Yalidine / ZR Express API sync and Stop-Desk options with phone verification, risk scoring, and automated payout reconciliation matching delivered orders against courier return-penalty deductions (~200–500 DZD per refused parcel) (`cod-manager.com`, `dropify.shop`, `inersialab.com`, `dzbuild.com`). `[Benchmarked]`
- **Speed-to-lead conversion cliff:** Responding within **5 minutes** makes qualification up to **21× more likely** vs. 30 minutes; ~**78%** of buyers purchase from the first responder; SLA timers escalate at 3–4 min and auto-reassign at 7–10 min (`pixelwand.io`, `salescadia.com`, `heyreach.io`, `leadloomcrm.com`). `[Benchmarked]`
- **Automated AR dunning & quote expiry:** Multi-channel dunning (Email + WhatsApp API + Day 30 credit hold) targets **60–80%** recovery and `< 45 day` SMB DSO; structured quote validity windows (`T-7d` / `T-2d` reminders → auto-lock `Expired`) preserve B2B hygiene (`hellobooks.ai`, `stuut.ai`). `[Benchmarked]`
- **Three-way matching & landed cost:** Matching `PO ↔ Goods Receipt ↔ Supplier Invoice` with configured tolerances (`< 1%`) automatically blocks overbilled/short-shipped vendor invoices before payout and allocates freight/customs duties into inventory valuation (`goremy.ai`, `doxis.com`, `dualentry.com`, `erpresearch.com`). `[Benchmarked]`
- **No-show deposits & off-peak pricing:** Service businesses without deposits see **15–25%** no-shows; automated deposits (`20–50%`) reduce no-shows by **60–80%**; off-peak window discounts typically stay within **10–15%** to protect brand equity (`bookrhub.com`, `noshowcost.com`, `seeuapp.io`, `waj.ai`). `[Benchmarked]`

### 2.3 Logical Deductions (`[Inferred]`) & Unverified Assumptions (`[Hypothesis]`)

- **Deduction:** Because `quietHours`, `MerchantRemittanceBatch`, CCP `Clé 97`, `WorkspaceLiveAnomalySummary`, `waitlist`, and `PinVerificationModal` already exist in `src/`, Wave 2 `SHIP` items extend proven primitives instead of introducing parallel architectures. `[Inferred]` *(from §2.1 #5, #8)*
- **Deduction:** A cross-merchant shared COD phone blacklist (`W2-CUT`) exposes Atrium to Algeria Law 18-07 / 25-11 personal-data-sharing, accuracy, and defamation liabilities without explicit legal basis and dispute rights, whereas a **tenant-scoped** refusal log solves the same operational job safely. `[Inferred]` *(from §2.2 + `01-shared-features-wave1.md` Law 18-07 scope)*
- **Unverified assumptions requiring validation (`[Hypothesis]`):**
  1. Exact % of Algerian Atrium tenants experiencing measurable mid-shift void/discount leakage vs. pure drawer-count discrepancies. `[Hypothesis]`
  2. Tenant willingness to maintain phone-level refusal flags and honor automated off-peak rules without overriding them daily. `[Hypothesis]`
  3. Whether Yalidine / ZR Express settlement CSV column formats remain stable enough for a single configurable importer vs. carrier-specific adapters. `[Hypothesis]`
  4. Whether SMEs adopt restore-drill settings (`W2-12`) or cross-category RMA claims (`W2-11`) strongly enough to justify dedicated screens. `[Hypothesis]`

---

## Stage 3 — Align & Prioritize

### 3.1 Complete 32-Verb Honest Wave 2 Verdict Matrix

> **Honesty Rule:** If Wave 1 (`08` + Review Studio) and `01–07` already cover every high-impact lever for a verb, this report explicitly says **`NO — You Already Have Everything High-Impact`**.

#### A. Verbs With Equal-or-Higher-Impact Wave 2 Gaps (**10 `SHIP` Verbs + 3 `DEFER`/`TEST FIRST` Verbs**)

| Family | Verb | Wave 1 / `01–08` Already Covers | Missing High-Impact Wave 2 Mechanism | ID & Verdict |
| :--- | :--- | :--- | :--- | :--- |
| Money | **Guard** | Blind cash count, maker-checker list, cycle-count calendar | **POS Exception Report Dashboard + Role Discount/Void Cap Settings** (catches theft *when drawer still balances*) | **W2-1** `SHIP` |
| Customers | **Ship** | Wilaya return burn, confirm gate, Stop-Desk calc | **Tenant-Scoped COD Serial-Refuser Blacklist & Risk-Score Gate Modal** *(no cross-merchant sharing!)* + **Courier Settlement Reconciliation Screen** | **W2-2** `SHIP`, **W2-7** `SHIP` (`W2-CUT` `CUT`) |
| Systems | **Connect** | Printable 1-page Morning View, CSV import mapper | **Configurable Anomaly Rules Settings + Outbound Digest Push** (upgrades 3 hardcoded rules in `WorkspaceStrategyAndControlTabs.tsx`) | **W2-3** `SHIP` |
| Systems | **Anticipate** | Concentration %, 12-mo seasonality, slow-month plan | Shares **W2-3** proactive threshold alerts (*VIP silence, runway dip, return spike*) instead of passive checking | **W2-3** `SHIP` |
| Customers | **Win** | Silent quotes > 48h, D+2/5/10 cadence, objection scripts, lost reasons | **Speed-to-Lead SLA Countdown & Auto-Reassign Rule + Quote Expiry Lock** (`T-7d`/`T-2d` → auto-lock) | **W2-4** `SHIP` |
| Customers | **Price** | Unit cost calc, 20% floor gate, discount leak, price-review age | **Bulk Inflation Price-Adjustment Wizard Modal + Immutable Price-History Log** (preview margin + schedule + label reprint) | **W2-5** `SHIP` |
| People | **Hire** | Role scorecard, 4-step hiring checklist, turnover/output *(plus `05` Solde)* | **Atomic Employee Offboarding & Access-Revocation Modal** (kill logins + rotate PINs + reassign open quotes/tasks + payout gate) | **W2-6** `SHIP` |
| Systems | **Protect** | MFA %, stale-account list, dispute pack *(plus `03` Active Sessions)* | Shares **W2-6** offboarding revocation (`SHIP`) + **Backup Integrity & Restore-Drill Settings** (`TEST FIRST`) | **W2-6** `SHIP`, **W2-12** `TEST FIRST` |
| Money | **Collect** | DSO−DPO, aging buckets, deposit gate, credit hold, escalation ladder | Shares **W2-7** **Courier Settlement Reconciliation Screen (`Recouvrement`)** for COD cash recovery | **W2-7** `SHIP` |
| Systems | **Formalise** | Compliance calendar, Accountant checklist *(plus `02` ZIP Pack)* | **G50 / CNAS / CASNOS / DAS Pre-Flight Filing Validator Modal** (missing NIF/RC/NIS/NSS, invalid CCP Clé 97, invoice gaps, dup bills) | **W2-10** `SHIP` |
| Systems | **Fill** | Hourly heatmap, peak/off-peak gap, deposit toggle, 2h release | **Off-Peak Pricing Rule Settings + Auto Waitlist Backfill Ping** (extends existing `waitlist` with auto-offer) | **W2-8** `DEFER` |
| Money | **Buy** | Backup supplier matrix, reorder formula, DIO, price drift | **Three-Way Match (`PO ↔ GR ↔ Invoice`) & Landed-Cost Allocation Modal** (blocks overbilling + freight/customs COGS) | **W2-9** `DEFER` |
| Systems | **Deliver** | OTIF, first-pass yield, Pre-Handover QC Gate, rework logger | **Cross-Category Warranty / RMA & Supplier-Recovery Modal** (generalizes `AutoGaragePurchasingPanel` warranty) | **W2-11** `TEST FIRST` |

#### B. Verbs Where the Answer Is **`NO — You Already Have Everything High-Impact`** (**19 Verbs**)

| Family | Verb | Honest Verdict | Why No Wave 2 Screen/Modal Is Warranted |
| :--- | :--- | :--- | :--- |
| Customers | **Attract** | **No — covered** | Channel ROI, CAC, 10s clarity test, QR/UTM tracking & referrals cover every high-leverage lever; more would bloat into ad-tech complexity. |
| Customers | **Keep** | **No — covered** | Top 20 VIPs, RFM, win-back triggers, complaint lane, review router + `04` CSAT/NPS already saturate retention. |
| Customers | **Stand out** | **No — covered** | Full-price win %, market benchmark, positioning line & stop-competing-on guardrails are complete; adding more modals is Kano *Indifferent*. |
| Customers | **Renew** | **No — covered** | Vitality ratio, fading watchlist, pre-order waitlist test & 4-quarter seasonal calendar already cover offer renewal. |
| Money | **Diagnose** | **No — covered** | Profit vs. cash gap, `Compte 455`, unprofitable lines & Top 5 Ranked Leaks sheet already answer all 5 CSV questions. |
| Money | **Budget** | **No — covered** | Break-even incl. owner pay, runway, buffer & 12-week remittance-lag forecast cover planning completely; build real DB wiring next, not more widgets. |
| Money | **Negotiate** | **No — covered** | Review age, DPO/DSO, renewal countdown, printable Negotiation Brief & payment-terms checklist saturate this verb. |
| Money | **Fund** | **No — covered** | Growth vs. gap check, +20% BFR, payback, DSCR & Algeria funding readiness checklist already cover all 4 CSV questions. |
| People | **Reorganise** | **No — covered** | Bottleneck > 24h, single-owner flags, deputy assign, 2-week absence simulator & Role Handover Sheet are complete. |
| People | **Delegate** | **No — covered** | Routine load, firefighting %, rework, Definition-of-Done brief w/ photo proof & delegation candidates already cover all 5 CSV questions. |
| People | **Train** | **No — covered** | Interactive Skills & Cross-Training Matrix, SOP Library & First-14-Days onboarding plan already solve tribal knowledge fully. |
| People | **Align** | **No — covered** | Stalled decisions, profit-split record w/ sign-off & live-number partner agenda cover governance without over-lawyering SMBs. |
| People | **Hand down** | **No — covered** | 6-month Absence Continuity Binder covers bank/CCP, suppliers, VIPs, leases, credentials & interim manager cleanly. |
| People | **Decide** | **No — covered** | Spending-limit matrix, over-budget KPI & 30-day Decision Log exist; remaining work is wiring the matrix into `01` #4 Unified Approvals Inbox (not a new screen). |
| People | **Rest** | **No — covered** | Weekly hours, days without break, after-hours load & Owner Away Mode daily digest fully cover owner sustainability. |
| Systems | **Grow** | **No — covered** | Pareto 80/20, Margin × Demand scatter, net profit/branch, +10% cash need & branch replication checklist saturate growth focus. |
| Systems | **Maintain** | **No — covered** | Downtime, lost output, preventive-vs-breakdown ratio, spare parts & 50% repair-vs-replace alert cover upkeep cleanly. |
| Systems | **Coordinate** | **No — covered** | Job-scoped `@mentions` thread (`04` #7), 5-min daily briefing, read receipts & templates eliminate WhatsApp loss completely. |
| Systems | **Locate** | **No — covered** | Rent-to-Sales %, margin/m², walk-in share & 3-scenario lease comparison with payback fully cover site decisions. |

**Check:** `10 (SHIP) + 3 (DEFER/TEST FIRST) + 19 (NO — covered) = 32 verbs`. Zero duplicates, zero filler.

---

### 3.2 Deterministic RICE Prioritization (`scripts/score-rice.mjs`)

> **Scale:** Normalized to match `08-restructuring-verbs-feature-research.md` (`Reach` = `%` of active tenants/quarter, `0–100`) so Wave 2 scores compare directly against Wave 1 (`R1 = 720`, `R6 = 612`, `R2 = 340`, `R3 = 288`, `R5 = 256`, `R4 = 240`, `R7 = 140`, `R13 = 140`, `R8 = 130`, `R10 = 112`, `R9 = 87.75`).

| ID | Verb(s) | Proposal (Screen / Modal / Settings) | Door | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Base RICE | Adj. Score | Verdict |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **W2-1** | `Guard` | **POS Exception Report + Role Discount/Void Cap Settings** | Type 2 | Must-Be | 85 | 3 | 85% | 0.75 | 0.25 | 289.00 | **288.75** | **`SHIP`** |
| **W2-2** | `Ship` | **Tenant-Scoped COD Serial-Refuser Blacklist & Risk Gate Modal** | Type 2 | Must-Be | 50 | 3 | 80% | 0.50 | 0.50 | 240.00 | **239.50** | **`SHIP`** |
| **W2-3** | `Connect` / `Anticipate` | **Configurable Anomaly Rules Settings + Outbound Digest Push** | Type 2 | Performance | 100 | 2 | 75% | 0.75 | 0.25 | 200.00 | **199.75** | **`SHIP`** |
| **W2-4** | `Win` | **Speed-to-Lead SLA Timer, Auto-Reassign & Quote Expiry Lock** | Type 2 | Performance | 75 | 2 | 75% | 0.75 | 0.25 | 150.00 | **149.75** | **`SHIP`** |
| **W2-6** | `Hire` / `Protect` | **Atomic Employee Offboarding & Access-Revocation Modal** | Type 2 | Must-Be | 75 | 2 | 75% | 0.75 | 0.50 | 150.00 | **149.50** | **`SHIP`** |
| **W2-5** | `Price` | **Bulk Inflation Price-Adjustment Wizard + Price-History Log** | Type 2 | Performance | 80 | 2 | 70% | 0.75 | 0.25 | 149.33 | **149.08** | **`SHIP`** |
| **W2-10** | `Formalise` | **G50 / CNAS / CASNOS / DAS Pre-Flight Filing Validator Modal** | Type 2 | Must-Be | 70 | 2 | 70% | 0.75 | 0.25 | 130.67 | **130.42** | **`SHIP`** |
| **W2-7** | `Ship` / `Collect` | **Courier Settlement Reconciliation Screen (`Recouvrement`)** | Type 1 | Must-Be | 50 | 3 | 70% | 1.25 | 0.50 | 84.00 | **83.50** | **`SHIP`** |
| **W2-8** | `Fill` | **Off-Peak Pricing Rule Settings + Waitlist Auto-Fill Ping** | Type 2 | Performance | 45 | 2 | 65% | 0.75 | 0.25 | 78.00 | **77.75** | **`DEFER`** |
| **W2-9** | `Buy` | **Three-Way Match (`PO ↔ GR ↔ Invoice`) & Landed-Cost Modal** | Type 1 | Performance | 55 | 2 | 65% | 1.50 | 0.50 | 47.67 | **47.17** | **`DEFER`** |
| **W2-12** | `Protect` | **Backup Integrity & Restore-Drill Verification Settings** | Type 1 | Must-Be | 90 | 1 | 55% | 1.00 | 0.50 | 49.50 | **49.00** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **W2-11** | `Deliver` | **Cross-Category Warranty / RMA & Supplier-Recovery Modal** | Type 2 | Performance | 35 | 2 | 55% | 1.25 | 0.50 | 30.80 | **30.30** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **W2-CUT** | `Ship` | **Cross-Merchant Shared COD Phone Blacklist** | Type 1 | Reverse | 50 | 3 | 40% | 2.00 | 25.00 | 30.00 | **5.00** | **`CUT`** *(Privacy/ethics violation)* |

> **Impact Comparison vs. Wave 1:** `W2-1` (`288.75`), `W2-2` (`239.50`), and `W2-3` (`199.75`) match or **beat** Wave 1 `R4` (`240`), `R7` (`140`), `R13` (`140`), `R8` (`130`), `R10` (`112`), and `R9` (`87.75`) — proving they are genuine **same-or-higher-impact** Wave 2 upgrades, not filler.

### 3.3 PR/FAQ Lite *(Type 1 Bet: `W2-7` Courier Settlement Reconciliation Screen)*

- **Launch Headline *(Draft)*:** *Atrium Launches One-Click Yalidine & ZR Express `Recouvrement` Matching — Catch Short-Paid COD Cash Before Closing the Week.*
- **Customer Problem & Solution:** Algerian merchants dispatch hundreds of COD parcels monthly and receive lump-sum payout transfers minus return fees and commissions. Matching payouts manually in Excel misses double-deducted return penalties and unremitted delivered parcels. Atrium imports the courier payout CSV, reconciles every tracking code against shipped orders, highlights exact DZD discrepancies (`Missing Remittance`, `Overcharged Return Fee`, `Status Mismatch`), and generates a dispute summary ready for the courier representative.
- **Draft Customer Quote:** `[Draft — Not Real User Quote]` *"I used to accept whatever transfer arrived on Thursday. The first import caught 14 delivered parcels that were never paid out."*
- **External FAQ:** (1) *Does it work without courier API keys?* Yes — CSV/XLSX import works day one, API sync optional. (2) *Does it modify my accounting ledger automatically?* No — creates a draft reconciliation; posting requires explicit owner approval. (3) *What about CCP `Clé 97` errors?* Reuses Atrium's built-in checksum validator before payout matching.
- **Internal FAQ:** (1) *Effort:* `1.25 pm` extending `MerchantRemittanceBatch` + `logisticsData.ts`. (2) *Failure mode:* Courier changes CSV header names → mitigated with saved column-mapping presets. (3) *Success criteria:* `>= 90%` auto-match rate on clean tracking IDs and measurable discrepancy recovery.

### 3.4 HEART + GSM Metrics & Mandatory Guardrail Pair

- **Primary Metric:** `% active tenants enabling >= 1 Wave 2 guardrail/alert rule (W2-1/W2-2/W2-3)` (target `>= 55%` within 45 days) and `% high-risk/flagged transactions intercepted with logged reason or manager override` (target `>= 90%`).
- **Guardrail Metric:** `p95 POS checkout / dispatch completion time delta <= +12s` and `false-positive blockage / support tickets <= +2%`.

| Dimension | Goal | Signal | Metric (Formula + Target) |
| :--- | :--- | :--- | :--- |
| **Task Success (Primary)** | Stop invisible leakage during live shifts & COD dispatch | Exception rules triggered & resolved | **% flagged voids/discounts/refusers carrying mandatory reason or PIN sign-off** (target `>= 90%`) |
| **Adoption (Primary)** | Shift owners from passive dashboards to active exception alerts | Rules configured in Settings | **% active tenants configuring ≥1 anomaly threshold or SLA rule** (target `>= 55%` in 45 days) |
| **Guardrail (Mandatory)** | Hard guardrails never slow legitimate queues or lock out real buyers | Checkout speed & override complaints | **p95 checkout / dispatch delta `<= +12s`**; **false-positive block override tickets `<= +2%`** |

---

## Stage 4 — Concept & Craft (3-Tier Exploration)

**DRI Role:** Product Lead (Atrium Operations, Risk & Controls).

| Tier | Scope | Effort | Upside | Technical Feasibility | Risk |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **Minimal** | `W2-1` (Role Discount/Void Caps + Exception Report) + `W2-2` (Tenant-Scoped COD Refuser Gate) + `W2-10` (G50/CNAS Pre-Flight Validator) | `2.00 pm` | Stops top 3 silent cash/compliance drains immediately | Very High *(extends `PinVerificationModal`, `logisticsRules`, `computeTvaG50AidReport`)* | Low — reversible flags, zero new external APIs |
| **Recommended** | **Minimal** + `W2-3` (Configurable Anomaly Rules + Digest Push) + `W2-4` (Speed-to-Lead SLA + Quote Expiry) + `W2-5` (Bulk Price-Adjustment Wizard) + `W2-6` (Atomic Offboarding Modal) | `5.00 pm` | Moves Atrium from *passive diagnosis* to *active operational enforcement* across 10 verbs | High *(reuses `WorkspaceLiveAnomalySummary`, `quietHours`, `Active Sessions`)* | Low–Med — avoid alert fatigue via capped daily digest + quiet hours |
| **Bold** | **Recommended** + `W2-7` (Courier Reconciliation `Recouvrement` Screen) + `W2-8` (Off-Peak Rules + Waitlist Ping) + `W2-9` (Three-Way Match & Landed Cost) | `8.50 pm` | Full closed-loop cash, procurement, capacity & carrier reconciliation moat | Medium *(courier CSV templates, inventory valuation COGS updates)* | Med — double-posting or wrong CMUP requires draft-first dry runs |

### Key UX, Copy & State Spec *(Recommended Tier)*

- **POS Exception Report & Caps (`W2-1`):** Settings panel under *Roles & Access* (`Cashier max discount: 5%`, `Post-total void: Manager PIN`, `No-Sale drawer open: Log + Reason`). Exception view surfaces 3 calm cards (*High-Void Cashiers*, *Manager × Cashier Override Pairs*, *Manual Price Overrides*) — zero alarmist red wall unless threshold breached.
- **Tenant-Scoped COD Refuser Gate (`W2-2`):** Inline non-blocking badge inside order/dispatch modal (*"2 prior refusals — Stop-Desk or prepaid deposit recommended"*). Manager can override once with reason code; **never** permanently locks out a phone number without manual unblock button.
- **Configurable Anomaly Digest (`W2-3`):** Settings table extending the 3 hardcoded workspace rules with toggle + numeric threshold + channel (`In-App` / `Email` / `WhatsApp`) respecting existing `quietHours` (`21:00–08:00 Africa/Algiers`). Default digest limit: **max 1 daily summary** unless `critical`.
- **Atomic Offboarding Modal (`W2-6`):** Single stepped checklist modal inside *Staff* (`1. Revoke access & active sessions` → `2. Rotate shared POS/CCP/WhatsApp note` → `3. Reassign open tasks/quotes/VIPs` → `4. Collect physical keys/assets` → `5. Confirm clearance for final payroll`). Clear LTR formatting for phone/NIF/amounts and RTL mirroring for Arabic.

---

## Stage 5 — Validate & Pretotype

- **XYZ Hypothesis 1 (`W2-1` Exception Controls):** *At least **65%** of pilot retail/F&B/salon owners (N >= 10) who activate Role Discount/Void Caps will investigate or resolve >= 1 flagged exception inside their first 14 days.*
- **XYZ Hypothesis 2 (`W2-3` Outbound Anomaly Digest):** *At least **50%** of pilot SME owners will read/act on weekly pushed anomaly summaries in Weeks 3–4 (beating passive dashboard open rates by >= +20 pts).*
- **XYZ Hypothesis 3 (`W2-7` Courier Reconciliation):** *At least **60%** of pilot COD merchants importing 1 real monthly Yalidine/ZR Express payout CSV will uncover >= 1 discrepancy worth `>= 1,000 DZD`.*
- **Lightest Pretotypes:**
  - **`W2-7` Concierge:** Reconcile 3 real merchants' last Yalidine payout CSV manually in a spreadsheet before building the importer; record exact column variance & error types.
  - **`W2-3` Fake Door / Email Digest:** Send a 1-page WhatsApp/Email exception summary from existing live logs to 5 pilot owners for 2 weeks; measure reply/action rate before wiring a rule builder UI.
  - **`W2-12` / `W2-11` Discovery Check:** Only promote off `TEST FIRST` if `>= 4/8` pilot interviews confirm active pain and weekly/monthly usage intent.
- **Non-Leading NN/g Usability Tasks (`n = 5–8` SME owners/managers):**
  1. *"A cashier just voided three items after printing the receipt. Show me where you check if this happens often."* (`W2-1`)
  2. *"A customer with two refused parcels just ordered again. How would you handle this dispatch?"* (`W2-2`)
  3. *"A sales clerk resigned this morning. Walk me through removing their access and handing over their open quotes."* (`W2-6`)
- **Pass/Fail Thresholds:** Task completion `>= 85%`, median time-to-complete `< 60s`, post-task **SUS `>= 68`** (`>= 80` excellent, scored via `scripts/calc-sus.mjs`).
- **Rainbow Synthesis Matrix *(to populate during pilot — NO real participant data exists yet)*:** `Participant | W2-1 Pass | W2-2 Pass | W2-6 Pass | Discrepancy Found (DZD) | Verbatim Friction`.

---

## Stage 6 — Execute & Roll Out

- **Thin Vertical Slice (First PR):**
  1. `W2-1` Role discount cap (`%`) + mandatory reason code + Manager PIN hook (`PinVerificationModal`) + read-only Exception Log tab over existing audit records.
  2. `W2-2` Tenant-scoped phone refusal counter inside customer/logistics record + non-blocking dispatch warning badge.
  3. `W2-10` Read-only Pre-Flight G50/CNAS/CASNOS validator drawer checking missing NIF/RC/NIS/NSS, invalid CCP `Clé 97`, and invoice sequence gaps.
- **Complete 8-State Matrix *(Required Before Release)*:**

| State | `W2-1` Exception Caps | `W2-2` COD Refuser Gate | `W2-3` Anomaly Rules | `W2-6` Offboarding Modal |
| :--- | :--- | :--- | :--- | :--- |
| **`loading`** | Skeleton exception table rows | Inline spinner next to phone risk badge | Shimmer threshold rows | Stepper skeleton while loading open tasks/quotes |
| **`empty`** | *"No exceptions in selected period — all shifts clean"* | Hidden / neutral (`0 prior refusals`) | *"No custom alerts yet — 3 workspace defaults active"* | *"0 open tasks or quotes to reassign"* |
| **`onboarding`** | 1-line helper explaining role cap defaults | Tooltip clarifying tenant-only scope (no external data) | Explains `quietHours` & max 1 digest/day | Inline note explaining irreversible login revocation |
| **`offline`** | Enforce cached local cap; queue PIN override audit | Use cached refusal count with stale-time badge | Show cached rules; disable test-send button | Disable remote session revoke until online |
| **`error`** | Fail-safe to manager prompt; never silently allow 100% discount | Fallback warning *"Risk check unavailable"* (never blocks legit sale) | Retry banner on save failure; keep prior rules active | Atomic partial-step status naming any failed revoke |
| **`permission-denied`** | Cashiers never see Exception Report or override collusion view | Staff see badge only; override requires Manager role | Read-only for non-owner/admin roles | Owner/Admin only; audit logged |
| **`destructive-confirm`** | Confirm before lowering global discount cap mid-shift | Confirm before manual permanent phone block | Confirm before turning off critical variance alerts | Two-step confirm before revoking access + locking user |
| **`undo`** | Audit log immutable; cap edits undoable via toast (`10s`) | Manual unblock button with reason code | Restore previous threshold value (`10s` toast) | Access revoke requires explicit re-invite (never silent undo); task reassignment reversible |

- **Progressive Rollout & Kill Switch:** `Fishfood` (internal team) → `Teamfood` (restructuring advisors) → `Dogfood` (2–3 pilot merchants) → `Canary` (`10%` of tenants behind feature flags `VITE_ATRIUM_WAVE2_CONTROLS` and `VITE_ATRIUM_COURIER_RECON`, instant kill switch disables new gates/alerts while keeping audit records intact).
- **Rollback Trigger:** Crash/error rate `> 0.5%`, checkout/dispatch completion drop `> 5%`, or p95 checkout time delta `> +20s`.

---

## Stage 7 — Measure & Lifecycle

- **Experiment Integrity *(mandatory for Type 1 `W2-7` & canary cohorts)*:**
  - **MDE:** Detect `>= +15%` lift in weekly exception/discrepancy resolution rate (`alpha = 0.05`, `power = 80%`).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed <A>,<B>` before interpreting lift; halt immediately if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Evaluate across **at least 3 full weekly cycles** (Week 1 curiosity spikes and cashier pushback distort early readings).
  - **Twyman's Law:** Audit any sudden `> 50%` drop in voids or COD returns for unlogged workarounds (e.g., cashiers switching to paper tickets or skipping status logs).
  - **Holdout:** Retain a **10% tenant holdout for 60 days** on `W2-7` (`Courier Remittance Reconciliation`) to measure genuine recovered DZD vs. baseline.
- **Post-Launch Follow-Up:** Run Sean Ellis PMF pulse (*"How disappointed would you be if exception alerts / COD gate disappeared?"*) at Day 45 (target `>= 40%` "very disappointed").
- **Sunset Criteria:** Any individual anomaly rule (`W2-3`) muted by `> 60%` of active tenants or ignored `< 5%` action rate over 90 days is collapsed into *Advanced* or removed to preserve alert trust.
