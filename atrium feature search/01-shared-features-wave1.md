# Executive Feature Research Report — Shared Cross-Category Capabilities

**Verdict:** `TEST FIRST` *(Portfolio: **4 `SHIP`** ready on existing backend foundations + **2 `TEST FIRST`** Type 1 bets)*
**Door Type:** Type 1 / Type 2 (Mixed — 3 Type 2 reversible UI slices behind feature flags + 3 Type 1 regulatory/portal/payment bets)
**DRI Role:** Principal Platform Product Lead
**Active Context Flags:** `codebase-audit | web-saas` *(with mobile/PWA field considerations across FR/AR/EN + RTL)*
**Target Scope:** Shared platform capabilities across **all 16 Atrium categories** (`membership_session`, `appointment_service`, `pos_inventory`, `project_milestone`, `rental_booking`, `education_cohort`, `freelance_solo`, `trading_commercial`, `medical_clinic`, `auto_garage`, `real_estate`, `manufacturing_production`, `legal_accounting`, `logistics_delivery`, `construction_contractor`, `agriculture_farming`).
**Evidence Gap Notice:** No live analytics, retention funnels, support tickets, or customer interviews were supplied in the workspace. Every behavioral/demand claim without repo or public benchmark proof is explicitly labeled `[Hypothesis]` and mapped to the Stage 5 Validation Test Kit.

---

## Stage 1 — Diagnosis *(Non-Solution Problem Statement)*

**Core Problem Statement** *(zero UI or feature names)*:
Small and mid-sized business owners and their operational staff across all 16 supported sectors in Algeria struggle to onboard existing business records, maintain reliable daily operations during intermittent connectivity, demonstrate legal compliance for customer personal data, obtain timely internal sign-offs on exceptions, and collect remote approvals or payments from clients without resorting to spreadsheets, paper checklists, and repetitive phone calls `[Inferred]` *(from `[Observed]` repo architecture and `[Benchmarked]` SMB ERP/Algeria regulatory patterns)*. The root cause is uneven end-to-end completion between Atrium's strong shared backend foundations and its user-facing workflows across categories `[Observed]`. The cost is slower first-day activation, silent sync anxiety on unstable networks, unaddressed statutory exposure under Algeria's Law 18-07 / Law 25-11, and avoidable manual follow-up overhead `[Inferred]`.

### NN/g Heuristic Baseline Audit *(0–4 Severity)*

| # | Heuristic | Observed Gap Across All 16 Categories | Severity (0–4) | Tag |
| :--- | :--- | :--- | :---: | :--- |
| 1 | Visibility of system status | `OfflineRetryBanner.tsx` displays English-only hardcoded copy and exposes no count of queued offline mutations or retry status per failed record | **3** | `[Observed]` |
| 2 | Match between system & real world | Algeria-based tenants operating in FR/AR see English strings in `OfflineRetryBanner.tsx` (lines 58–82), breaking linguistic consistency | **3** | `[Observed]` |
| 3 | User control & freedom | Bulk record migration has database rollback RPC (`mark_import_job_rolled_back`), yet tenants have no UI to import, inspect errors, or roll back | **3** | `[Observed]` |
| 4 | Consistency & standards | `PlatformGovernanceWorkspace.tsx` exists for Maker-Checker approvals and legal-hold attachments, yet is absent from `SettingsScreen.tsx` and unmounted anywhere in `src/components` | **3** | `[Observed]` |
| 5 | Error prevention & compliance | `data_protection_consents` and `data_subject_requests` are wired in `securityService.ts`, yet `SecuritySecondaryTabs.tsx` exposes only `auth_policy` | **3** | `[Observed]` |
| 6 | Flexibility & efficiency of use | WhatsApp follow-ups require manual one-by-one taps in `ReminderEngineWorkspace.tsx`; clients lack a unified self-service link to review quotes, sign, and pay online | **2** | `[Observed]` |

---

## Stage 2 — Research & Evidence

### A. What Atrium Already Shares Across All 16 Categories `[Observed]`

