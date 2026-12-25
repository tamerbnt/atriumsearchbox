# Executive Feature Research Report (Wave 3) — Shared Cross-Category Capabilities

**Verdict:** `TEST FIRST` *(Portfolio: **4 `SHIP`** grounded in `[Observed]` repo gaps + **2 `TEST FIRST`** Type 1 bets capped below 60% confidence)*
**Door Type:** Type 1 / Type 2 (Mixed — 4 Type 2 reversible UI/workflow slices + 2 Type 1 HR/AI extraction bets)
**DRI Role:** Principal Platform Product Lead
**Active Context Flags:** `codebase-audit | web-saas` *(FR / AR / EN + RTL across desktop & PWA)*
**Target Scope:** Shared platform capabilities across **all 16 Atrium categories** — strictly **non-overlapping** with Wave 1 *(Offline Sync Queue, Bulk Import Wizard, Law 18-07 Privacy/DSAR, Approvals Drawer, Client Portal Magic Links, CIB/Edahabia & Bank CSV Reconciliation)* and Wave 2 *(Saved Views, Quick-Create Launcher, Web Push & Filters, Recurring Invoices, Accountant ZIP/Digests, Custom Fields/API/Webhooks)*.
**Already Confirmed Present (Excluded):** Multi-currency `fxRate` entry exists in `src/components/common/invoicing/UnifiedInvoiceComposerModal.tsx:63,115,633` and `src/components/common/accounting/ScfManualEntryModal.tsx:60,95`; basic `on_leave` status toggle exists in `src/components/common/staff/StandardStaffScreen.tsx:105,490` `[Observed]`.
**Evidence Gap Notice:** No live telemetry, churn logs, or customer interview transcripts were supplied. Unverified demand/adoption claims are tagged `[Hypothesis]` and linked to the Stage 5 Validation Test Kit.

---

## Stage 1 — Diagnosis *(Non-Solution Problem Statement)*

**Core Problem Statement** *(zero UI or feature names)*:
Small and mid-sized business owners and staff across all 16 Atrium sectors face preventable operational risk and administrative rework when accidentally removed records cannot be recovered self-service, departing employees or shared devices retain live access indefinitely, client balance disputes lack a clear chronological running ledger, moving funds between physical cash and bank/CCP accounts requires manual double-entry accounting knowledge, statutory annual leave balances and shift handovers live off-system, and paper supplier receipts must be retyped line by line `[Inferred]` *(from `[Observed]` repo gaps and `[Benchmarked]` Algerian labor & SMB ERP standards)*. The root cause is that Atrium models underlying soft-deletes, ledger accounts, and staff statuses cleanly, yet lacks everyday owner-friendly workflows on top `[Observed]`. The cost is data-recovery support burden, multi-branch security exposure, slower collections, accounting miscoding, HR compliance friction, and slow expense entry `[Inferred]`.

### NN/g Heuristic Baseline Audit *(0–4 Severity)*

| # | Heuristic | Observed Gap Across All 16 Categories | Severity (0–4) | Tag |
| :--- | :--- | :--- | :---: | :--- |
| 1 | User control & freedom | Entities carry `deletedAt` soft-delete timestamps across the schema, yet `src/components` has zero `onRestore` / `isTrash` / `showDeleted` recovery UI | **3** | `[Observed]` |
| 2 | Error prevention (Security) | `SecuritySecondaryTabs.tsx` covers idle PIN lock and owner 2FA (`auth_policy`), with zero active-session / device revocation UI | **3** | `[Observed]` |
| 3 | Visibility of system status | `Customer360Panel.tsx` and `UnifiedPaymentsLedgerPanel.tsx` lack a chronological Statement of Account (`Relevé de Compte`) and AR aging buckets (`0–30 / 31–60 / 61–90 / 90+`) | **3** | `[Observed]` |
| 4 | Match between system & real world | `ScfManualEntryModal.tsx` requires raw debit/credit journal codes; no guided internal `Caisse ↔ Banque ↔ CCP` transfer workflow exists | **2** | `[Observed]` |
| 5 | Match between system & real world | `StandardStaffScreen.tsx` toggles `on_leave` manually with no leave request calendar, Law 90-11 2.5-day/month accrual, or shift handover log | **2** | `[Observed]` |
| 6 | Flexibility & efficiency of use | `@google/genai` is installed in `package.json:21` yet unused; no camera/PDF receipt extraction exists to pre-fill draft expenses | **2** | `[Observed]` |

