# Executive Feature Research Report (Wave 4) — 12 Additional Shared Cross-Category Capabilities

**Verdict:** `TEST FIRST` *(Portfolio: **10 `SHIP`** grounded in `[Observed]` repo gaps + **2 `TEST FIRST`** bets capped below 60% confidence)*
**Door Type:** Type 1 / Type 2 (Mixed — 9 Type 2 reversible UI/workflow slices + 3 Type 1 AP/e-sign/pricing architecture bets)
**DRI Role:** Principal Platform Product Lead
**Active Context Flags:** `codebase-audit | web-saas` *(FR / AR / EN + RTL across desktop & PWA)*
**Target Scope:** **12 new shared capabilities** across **all 16 Atrium categories** — strictly **non-overlapping** with Waves 1–3 *(18 features already documented across `shared_features_research.md`, `wave2`, and `wave3`)*.
**Already Confirmed Present (Excluded):** UI density (`compact`/`default`/`comfortable`) & reduced-motion (`Lite`) in `src/components/screens/SettingsScreen.tsx:265,2027-2094,2343`; credit notes (`avoir`) in `src/components/common/invoicing/UnifiedInvoiceComposerModal.tsx` `[Observed]`.
**Evidence Gap Notice:** No live analytics, support tickets, or customer interviews were supplied. Unverified adoption/demand claims are labeled `[Hypothesis]` and mapped to the Stage 5 Validation Test Kit.

---

## Stage 1 — Diagnosis *(Non-Solution Problem Statement)*

**Core Problem Statement** *(zero UI or feature names)*:
Teams working across all 16 Atrium business sectors still encounter avoidable friction around preventing accidental duplicate master records, keeping internal discussions tied to the exact transaction or client file, tracking outgoing supplier obligations and employee reimbursements uniformly, discovering built-in keyboard workflows, jumping back to frequent records, sharing schedules with external calendars, auditing physical reprints, collecting lightweight customer feedback, capturing reusable sign-offs across field handovers, managing tiered B2B/group pricing outside trading, and submitting redacted diagnostics when something goes wrong `[Inferred]` *(from `[Observed]` repo gaps)*. The root cause is that several capabilities were built once for a single vertical (or only partially wired in utilities) instead of exposed as shared cross-category primitives `[Observed]`. The cost is duplicate data cleanup, scattered WhatsApp/verbal side-threads, blind supplier cash outflows, slow keyboard/navigation habits, missed appointments, and slower support triage `[Inferred]`.

### NN/g Heuristic Baseline Audit *(0–4 Severity)*

| # | Heuristic | Observed Gap Across All 16 Categories | Severity (0–4) | Tag |
| :--- | :--- | :--- | :---: | :--- |
| 1 | Error prevention | Duplicate detection runs *after* creation via `CrmPartyMergeModal.tsx`, with no shared live phone/NIF/RC/email warning on create forms | **3** | `[Observed]` |
| 2 | Visibility of system status | No shared AP aging / supplier bill ledger, print reprint history, or internal `@mention` thread tied to non-task records | **3** | `[Observed]` |
| 3 | Consistency & standards | Reusable capabilities (`.ics` export, `trading_price_lists`, `pm_compta_expenses`, legal/salon signature capture) live inside single verticals only | **3** | `[Observed]` |
| 4 | Flexibility & efficiency of use | `src/utils/shortcuts/` maintains a full registry, yet zero `?` shortcut cheat-sheet modal or `recentlyViewed` / pinned favorites list exists | **2** | `[Observed]` |
| 5 | Help & documentation | Zero redacted in-app support / bug-report diagnostics drawer inside `src/components/common`, `layout`, or `settings` | **2** | `[Observed]` |

---

## Stage 2 — Research & Evidence

### A. Verified Codebase Observations (12 Distinct Gaps) `[Observed]`