Before proposing new features, the codebase audit confirms these shared modules are **already built and cross-category** (avoid duplicating them):
- Unified invoicing & payment allocations (`src/utils/invoicingEngine.ts`, `src/components/common/invoicing/UnifiedPaymentsLedgerPanel.tsx`) `[Observed]`
- Algerian SCF accounting ledger & manual bank reconciliation (`src/components/common/accounting/ScfSecondaryTabs.tsx:48`, `reconciliation` sub-tab) `[Observed]`
- CRM 360 parties, notes, merge modal & follow-ups (`src/components/common/crm/Customer360Panel.tsx`) `[Observed]`
- Tasks, routines, and automation safety valves (`src/utils/categoryContextRegistry.ts`, `src/components/screens/tasks/TasksWorkspace.tsx`) `[Observed]`
- Public website storefront builder & inbox (`src/components/screens/website/WebsiteStudioWorkspace.tsx`) `[Observed]`
- Rewards & loyalty engine (`src/utils/rewardsEngine.ts`, `src/config/featureFlags.ts:410-436`) `[Observed]`
- Automated reminders & quiet hours (`src/components/common/reminders/ReminderEngineWorkspace.tsx`) `[Observed]`
- Multi-branch Group BI & goals (`src/components/common/bi/BiAnalyticsWorkspace.tsx`, `src/components/common/workspace/`) `[Observed]`
- Global enterprise search (`src/utils/search/`) & Auto-ID QR/USB HID/WebNFC scan bus (`src/utils/categoryCapabilities.ts:38-218`) `[Observed]`
- Immutable history & undo engine (`src/components/common/history/VerticalHistoryScaffold.tsx`, `src/services/undoEngine.ts`) `[Observed]`

### B. Verified Cross-Category Gaps & Unused Backend Foundations `[Observed]`

1. **English-only Offline Banner & Hidden Sync Queue:** `src/components/common/OfflineRetryBanner.tsx` (lines 58–82) hardcodes English strings (`"Offline Mode active"`, `"Cloud Sync Delayed"`, `"Retry Now"`). `src/components/layout/TopBar.tsx` contains no reference to `offlineQueue`, `pendingCount`, or `syncStatus`. `[Observed]`
2. **Zero UI for Data Import & Rollback:** `src/lib/supabase/services/importService.ts`, `src/config/featureFlags.ts:43-44` (`import_column_mappings`, `import_jobs`), `src/lib/supabase/offlineQueue.ts:276-277`, and RPC `mark_import_job_rolled_back` (`src/config/featureFlags.ts:175`) are provisioned and synced in `src/services/store.ts:10185-10187`, yet **zero import wizard UI exists in `src/components`**. `[Observed]`
3. **Privacy Consent & DSAR Backend Without UI:** `src/lib/supabase/services/securityService.ts:203-204,436-490` and `src/config/featureFlags.ts:47-48,177` implement `data_protection_consents`, `data_subject_requests`, and `process_data_subject_request`. However, `src/components/common/security/SecuritySecondaryTabs.tsx:30` restricts `SecuritySecondarySubTab` strictly to `'auth_policy'`. `[Observed]`
4. **Orphaned Governance & Maker-Checker Surface (Plus Unexposed Platform Tables):** `src/components/common/platform/PlatformGovernanceWorkspace.tsx` renders approval rules, pending requests (sliced to `.slice(0, 5)` at line 295), and legal-hold attachments (`.slice(0, 6)` at line 354), yet is **unmounted** outside tests (`src/atrium/__tests__/settingsPlanAndPlatformTab.test.tsx:257` intentionally asserts `SettingsScreen.tsx` excludes it). Additionally, `platform_custom_fields`, `platform_print_templates`, `platform_api_keys`, and `platform_webhooks` exist in `src/lib/supabase/services/platformGovernanceService.ts:300-303,460-574` with no unified management workspace. `[Observed]`
5. **Fragmented Client Self-Service & Manual WhatsApp Dispatch:** `src/components/common/reminders/ReminderEngineWorkspace.tsx:949` states automated multi-tab WhatsApp bulk sending is disabled and requires manual tap-to-send per client. Public-facing verification (`PublicVerifyScreen.tsx`) and storefront forms (`website/`) exist separately, with no single authenticated/tokenized **Client Portal** uniting quotes/devis, signatures, invoice PDFs, tracking, and loyalty across all 16 categories. `[Observed]`
6. **Digital Payment Rails & Automated Bank Reconciliation Gaps:** `cib_edahabia` appears only as a static payment option label in `src/components/screens/venue/VenueBookingsView.tsx:2067` — there is **no Chargily Pay / SATIM online payment-link integration** anywhere in `src/`. `src/components/common/accounting/ScfSecondaryTabs.tsx:765-850` supports manual checkbox reconciliation only, with no bank statement CSV import or auto-matching. `[Observed]`

