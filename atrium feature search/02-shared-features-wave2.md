# Executive Feature Research Report (Wave 2) — Shared Cross-Category Capabilities

**Verdict:** `TEST FIRST` *(Portfolio: **4 `SHIP`** grounded in `[Observed]` repo gaps + **2 `TEST FIRST`** Type 1/Delighter bets capped below 60% confidence)*
**Door Type:** Type 1 / Type 2 (Mixed — 4 Type 2 reversible UI/productivity slices + 2 Type 1 billing/extensibility bets)
**DRI Role:** Principal Platform Product Lead
**Active Context Flags:** `codebase-audit | web-saas` *(FR / AR / EN + RTL across desktop & PWA)*
**Target Scope:** Shared platform capabilities across **all 16 Atrium categories** — strictly **non-overlapping** with Wave 1 (`shared_features_research.md`: Offline Sync Queue, Bulk Import Wizard, Law 18-07 Privacy/DSAR, Approvals Drawer, Client Portal Magic Links, CIB/Edahabia & Bank CSV Reconciliation).
**Already Confirmed Present (Excluded):** Encrypted local JSON backup/restore already exists in `src/components/screens/SettingsScreen.tsx:65,720,821` via `src/utils/backupCrypto.ts` `[Observed]`.
**Evidence Gap Notice:** No live analytics, cohort funnels, or user interview transcripts were provided. Unverified behavioral claims are labeled `[Hypothesis]` and linked to the Stage 5 Validation Test Kit.

---

## Stage 1 — Diagnosis *(Non-Solution Problem Statement)*

**Core Problem Statement** *(zero UI or feature names)*:
Operators and managers across all 16 Atrium sectors lose repetitive minutes every shift recreating the same list queries, navigating back and forth to record routine items, missing urgent operational alerts when the browser tab is inactive, manually recreating identical monthly bills, compiling accountant packs piecemeal, and maintaining side spreadsheets for sector-specific data fields `[Inferred]` *(from `[Observed]` repo gaps and `[Benchmarked]` SMB ERP/CRM productivity studies)*. The root cause is that Atrium's shared productivity primitives cover core navigation and single-shot records well, yet stop short of repeatability, proactive alerting, scheduled recurring commitments, and lightweight tenant extensibility `[Observed]`. The cost is slower daily throughput, missed payment/booking responsiveness, manual billing errors, and higher churn among growing multi-site businesses `[Inferred]`.

### NN/g Heuristic Baseline Audit *(0–4 Severity)*

| # | Heuristic | Observed Gap Across All 16 Categories | Severity (0–4) | Tag |
| :--- | :--- | :--- | :---: | :--- |
| 1 | Flexibility & efficiency of use | Only `TasksWorkspace.tsx` supports saved filters (`task_saved_filters`); `UniversalDataCollection.tsx` lacks saved views, pinned presets, or column visibility across all other screens | **3** | `[Observed]` |
| 2 | Flexibility & efficiency of use | `TopBar.tsx` offers global search (`Ctrl+K`) but no universal single-click creation entry point for routine records from any screen | **2** | `[Observed]` |
| 3 | Visibility of system status | `push_subscriptions` exists in `featureFlags.ts:367`, yet no UI enables background Web Push alerts when the tab is closed; `NotificationDropdown.tsx` lacks unread/type filters | **3** | `[Observed]` |
| 4 | Error prevention | No shared recurring billing/invoice schedule exists across `src/` outside `membership_session`'s category label (`categoryCapabilities.ts:242`) | **3** | `[Observed]` |
| 5 | Recognition rather than recall | `ScfSecondaryTabs.tsx` produces G50 aid, Trial Balance, and General Ledger views, yet requires manual per-report export with no bundled accountant ZIP or scheduled digest | **2** | `[Observed]` |
| 6 | Match between system & real world | `platform_custom_fields`, `platform_api_keys`, and `platform_webhooks` exist in `platformGovernanceService.ts` with zero UI, forcing tenants to store unique attributes in free-text notes | **2** | `[Observed]` |

---

## Stage 2 — Research & Evidence

### A. Verified Codebase Observations `[Observed]`