---

## Stage 2 — Research & Evidence

### A. Verified Codebase Observations `[Observed]`

1. **Zero Soft-Delete Recycle Bin / Recovery UI:** Tables and store selectors filter `!item.deletedAt` (e.g., `src/components/screens/SettingsScreen.tsx:308,452`), yet `grep` across `src/components` found **zero** `onRestore`, `isTrash`, or `showDeleted` views. Accidentally deleted clients, products, tasks, or draft docs require direct database intervention to restore. `[Observed]`
2. **Zero Active Sessions / Device Revocation UI:** `grep` across `src/` for `active_session|revoke_session|device_list|trusted_device` returned **zero matches**. `SecuritySecondaryTabs.tsx:30` only exposes `'auth_policy'` (idle lock & 2FA). Multi-branch owners running kiosks and shared tablets cannot view or force-sign-out active sessions remotely. `[Observed]`
3. **No Shared Statement of Account (`Relevé de Compte`) or AR Aging Buckets:** `grep` across `src/components/common/accounting`, `invoicing`, and `crm` returned **zero** `statement_of_account`, `relevé de compte`, `balance_agee`, `aging`, or `échéancier` components. `UnifiedPaymentsLedgerPanel.tsx:50` displays only `payments.slice(0, 12)` without running invoice-minus-payment balances or overdue buckets. `[Observed]`
4. **No Guided Treasury Transfer (`Caisse ↔ Banque ↔ CCP`):** `grep` across `accounting`, `invoicing`, and `crm` returned **zero** `treasury`, `virement_interne`, `caisse_to_bank`, or `transfer_account` flows. Everyday owners depositing daily cash into BNA/BEA/CCP must either avoid recording it or manually enter SCF accounts (`53`, `512`, `517`) in `ScfManualEntryModal.tsx`. `[Observed]`
5. **No Leave Request, Law 90-11 Balance Accrual, or Shift Handover Log:** `src/components/common/staff/StandardStaffScreen.tsx` and `StaffAttendanceSubView.tsx` only filter and toggle `on_leave` / `vacation` status (`handleBulkStatusChange('on_leave')`). No leave request dates, paid-leave balance accrual, or shift-change handover note log exists in `src/components/common/staff/`. `[Observed]`
6. **Unused `@google/genai` Dependency — Zero Receipt/Invoice Scanning:** `package.json:21` includes `"@google/genai": "^2.4.0"`, yet `grep` across `src/` found **zero imports** of `@google/genai` and zero `receipt.*ocr` / `invoice.*ocr` flows. `UniversalCameraScannerModal.tsx` currently handles QR/barcode scanning only. `[Observed]`

### B. External Regulatory & Market Benchmarks `[Benchmarked]`

