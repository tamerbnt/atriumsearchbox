# Shared Client Screen — Feature Research & Prioritization Report

**Verdict:** `SHIP` (immediate P0 fixes **C1–C3**, RICE `107.67–171.00`) · Sequence **C4–C8** (`DEFER`, RICE `29.75–85.00`) · Gate **C9–C10** (`TEST FIRST`, capped at `55%` confidence)
**Door Type:** Type 2 (Two-way door — reversible UI, validation, persistence & storage upgrades) for **C1–C8**; Type 1 (One-way door — external Meta vendor contract / schema hierarchy migration) for **C9–C10**
**DRI Role:** Product Engineering Lead (CRM & Shared Workspaces)
**Scope:** Shared Client / Customer 360 surface across all 16 business categories of `atrium-erp-crm` (`VerticalClientsWorkspace.tsx`, `Customer360Panel.tsx`, `Customer360SecondaryTabs.tsx`, `CrmPartyMergeModal.tsx`, `verticalClientsService.ts`, and parity audit of the 7 standalone vertical client views) — pure research, **zero application code modified**.
**Evidence Baseline:** Direct static inspection of source files (`[Observed]`), Algerian regulatory & SMB CRM market search (`[External]`), deterministic `researching-app-features/scripts/score-rice.mjs` outputs, zero live user interviews run in this session (`[Unverified]`).

---

## Stage 1 — Problem Framing & Repo Audit (Already Built vs. Missing / Broken)

### 1.1 Architecture Split Across the 16 Verticals
- **9 verticals share `VerticalClientsWorkspace.tsx`:** `ProjectClientsView`, `PosClientsView`, `ManufacturingClientsView`, `RealEstateClientsView`, `LegalClientsView`, `ContractorClientsView`, `AutoGarageClientsView`, `AgricultureClientsView`, `LogisticsClientsView` `[Observed]`.
- **7 verticals maintain custom standalone views** that only embed `<Customer360Panel />`: `MedicalPatientsView.tsx`, `TradingDirectoryView.tsx`, `EducationStudentsView.tsx`, `AppointmentClientsView.tsx`, `FreelanceClientsView.tsx`, `VenueRentersView.tsx`, and `MemberSlideOverInspector.tsx` (Membership) `[Observed]`.
- **Parity audit output (`grep` across `src/components/screens/`):** Six of the seven standalone views (`Medical`, `Trading`, `Education`, `Appointment`, `Freelance`, `Venue`) contain `bulk`, `downloadCsv`, `runUndoBatch`, and `SmartPass`, but **lack** `UnifiedInvoiceComposer`, `UnifiedPaymentModal`, `SendEmailSidePanel`, `ClickToWhatsApp`, `consentWhatsapp`, `optOutAll`, `computePartyRfm`, `smartPreset` (`dormant_45` / `over_credit` / `missing_tax`), `detectPartyDuplicates`, `CrmPartyMergeModal`, `CustomFields`, and `DocumentVault` at list level `[Observed]`. `MemberSlideOverInspector.tsx` embeds `UnifiedInvoiceComposer` and `UnifiedPaymentModal`, but omits `bulk`, `downloadCsv`, `runUndoBatch`, and `SmartPass` `[Observed]`.

### 1.2 Already Built — Excluded From Missing-Feature Recommendations
Do **not** re-propose these existing capabilities:
- RFM scoring (`computePartyRfmScore`), lifecycle stages (`lead | qualified | customer | vip | at_risk | churned`), smart presets (`dormant_45 | over_credit | missing_tax`), 58-wilaya / branch / role / RFM / status filters, safe CSV export (`downloadCsvSafe`) `[Observed]`.
- Post-save duplicate detection banner & merge preview modal inside `Customer360Panel.tsx` (`detectPartyDuplicates`, `CrmPartyMergeModal.tsx:62-84`), shared family phone toggle (`sharedPhoneGroup`), and merge opt-out preservation (`CrmPartyMergeModal.tsx:185-196`) `[Observed]`.
- Per-channel consent toggles inside `Customer360Panel.tsx`, `WhatsAppReadyBadge`, `ClientContactMenu`, `SendEmailSidePanel`, `ClickToWhatsAppButton`, bulk email campaign & manual Click-to-WhatsApp checklist (`VerticalClientsWorkspace.tsx:1468-1530, 2734-3092`) `[Observed]`.
- Unified Wallet & Rewards (`prepaid_avoir`, `reward_credit`, `points`, `stamps`, `vouchers`, PIN-guarded grant + dual-control approval), relationship graph, KYC Document Vault shell, Custom CRM Fields UI shell, CR80 Smart Pass / QR / EAN-13 / NFC modal, and 8-up badge sheet `[Observed]`.
- Global ScanBus focus (`atrium:focus-client-id`) and `runUndoBatch` on bulk VIP / bulk delete `[Observed]`.