1. **Saved Views Limited to Tasks Only:** `task_saved_filters` appears only in `src/components/screens/tasks/TasksWorkspace.tsx`, `src/lib/supabase/services/tasksService.ts`, and `src/config/featureFlags.ts:361`. `src/components/ui/collection/UniversalDataCollection.tsx` (lines 68–189) exposes `filterOptions`, `sortBy`, and `onExport`, with zero `savedView`, `pinnedFilters`, or `visibleColumns` props. `[Observed]`
2. **No Universal Quick-Create Entry in `TopBar`:** `grep` across `src/components/layout/TopBar.tsx` found zero `QuickCreate`, `PlusCircle`, or quick-add launcher actions. Users navigate to the target screen before creating invoices, clients, tasks, or payments. `[Observed]`
3. **Web Push Backend Without Browser Opt-In or Notification Filtering:** `push_subscriptions` is listed in `src/config/featureFlags.ts:367`. Yet `grep` across `src/` found **zero calls** to `Notification.permission` or `pushManager.subscribe`. `src/components/layout/NotificationDropdown.tsx` renders all items in one flat list with no unread-only toggle or notification kind filter. `[Observed]`
4. **No Shared Recurring Invoice Engine:** `grep` across `src/` for `recurring_invoice|auto_invoice` returned **zero matches**. Only `membership_session` declares a `recurring_billing` core module label (`src/utils/categoryCapabilities.ts:242`). Meanwhile, `rental_booking`, `real_estate`, `education_cohort`, `legal_accounting`, `freelance_solo`, `project_milestone`, `auto_garage`, and `construction_contractor` all bill recurring retainers, rents, installments, or maintenance contracts. `[Observed]`
5. **Accountant Export Pieces Exist, Bundling & Scheduling Do Not:** `src/components/common/accounting/ScfPrintReportModal.tsx:27` and `ScfSecondaryTabs.tsx:49,510-570` already compute `trial_balance`, `general_ledger`, and `g50_aid` reports. `fflate` (`zipSync`) is already installed (`package.json:35`, used in `src/lib/cards/cardExporter.ts:1`). `src/server/emailService.ts` already handles outbound email. Yet zero scheduled digest jobs or one-click monthly accountant ZIP packs exist. `[Observed]`
6. **Custom Fields, API Keys & Webhooks Service Without UI:** `src/lib/supabase/services/platformGovernanceService.ts:300-303,460-574` and `src/config/featureFlags.ts:49,53,55-56,180` already provision `platform_custom_fields`, `platform_api_keys`, `platform_webhooks`, `platform_webhook_deliveries`, and `dispatch_webhook_delivery_idempotent`. Zero UI components expose them to tenants. `[Observed]`

### B. External Benchmarks `[Benchmarked]`