### C. External Market & Regulatory Benchmarks `[Benchmarked]`

- **Multi-vertical ERP SMB pain points (Odoo, Zoho, ERPNext):**
  - *Data import:* Rigid formatting, cryptic validation errors, and missing relational mapping are top onboarding complaints ([Odoo vs ERPNext vs Zoho overview](https://operionss.com), [Odoo gating analysis](https://unifyxperts.com)). `[Benchmarked]`
  - *Approvals:* Odoo locks multi-step conditional approvals behind Enterprise; ERPNext's visual workflow builder is praised; Zoho fragments cross-app approvals ([Octura Solutions](https://octurasolutions.com), [Operionss](https://operionss.com)). `[Benchmarked]`
  - *Client portals:* Zoho fragments portals across sub-apps, whereas Odoo/ERPNext provide unified customer/supplier hubs for quotes, invoices, and orders ([Operionss](https://operionss.com)). `[Benchmarked]`
  - *Offline sync:* Across Odoo, Zoho, and ERPNext, reliable offline transactional sync beyond basic retail POS remains a major unresolved SMB complaint ([Nonari ERPNext analysis](https://nonari.io)). `[Benchmarked]`
- **Algeria regulatory & payment rails:**
  - *Law 18-07 (amended by Law 25-11) & ANPDP enforcement:* Businesses storing customer names, phones, addresses, or transaction logs must capture **express, unbundled consent** (no pre-ticked opt-ins), support **DSAR** (access, rectification, objection/deletion with legal retention exceptions for tax/accounting invoices), enforce RBAC/audit logs, and manage retention limits ([DLA Piper Data Protection](https://dlapiperdataprotection.com), [Gide Legal Brief](https://gide.com), [Novatix DZ](https://novatix-dz.com), [ProfitPilot DZ](https://profitpilot.dz)). `[Benchmarked]`
  - *CIB & Edahabia online payments:* Local digital checkout runs on **CIB** (SATIM) and **Edahabia** (*Algérie Poste*), commonly integrated via API gateways like **Chargily Pay**; ERPs should tokenize payments and never store raw card numbers/CVVs ([Chargily Pay](https://chargily.com), [Azger Labs](https://azgerlabs.com)). `[Benchmarked]`

### D. Key Unverified Assumptions `[Hypothesis]`

1. `[Hypothesis]` At least 40% of new Atrium tenants abandon setup because they cannot bulk-import existing client/product Excel files on Day 1.
2. `[Hypothesis]` Tenants across at least 6 verticals experience weekly intermittent connectivity where a visible pending-sync counter reduces duplicate re-entry.
3. `[Hypothesis]` B2B, clinic, legal, and education tenants will adopt a unified Client Portal magic link to cut manual WhatsApp follow-up volume by ≥25%.
4. `[Hypothesis]` Algerian SMEs are willing to absorb gateway transaction fees (CIB/Edahabia) for remote invoice settlement links rather than continuing cash/CCP/cheque-only collection.

---

## Stage 3 — Align & Prioritize *(Door Type + Kano + RICE + HEART/GSM)*

Scores computed deterministically via `node researching-app-features/scripts/score-rice.mjs`. Reach is normalized across **1,600 active multi-vertical tenant workspaces/quarter** *(illustrative scale — calibrate against live Supabase tenant count before roadmap lock `[Hypothesis]`)*.

| Rank | Shared Cross-Category Feature | Door Type | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Adjusted RICE | Verdict |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Localized Offline Sync Queue & Conflict Recovery Center** *(FR/AR/EN + RTL, pending write counter, dead-letter retry)* | Type 2 | Must-Be | 1,600 | 2 | 90% | 0.50 | 0.25 | **5,759.75** | **`SHIP`** |
| **2** | **Cross-Category Bulk Data Migration & Rollback Wizard** *(wires existing `importService`, CSV/XLSX mapping, dry-run validation, 1-click rollback)* | Type 2 | Must-Be | 1,600 | 3 | 85% | 1.50 | 0.50 | **2,719.50** | **`SHIP`** |
| **3** | **Law 18-07 / 25-11 Privacy, Consent & DSAR Workspace** *(wires existing `data_protection_consents` & `data_subject_requests`, retention-aware anonymization)* | Type 1 | Must-Be | 1,400 | 2 | 80% | 1.00 | 0.50 | **2,239.50** | **`SHIP`** |
| **4** | **Unified Approvals & Maker-Checker Inbox** *(mounts `PlatformGovernanceWorkspace` in a dedicated non-Settings Action Center + TopBar badge + custom fields/webhooks tabs)* | Type 2 | Performance | 1,200 | 2 | 80% | 1.00 | 0.50 | **1,919.50** | **`SHIP`** |
| **5** | **Unified Self-Service Client Portal & Signed Magic Links** *(single client view: quotes/devis, BAT/consent e-sign, live tracking, PDF invoices, loyalty balance)* | Type 1 | Delighter | 1,300 | 3 | 55% | 3.00 | 1.50 | **713.50** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **6** | **Unified CIB / Edahabia Payment Links & Bank CSV Auto-Reconciliation** *(Chargily Pay/SATIM links on invoices + CSV matching in SCF reconciliation)* | Type 1 | Performance | 1,100 | 2 | 50% | 2.50 | 2.00 | **438.00** | **`TEST FIRST`** *(Conf < 60% cap)* |

### PR/FAQ Lite *(Top Type 1 Bet: Law 18-07 Consent & DSAR + Client Portal)*

- **Launch Headline (Draft):** *One-Click Compliance & Client Self-Service Across Every Atrium Sector.*
- **Customer Problem & Solution:** Business owners across all 16 verticals currently juggle legal data requests, invoice approvals, and client signatures across paper, spreadsheets, and WhatsApp. Atrium unifies explicit consent tracking, tax-safe DSAR handling, and secure client links inside every existing category without extra plugins or separate apps.
- **Draft Customer Quote:** `[Draft — Not Real User Quote]` *"When a client asked us to delete their phone number while keeping their 2025 tax invoices for our accountant, we used to panic. Now Atrium locks the fiscal record and anonymizes the marketing profile in one click."*
- **External FAQ:**
  - *Does deleting a client break my DGI/SCF invoices?* No — fiscal ledger rows remain legally retained and pseudonymized while active contact/marketing data is scrubbed `[Observed]` *(legal-hold & SCF lock architecture exists in `featureFlags.ts`)* `[Benchmarked]` *(Law 18-07 retention override)*.
  - *Do clients need to create a password to use the Client Portal?* No — signed expiring magic links tied to phone/email OTP `[Hypothesis]`.
  - *Will online CIB/Edahabia payments store card numbers in Atrium?* Never — only tokenized transaction status/reference IDs from a certified gateway `[Benchmarked]`.
- **Internal FAQ:**
  - *Dependencies?* Supabase RPCs `process_data_subject_request` and `decide_platform_approval` already exist `[Observed]`; Chargily/SATIM merchant keys require server-side proxy env vars `[Inferred]`.
  - *Primary legal risk?* Cross-border transfer disclosures under Law 18-07 Art. 44–45 `[Benchmarked]` must be clearly documented in Settings.
  - *Alternatives rejected?* Per-category custom import/portal screens — rejected due to 16× maintenance cost vs. Atrium's shared schema bridge.
  - *Success criteria?* See HEART/GSM metrics below.

### HEART + GSM Metrics & Mandatory Guardrail Pairs

| Feature Cluster | HEART Dim. | Goal | Signal | Primary Metric | Guardrail Metric & Stop Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Offline Queue + Import Wizard | **Task Success & Adoption** | First-day setup & unstable-network continuity without support | Completed first CSV import or synced offline queue batch | % new tenants importing ≥10 records within Day 7 *(target: ≥35% [Hypothesis])* · Failed offline retry rate `<2%` | Data-loss / duplicate record incidents = **0**; rollback error rate `<1%`; p95 import preview `<3s` |
| Law 18-07 DSAR + Approvals Inbox | **Task Success & Happiness** | Resolve exceptions & privacy requests cleanly under audit rules | Approval decision time & DSAR completion without manual DB edits | Median pending approval turnaround `<24h` · 100% DSARs logged with retention check | Unauthorized cross-role approval bypass = **0**; support tickets on locked fiscal records `<2%` |
| Client Portal & Payment Links | **Engagement & Task Success** | Cut manual WhatsApp/phone chasing for quotes, signatures, and payments | Client opens link & completes action (sign/confirm/pay) | % sent magic links acted on within 72h *(baseline N/A — target ≥30% [Hypothesis])* | Payment webhook mismatch/double-charge = **0**; accidental spam/unconsented send reports `<0.5%` |

---

## Stage 4 — Concept & Craft *(Single DRI: Principal Platform Product Lead)*

### Three Distinct Scope Tiers

| Tier | Scope | Upside | Effort | Technical Feasibility | Guardrail Risk |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Minimal** | Localize `OfflineRetryBanner.tsx` (FR/AR/EN + RTL) + mount `PlatformGovernanceWorkspace.tsx` in a lightweight Approvals drawer triggered from `TopBar.tsx` + add Consent/DSAR tab to `SecurityRbacWorkspace.tsx` | Immediate trust, compliance, and RTL parity with near-zero regression risk | ~1.5 pm | **Very High** *(reuses existing components & RPCs)* | **Low** — keeps `SettingsScreen.tsx` uncluttered (respects `settingsPlanAndPlatformTab.test.tsx:257`) |
| **Recommended** | **Minimal** + **Shared CSV/XLSX Import & Rollback Wizard** (`importService.ts` + column mapper for CRM Parties, Catalog/Stock, and Category Entities) + **Unified Sync Queue Drawer** in `TopBar.tsx` | Solves Day-1 onboarding friction and offline anxiety across all 16 verticals while finishing already-built backend services | ~3.0 pm | **High** *(all Supabase tables & RPCs already exist)* | **Low–Med** — dry-run preview & `mark_import_job_rolled_back` prevent bad data corruption |
| **Bold** | **Recommended** + **Unified Client Portal Magic Links** + **Chargily Pay (CIB/Edahabia) Invoice Links & Bank CSV Auto-Reconciliation** | Differentiating all-in-one operating system across Algeria; slashes manual WhatsApp & payment collection effort | ~8.5 pm | **Medium** *(requires external gateway webhooks, rate-limiting, Law 18-07 portal audit)* | **High** — payment settlement disputes, cross-border legal review, token leakage risk |

### Recommended Tier Spec *(Key Surface, Copy & States)*

- **TopBar Sync & Approvals Cluster:** Two quiet icon controls (no telemetry noise when idle):
  1. *Sync indicator* appears **only** when offline, timed out, or `pendingWrites > 0`, opening a compact RTL-safe popover listing queued items (`Retry All`, `Discard Local Draft` with confirm).
  2. *Approvals badge* appears **only** when `pendingApprovalRequests > 0` for roles with approval rights, opening the dedicated `ApprovalsDrawer` (never added back inside `SettingsScreen.tsx`, preserving existing test contract).
- **Bulk Import Wizard (Shared Modal, Accessible from Clients, Catalog/Stock & Directory across all 16 categories):**
  - 4 steps: `Upload CSV/XLSX` → `Smart Column Mapping` (remembers mappings in `import_column_mappings`) → `Dry-Run Validation Preview` (shows valid vs. duplicate vs. error rows; downloads error CSV) → `Commit & Rollback Receipt` (persists `import_jobs` row with 1-click undo/rollback).
  - Tri-lingual copy *(EN / FR / AR)* respecting `dir={isRtl ? 'rtl' : 'ltr'}` and existing CSS variables (`--panel`, `--card`, `--ink`, `--muted`, `--pri`, `--warn-bg`, `--danger-bg`).
- **Privacy & DSAR Sub-Tab (`SecuritySecondaryTabs.tsx`):**
  - Extends `SecuritySecondarySubTab` from `'auth_policy'` to `'auth_policy' | 'privacy_dsar'`.
  - Lists active `data_protection_consents` (explicit, unbundled channel toggles: transactional vs. marketing) and `data_subject_requests` (Access JSON/CSV export, Rectify, Anonymize-with-Fiscal-Hold).

---

## Stage 5 — Validate & Pretotype *(Validation Status: NOT RUN YET)*

> **Integrity Notice:** No real user interviews, fake-door clicks, or usability sessions have been executed yet. All pass/fail criteria below are **pre-registered thresholds**, not completed results.

### A. XYZ Hypotheses & Lightest Pretotypes

- **XYZ Hypothesis 1 (Client Portal Magic Links — Riskiest `[Hypothesis]`):** *At least **30%** of active B2B, clinic, legal, and education tenants who see a "Send Client Portal Link" preview button will click to activate/request it within **14 days**.*
  - *Pretotype:* Fake-door / painted-door secondary button inside `UnifiedInvoicePrintModal.tsx` and `SendEmailSidePanel.tsx` opening an honest early-access waitlist note (zero dark patterns, clear "In early preview" copy).
- **XYZ Hypothesis 2 (CIB / Edahabia Payment Links):** *At least **25%** of tenants issuing ≥5 invoices/week will opt into receiving merchant-setup details for CIB/Edahabia online payment links within **21 days**.*
  - *Pretotype:* Concierge pilot with 5–8 Algerian merchants using existing invoice PDFs + manual Chargily payment links tracked in a shared sheet before building automated webhook reconciliation.
- **XYZ Hypothesis 3 (Import Wizard Usability):** *At least **80%** of first-time testers successfully map, validate, and roll back a 50-row messy client spreadsheet in under **4 minutes** without help.*
  - *Pretotype:* Interactive clickable prototype or staging build tested with 5–6 real SME operators spanning retail, clinic, and trading.

### B. Non-Leading NN/g Usability Task Script *(5–8 Participants Across Verticals)*

1. *"Imagine you are moving your customer list from an Excel file into Atrium for the first time. Show me how you would bring these 50 contacts in and verify none are duplicated."* *(Observe confusion on column mapping, phone normalization `+213`, and dry-run warnings.)*
2. *"A customer asks you to remove their personal phone number from your system, even though they bought from you twice last year. How would you handle that here?"* *(Check comprehension of legal retention vs. marketing deletion.)*
3. *"The internet just dropped while your cashier recorded three entries. Show me how you would check whether those entries are safe."* *(Measure time to locate Sync Queue and interpret FR/AR/RTL copy.)*

### C. Pass/Fail Thresholds & Rainbow Synthesis Format

- **Pass:** `>= 80%` task completion without hints, **SEQ ≥ 5.5/7**, **SUS ≥ 75/100** (score via `node researching-app-features/scripts/calc-sus.mjs`).
- **Rainbow Synthesis Matrix** *(populate once real sessions run — currently empty)*:

| Observation / Friction Theme | P1 (Retail) | P2 (Clinic) | P3 (Trading) | P4 (Salon) | P5 (Edu) | Action |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Column auto-mapping missed FR/AR header synonyms | — | — | — | — | — | *Pending sessions* |
| Offline queue retry vs. discard anxiety | — | — | — | — | — | *Pending sessions* |
| Confusion on DSAR anonymization vs. delete | — | — | — | — | — | *Pending sessions* |

---

## Stage 6 — Execute & Roll Out

### Thin Vertical Slice

1. **Slice 1 (Week 1 — Type 2):** Localize `OfflineRetryBanner.tsx` (EN/FR/AR + RTL) + add live pending-count badge/popover in `TopBar.tsx`.
2. **Slice 2 (Week 2 — Type 2):** Mount `PlatformGovernanceWorkspace.tsx` inside a dedicated TopBar/Sidebar Approvals Drawer (leaving `SettingsScreen.tsx` untouched to respect existing unit test) and lift the `.slice(0, 5)` queue cap with pagination.
3. **Slice 3 (Weeks 3–4 — Type 2/1):** Ship shared CSV/XLSX Import Wizard (`importService.ts`) for CRM Parties first, then reuse schema descriptors for Catalog/Stock and Category entities.
4. **Slice 4 (Weeks 4–5 — Type 1):** Expose `privacy_dsar` tab inside `SecuritySecondaryTabs.tsx` wired to existing `data_protection_consents` and `data_subject_requests` RPCs.

### Complete 8-State Matrix *(Required Before Release)*

| State | Offline Queue & Banner | Bulk Import Wizard | Approvals Drawer | Privacy & DSAR Tab |
| :--- | :--- | :--- | :--- | :--- |
| **`loading`** | Subtle spinner icon beside queued count; no layout shift | Skeleton table during CSV parse/dry-run validation | Skeleton rows inside drawer | Skeleton consent/DSAR list |
| **`empty`** | Hidden when online & `pendingWrites === 0` | Clear drag-drop prompt + downloadable FR/AR/EN template CSV | *"All caught up — no pending approvals"* | *"No privacy requests logged"* + quick consent guide |
| **`onboarding`** | Tooltip explaining auto-sync when reconnected | 1-line inline step indicator (`Upload → Map → Check → Import`) | Empty rule CTA to create first Maker-Checker threshold | Brief plain-language Law 18-07 retention note |
| **`offline`** | Amber localized alert + exact cached timestamp & queued count | Disable commit button cleanly; allow local template download | Read-only cached queue; block irreversible approve/reject | Queue read-only; block irreversible anonymization |
| **`error`** | Inline per-mutation error reason + `Retry` button | Downloadable CSV of rejected rows with line-level reasons | Toast warning with exact `reasonCode` from server | Server error banner; never fake completion |
| **`permission-denied`** | Read-only viewer sees sync state without discard action | Hidden/disabled for non-admin/auditor roles | Hide Approve/Reject; show *Request Access* state | Visible only to Owner/DPO/Admin roles |
| **`destructive-confirm`** | Confirm modal before discarding unsynced local writes | Confirm before rolling back an entire import job | Confirm before rejecting high-value payment/payroll request | Two-step confirm stating fiscal records remain legally locked |
| **`undo`** | Retain discarded payload copy in session toast (`Undo` 8s) | Post-import `Rollback Job` button using `mark_import_job_rolled_back` | Log reversal entry via audit ledger *(no silent erase)* | Immutable consent history (revoke adds timestamped event, never deletes) |

### Progressive Rollout & Kill Switch

- **Internal Funnel:** `Fishfood` (internal seed workspaces across all 16 categories) → `Teamfood` (FR + AR RTL QA pass) → `Dogfood` (2–3 pilot Algerian businesses with unstable 3G/4G connections).
- **Canary Flags:** Gate behind existing `isCanaryTenantAllowed(accountId)` in `src/config/featureFlags.ts:382-393` with dedicated env switches (`VITE_ATRIUM_ENABLE_IMPORT_WIZARD`, `VITE_ATRIUM_ENABLE_APPROVALS_DRAWER`, `VITE_ATRIUM_ENABLE_PRIVACY_DSAR`). Rollout ramp: `10% → 25% → 50% → 100%`.
- **Rollback Trigger Threshold (Instant Kill Switch):** Trigger immediate flag-off if **any** of the following occur: (a) **≥1** confirmed cross-tenant or fiscal-record corruption event, (b) import rollback failure rate **`>1%`**, (c) offline sync duplicate-write rate **`>0.5%`**, or (d) p95 TopBar render regression **`>50ms`**.

---

## Stage 7 — Measure & Lifecycle

- **A/B Integrity & Experiment Guardrails** *(for Type 1 Client Portal & Payment Links once promoted from Pretotype)*:
  - **MDE:** Size pilot cohorts for a Minimum Detectable Effect of **+8 pp** in Day-7 activation or invoice-paid-within-72h rate (`α = 0.05`, `80%` power).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed <A>,<B>` before reading any lift; halt immediately if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Evaluate over **at least 2 full weekly cycles** (accounting for Algeria's Sun–Thu / Sat–Thu workweeks already encoded in `src/utils/categoryContextRegistry.ts:120-139`).
  - **Twyman's Law:** Treat any sudden >40% spike or drop as a tracking/redirect bug until audited.
  - **Global Holdout (Type 1):** Retain a 5% holdout on Client Portal magic links for 30 days to verify net reduction in manual support/WhatsApp volume.
- **Post-Launch PMF Follow-Up:** Trigger a lightweight single-question Sean Ellis survey (*"How disappointed would you be if you could no longer use [Import / Portal]?"*) 30 days after activation on major bets (benchmark: `>= 40%` *"very disappointed"*).
- **Sunset / Deprecation Criteria:**
  - Retire manual Click-to-WhatsApp checklist *only if* >70% of eligible tenants adopt an automated verified messaging channel and opt-out rates remain `<1%` *(keep fallback available for non-API tenants)*.
  - Archive any Client Portal vertical widget showing `<3%` 60-day adoption after two UX iterations.
- **Final Mapped Decision:**
  - **`SHIP`:** Localized Offline Sync Queue, Bulk CSV/XLSX Import & Rollback Wizard, Law 18-07 Privacy/Consent/DSAR Tab, Dedicated Approvals & Maker-Checker Drawer.
  - **`TEST FIRST`:** Unified Self-Service Client Portal Magic Links, CIB/Edahabia Online Payment Links & Bank CSV Auto-Reconciliation.