- **Algeria Labor Law No. 90-11 (Annual Paid Leave):** Employees accrue paid leave at **2.5 calendar days per month worked** (max **30 days/year**; reference period **July 1 – June 30**), with extra statutory days for certain southern wilayas and arduous work, and encashment generally prohibited while active ([Teamed Global](https://teamed.global), [CERIST DZ](https://cerist.dz), [Vacation Tracker](https://vacationtracker.io), [Redii](https://redii.co)). `[Benchmarked]`
- **SMB ERP Financial, Recovery & Security Standards:**
  - *Customer Statement of Account & Aging Buckets:* Standard across SMB ERPs (`Current`, `1–30`, `31–60`, `61–90`, `90+` days) to reconcile open invoices, payments, credit notes, and running balances ([SAP Documentation](https://sap.com)). `[Benchmarked]`
  - *Recycle Bin (Soft-Delete Recovery):* Protects master data and draft documents without breaking relational integrity or audit trails (standard SMB ERP practice). `[Benchmarked]`
  - *Session Revocation:* Essential when staff leave abruptly or shared devices are compromised, terminating active JWT/server session identifiers immediately. `[Benchmarked]`

### C. Unverified Assumptions `[Hypothesis]`

1. `[Hypothesis]` Accidental soft-deletes of clients, products, or draft records drive recurring admin anxiety across multi-staff retail, salon, garage, and trading workspaces.
2. `[Hypothesis]` Multi-branch owners want a 1-click printable/WhatsApp-ready `Relevé de Compte` to settle disputed partial payments faster.
3. `[Hypothesis]` Guided `Caisse ↔ Banque ↔ CCP` transfers will double the share of non-accountant owners who keep their cash/bank balances accurate inside Atrium.
4. `[Hypothesis]` Algerian SMEs with ≥5 salaried staff will adopt automated Law 90-11 leave-balance tracking if it feeds directly into payroll absence lines.
5. `[Hypothesis]` Camera receipt extraction only earns adoption if review/correction takes `<10 seconds` and works reliably on crumpled thermal/Arabic-French receipts.

---

## Stage 3 — Align & Prioritize *(Door Type + Kano + RICE + HEART/GSM)*

Scores computed deterministically via `node researching-app-features/scripts/score-rice.mjs`. Reach is normalized across **1,600 active multi-vertical tenant workspaces/quarter** *(illustrative scale — calibrate with live tenant count `[Hypothesis]`)*.

| Rank | Wave 3 Shared Cross-Category Feature | Door Type | Kano | Reach | Impact | Conf. | Effort (pm) | Risk | Adjusted RICE | Verdict |
| :---: | :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | **Global Trash / Soft-Delete Recycle Bin & Recovery Center** *(unified restore/purge view across all `deletedAt` entities)* | Type 2 | Must-Be | 1,600 | 2 | 85% | 0.75 | 0.25 | **3,626.42** | **`SHIP`** |
| **2** | **Unified Statement of Account (`Relevé de Compte`) & AR Aging View** *(running balance + `0–30 / 31–60 / 61–90 / 90+` buckets + PDF/share)* | Type 2 | Performance | 1,500 | 2 | 80% | 1.00 | 0.25 | **2,399.75** | **`SHIP`** |
| **3** | **Active Sessions, Device Management & Remote Sign-Out** *(device/IP/last-active list + 1-click revoke in Security)* | Type 2 | Must-Be | 1,400 | 3 | 80% | 1.50 | 0.50 | **2,239.50** | **`SHIP`** |
| **4** | **Guided Treasury Transfer (`Caisse ↔ Banque ↔ CCP`)** *(2-click internal movement auto-posting SCF `53 / 512 / 517`)* | Type 2 | Performance | 1,300 | 2 | 75% | 1.00 | 0.50 | **1,949.50** | **`SHIP`** |
| **5** | **Staff Leave Requests, Law 90-11 Accrual & Shift Handover Log** *(2.5d/mo balance + July–June reference year + shift notes)* | Type 1 | Performance | 1,200 | 2 | 55% | 2.00 | 1.00 | **659.00** | **`TEST FIRST`** *(Conf < 60% cap)* |
| **6** | **Camera Receipt / Supplier Invoice Extraction (Draft Expense)** *(server-side Gemini vision proxy pre-filling NIF, vendor, HT/TVA/TTC)* | Type 1 | Delighter | 1,200 | 2 | 50% | 2.00 | 1.50 | **598.50** | **`TEST FIRST`** *(Conf < 60% cap)* |

### PR/FAQ Lite *(Type 1 Bet: Law 90-11 Leave Balances & Shift Handover)*

- **Launch Headline (Draft):** *Know Who’s In, Who’s Covered, and Every Accrued Leave Day Across Every Branch.*
- **Customer Problem & Solution:** Across clinics, salons, shops, construction sites, and offices, owners currently track employee leave balances on paper or spreadsheets and pass shift notes verbally. Atrium adds a shared leave-request calendar anchored to Algeria's Law 90-11 (2.5 days/month, July 1–June 30 cycle, configurable southern-wilaya bonus) plus a 30-second shift handover note attached to attendance.
- **Draft Customer Quote:** `[Draft — Not Real User Quote]` *"I no longer have to argue over how many paid days an employee has left or guess what happened during the morning shift."*
- **External FAQ:**
  - *Does this replace my formal payroll software?* No — it feeds verified unpaid/paid leave days straight into Atrium's existing `StaffPayrollSubView` `[Observed]`.
  - *Can we configure southern-wilaya +10 extra days?* Yes — per-branch bonus override `[Benchmarked]`.
- **Internal FAQ:**
  - *Dependencies?* Reuses `StandardStaffScreen.tsx`, `StaffAttendanceSubView.tsx`, and `algerianPayroll.ts` `[Observed]`.
  - *Legal risk?* Must clearly state labor-law calculations are aids subject to employer/HR verification `[Benchmarked]`.
  - *Rejected alternative?* Full enterprise HRIS (recruiting/OKRs) — out of scope and clutters SMB navigation.

### HEART + GSM Metrics & Mandatory Guardrail Pairs

| Feature Cluster | HEART Dim. | Goal | Signal | Primary Metric | Guardrail Metric & Stop Threshold |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Recycle Bin + Active Sessions | **Task Success & Happiness** | Safe self-service recovery & instant device control | Restored soft-deleted items & revoked stale sessions | % accidental deletes restored without support *(target: ≥90% [Hypothesis])* · Median time to revoke departing staff device `<60s` | Unauthorized restore/purge = **0**; permanent purge of legal-hold fiscal doc = **0** |
| Statement of Account + Treasury Transfer | **Task Success & Engagement** | Faster collections & accurate cash/bank reconciliation | Statements generated & internal transfers posted | % active B2B/credit tenants generating ≥1 monthly `Relevé` *(target: ≥35% [Hypothesis])* · Internal transfers posted cleanly without manual SCF edits | Unbalanced SCF entry count = **0**; wrong running balance dispute rate `<0.5%` |
| Leave Accrual + Receipt Capture | **Adoption & Task Success** | Cut paper HR/expense entry time | Approved leave requests & saved scanned receipts | Median receipt-to-draft-expense time `<20s` *(target [Hypothesis])* | OCR hallucinated TTC posted without human confirmation = **0**; payroll variance error `>0%` halts auto-sync |

---

## Stage 4 — Concept & Craft *(Single DRI: Principal Platform Product Lead)*

### Three Distinct Scope Tiers

| Tier | Scope | Upside | Effort | Technical Feasibility | Guardrail Risk |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Minimal** | **Recycle Bin** (restore-only for non-fiscal soft-deleted records) + **Customer `Relevé de Compte`** (printable running balance + aging buckets inside `Customer360Panel.tsx`) | High immediate peace of mind and faster client collection across all 16 verticals | ~1.75 pm | **Very High** *(reads existing `deletedAt` + `unified_documents` + `unified_payments`)* | **Low** — fiscal/legal-hold rows locked from hard purge |
| **Recommended** | **Minimal** + **Active Sessions & Remote Sign-Out** (`SecuritySecondaryTabs.tsx`) + **Guided Treasury Transfer (`Caisse ↔ Banque ↔ CCP`)** inside SCF/Finance | Closes major multi-branch security & daily cash-handling gaps without adding Settings clutter | ~4.25 pm | **High** *(Supabase Auth session table/server RPC + existing `post_scf_journal_entry`)* | **Low–Med** — ensure owners cannot accidentally lock out their only active session without confirm |
| **Bold** | **Recommended** + **Law 90-11 Leave Requests & Shift Handover Log** + **Camera Receipt / Supplier Invoice Extraction** (server-side `/api/*` Gemini proxy into draft expense with mandatory human review) | Turns Atrium into a modern back-office co-pilot for HR and expenses across Algeria | ~8.25 pm | **Medium** *(requires server-side API route for image vision + strict Law 90-11 edge-case rules)* | **Med–High** — API token cost, low-light thermal receipt misreads, privacy of scanned IDs/invoices |

### Recommended Tier Spec *(States, Copy & Layout)*

- **Recycle Bin (Sub-View inside `History` / `VerticalHistoryScaffold.tsx`):** Filter by entity type (`Client`, `Product`, `Task`, `Draft Doc`, `Staff`), `Deleted By`, and `Deleted Date`. Actions: `Restore` (1-click) and `Purge Permanently` (Owner-only, disabled if fiscal/legal-hold attached). FR/AR/EN + RTL.
- **Customer `Relevé de Compte` (Tab inside `Customer360Panel.tsx` & `TradingDirectoryView.tsx`):** Date-range picker + aging strip (`Current | 1–30d | 31–60d | 61–90d | 90+d`) + running balance table (`Opening → Debits → Credits → Closing`). Actions: `Print A4 PDF`, `Send Email`, `Open WhatsApp Summary`.
- **Active Sessions Panel (`SecuritySecondaryTabs.tsx`):** Displays `Device / Browser`, `Branch`, `Last Active`, `Current Session` badge, and `Sign Out` + `Sign Out All Other Devices`.
- **Treasury Transfer Modal (Accessible from Finance & SCF Workspace):** 4 fields: `From Account (Caisse / Bank / CCP)`, `To Account`, `Amount (DZD)`, `Reference / Slip #`. Previews the exact generated SCF double-entry (`512 ↔ 53 ↔ 517`) before posting.

---

## Stage 5 — Validate & Pretotype *(Validation Status: NOT RUN YET)*

> **Integrity Notice:** No real user interviews, OCR accuracy benchmarks, or pilot logs have been collected yet. All pass/fail criteria below are **pre-registered thresholds**.

### A. XYZ Hypotheses & Lightest Pretotypes

- **XYZ Hypothesis 1 (Receipt Extraction — Riskiest `[Hypothesis]`):** *At least **70%** of 30 real Algerian thermal/A4 supplier receipts scanned via staging camera prototype yield exact **TTC total & date** on the first pass without manual retyping.*
  - *Pretotype:* Internal server-proxy accuracy benchmark on 30 anonymized FR/AR Algerian receipts (thermal, faded, handwritten stamp) **before** exposing UI to tenants.
- **XYZ Hypothesis 2 (Law 90-11 Leave Management):** *At least **35%** of multi-staff tenants (`≥5` active staff) viewing a "Track 2.5d/mo Leave Balances" preview card request activation within **21 days**.*
  - *Pretotype:* Concierge spreadsheet template linked from `StaffAttendanceSubView.tsx` header to gauge real HR demand before building full approval calendars.
- **XYZ Hypothesis 3 (`Relevé de Compte` Clarity):** *At least **85%** of testers can identify a client's overdue `61–90 day` balance and export a statement in under **90 seconds**.*
  - *Pretotype:* Staging test with 5–6 wholesale, garage, clinic, and contractor owners.

### B. Non-Leading NN/g Usability Task Script *(5–8 Participants)*

1. *"A cashier accidentally deleted a regular customer profile five minutes ago. Show me how you would get it back without calling support."* *(Check Recycle Bin discovery inside History & confidence in Restore.)*
2. *"A former employee still has Atrium open on a phone at another branch. Show me how you would disconnect that device right now."* *(Verify Active Sessions clarity and confirm modal safety.)*
3. *"You just deposited 180,000 DZD of cash from today's register into your company bank account. Record that movement here."* *(Compare guided transfer comprehension vs. raw SCF debit/credit entry.)*

### C. Pass/Fail Thresholds & Rainbow Synthesis Matrix

- **Pass:** `>= 80%` unassisted completion, **SEQ ≥ 5.5/7**, **SUS ≥ 75/100** (`node researching-app-features/scripts/calc-sus.mjs`).
- **Rainbow Matrix** *(awaiting participant runs)*:

| Friction Theme | P1 (Trading) | P2 (Salon) | P3 (Garage) | P4 (BTP) | P5 (Clinic) | Action |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| Difficulty finding Recycle Bin inside History | — | — | — | — | — | *Pending sessions* |
| Confusion between permanent delete & legal hold | — | — | — | — | — | *Pending sessions* |
| Receipt OCR Arabic/French mixed-numeral accuracy | — | — | — | — | — | *Pending benchmark* |

---

## Stage 6 — Execute & Roll Out

### Thin Vertical Slice

1. **Slice 1 (Week 1 — Type 2):** Recycle Bin sub-view inside `VerticalHistoryScaffold.tsx` (`Restore` only for non-fiscal soft-deleted records; Owner-only permanent purge behind confirm).
2. **Slice 2 (Week 2 — Type 2):** Customer/Supplier `Relevé de Compte` + AR aging strip (`0–30 / 31–60 / 61–90 / 90+`) inside `Customer360Panel.tsx` + A4 print via `printEngine.ts`.
3. **Slice 3 (Weeks 3–4 — Type 2):** Active Sessions & Remote Sign-Out panel inside `SecuritySecondaryTabs.tsx`.
4. **Slice 4 (Week 4 — Type 2):** Guided `Caisse ↔ Banque ↔ CCP` Treasury Transfer modal auto-posting balanced SCF entries via `post_scf_journal_entry`.

### Complete 8-State Matrix *(Required Before Release)*

| State | Recycle Bin | Statement & AR Aging | Active Sessions | Treasury Transfer |
| :--- | :--- | :--- | :--- | :--- |
| **`loading`** | Skeleton rows during soft-delete query | Shimmer aging cards & ledger rows | Skeleton device list | Disabled submit while posting SCF |
| **`empty`** | *"Trash is empty — deleted items stay 30 days"* | *"Zero balance — no open invoices"* | Shows current session card cleanly | Prompts adding a cash/bank account if missing |
| **`onboarding`** | 1-line retention/legal-hold note | Inline legend explaining aging buckets | Explains *"Sign Out All Others"* safety | Preview shows exact SCF `53 / 512 / 517` mapping |
| **`offline`** | Read-only cached trash; disable restore/purge | Cached statement watermarked with sync time | Disable remote revoke (requires server) | Queue disallowed for final bank transfer (safe guard) |
| **`error`** | Show exact conflict reason if ID/name collides | Error banner with retry; never show `0 DZD` fallback | Toast warning if session revoke fails | Atomic rollback message; no half-posted entry |
| **`permission-denied`** | Hidden for non-admin/auditor roles | Respects finance/CRM view-only access | Owner/Admin only for other staff devices | Restricted to Finance/Owner roles |
| **`destructive-confirm`** | Two-step confirm for permanent purge | N/A (read/export) | Confirm before *"Sign Out All Other Devices"* | Confirm before reversing a posted transfer |
| **`undo`** | Restored item offers 8s toast *"Move back to Trash"* | N/A | N/A (revoked session must re-auth) | Reverse creates linked counter-entry (never deletes) |

### Progressive Rollout & Kill Switch

- **Internal Funnel:** `Fishfood` (internal 16-category seed accounts) → `Teamfood` (FR/AR RTL print + SCF balance verification) → `Dogfood` (2–3 multi-branch Algerian pilot businesses).
- **Canary Flags:** Gate behind `isCanaryTenantAllowed(accountId)` in `src/config/featureFlags.ts:382-393` (`VITE_ATRIUM_ENABLE_RECYCLE_BIN`, `VITE_ATRIUM_ENABLE_AR_STATEMENT`, `VITE_ATRIUM_ENABLE_SESSION_MGR`, `VITE_ATRIUM_ENABLE_TREASURY_TRANSFER`). Ramp: `10% → 25% → 50% → 100%`.
- **Rollback Trigger Threshold (Instant Kill Switch):** Immediate flag-off if: (a) **≥1** fiscal/legal-hold record purged, (b) **≥1** unbalanced SCF transfer posted, (c) **≥1** owner locked out of their current active session erroneously, or (d) statement running balance discrepancy **`>0.01 DZD`**.

---

## Stage 7 — Measure & Lifecycle

- **A/B Integrity & Experiment Guardrails** *(for Type 1 Leave Accrual & Receipt Extraction once promoted from Pretotype)*:
  - **MDE:** Size pilot cohorts for **+8 pp** lift in active weekly finance/HR usage (`α = 0.05`, `80%` power).
  - **SRM Check:** Run `node researching-app-features/scripts/check-srm.mjs --expected 50,50 --observed <A>,<B>` before reading lift; halt if `chi2 > 6.635` (`p < 0.01`).
  - **Novelty / Primacy Cycles:** Evaluate over **at least 2 full weekly cycles** (minimum 1 full month for Statement of Account & Treasury Transfers).
  - **Twyman's Law:** Audit any >40% jump/drop before trusting the result.
  - **Global Holdout (Type 1):** Retain a 5% holdout on Receipt Extraction prompts for 30 days to verify net reduction in expense-entry errors & time.
- **Post-Launch PMF Follow-Up:** Single-question Sean Ellis survey 30 days after activation on major bets (benchmark: `>= 40%` *"very disappointed"*).
- **Sunset / Deprecation Criteria:**
  - Auto-archive non-legal-hold soft-deleted trash items after configurable 30/90 days (never purge fiscal records).
  - Retire Receipt Extraction beta if real-world accuracy stays `<70%` on thermal Algerian receipts after prompt tuning.
- **Final Mapped Decision:**
  - **`SHIP`:** Global Recycle Bin & Recovery Center, Customer/Supplier `Relevé de Compte` & AR Aging, Active Sessions & Remote Sign-Out, Guided Treasury Transfer (`Caisse ↔ Banque ↔ CCP`).
  - **`TEST FIRST`:** Law 90-11 Leave Requests & Shift Handover Log, Camera Receipt / Supplier Invoice Extraction (`@google/genai` server proxy).