- Modern SMB ERP/CRM suites treat **saved filter views**, **custom fields**, **recurring invoicing**, **webhooks**, and **scheduled email reports** as core shared productivity primitives that prevent cross-module silos and repetitive manual querying ([Semanu](https://semanu.be), [Central Software](https://central-software.com), [Synoptic ERP](https://synoptic-erp.com), [Zevonix Suite](https://zevonixsuite.com)). `[Benchmarked]`
- Recurring invoicing bridges customer profiles directly to the general ledger for retainers, subscriptions, and maintenance plans, cutting manual billing drift ([Gitnux](https://gitnux.org), [Zevonix Suite](https://zevonixsuite.com)). `[Benchmarked]`

### C. Unverified Assumptions `[Hypothesis]`

1. `[Hypothesis]` Returning operators across retail, trading, clinic, and logistics repeat the same 2–3 filter combinations daily and save ≥10 minutes/week with pinned saved views.
2. `[Hypothesis]` Enabling browser Web Push opt-in lifts same-hour response rate to new website orders, bookings, and overdue escalations by ≥30%.
3. `[Hypothesis]` At least 35% of tenants in real estate, education, legal, freelance, and garage sectors bill recurring monthly/quarterly amounts that would benefit from auto-generated draft invoices.
4. `[Hypothesis]` Owners and external accountants strongly prefer a single monthly ZIP pack (`G50 + GL + Trial Balance + Invoices CSV`) over downloading reports individually.
5. `[Hypothesis]` Fewer than 20% of SMB tenants directly configure webhooks/API keys, while power users/agencies use them heavily for Make/n8n/Zapier automation.

---

## Stage 3 — Align & Prioritize *(Door Type + Kano + RICE + HEART/GSM)*

Scores computed deterministically via `node researching-app-features/scripts/score-rice.mjs`. Reach is normalized across **1,600 active multi-vertical tenant workspaces/quarter** *(illustrative scale — calibrate with live tenant count `[Hypothesis]`)*.

| Rank | Wave 2 Shared Cross-Category Feature | Door Type | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Adjusted RICE | Verdict |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Universal Saved Views, Pinned Filters & Column Visibility** *(extends `UniversalDataCollection.tsx` across all 16 categories)* | Type 2 | Performance | 1,600 | 2 | 80% | 0.75 | 0.25 | **3,413.08** | **`SHIP`** |
| **2** | **Global Quick-Create (`+`) Launcher** *(TopBar + keyboard shortcut opening role-aware primary creation modals from any screen)* | Type 2 | Performance | 1,500 | 2 | 80% | 1.00 | 0.50 | **2,399.50** | **`SHIP`** |
| **3** | **Web Push Opt-In & Notification Filtering Hub** *(wires `push_subscriptions` + unread/kind filters in `NotificationDropdown.tsx`)* | Type 2 | Must-Be | 1,400 | 2 | 85% | 1.00 | 0.25 | **2,379.75** | **`SHIP`** |
| **4** | **Shared Recurring Invoices & Auto-Schedule Billing Engine** *(draft/auto-issue retainers, leases, installments, maintenance plans via `unified_documents`)* | Type 1 | Performance | 1,100 | 3 | 70% | 2.00 | 1.00 | **1,154.00** | **`SHIP`** |
| **5** | **One-Click Accountant ZIP Pack & Scheduled Digest Emails** *(reuses `fflate` + `ScfPrintReportModal` data + `emailService.ts`)* | Type 2 | Delighter | 1,200 | 2 | 55% | 1.50 | 0.50 | **879.50** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **6** | **Custom Fields, API Keys & Outbound Webhooks Studio** *(wires existing `platformGovernanceService.ts` tables/RPCs)* | Type 1 | Delighter | 900 | 2 | 55% | 2.00 | 1.50 | **493.50** | **`TEST FIRST`** *(Conf < 60% cap)* |

### PR/FAQ Lite *(Type 1 Bet: Shared Recurring Invoices & Auto-Schedule Engine)*

- **Launch Headline (Draft):** *Set It Once, Bill on Time Across Every Atrium Business Sector.*
- **Customer Problem & Solution:** Whether renting apartments, managing monthly school tuition, servicing corporate vehicle fleets, or billing legal retainers, Atrium businesses currently duplicate invoices manually each cycle. The shared recurring billing schedule automatically creates draft or approved invoices linked to the unified SCF ledger on daily, weekly, monthly, quarterly, or annual calendars using `Africa/Algiers` workweek rules `[Observed]` *(reuses `categoryContextRegistry.ts` date helpers)*.
- **Draft Customer Quote:** `[Draft — Not Real User Quote]` *"I used to spend the first Sunday of every month copy-pasting 45 rent receipts and retainer invoices. Now Atrium queues them automatically as drafts for my one-click check."*
- **External FAQ:**
  - *Will it auto-send bills before I review them?* Default is **Draft for Review**; auto-issue is explicit opt-in `[Inferred]`.
  - *Does it support pro-rata pauses/freezes?* Yes — Pause/Resume mirrors membership freeze semantics cleanly.
- **Internal FAQ:**
  - *Dependencies?* Reuses `unified_documents`, `issue_unified_document`, and `autoIdEngine.ts` numbering `[Observed]`.
  - *Failure mode?* Duplicate invoice generation on retry — mitigate with idempotency key `recurring:<schedule_id>:<period_key>` `[Inferred]`.
  - *Rejected alternative?* Building separate recurring engines inside Real Estate, Education, and Legal — rejected due to 16× duplication.

### HEART + GSM Metrics & Mandatory Guardrail Pairs

| Feature Cluster | HEART Dim. | Goal | Signal | Primary Metric | Guardrail Metric & Stop Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Saved Views + Quick-Create | **Task Success & Engagement** | Cut repetitive clicks on core daily actions | Users save/apply views or invoke Quick-Create from non-home screens | % weekly active staff using ≥1 saved view or Quick-Create *(target: ≥40% [Hypothesis])* | Toolbar layout overflow on 390px/RTL = **0**; TopBar interaction p95 `<100ms` |
| Web Push + Filtered Notifications | **Engagement & Task Success** | Faster response to time-sensitive events | Push permission granted & click-through to target record | Median time-to-acknowledge new website order/lead *(target: `-30%` [Hypothesis])* | Push opt-out / block rate `>25%` or alert complaints `>1%` triggers quiet-default rollback |
| Recurring Billing Engine | **Task Success & Retention** | Eliminate missed or duplicated periodic bills | Active schedules generating clean invoices | % recurring invoices issued without manual rewrite *(target: ≥85% [Hypothesis])* | **0** duplicate sequential invoice numbers; SCF unbalanced posting count = **0** |
| Accountant ZIP + Webhooks Studio | **Adoption & Happiness** | Streamline monthly close & external integrations | Downloads of ZIP pack or active webhook endpoints | % active tenants exporting ≥1 monthly fiscal pack *(target: ≥25% [Hypothesis])* | Webhook dead-letter failure spike `>10%` or leaked API key exposure = **0** |

---

## Stage 4 — Concept & Craft *(Single DRI: Principal Platform Product Lead)*

### Three Distinct Scope Tiers

| Tier | Scope | Upside | Effort | Technical Feasibility | Guardrail Risk |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Minimal** | Saved filter views (local + optional sync) in `UniversalDataCollection.tsx` + Notification unread/type filter pills + Browser Web Push opt-in toggle | Immediate daily speed boost & faster alert response with minimal backend work | ~1.75 pm | **Very High** *(reuses `NotificationDropdown.tsx` & `UniversalDataCollection.tsx`)* | **Low** — avoid aggressive push permission popups (strictly user-initiated opt-in button) |
| **Recommended** | **Minimal** + **Global Quick-Create (`+`) Launcher** in `TopBar.tsx` + **Shared Recurring Invoices & Auto-Schedule Engine** (draft-first, idempotent period keys) | Transforms everyday operator efficiency and eliminates manual monthly billing across 10+ verticals | ~4.75 pm | **High** *(reuses `unified_documents`, `categoryContextRegistry.ts`, `routePermissions.ts`)* | **Low–Med** — default recurring mode to *Draft* + idempotency key prevents accidental fiscal numbering gaps |
| **Bold** | **Recommended** + **One-Click Monthly Accountant ZIP Pack & Scheduled Email Digest** (`fflate` + `emailService.ts`) + **Custom Fields, API Keys & Webhooks Studio** (`platformGovernanceService.ts`) | Positions Atrium as an extensible, accountant-ready platform competitive with Odoo Enterprise & Zoho One | ~8.25 pm | **Medium** *(requires cron worker for scheduled digests, strict API key hashing/scoping, and webhook SSRF guards)* | **Med–High** — SSRF / secret leakage risks on outbound webhooks; email deliverability quota |

### Recommended Tier Spec *(States, Copy & Layout)*

- **Saved Views Strip (`UniversalDataCollection.tsx`):** Optional slim view selector integrated beside `ScreenCollectionToolbar` (no extra vertical bloat). Allows *Save Current Filters*, *Set Default*, *Rename*, *Delete*, and *Columns* popover (persisted per user/category). Respects FR/AR/EN + RTL.
- **Global Quick-Create (`+`) Button (`TopBar.tsx`):** Single compact icon control opening a role-filtered menu (`New Invoice`, `New Client/Member/Patient`, `New Task`, `Record Payment`, plus 2 category-primary shortcuts from `categoryScreens.ts`). Keyboard shortcut: `C` or `Alt+N` (never overrides text inputs).
- **Web Push Opt-In Banner (Non-Intrusive):** Never triggers native browser prompt on page load! User clicks explicit *"Enable Desktop Alerts"* inside `NotificationDropdown.tsx` footer or Preferences, explaining quiet-hours respect (`Africa/Algiers`) and regulated-category redaction (`shouldRedactExternalNotificationText` already exists in `categoryContextRegistry.ts:621-624` `[Observed]`).
- **Recurring Billing Tab (Inside Unified Invoicing / Finance):** Simple schedule form: `Client → Line Items → Frequency (Weekly/Monthly/Quarterly/Yearly) → Next Run Date → Mode (Draft for Review [default] | Auto-Issue) → Pause/Resume`. Strictly idempotent per period key.

---

## Stage 5 — Validate & Pretotype *(Validation Status: NOT RUN YET)*

> **Integrity Notice:** No live user tests, fake-door clicks, or surveys have been run yet. Thresholds below are **pre-registered pass/fail gates**.

### A. XYZ Hypotheses & Lightest Pretotypes

- **XYZ Hypothesis 1 (Accountant Monthly ZIP Pack — Riskiest `[Hypothesis]`):** *At least **30%** of tenants who open the `g50_aid` tab in `ScfSecondaryTabs.tsx` will click a "Download Monthly Accountant ZIP" action within **14 days**.*
  - *Pretotype:* Add a lightweight client-side `fflate` ZIP bundler combining already-computed `G50`, `Trial Balance`, and `General Ledger` CSVs first — **before** building server-side scheduled email crons.
- **XYZ Hypothesis 2 (Custom Fields / Webhooks Studio):** *At least **15%** of active multi-branch or trading/project tenants will request early access to Custom Fields or Webhooks within **21 days** via an honest preview card.*
  - *Pretotype:* Waitlist card inside Integration docs detailing top 3 use cases (extra client fields, n8n/Make order webhook, Zapier invoice sync).
- **XYZ Hypothesis 3 (Recurring Invoices Draft-First Flow):** *At least **80%** of testers across real estate, education, and freelance verticals set up a monthly recurring schedule and pause/resume it without confusion in under **3 minutes**.*
  - *Pretotype:* Moderated staging prototype with 5–6 business owners.

### B. Non-Leading NN/g Usability Task Script *(5–8 Participants)*

1. *"You check unpaid orders from Algiers every morning. Show me how you would avoid rebuilding that exact view tomorrow."* *(Observe discoverability of Save View & Set Default.)*
2. *"You are looking at the staff roster and a walk-in client asks for a quick invoice. Show me how you would start creating it."* *(Measure Quick-Create `+` discovery vs. full sidebar navigation.)*
3. *"A tenant pays the same rent on the 1st of every month for 12 months. Set that up so you never forget, without accidentally sending an unchecked final invoice."* *(Check clarity of Draft vs. Auto-Issue and duplicate safeguards.)*

### C. Pass/Fail Thresholds & Rainbow Synthesis Matrix

- **Pass:** `>= 80%` unassisted completion, **SEQ ≥ 5.5/7**, **SUS ≥ 75/100** (`node researching-app-features/scripts/calc-sus.mjs`).
- **Rainbow Matrix** *(awaiting participant runs)*:

| Friction Theme | P1 (Retail) | P2 (Real Estate) | P3 (Edu) | P4 (Trading) | P5 (Legal) | Action |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Confusion between personal vs. shared saved views | — | — | — | — | — | *Pending sessions* |
| Hesitation on Web Push permission & privacy redaction | — | — | — | — | — | *Pending sessions* |
| Recurring billing draft vs. auto-issue clarity | — | — | — | — | — | *Pending sessions* |

---

## Stage 6 — Execute & Roll Out

### Thin Vertical Slice

1. **Slice 1 (Week 1 — Type 2):** Notification unread/kind filter pills + explicit user-initiated Web Push opt-in wired to `push_subscriptions` (honoring quiet hours & medical/legal redaction).
2. **Slice 2 (Week 2 — Type 2):** Saved Views, Pinned Filter Presets & Column Toggle inside `UniversalDataCollection.tsx` (persisted per user/screen/category, local-first with cloud sync option).
3. **Slice 3 (Week 3 — Type 2):** Global Quick-Create (`+`) Launcher in `TopBar.tsx` respecting `canAccessRoute` RBAC permissions across all 16 categories.
4. **Slice 4 (Weeks 4–5 — Type 1):** Shared Recurring Invoices & Auto-Schedule Engine (draft-first, idempotent period key, pause/resume, SCF-safe numbering).

### Complete 8-State Matrix *(Required Before Release)*

| State | Saved Views & Columns | Quick-Create (`+`) | Web Push & Notif Filters | Recurring Invoices |
| :--- | :--- | :--- | :--- | :--- |
| **`loading`** | Compact pill shimmer while hydrating saved views | Disabled icon state during initial role hydrate | Subtle spinner during permission/sub registration | Skeleton schedule list |
| **`empty`** | Single discreet *"Save view"* button when filters active | Shows only permitted actions (fallback to New Task) | *"All caught up"* + clear filter reset button | *"No recurring schedules yet"* + 1-click template |
| **`onboarding`** | Tooltip on first custom filter applied | Keyboard hint `Alt+N` inside tooltip | Plain-language explanation of quiet hours & privacy | Inline note explaining *Draft for Review* default |
| **`offline`** | Reads/applies cached local views cleanly | Allows offline-capable creates; disables server-only ones | Cached in-app feed works; Push toggle shows offline note | Read-only schedule list; pause/edit queued |
| **`error`** | Fallback to default unfiltered view + toast | Closes gracefully with retryable error toast | Shows *"Browser blocked alerts — open site settings"* | Shows explicit period failure reason; zero duplicate issue |
| **`permission-denied`** | Personal views allowed; org-shared edit locked | Hides unauthorized entity creation actions | Respects browser `denied` without nagging | Hidden/read-only for non-billing roles |
| **`destructive-confirm`** | Confirm before deleting a shared default view | N/A (creation launcher) | Confirm before *"Clear all notifications"* | Confirm before cancelling an active recurring contract |
| **`undo`** | 6s toast undo after deleting a saved view | N/A | 6s toast undo after clearing local feed | Pause/Resume toggle preserves full run history |

### Progressive Rollout & Kill Switch

- **Internal Funnel:** `Fishfood` (internal 16-category seed accounts) → `Teamfood` (FR/AR RTL + mobile/PWA notification test) → `Dogfood` (3 pilot tenants across real estate, education, and retail).
- **Canary Flags:** Gate behind `isCanaryTenantAllowed(accountId)` in `src/config/featureFlags.ts:382-393` with env switches (`VITE_ATRIUM_ENABLE_SAVED_VIEWS`, `VITE_ATRIUM_ENABLE_QUICK_CREATE`, `VITE_ATRIUM_ENABLE_WEB_PUSH`, `VITE_ATRIUM_ENABLE_RECURRING_BILLING`). Ramp: `10% → 25% → 50% → 100%`.
- **Rollback Trigger Threshold (Instant Kill Switch):** Immediate flag-off if: (a) **≥1** duplicate sequential invoice number or unbalanced SCF posting, (b) **≥1** unredacted medical/legal alert sent via Web Push, (c) push block rate **`>25%`**, or (d) Quick-Create RBAC violation **`≥1`**.

---

## Stage 7 — Measure & Lifecycle

- **A/B Integrity & Experiment Guardrails** *(for Type 1 Recurring Billing & Wave 2b Accountant ZIP/Webhooks)*:
  - **MDE:** Power cohorts for **+8 pp** lift in active billing retention or repeat weekly operator efficiency (`α = 0.05`, `80%` power).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed <A>,<B>` before reading lift; halt if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Measure over **at least 2 full weekly cycles** (minimum 1 full monthly billing cycle for Recurring Invoices).
  - **Twyman's Law:** Audit any >40% sudden jump before declaring victory.
  - **Global Holdout (Type 1):** Keep 5% holdout on Recurring Billing auto-issue prompts for 30 days to verify net reduction in billing errors/support tickets.
- **Post-Launch PMF Follow-Up:** Single-question Sean Ellis survey 30 days post-activation for Recurring Billing & Saved Views (benchmark: `>= 40%` *"very disappointed"*).
- **Sunset / Deprecation Criteria:**
  - Retire unused default saved-view presets with `<2%` adoption after 60 days.
  - Keep Custom Fields/Webhooks out of core Settings clutter (dedicated Developer/Integrations drawer) if `<15%` of tenants activate them.
- **Final Mapped Decision:**
  - **`SHIP`:** Universal Saved Views & Columns, Global Quick-Create (`+`) Launcher, Web Push Opt-In & Notification Filters, Shared Recurring Invoices & Auto-Schedule Engine.
  - **`TEST FIRST`:** One-Click Accountant ZIP Pack & Scheduled Email Digests, Custom Fields / API Keys / Outbound Webhooks Studio.