### 1.3 Cross-References to Prior Research Waves (No Double-Counting)
- **Wave 1 (`shared_features_research.md`):** Offline sync queue, bulk CSV/XLSX import & rollback, Law 18-07/25-11 DSAR portal, Maker-Checker approvals, Client Portal magic links, CIB/Edahabia payment links.
- **Wave 2 (`shared_features_research_wave2.md`):** Universal saved views/columns, global quick-create `+`, Web Push opt-in, recurring invoices, accountant ZIP pack, Custom Fields/API/Webhooks studio.
- **Wave 3 (`shared_features_research_wave3.md`):** Global Trash/Recycle Bin, Statement of Account & AR aging, active sessions, treasury transfers, leave requests, camera receipt OCR.
- **Wave 4 (`shared_features_research_wave4.md`):** Global duplicate-record live guard, `?` shortcut sheet, Favorites/Recent, `.ics` feed, redacted diagnostics, print batch queue, `@mentions`, AP aging, `SignaturePad`, expense claims, CSAT/NPS, shared price lists.
- **Staff report (`staff_screen_features_research.md`):** S1–S10 strictly for staff records/schedules/payroll.

This report isolates **Client-screen-specific bugs, persistence gaps, UX ceilings, compliance holes, and architectural parity gaps** verified directly in the Client workspace and CRM panel files.

---

## Stage 2 — Evidence Gathering (Code Facts + External Market & Regulatory Signals)

### 2.1 Repo-Verified Defects & Gaps (`[Observed]`)
1. **Partial payment wipes entire client balance (`VerticalClientsWorkspace.tsx:2684-2690`):** `UnifiedPaymentModal`'s `onRecorded` callback unconditionally executes `upsertClientRecord({ ...target, balanceCentimes: 0 }, false)` regardless of the actual amount collected. Collecting a 20,000 DA partial installment on a 100,000 DA receivable silently zeroes the client's balance.
2. **Pre-ticked/default-true marketing consent & unguarded bulk campaigns (`VerticalClientsWorkspace.tsx:749-755, 1468-1518`):**
   - `upsertClientRecord` computes `const desiredConsent = typeof record.meta?.consentContact === 'boolean' ? record.meta.consentContact : true` (`line 749`) and writes **both** `consentWhatsapp: desiredConsent` and `consentEmail: desiredConsent` (`lines 753-754`) on every save — silently defaulting new/legacy clients to opted-in **and** overwriting granular per-channel consent toggled inside `Customer360Panel.tsx`.
   - `handleSendBulkCampaign` (`lines 1477-1518`) only checks whether `client.email` or `client.phone` is non-empty; it **never checks `party.optOutAll` or `party.consentEmail`** before calling `dispatchCrmCommunicationViaServer`.
3. **Silent fetch errors & optimistic concurrency version drift (`verticalClientsService.ts:424-427, 435-454` & `VerticalClientsWorkspace.tsx:547-549`):**
   - `verticalClientsService.fetchClients` catches Supabase errors and returns stale `cached` with no error/staleness flag; `VerticalClientsWorkspace.tsx` also swallows errors with `catch((err) => { void err; })`.
   - `upsertClient` passes `expectedVersion: table === 'pm_clients' ? undefined : updated.version` (`line 449`) without incrementing `updated.version` locally on success, causing rapid consecutive edits in one session to send stale versions.
   - `pm_clients` DB payload (`lines 202-227`) omits `updated_at`, `notes`, `balance_centimes`, and `credit_limit_centimes`.