1. **Duplicate-Record Live Guard Missing on Create Forms:** `grep` across `src/components` for `duplicate.*warning|checkDuplicate|findDuplicate|nif.*exists|phone.*already` matched only `src/components/screens/medical/MedicalPrescriptionsView.tsx` — zero shared live warning before saving duplicate clients, suppliers, or leads in `MemberModal.tsx`, `LeadModal.tsx`, or `VerticalClientsWorkspace.tsx`. `[Observed]`
2. **Shortcuts Cheat-Sheet Modal (`?`) Missing:** `src/utils/shortcuts/` contains `accessGate.ts`, `index.ts`, `keyFormatting.ts`, `registry.ts`, and `types.ts`, yet `grep` found zero `ShortcutsModal` or `?` help overlay in `src/components/common` or `src/components/layout`. `[Observed]`
3. **Favorites & Recently Viewed Jump List Missing:** `grep` across `src/` for `recentlyViewed|favorites|bookmarks` found zero workspace navigation state in `Sidebar.tsx`, `TopBar.tsx`, or `store.ts`. `[Observed]`
4. **`.ics` Calendar Export Locked to Venues & Public Bookings:** `grep` for `\bics\b|webcal|text/calendar` found `.ics` export only in `src/components/screens/venue/VenueTimelineView.tsx:332` and `src/website/motion/ModalDialog.tsx:87` — missing across `appointment_service`, `medical_clinic`, `legal_accounting`, `education_cohort`, `membership_session`, `real_estate`, `construction_contractor`, and `tasks`. `[Observed]`
5. **In-App Support / Redacted Diagnostics Drawer Missing:** `grep` across `src/components/common`, `layout`, and `settings` found zero `bug_report`, `support_ticket`, or `diagnostic.*export` components to help users send version, category, and redacted error context without sharing screenshots of sensitive data. `[Observed]`
6. **Shared Print Batch Queue & Reprint Audit History Missing:** Despite 9 capture/card/print channels in `src/utils/categoryCapabilities.ts:13-22` (`thermal80mm`, `barcodeLabels`, `awb100x150`, `a4Doc`, `clientCardCr80`, `staffBadgeCr80`), `grep` found zero `print_history` or `batch_print` workspace in `src/`. `[Observed]`
7. **Record-Level Internal Comments & `@Mentions` Limited to Tasks Only:** `task_comments` exists only for Tasks (`src/config/featureFlags.ts:359`); `grep` found zero shared `@mention` comment thread in `src/components/common` for invoices, clients, orders, repairs, dossiers, or shipments. `[Observed]`
8. **Unified Supplier Bills & Accounts Payable (`AP`) Aging Missing:** `grep` across `src/` for `vendor_bill|supplier_bill|purchase_bill|accounts_payable|ap_aging` returned only `src/utils/tradePresets.ts` label hits — zero shared supplier-bill entry or AP aging ledger across all 16 categories. `[Observed]`
9. **Reusable E-Signature Pad Missing From `src/components/common`:** Signature modals exist only vertically (`LegalTemplatesAndSignModal.tsx`, `SalonPackagesConsentPanel.tsx`), with zero shared `SignaturePad` component for delivery PODs, rental check-ins, garage repair approvals, BTP site PVs, and project BAT sign-offs. `[Observed]`
10. **Unified Staff Expense Claims & Petty Cash Reimbursements Missing:** `grep` across `src/` found zero shared `expense_claim`, `note_de_frais`, or `petty_cash` UI; only `project_milestone` exposes `pm_compta_expenses` (`src/utils/categoryScreens.ts:315`). `[Observed]`
11. **Shared Price Lists / Volume Tiers Locked to Trading Only:** `trading_price_lists` (`src/config/featureFlags.ts:83`) serves `trading_commercial` only — unavailable to `pos_inventory`, `manufacturing_production`, `agriculture_farming`, `rental_booking`, `auto_garage`, and `project_milestone`. `[Observed]`
12. **Post-Service CSAT / NPS Pulse & Review Link Missing:** `grep` across `src/` for `nps_score|csat|star_rating|review_request` returned **zero matches** across all 16 categories. `[Observed]`

### B. Contextual Benchmarks & Logical Deductions