4. **Custom CRM Fields accept input with zero save button (`Customer360SecondaryTabs.tsx:1483-1497`):** Users can create new `crm_party` custom fields and type into `cfValueDraft`, but there is **no save button and no persistence call** — every typed value is lost when switching tabs or closing the panel.
5. **Hardcoded currency, UTC dates & ephemeral pins:**
   - `Customer360Panel.tsx:1201` (and summary cards) hardcode `DA` / `DZD` instead of `tenantCurrency` (even though `VerticalClientsWorkspace.tsx` reads `tenantCurrency`).
   - UTC `new Date().toISOString().slice(0, 10)` is used instead of `Africa/Algiers` local dates (`VerticalClientsWorkspace.tsx` & `Customer360SecondaryTabs.tsx`).
   - `pinnedIds` in `VerticalClientsWorkspace.tsx` is plain `useState` (lost on refresh).
6. **Silently truncated Client 360 lists with no "Load more" or search:**
   - Billing tab invoices capped at `inspectedClientDocs.slice(0, 10)` (`VerticalClientsWorkspace.tsx`).
   - Activity timeline capped at `summary.timeline.slice(0, 20)` (`Customer360Panel.tsx:1154`).
   - Related party dropdown capped at `otherParties.slice(0, 50)` (`Customer360SecondaryTabs.tsx`).
   - Quick CR80 badge sheet capped at `filteredClients.slice(0, 8)` (`VerticalClientsWorkspace.tsx`), wallet/legacy ledgers capped at `8`/`5`, notes capped at `6`.
7. **Metadata-only Document Vault (`Customer360SecondaryTabs.tsx:954-1012, 1433-1444`):**
   - `handleVaultFilePick` validates extension/MIME and calls `registerPlatformAttachment`, registering **metadata only** — actual file bytes are never uploaded to storage.
   - `handleRegisterVaultEntry` fabricates `mimeType: 'application/pdf'` and `sizeBytes: 24576` for any typed filename.
   - Rendered attachment rows (`lines 1435-1442`) have **no preview, download, delete, or expiry date** controls.
8. **Zero fiscal/phone validation & no pre-save duplicate check (`VerticalClientsWorkspace.tsx:2433-2520`):** The Add/Edit form only gates on `fFullName.trim()`, accepts arbitrary NIF/RC/NIS/AI strings, checks duplicates only *after* saving and opening `Customer360Panel`, and leaves `balance` directly editable as a raw number (`lines 2471-2488`).
9. **Missing B2B credit-hold enforcement:** `over_credit` is only a passive list filter; there is no payment-terms field (Net 15/30/60/COD), no credit-hold flag to block new credit invoices, and no read-only ledger reconciliation separating opening balance from invoice-derived AR.
10. **Campaign & bulk workflow limits:** Bulk actions cover VIP/delete/campaign only (no bulk tag, lifecycle stage, branch/assignee, or consent audit); `handleSendBulkCampaign` lacks `{{nif}}` / due-date variables and leaves WhatsApp sending strictly manual.

### 2.2 External Market & Regulatory Signals (`[External]`)
- **Algeria B2B fiscal identifiers (DGI / Decree No. 05-468):**
  - **NIF:** Standard format is **15 numeric digits** (digits 1–2 wilaya, 3–5 taxpayer type, 6–14 sequential, 15 check digit; some legacy contexts note up to 20 digits) — mandatory on B2B invoices (`taxdo.com`, `tin-validate.com`, `webminds.dz`, `almawarid.app`) `[External]`.
  - **NIS:** Exactly **15 numeric digits** issued by ONS (`webminds.dz`, `upgrowth.dz`) `[External]`.
  - **AI (*Article d'Imposition*):** Typically **11 numeric digits** issued by CDI/CPI (`adminpro.dz`, `draftyes.com`) `[External]`.
  - **RC (*Registre de Commerce*):** Structured CNRC alphanumeric pattern `[Wilaya]/[Code]-[Sequential][Letter][Year]` (e.g., `16/00-0000000B22`) (`draftyes.com`, `almawarid.app`) `[External]`.
  - Algeria has **no real-time DGI e-invoice pre-clearance mandate**; standard compliant invoices capturing both supplier and client identifiers remain required for VAT deduction and cross-checks (`dddinvoices.com`, `facturelle.com`) `[External]`.
- **Algeria Law No. 18-07 (amended by Law No. 25-11) & ANPDP enforcement:**
  - Direct commercial prospection via email/WhatsApp requires **prior, express, and informed consent**; pre-ticked boxes and implied consent fail the legal standard (`profitpilot.dz`, `somuraqami.dz`, `dlapiperdataprotection.com`) `[External]`.
  - Electronic marketing messages must clearly identify the sender and offer a **free, effective opt-out mechanism**; honoring opt-outs promptly via suppression lists is mandatory (`joradp.dz`, `somuraqami.dz`) `[External]`.
  - Violations carry ANPDP administrative fines (cited up to 500,000 DZD+ depending on severity) and penal provisions for severe unlawful processing (`profitpilot.dz`, `dlapiperdataprotection.com`) `[External]`.
- **SMB CRM client-screen pain points (G2 / Capterra / Reddit themes):** Recurring complaints center on (1) cluttered/truncated client timelines requiring excessive clicks, (2) poor duplicate detection at entry time rather than post-save cleanup, (3) rigid/broken custom fields that fail to persist or sync to invoices, (4) missing credit-limit & credit-hold guardrails inside the client screen, and (5) manual WhatsApp opt-out tracking causing accidental broadcasts and number bans (`acemagick.com`, aggregated search summary across G2/Capterra/Reddit) `[External]`.

---

## Stage 3 — Success Metrics & RICE Ranking

**Primary Metric:** Client-screen task integrity rate — percentage of client balance updates, custom field edits, and campaign sends completed with **zero silent data loss or consent violations** (baseline not yet instrumented `[Unverified]`; instrument via Supabase error + audit counters before rollout).
**Guardrail Metrics:** (1) Partial-payment balance mismatch count (`target = 0`), (2) Bulk campaign dispatches to `optOutAll` or `!consentEmail` parties (`target = 0`), (3) Time-to-create a valid B2B client (`<= 45s` median), (4) Cross-vertical client-list p95 load latency (`<= 800ms`), (5) Duplicate client creation rate per 100 new records.

### Deterministic RICE Matrix (`node researching-app-features/scripts/score-rice.mjs --json`)
Formula: `RICE = (Reach * Impact * Confidence%) / Effort(person-weeks)`. Features below `60%` confidence are deterministically capped at `TEST FIRST`.

| Rank | ID | Feature | Reach | Impact | Conf. | Effort (pw) | Score | Verdict | Door |
|---:|:---:|---|---:|---:|---:|---:|---:|:---:|:---:|
| 1 | **C1** | Integrity & Compliance Hotfix Bundle (partial-payment balance wipe, silent fetch error, single-delete confirm/undo, `version` drift, Law 18-07 consent default & `optOutAll` campaign guard) | 90 | 3.0 | 95% | 1.5 | **171.00** | `SHIP` | Type 2 |
| 2 | **C2** | Persist Custom CRM Fields + Fix Hardcoded `DA`/`DZD`, UTC Dates & Ephemeral `pinnedIds` | 80 | 2.0 | 95% | 1.0 | **152.00** | `SHIP` | Type 2 |
| 3 | **C3** | Uncap, Search & Paginate Silently Truncated Client 360 Lists (`slice(0, 10/20/50/8/6/5)`) | 85 | 2.0 | 95% | 1.5 | **107.67** | `SHIP` | Type 2 |
| 4 | **C4** | Inline Algerian Fiscal/Phone Validation (`NIF`/`NIS`/`AI`/`RC`) & Pre-Save Duplicate Check in Add/Edit Modal | 75 | 2.0 | 85% | 1.5 | **85.00** | `DEFER` | Type 2 |
| 5 | **C5** | B2B Credit Terms, Hard Credit-Hold Guardrail & Read-Only Ledger-Reconciled Balance | 60 | 2.5 | 85% | 2.5 | **51.00** | `DEFER` | Type 2 |
| 6 | **C6** | Opt-Out-Safe Bulk Actions Bar (Tag, Stage, Branch, Consent Audit & Multi-Token Campaign) | 70 | 2.0 | 80% | 2.5 | **44.80** | `DEFER` | Type 2 |
| 7 | **C7** | Real Document Vault Storage, Preview/Download/Delete & Expiry Reminders | 65 | 2.0 | 85% | 3.0 | **36.83** | `DEFER` | Type 2 |
| 8 | **C8** | Shared-Screen Parity Bridge for the 7 Standalone Client Views | 70 | 2.0 | 85% | 4.0 | **29.75** | `DEFER` | Type 2 |
| 9 | **C9** | Meta WhatsApp Business API Template Dispatch & Incoming `STOP` Auto-Opt-Out | 65 | 2.5 | 55% | 6.0 | **14.90** | `TEST FIRST` | Type 1 |
| 10 | **C10** | Multi-Contact B2B Corporate Hierarchy & Consolidated Parent-Child Billing | 35 | 2.0 | 55% | 5.0 | **7.70** | `TEST FIRST` | Type 1 |

*Note on `DEFER` sequencing:* C4–C8 are strong P1/P2 roadmap items with `>= 80%` confidence whose deterministic score fell below the script's `100` `SHIP` cut-off; ship C1–C3 first (4.0 pw total), then pull C4–C8 in descending score order.

---

## Stage 4 — Solution Design Options & PR/FAQ (P0/P1 Bundle: C1–C3 + C4 Hook)

### 4.1 Three Scoped Options
- **Minimal**: Surgical bugfix patch covering **C1 only** (subtract actual collected amount instead of zeroing `balanceCentimes`, surface Supabase fetch error banner, require confirm/undo on single delete, increment local `version`, stop overwriting per-channel consent on save, default new consent unchecked, and filter `optOutAll` / `!consentEmail` in `handleSendBulkCampaign`).
- **Recommended**: Ship **C1 + C2 + C3** together (4.0 pw, all `SHIP`): add custom field persistence + `tenantCurrency` + `Africa/Algiers` dates + `localStorage`/user-scoped `pinnedIds` (**C2**), and replace silent `slice()` caps with paginated/searchable drawers across invoices, timeline, related parties, ledger, notes, and CR80 print batches (**C3**).
- **Bold**: Ship **C1–C8** unified Client OS (17.5 pw): adds inline Algerian fiscal validation + pre-save duplicate blocking (**C4**), B2B credit-hold enforcement (**C5**), expanded bulk actions (**C6**), real Supabase Storage Vault (**C7**), and consolidates the 7 standalone views onto shared CRM drawers (**C8**).

### 4.2 Feature-by-Feature Functional Requirements
- **C1 (Integrity & Law 18-07 Hotfix):** `UnifiedPaymentModal` returns `collectedCentimes` so `balanceCentimes = Math.max(0, current - collectedCentimes)` (and refetches authoritative balance from ledger). `fetchClients` returns `{ records, stale, error }` instead of silently returning cache. Single-row delete uses `runUndoBatch` + inline confirmation. `upsertClient` writes back server `version`. Remove `desiredConsent` fallback to `true`; preserve independent `consentEmail` / `consentWhatsapp` flags; skip `optOutAll` / `!consentEmail` recipients inside `handleSendBulkCampaign` with explicit skip counts (`skippedOptOut` vs `skippedNoContact`). Backfill `pm_clients` payload fields (`updated_at`, `notes`) where schema permits.
- **C2 (Custom Fields, Currency, Timezone, Pins):** Add explicit `Save` button + dirty-state guard on `cfValueDraft` persisting to `crm_parties.custom_fields` (or platform custom field values store). Replace hardcoded `DA`/`DZD` in `Customer360Panel.tsx` and `Customer360SecondaryTabs.tsx` with `tenantCurrency`. Replace UTC `.toISOString().slice(0, 10)` with `Africa/Algiers` date helper. Persist `pinnedIds` per `(userId, businessId, vertical)`.
- **C3 (Uncap & Search Truncated Lists):** Add `"Load more"` pagination + type filter chips on Timeline (`>20`) and Billing docs (`>10`); replace `otherParties.slice(0, 50)` dropdown with debounced async/in-memory typeahead search across full client list; add expansion toggles on Wallet/Notes; add batch pager (`Page 1 of N` / `Select all filtered`) for CR80 8-up print sheets.
- **C4 (Fiscal Validation & Pre-Save Duplicate Check):** Soft-warning / strict-toggle validators for `NIF` (15 digits; legacy 20 allowed with info hint), `NIS` (15 digits), `AI` (11 digits), `RC` CNRC regex, and Algerian phone (`+213` / `05|06|07|02-04`). Surface live `detectPartyDuplicates` matches *inside* the Add/Edit modal before submit (`"Open existing"` / `"Link"` / `"Create anyway"`).
- **C5 (Credit Terms & Hard Credit-Hold):** Add `paymentTerms` (`COD | Net 15 | Net 30 | Net 60 | Custom`) and `creditHoldEnabled` toggle. Make `balance` read-only by default (opening balance adjustment requires PIN/manager reason logged to audit ledger). Block credit invoices when `balance + draft > creditLimit` unless manager overrides.
- **C6 (Opt-Out-Safe Bulk Actions):** Extend bulk toolbar with Assign Tag, Set Lifecycle Stage, Reassign Branch, Export Selected CSV, and Consent Status Summary before campaign send. Fix duplicate regex branch on line `2893` and add `{{nif}}`, `{{due_date}}`, `{{company_phone}}` template tokens.
- **C7 (Real Document Vault):** Upload binary bytes to private Supabase Storage bucket scoped by `account_id/business_id/party_id`; issue short-lived signed preview/download URLs; remove fake `24576`-byte metadata entry action (or rename to explicit `"Add physical reference (no file)"`); add Delete (soft-delete + audit) and optional `expiresAt` date with 30-day renewal badge (ideal for RC, *carte fellah*, driver license, insurance, *agrément*).
- **C8 (7-Vertical Parity Bridge):** Extract reusable `<CrmToolbarActions />` (RFM filter, smart presets, consent badge filter, CSV, campaign) and `<CrmInspectorBillingTab />` so `Medical`, `Trading`, `Education`, `Appointment`, `Freelance`, `Membership`, and `Venue` gain parity with `VerticalClientsWorkspace` without forcing full table rewrites.
- **C9 (`TEST FIRST` — Meta WhatsApp Business API):** Requires Meta Business verification, approved message templates (EN/FR/AR), per-message billing passthrough, and webhook handling for delivery receipts + automatic `STOP` / `إيقاف` / `ARRÊT` opt-out suppression.
- **C10 (`TEST FIRST` — Multi-Contact B2B Hierarchy):** Parent company entity owning subsidiary sites/branches and named buyer/accountant/site-manager contacts, with consolidated parent AR statement and optional credit-limit pooling.

### 4.3 Internal PR/FAQ Summary (Recommended Bundle: C1–C3)
- **Headline:** *Atrium Client Screen Never Drops a Partial Payment, Custom Field, or Opt-Out Again.*
- **Customer Quote `[Draft — Not Real User Quote]`:** *"Before this fix, recording a 30% deposit wiped the whole client balance and our team kept losing custom delivery-zone notes whenever they switched tabs. Now balances stay exact, fields actually save, and I can search any client in seconds."*
- **FAQ 1 — Does C1 change how existing clients are billed?** No; existing paid/unpaid invoices remain untouched. Only the post-payment callback stops overwriting `balanceCentimes` to `0`.
- **FAQ 2 — Will switching default consent to unchecked hurt existing marketing lists?** Existing explicitly consented parties stay opted-in; only *unset* legacy records require explicit opt-in or manual confirmation during Law 18-07 compliance cleanup, while `optOutAll` parties are hard-blocked immediately.
- **FAQ 3 — Why defer C9 (WhatsApp API) and C10 (B2B Hierarchy)?** Both are Type 1 bets with external cost/schema lock-in and unvalidated Algerian SMB willingness-to-pay (`55%` confidence). Validate demand before committing engineering capacity.

---

## Stage 5 — Validation Plan (Not Yet Executed)

> **Status:** Validation experiments below have **NOT been run** in this session. Execute before promoting **C9** or **C10** beyond `TEST FIRST`, and to establish baseline metrics for **C1–C8**.

1. **P0 Integrity Smoke Test (C1–C3, Engineering QA — pre-release):**
   - **XYZ Hypothesis:** If we ship C1–C3 behind feature flags on a staging clone with 1,000+ client records, **100% of partial payments, custom-field edits, and opt-out exclusions** will persist identically across reload and multi-tab navigation.
   - **Pass / Fail Threshold:** **Pass** if `0` balance-wipe mismatches, `0` dropped custom fields, `0` campaign dispatches to `optOutAll` records, and `>= 99%` timeline/doc pagination success across 30 scripted flows (EN/FR/AR). **Fail** if any single financial balance or opt-out assertion fails.
2. **Painted-Door / Demand Test for C9 (Meta WhatsApp Business API):**
   - **XYZ Hypothesis:** If we add an optional *"Interested in automated WhatsApp receipts & reminders (Meta template fees apply)?"* interest toggle inside the existing manual Click-to-WhatsApp modal for 30 days, **at least 25% of active tenants using WhatsApp weekly** will opt in and complete a 3-question pricing check.
   - **Pass / Fail Threshold:** **Pass (move to pilot)** if `>= 25%` CTR and `>= 15%` accept indicative per-message cost band. **Fail (keep manual Click-to-WhatsApp)** if `< 10%` opt in.
3. **Structured Discovery Test for C10 (Multi-Contact B2B Hierarchy):**
   - **XYZ Hypothesis:** If we interview 12 B2B tenants (Manufacturing, Contractor, Logistics, Trading) about multi-site billing, **at least 50%** will describe an active workaround involving duplicate client records or manual Excel consolidation.
   - **Pass / Fail Threshold:** **Pass** if `>= 6/12` show active multi-branch/multi-buyer workarounds and request consolidated invoicing. **Fail** if `< 3/12` need it.

---

## Stage 6 — 8-State UX Matrix & Rollout Guardrails

| State | Expected Behavior (C1–C3 + C4 Hook) |
|---|---|
| **Onboarding** | First-run banner explains unchecked-by-default Law 18-07 consent, fiscal IDs (optional for B2C, recommended for B2B), and keyboard shortcut to create/search clients. |
| **Empty** | Zero clients shows vertical-specific CTA (`Add first client`, `Import CSV`); zero search results shows `"Clear filters"` action (never masquerades a fetch error as empty!). |
| **Loading** | Skeleton rows preserve table height; Customer 360 sub-tabs display localized inline shimmer; `"Load more"` buttons show spinner without wiping already-loaded rows. |
| **Error** | Failed `fetchClients` displays dismissible retry banner with stale-cache timestamp (`"Showing cached data from HH:MM"`). Save errors revert optimistic state and preserve form draft text. |
| **Partial/Degraded** | Offline/cached client lists remain browsable; campaign send reports exact counts (`X sent · Y skipped: opt-out · Z skipped: missing contact`); unverified fiscal IDs show non-blocking warning badge. |
| **Success** | Partial payment updates remaining balance with toast (`"Paid 20,000 DA · Remaining 80,000 DA"`); custom field save shows crisp saved timestamp; single delete exposes timed `Undo` toast. |
| **RTL/Arabic** | All monetary figures, phone numbers, NIF/NIS/AI/RC codes use `dir="ltr"` + `tabular-nums`; drawer borders, icons, chevrons, and filter chips mirror cleanly in Arabic (`Africa/Algiers` dates). |
| **Permission** | Role-gated controls (manual balance adjustments, credit-hold overrides, bulk export, bulk campaign send, hard/soft delete, Vault PII downloads) hide or disable clearly with `"Requires manager role"` tooltip for non-authorized staff and enforce server-side RLS checks. |
| **Destructive** | Single and bulk client delete, Vault document delete, and party merge require explicit confirmation (merge shows archived vs. primary diff + audit reason) and wrap soft-deletes in timed `Undo` (`runUndoBatch`). |
| **Keyboard/A11y** | `Enter` submits forms, `Escape` closes modals returning focus to trigger, typeahead dropdown supports `↑/↓/Enter`, every icon-only action has localized `aria-label`, `>= 4.5:1` contrast on error/warning badges. |
| **Offline/Low-Net** | Reads serve local cache clearly badged as offline; edits queue cleanly with `version` reconciliation on reconnect; bulk email campaigns disable cleanly offline with clear explanation. |

### Rollout & Instant Kill-Switch
- **Staged rollout:** Internal dogfood → `10%` of tenants (24h soak) → `50%` (48h) → `100%`, with **C1** hotfix deployed immediately ahead of feature enhancements.
- **Instant Kill-Switch:** Flip `CRM_CLIENT_PARITY_V2=false` / `CRM_CAMPAIGN_STRICT_OPTOUT=fallback` (note: **never** disable C1's balance-wipe fix or `optOutAll` hard block!). Trigger rollback if: (1) client-save error rate exceeds `1.0%` over 15 minutes, (2) any partial-payment ledger discrepancy `> 0`, (3) any `optOutAll` message dispatch `> 0`, or (4) Client 360 p95 load latency regresses `> 30%`.

---

## Stage 7 — Risks, Unknowns & Recommended Execution Order

### Key Risks & Mitigations
- **Legacy consent cleanup friction:** Switching default `consentContact` to `false` may reduce eligible email campaign counts on day one. *Mitigation:* Show a one-time `"Review X clients with unset consent"` filter chip (never auto-opt-in!) and clearly explain Law 18-07 compliance.
- **Ledger vs. manual balance drift (C1 → C5):** Some existing tenants may have manually entered opening balances inside `fBalanceDzd` without matching invoices. *Mitigation:* C1 preserves existing balances and subtracts collected payments; C5 introduces an explicit audited `"Opening balance adjustment"` instead of silently recalculating old totals.
- **Schema inconsistency across 10 vertical tables:** `pm_clients` lacks several columns present on the other 9 tables (`verticalClientsService.ts:202-227`). *Mitigation:* Guard optional payload columns server-side and verify Supabase migrations before enabling C5/C7 across `pm_clients`.
- **Storage security for Vault (C7):** KYC files (RC, NIN, driver license, medical attachments) contain sensitive PII under Law 18-07. *Mitigation:* Enforce private Supabase Storage bucket, tenant-scoped RLS, short-lived signed URLs, and zero public URLs.

### Recommended Execution Sequence
1. **Sprint 1 (`SHIP`, 4.0 pw):** **C1** (partial-payment balance fix, consent defaults & `optOutAll` guard, silent fetch error, single-delete undo, `version` bump) → **C2** (persist Custom Fields, `tenantCurrency`, `Africa/Algiers` dates, `pinnedIds`) → **C3** (uncap/search/paginate invoices, timeline, related parties, ledger, notes, CR80 batch).
2. **Sprint 2 (`DEFER` P1, 4.0 pw):** **C4** (Algerian NIF/NIS/AI/RC/phone validation + pre-save duplicate check) → **C5** (credit terms, hard credit-hold, read-only ledger balance).
3. **Sprint 3 (`DEFER` P2, 9.5 pw):** **C6** (expanded opt-out-safe bulk toolbar) → **C7** (real Supabase Storage Document Vault + expiry badges) → **C8** (parity bridge for the 7 standalone vertical client views).
4. **Parallel Discovery (`TEST FIRST`):** Run the **C9** WhatsApp API painted-door test and **C10** 12-tenant B2B hierarchy discovery interviews before committing any engineering build time.