- Preventing duplicate contacts before save is cheaper and cleaner than post-hoc merging `[Inferred]` *(from `[Observed]` `CrmPartyMergeModal.tsx` existence + SMB CRM best practice)*.
- Standard SMB ERP platforms separate **Accounts Payable (AP)** vendor obligations from **Accounts Receivable (AR)** client balances and standardize `Current / 1–30 / 31–60 / 61–90 / 90+` aging intervals ([SAP Documentation](https://sap.com)). `[Benchmarked]`
- Reusing Atrium's existing `src/utils/shortcuts/` registry, `printEngine.ts`, and `buildRentalBookingsIcs` pattern eliminates 16× vertical re-implementation `[Inferred]`.

### C. Unverified Assumptions `[Hypothesis]`

1. `[Hypothesis]` Phone/NIF duplicate warnings before save will cut post-hoc CRM party merges by ≥50% across multi-staff branches.
2. `[Hypothesis]` Staff across ≥8 verticals (e.g., legal, garage, project, clinic, trading) coordinate exceptions externally in WhatsApp groups because records lack internal `@mention` threads.
3. `[Hypothesis]` Non-trading verticals (`manufacturing`, `agriculture`, `pos`, `rental`) need reusable B2B/VIP price lists outside `trading_commercial`.
4. `[Hypothesis]` Post-service CSAT/NPS links will lift verified Google Maps reviews for local Algerian service businesses (`appointment`, `auto_garage`, `medical`, `rental`, `membership`) without annoying clients.

---

## Stage 3 — Align & Prioritize *(Door Type + Kano + RICE + HEART/GSM)*

Scores computed deterministically via `node researching-app-features/scripts/score-rice.mjs`. Reach is normalized across **1,600 active multi-vertical tenant workspaces/quarter** *(illustrative scale — calibrate with live tenant count `[Hypothesis]`)*.

| Rank | Wave 4 Shared Cross-Category Feature | Door Type | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Adjusted RICE | Verdict |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Duplicate-Record Live Guard (`Phone / NIF / RC / Email`)** *(pre-save inline check across all create modals)* | Type 2 | Must-Be | 1,600 | 2 | 90% | 0.50 | 0.25 | **5,759.75** | **`SHIP`** |
| **2** | **Keyboard Shortcut Cheat-Sheet Modal (`?`)** *(reads existing `src/utils/shortcuts/registry.ts`)* | Type 2 | Delighter | 1,400 | 1 | 90% | 0.25 | 0.00 | **5,040.00** | **`SHIP`** |
| **3** | **Workspace Favorites, Pinned Records & Recently Viewed List** *(Sidebar/TopBar jump history per user)* | Type 2 | Performance | 1,600 | 2 | 80% | 0.75 | 0.25 | **3,413.08** | **`SHIP`** |
| **4** | **Cross-Category `.ics` Calendar Feed & Export** *(generalizes `VenueTimelineView` `.ics` helper to all scheduling verticals)* | Type 2 | Performance | 1,200 | 2 | 80% | 0.75 | 0.25 | **2,559.75** | **`SHIP`** |
| **5** | **In-App Support & Redacted Diagnostics Drawer** *(exports app version, category, error codes with zero PII/keys)* | Type 2 | Must-Be | 1,600 | 1 | 80% | 0.50 | 0.25 | **2,559.75** | **`SHIP`** |
| **6** | **Shared Print Batch Queue & Reprint Audit History** *(reprint/label batches + copy counter across 9 print channels)* | Type 2 | Performance | 1,300 | 2 | 75% | 1.00 | 0.50 | **1,949.50** | **`SHIP`** |
| **7** | **Record-Level Internal Comments & `@Mentions` Thread** *(generalizes `task_comments` to invoices, dossiers, orders, clients)* | Type 2 | Performance | 1,500 | 2 | 80% | 1.25 | 0.50 | **1,919.50** | **`SHIP`** |
| **8** | **Unified Supplier Bills & Accounts Payable (`AP`) Aging Ledger** *(vendor bills, partial payouts, `0–30 / 31–60 / 61–90 / 90+` AP)* | Type 1 | Must-Be | 1,400 | 3 | 75% | 2.00 | 0.50 | **1,574.50** | **`SHIP`** |
| **9** | **Reusable E-Signature Capture & Timestamped Acceptance Hash** *(shared `SignaturePad` for PODs, check-ins, BATs, repair approvals)* | Type 1 | Performance | 1,200 | 2 | 70% | 1.25 | 0.50 | **1,343.50** | **`SHIP`** |
| **10** | **Unified Staff Expense Claims & Petty Cash Reimbursements** *(promotes `pm_compta_expenses` workflow to all 16 categories)* | Type 2 | Performance | 1,300 | 2 | 75% | 1.50 | 0.50 | **1,299.50** | **`SHIP`** |
| **11** | **Post-Service CSAT / NPS Pulse & Review Request Link** *(1-tap post-visit/delivery rating + optional Google review redirect)* | Type 2 | Delighter | 1,100 | 2 | 50% | 1.25 | 1.00 | **879.00** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **12** | **Shared Price Lists & Client-Group Volume Tiers** *(extends `trading_price_lists` beyond `trading_commercial`)* | Type 1 | Performance | 900 | 2 | 55% | 1.50 | 0.50 | **659.50** | **`TEST FIRST`** *(Conf < 60% cap)* |

### PR/FAQ Lite *(Type 1 Bet: Unified Supplier Bills & AP Aging Ledger)*

- **Launch Headline (Draft):** *See Every Dinar You Owe Suppliers — Before It Hits Due Date.*
- **Customer Problem & Solution:** Across all 16 sectors, Atrium tracks incoming client payments cleanly yet lacks one shared view of outgoing supplier bills, partial vendor payments, and overdue AP aging. The shared AP ledger gives every category one simple bill entry screen tied straight into SCF payable accounts (`401 / 512 / 53`).
- **Draft Customer Quote:** `[Draft — Not Real User Quote]` *"I knew exactly who owed me money, yet I still missed two supplier due dates every month because vendor bills lived in a folder."*
- **External FAQ:** *Can I record partial payments by cheque/traite?* Yes — reuses `UnifiedPaymentsLedgerPanel` instrument statuses `[Observed]`.
- **Internal FAQ:** *Risk?* Must prevent double-counting purchases already entered via `trading_purchases` or `garage_purchasing` via linked source IDs `[Inferred]`.

### HEART + GSM Metrics & Mandatory Guardrail Pairs

| Feature Cluster | HEART Dim. | Goal | Signal | Primary Metric | Guardrail Metric & Stop Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Duplicate Guard + Shortcuts + Favorites | **Task Success & Engagement** | Prevent duplicate entries & speed up daily navigation | Warnings clicked to open existing record; `?` / Favorites used | % duplicate phone/NIF saves intercepted *(target: ≥80% [Hypothesis])* | False-positive lock preventing valid save = **0** (always soft-warn + allow override with reason) |
| Internal `@Mentions` + `.ics` + Print Queue | **Engagement & Task Success** | Keep team context on-record & sync schedules/printing | Comments posted on non-task records; `.ics` exports; reprints logged | Median exception resolution time *(target: `-20%` [Hypothesis])* | Unlogged reprint of legal/fiscal invoice = **0** (`"DUPLICATA"` watermark required) |
| AP Aging + Expense Claims + E-Sign | **Task Success & Retention** | Complete outgoing money & acceptance trails | Vendor bills paid on time; signed handovers attached | % active SMEs tracking ≥1 supplier bill/month *(target: ≥35% [Hypothesis])* | PII leaked in diagnostics drawer = **0**; unbalanced AP→SCF posting = **0** |

---

## Stage 4 — Concept & Craft *(Single DRI: Principal Platform Product Lead)*

### Three Distinct Scope Tiers

| Tier | Scope | Upside | Effort | Technical Feasibility | Guardrail Risk |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Minimal** | **Duplicate-Record Live Guard** + **Shortcuts Cheat-Sheet (`?`)** + **Recently Viewed / Favorites** + **Redacted Support Diagnostics Drawer** | Fast, ultra-safe UX polish fixing daily friction across all 16 categories in ~2 weeks | ~2.0 pm | **Very High** *(reuses existing `shortcuts/registry.ts` & normalized phone/NIF helpers)* | **Very Low** — purely additive & reversible |
| **Recommended** | **Minimal** + **Cross-Category `.ics` Calendar Feed** + **Print Batch Queue & Reprint History** + **Record-Level `@Mentions` Thread** + **Reusable `SignaturePad`** | Turns Atrium into a cohesive collaboration & field-execution OS without fragmenting categories | ~6.0 pm | **High** *(generalizes existing `VenueTimelineView` `.ics`, `task_comments`, & `printEngine.ts`)* | **Low** — enforce `"DUPLICATA"` watermark on reprinted fiscal invoices |
| **Bold** | **Recommended** + **Unified AP Supplier Bills & Aging** + **Staff Expense Claims** + **Shared Price Lists** + **CSAT/NPS Review Loop** | Full AR+AP financial parity, B2B pricing flexibility, and automated reputation growth | ~12.25 pm | **Medium** *(careful de-duplication with Trading/Garage/Project vertical ledgers)* | **Med** — prevent double-posted supplier bills; obey Law 18-07 consent on NPS messages |

### Recommended Tier Spec *(States, Copy & Layout)*

- **Duplicate-Record Live Guard:** Non-blocking inline warning card inside create forms whenever normalized phone (`+213`), NIF, RC, or email matches an existing active record: *"Matches existing client: [Name] · Open Record / Continue Anyway."* FR/AR/EN + RTL.
- **Shortcuts Cheat-Sheet (`?`):** Triggered by `?` (outside inputs) or Help menu; dynamically renders grouped shortcuts directly from `src/utils/shortcuts/registry.ts` filtered by the user's active category & RBAC role.
- **Favorites & Recently Viewed:** Subtle collapsible group in `Sidebar.tsx` (max 5 pinned + 5 recent items, local-first, cleared on logout/account switch).
- **Reusable `SignaturePad` (`src/components/common/SignaturePad.tsx`):** Touch/mouse/stylus canvas exporting PNG + SHA-256 timestamp/actor hash; reuses `EntityAttachmentsPod` storage with immutable legal-hold option.
- **Redacted Diagnostics Drawer:** Copies/downloads JSON containing *only* app version, category, active screen, browser/OS, online state, and sanitized error codes — explicitly stripping emails, phones, NIFs, API keys, tokens, and record contents.

---

## Stage 5 — Validate & Pretotype *(Validation Status: NOT RUN YET)*

> **Integrity Notice:** No real participant sessions or pilot metrics have been run yet. Thresholds below are **pre-registered pass/fail gates**.

### A. XYZ Hypotheses & Lightest Pretotypes

- **XYZ Hypothesis 1 (CSAT/NPS Pulse — Riskiest `[Hypothesis]`):** *At least **25%** of eligible `appointment`, `auto_garage`, `medical`, and `membership` tenants activate a post-service rating link within **21 days**.*
  - *Pretotype:* Honest opt-in preview toggle inside `ReminderEngineWorkspace.tsx` measuring interest before building full public rating pages (note: medical clinics strictly exclude clinical info).
- **XYZ Hypothesis 2 (Shared Price Lists):** *At least **20%** of `pos_inventory`, `manufacturing_production`, and `agriculture_farming` tenants request multi-tier client pricing within **21 days**.*
  - *Pretotype:* Concierge CSV tier mapping for 3–5 pilot tenants to confirm required rule shapes (percentage vs. fixed SKU price vs. MOQ).
- **XYZ Hypothesis 3 (Duplicate Guard Usability):** *At least **90%** of testers notice the inline duplicate phone/NIF warning and successfully open the existing record instead of creating a duplicate.*
  - *Pretotype:* Staging form test with 5–6 front-desk operators.

### B. Non-Leading NN/g Usability Task Script *(5–8 Participants)*

1. *"Enter this new customer whose phone number happens to be in the system already. Tell me what you notice and what you would do next."* *(Check clarity of soft warning vs. override.)*
2. *"A courier says a customer rejected a parcel earlier, and you want to leave a quick note for your manager on that exact invoice. Where would you write it?"* *(Verify `@mention` comment discoverability.)*
3. *"Something acted strangely on this screen and support asks for system details. Show me how you would send diagnostic info safely."* *(Verify confidence that personal client data is excluded.)*

### C. Pass/Fail Thresholds & Rainbow Synthesis Matrix

- **Pass:** `>= 80%` unassisted completion, **SEQ ≥ 5.5/7**, **SUS ≥ 75/100** (`node researching-app-features/scripts/calc-sus.mjs`).
- **Rainbow Matrix** *(awaiting participant runs)*:

| Friction Theme | P1 (Retail) | P2 (Medical) | P3 (Logistics) | P4 (BTP) | P5 (Trading) | Action |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Noticeability of inline duplicate phone/NIF card | — | — | — | — | — | *Pending sessions* |
| Confusion between Task Comments vs. Record Notes | — | — | — | — | — | *Pending sessions* |
| Trust in redacted diagnostics payload preview | — | — | — | — | — | *Pending sessions* |

---

## Stage 6 — Execute & Roll Out

### Thin Vertical Slice

1. **Slice 1 (Week 1 — Type 2):** Duplicate-Record Live Guard + `?` Shortcuts Cheat-Sheet + Redacted Diagnostics Drawer.
2. **Slice 2 (Week 2 — Type 2):** Sidebar Favorites / Recently Viewed + Cross-Category `.ics` Calendar Export.
3. **Slice 3 (Weeks 3–4 — Type 2):** Print Batch Queue / Reprint `"DUPLICATA"` History + Shared Record-Level `@Mentions` Comments.
4. **Slice 4 (Weeks 5–6 — Type 1):** Shared `SignaturePad`, Supplier Bills / AP Aging, and Staff Expense Claims.

### Complete 8-State Matrix *(Required Before Release)*

| State | Duplicate Guard | `@Mentions` Thread | AP Aging & Expense Claims | Print Queue & `SignaturePad` |
| :--- | :--- | :--- | :--- | :--- |
| **`loading`** | Quiet inline check spinner; never blocks typing | Skeleton comment feed | Skeleton AP bucket strip & list | Disabled button while hashing/printing |
| **`empty`** | Invisible when zero matches found | *"No internal notes yet — type @ to notify"* | *"Zero supplier bills overdue"* | *"Clear canvas to sign"* / *"No print jobs yet"* |
| **`onboarding`** | Clear match field badge (`Phone` / `NIF`) | Brief helper showing `@name` notification scope | 1-line AP vs. AR orientation legend | Faint baseline stroke guide on signature pad |
| **`offline`** | Checks local cached party directory | Queues draft comment with offline indicator | Read-only cached AP ledger; draft expense queued | Signature saves locally; print queue logs offline retry |
| **`error`** | Fails open silently (never traps form submission) | Inline retry button per failed comment | Server error banner; zero partial posting | Explicit canvas/printer fallback prompt |
| **`permission-denied`** | Links only to records the user is allowed to view | Read-only for auditor/view-only roles | Hidden/read-only for non-finance roles | Reprint fiscal invoice restricted to authorized roles |
| **`destructive-confirm`** | N/A (soft warning only) | Confirm before deleting own comment | Confirm before voiding an approved expense claim | Confirm before clearing completed signature |
| **`undo`** | Re-enable form save cleanly if dismissed | 6s toast undo on draft note clear | Void posts linked reversal entry | Undo last stroke / clear reset |

### Progressive Rollout & Kill Switch

- **Internal Funnel:** `Fishfood` (all 16 seed categories) → `Teamfood` (FR/AR RTL, thermal/A4 reprint watermark check, diagnostics PII scan) → `Dogfood` (2–3 pilot multi-branch businesses).
- **Canary Flags:** Gate via `isCanaryTenantAllowed(accountId)` in `src/config/featureFlags.ts:382-393` (`VITE_ATRIUM_ENABLE_DUP_GUARD`, `VITE_ATRIUM_ENABLE_COMMENTS`, `VITE_ATRIUM_ENABLE_AP_LEDGER`, `VITE_ATRIUM_ENABLE_ESIGN_PAD`, `VITE_ATRIUM_ENABLE_PRINT_QUEUE`). Ramp: `10% → 25% → 50% → 100%`.
- **Rollback Trigger Threshold (Instant Kill Switch):** Immediate flag-off if: (a) **≥1** PII/secret field appears in exported diagnostics JSON, (b) **≥1** fiscal invoice reprinted without `"DUPLICATA"` watermark, (c) **≥1** double-posted supplier bill between vertical purchasing & AP ledger, or (d) duplicate guard causes false-block preventing valid save (`>0`).

---

## Stage 7 — Measure & Lifecycle

- **A/B Integrity & Experiment Guardrails** *(for Type 1 AP Ledger, E-Sign, Price Lists & Wave 4b CSAT/NPS)*:
  - **MDE:** Power cohorts for **+8 pp** lift in active weekly team retention or bill-tracking adoption (`α = 0.05`, `80%` power).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed <A>,<B>` before interpreting lift; halt if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Measure over **at least 2 full weekly cycles** (minimum 1 full month for AP Aging & Expense Claims).
  - **Twyman's Law:** Treat any sudden >40% metric swing as a tracking anomaly until audited.
  - **Global Holdout (Type 1):** Retain 5% holdout on CSAT/NPS prompt links for 30 days to verify net positive rating gain without opt-out rise.
- **Post-Launch PMF Follow-Up:** Single-question Sean Ellis survey 30 days post-activation for AP Ledger & `@Mentions` (benchmark: `>= 40%` *"very disappointed"*).
- **Sunset / Deprecation Criteria:**
  - Retire `shortcuts` modal tips for screens with `<2%` click-through after 60 days.
  - Keep CSAT/NPS disabled by default for regulated categories (`legal_accounting`, `medical_clinic`) unless explicitly opted in under strict privacy redaction.
- **Final Mapped Decision:**
  - **`SHIP`:** Duplicate-Record Live Guard, `?` Shortcut Cheat-Sheet, Favorites & Recently Viewed, Cross-Category `.ics` Calendar Feed, Redacted Diagnostics Drawer, Print Batch Queue & Reprint History, Record-Level `@Mentions` Thread, Unified AP Supplier Bills & Aging, Reusable `SignaturePad`, Staff Expense Claims.
  - **`TEST FIRST`:** Post-Service CSAT/NPS Pulse & Review Link, Shared Price Lists & Client-Group Volume Tiers.
