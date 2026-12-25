# Shared Staff Screen — Feature Research Report

**Verdict:** SHIP (core defects, 16-vertical parity, kiosk hardening, attendance/payroll/dossier gaps, and termination safety) / TEST FIRST (CNAS/G50/CCP-bank EDI exports and staff self-service companion view)
**Door Type:** Type 1 (S4, S7, S9, S10: legal termination receipts, payroll calculation inputs, statutory/bank EDI files, and staff-facing data exposure) / Type 2 (S1–S3, S5–S6, S8: reversible UI/schema/UX fixes)
**DRI Role:** Product Lead — Workforce & Payroll Core (with Engineering Lead, Legal/Payroll Advisor, and Security Reviewer sign-off on Type 1 items)

> **Scope & Non-Overlap Note:** This report evaluates the **shared Staff screen** (`StandardStaffScreen.tsx`, `useStaffFoundation.ts`, `StaffHeaderTray.tsx`, `StaffActionToolbar.tsx`, `QuickPointageModal.tsx`, `StaffInspectorDrawer.tsx`, `StaffModal.tsx`, `StaffAttendanceSubView.tsx`, `StaffPayrollSubView.tsx`, `StaffHistorySubView.tsx`, `PayslipPrintModal.tsx`, `SalaryAdvanceModal.tsx`, `src/utils/algerianPayroll.ts`, and `src/utils/staffRules.ts`) across all 16 business categories of `atrium-erp-crm` `[Observed]`. It excludes features already researched in Waves 1–4 (offline sync queue, bulk CSV/XLSX import, Law 18-07/25-11 DSAR, generic approvals drawer, client portal, CIB/Edahabia links, saved views, quick-create `+`, push notifications, recurring invoices, accountant ZIP pack, webhooks, global trash, AR/AP aging, active sessions, treasury transfers, ongoing Law 90-11 leave requests/shift handover, camera receipts, duplicate guard, shortcuts, favorites, `.ics` feed, diagnostics, print batch queue, `@mentions`, `SignaturePad`, expense claims, CSAT/NPS, price lists) `[Observed]`.

---

## Executive Summary & Ranked Backlog

Normalized denominator: **1,000 active businesses/month** `[Hypothesis]` (no production usage telemetry exists in this workspace). All RICE scores were computed deterministically with `node researching-app-features/scripts/score-rice.mjs`.

| Rank | ID | Feature | Reach | Impact | Conf. | Effort (pw) | Risk | Base RICE | Adj. Score | Door | Kano | Verdict |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| 1 | S1 | KPI Filter, Algiers Timezone, Year Selector, Currency & Persisted Pins Fixes | 1000 | 2.0 | 95% | 0.5 | 0.10 | 3800.00 | 3799.90 | Type 2 | Must-Be | **SHIP** |
| 2 | S2 | Unify 4-Tab Staff Shell (`Directory \| Attendance \| Payroll \| History`) Across All 16 Verticals | 920 | 3.0 | 90% | 1.5 | 0.20 | 1656.00 | 1655.80 | Type 2 | Must-Be | **SHIP** |
| 3 | S3 | Production `QuickPointageModal` Kiosk (QR/NFC/HID, Search, Inline Error & Debounce) | 850 | 2.0 | 85% | 1.5 | 0.30 | 963.33 | 963.03 | Type 2 | Must-Be | **SHIP** |
| 4 | S4 | Termination Guard, Offboarding Checklist, *Solde de Tout Compte* & *Certificat de Travail* | 600 | 3.0 | 80% | 1.5 | 0.25 | 960.00 | 959.75 | Type 1 | Must-Be | **SHIP** |
| 5 | S5 | Dynamic Workweek (Fri/Sat/7-Day), Algerian Public Holidays, Real Shift Hours & Bulk Actions | 850 | 2.0 | 85% | 2.0 | 0.30 | 722.50 | 722.20 | Type 2 | Must-Be | **SHIP** |
| 6 | S6 | Complete Employee Dossier (`nss`, `hireDate`, `contractEndDate`, `trialEndDate`) & Compliance Vault | 800 | 2.0 | 80% | 2.0 | 0.30 | 640.00 | 639.70 | Type 2 | Must-Be | **SHIP** |
| 7 | S7 | Variable Pay Inputs (Overtime +50%/+100%, Primes) + Bulk Mark-Paid & Hold Resolution | 750 | 2.5 | 75% | 2.5 | 0.40 | 562.50 | 562.10 | Type 1 | Performance | **SHIP** |
| 8 | S8 | Salary Advance Installment Schedules & Signed *Bon d'Acompte* Voucher | 550 | 1.5 | 80% | 1.5 | 0.20 | 440.00 | 439.80 | Type 2 | Performance | **SHIP** |
| 9 | S9 | CNAS DAS Fixed-Width TXT, Monthly G50/IRG Summary, CCP/Bank *Virement* & Bulk Payslips | 700 | 3.0 | 55% | 3.5 | 0.60 | 330.00 | 329.40 | Type 1 | Performance | **TEST FIRST** |
| 10 | S10 | Staff Self-Service Companion View & Inspector One-Click Credential Reset Hub | 650 | 2.0 | 55% | 3.0 | 0.50 | 238.33 | 237.83 | Type 1 | Delighter | **TEST FIRST** |

*S9 and S10 were automatically capped at `TEST FIRST` by `score-rice.mjs` because confidence (55%) is below the 60% floor pending live accountant/bank/staff validation `[Observed]`.*

---

## Stage 1 — Problem Statement & Evidence Inventory

### Problem Statement (Solution-Agnostic)
Owners and managers running Algerian SMBs across 16 diverse sectors need to track employee presence, honor statutory pay and leave obligations, disburse salaries reliably on payday, prevent accidental offboarding errors, and stay ready for tax and social-security audits `[Inferred]`. Today, teams outside a single vertical cannot complete core monthly attendance, payroll, and archive workflows in one place, encounter inaccurate daily status filters and date/period assumptions during evening shifts or year rollovers, face friction during high-volume shift check-ins and salary advances, and risk legal exposure when terminating staff or submitting statutory filings without verifiable supporting documents `[Observed]`.

### Already Built on the Shared Staff Screen (Excluded from Gaps)
To prevent wasted effort, the following capabilities already exist and are **not** re-proposed `[Observed]`:
- Role-based access gating (`canAccessStaffScreen`, `canCreateStaff`, `canViewSensitivePayroll` in `src/utils/staffRules.ts:239-422`), branch filtering, search, status/contract/branch filters, and safe CSV directory export (`useStaffFoundation.ts:538-579`).
- Bulk pointage, bulk status transitions (`on_leave`, `frozen`), bulk delete with undo (`runUndoBatch`), and CR80 Smart Pass / QR / NFC badge generation (`StandardStaffScreen.tsx:462-589`).
- Algerian statutory payroll engine (`src/utils/algerianPayroll.ts`) computing CNAS (9% / 26%), progressive IRG 2022 with 40% abatement, SNMG checks, versioned rate snapshots, rounding modes, hold reasons (`evaluateStaffPayrollHolds`), and advance carryover.
- Unique validation on email, phone, 4-digit PIN, NFC card ID, and CCP check key (`src/utils/staffRules.ts:47-141`, `StaffModal.tsx:286`).
- Single-payslip printing/PNG/SVG/share with QR verification stamp (`PayslipPrintModal.tsx:105-560`), salary advance recording with 80% cap & waive action (`SalaryAdvanceModal.tsx`, `StaffPayrollSubView.tsx:982-992`), and embedded staff undo log (`StaffHistorySubView.tsx:439-447`).

### Verified Repo Evidence Inventory
- **15 of 16 verticals miss Attendance, Payroll & History tabs:** Grep across `src/components/screens/` shows `MedicalStaffView`, `TradingStaffView`, `ProjectStaffView`, `PosStaffView`, `ManufacturingStaffView`, `RealEstateStaffView`, `LegalStaffView`, `ContractorStaffView`, `EducationStaffView`, `AutoGarageStaffView`, `AgricultureStaffView`, `AppointmentStaffView`, `LogisticsStaffView`, `FreelanceStaffView`, and `VenueStaffView` all render `<StandardStaffScreen />` without mounting `StaffAttendanceSubView`, `StaffPayrollSubView`, or `StaffHistorySubView` `[Observed]`. Only `MembershipStaffView.tsx:622-669` mounts all three sub-views `[Observed]`.
- **KPI filter mismatch & hardcoded payday copy:** `StaffHeaderTray.tsx:110-120` binds the `"Today's Attendance"` (`Pointage du Jour`) card to `statusFilter === 'on_leave'` instead of present/clocked-in or absent staff, and line `136` hardcodes `'Virement le 28'` in French regardless of each business/staff `paymentDay` `[Observed]`.
- **Hardcoded payroll default & frozen year dropdown:** `StaffPayrollSubView.tsx:91-92` defaults to `initialMonth ?? 11` and `initialYear ?? 2026`, and lines `571-574` hardcode the year selector options to `[{ value: '2026' }, { value: '2025' }]` `[Observed]`.
- **UTC date strings instead of `Africa/Algiers`:** `StaffAttendanceSubView.tsx:235,271`, `StaffModal.tsx:463`, `useStaffFoundation.ts:570`, and `PayslipPrintModal.tsx:130,352` use `new Date().toISOString().slice(0, 10)` (UTC), which shifts the date backward for punches logged near midnight in Algeria (UTC+1) `[Observed]`.
- **Hardcoded `'DZD'` strings & ephemeral pins:** `StandardStaffScreen.tsx:142,160`, `StaffHeaderTray.tsx:130`, `StaffInspectorDrawer.tsx:448`, `StaffPayrollSubView.tsx:792,806,820,834`, and `PayslipPrintModal.tsx:128,450,467,474` hardcode `'DZD'` `[Observed]`. `pinnedStaffIds` / `pinnedIds` / `pinnedLogIds` use plain `useState` in `useStaffFoundation.ts:260`, `StaffAttendanceSubView.tsx:75`, `StaffPayrollSubView.tsx:102`, and `StaffHistorySubView.tsx:89`, losing pins on refresh `[Observed]`.
- **Kiosk limitations:** `QuickPointageModal.tsx:38-162` only matches a typed text input (`handleSimulateScan`), emits **no inline error message** when a badge/PIN is unknown (only calls `notifyModalValidationError()`), hard-caps quick-click rows at `staffList.slice(0, 8)` with no search bar or clocked-in indicator, and performs no duplicate-punch debounce `[Observed]`.
- **Fixed 6-day Sat–Thu grid & static hours:** `StaffAttendanceSubView.tsx:85-109,211-233,722` hardcodes `labelsFR = ['Sam', 'Dim', 'Lun', 'Mar', 'Mer', 'Jeu']`, `grid-cols-3 sm:grid-cols-6`, and `presentDays/6` (omitting Friday for 7-day venues/gyms/retail/farms), assigns static hours (`present=8`, `late=7.75`, `half_day=4`) without reading punch-in/out timestamps, highlights no Algerian public holidays, and provides no bulk fill or timesheet CSV export `[Observed]`.
- **Engine-to-UI gap on variable pay & holds:** `src/utils/algerianPayroll.ts:42-46` supports `primesCotisables`, `primesNonImposables`, `overtimeHours50`, and `overtimeHours100`, and `evaluateStaffPayrollHolds` (`lines 199-260`) blocks slips for `mid_month_hire`, `mid_month_exit`, `absent_unjustified_logged`, `half_day_logged`, and `unpaid_leave_logged`. However, `StaffPayrollSubView.tsx` has no input UI for overtime/bonuses/allowances, no bulk "Mark Selected Paid", and no override/resolution modal for blocked slips `[Observed]`.
- **One-click unconfirmed termination:** `StaffInspectorDrawer.tsx:518-523` invokes `terminateStaffMember(activeStaff.id)` immediately with no confirmation dialog, no revocation checklist (NFC badge, PIN, portal credentials), no pending-advance check, no *Reçu pour Solde de Tout Compte*, and no *Certificat de Travail* `[Observed]`.
- **Missing dossier & compliance fields in `StaffModal.tsx`:** Although `src/types/index.ts:453-463` defines `hireDate`, `terminationDate`, and `nss`, and `PayslipPrintModal.tsx:326` renders `slip.nss`, grep found no form controls in `StaffModal.tsx` for `nss`, `hireDate` (auto-filled to today UTC at line `463`), `contractEndDate`, `trialEndDate`, or supporting document attachments `[Observed]`.
- **Single lump-sum advance model:** `SalaryAdvanceModal.tsx:13-229` accepts only `amountDzd`, `paymentMethod`, and optional `reason` — no installment split (2–6 months), no outstanding advance balance readout per staff member, and no printable signed *bon d'acompte* `[Observed]`.
- **Missing statutory & bulk payroll exports:** `StaffPayrollSubView.tsx` and `StaffHistorySubView.tsx` support single-slip printing only — no batch payslip PDF/ZIP, no Algérie Poste CCP or bank *virement* transfer file, no CNAS DAS fixed-width TXT files, and no monthly G50 IRG-Salaires summary `[Observed]`.
- **Missing inspector self-history & credential controls:** `StaffInspectorDrawer.tsx` offers `overview | access | payroll` tabs with no payslip history list, no active advance balance, and no direct PIN/password/badge reset or revoke button `[Observed]`.

---

## Stage 2 — External Market & Regulatory Benchmarks

### Algerian Labor & Tax Compliance Context
- **CNAS DAS (annual wage declaration):** Mandatory every year by **January 31** via `teledeclaration.cnas.dz` `[Benchmarked]`. Requires two **fixed-length, non-delimited `.TXT` files** with amounts expressed in **centimes without punctuation** (e.g., `45,000.00 DZD` → `4500000`): employer header `D[YY]E[CNAS_Number].TXT` and employee detail `D[YY]S[CNAS_Number].TXT` `[Benchmarked]` (sources: CNAS portal documentation, Winalco DZ, Ratib RH).
- **Monthly G50 & IRG-Salaires:** Withheld employment income tax (`IRG`) is declared and remitted monthly (generally by the **20th of the following month**) on the **G50** form via DGI's **Jibayatic** portal `[Benchmarked]` (source: CarryCount Algeria tax guides).
- **CCP & Bank *Virement* Batch Files:** Mass salary payouts in Algeria use **Algérie Poste CCP** bulk transfer specs and bank-specific corporate electronic transfer files (frequently CFONB-aligned or bank-proprietary formats for BNA, BEA, CPA, SGA, Al Baraka) `[Benchmarked]` — exact field layouts vary per bank branch and must be validated before general availability `[Inferred]`.
- **Law 90-11 Overtime, Trial Periods & Termination:** Standard workweek is **40 hours** (monthly divisor `173.33 h`), overtime is capped at 20% (`8 h/week`) and surcharged at **+50%** (initial daytime hours), up to **+75%** under certain collective agreements, and **+100%** (night `21:00–05:00`, weekly rest days, public holidays) with compensatory rest where applicable `[Benchmarked]` (sources: JORADP Law 90-11 Art. 32, Ordinance 97-03, Papaya Global, Lamacta, Almawarid). Termination requires a signed itemized ***Reçu pour Solde de Tout Compte*** (pro-rata wage + unused annual leave accrued at `2.5 days/month` + notice pay + applicable severance) and a mandatory ***Certificat de Travail*** stating hiring/departure dates and positions held (**Law 90-11 Art. 67**) `[Benchmarked]`.

### SMB HR / Kiosk / Payroll Complaint Patterns (G2, Capterra, Reddit)
- **Kiosk friction & fraud:** Shared tablet kiosks frequently freeze or log out during shift-change rushes, lose punches during transient outages, and allow QR "buddy punching" when codes are static and easily photographed `[Benchmarked]`.
- **Timecard disputes:** Fixed/auto-deducted meal or lateness assumptions and inflexible shift-swap/overtime math trigger recurring disputes between managers and staff on payday `[Benchmarked]`.
- **Broken payroll exports:** SMB admins repeatedly complain that generic CSV exports mismatch pay-code headers, drop custom earnings/rates, and force manual re-keying right before payroll deadlines `[Benchmarked]`.

---

## Stage 3 — Detailed Feature Briefs (10 Staff-Screen Improvements)

**Primary Metric:** Monthly Payroll Close Completion Rate (percentage of active businesses with >= 2 staff completing `draft → approved → paid` payroll runs inside Atrium across 2 consecutive months without manual CSV abandonment) `[Hypothesis]`.

### S1 — KPI Filter, Algiers Timezone, Year Selector, Currency & Persisted Pins Fixes (`SHIP`, Type 2)
- **Problem:** Four subtle bugs undermine daily trust across every vertical: clicking `"Today's Attendance"` filters by `on_leave` (`StaffHeaderTray.tsx:110-120`), payday caption hardcodes `"Virement le 28"` (`line 136`), payroll defaults to Nov 2026 with a frozen `2025/2026` year picker (`StaffPayrollSubView.tsx:91-92,571-574`), attendance/modals use UTC dates instead of `Africa/Algiers`, `'DZD'` is hardcoded, and pins vanish on reload `[Observed]`.
- **Proposal:** Fix the Attendance KPI card to filter clocked-in/present or toggle absent/late accurately, derive payday caption dynamically from active staff `paymentDay` (or show range), default payroll to current Algiers month/year with a rolling year range (`currentYear - 3 .. currentYear + 1`), standardize on `toAlgiersDateString()`, bind displayed currency to business currency config, and persist `pinnedIds` per user/business in `localStorage` `[Inferred]`.

### S2 — Unify the 4-Tab Staff Shell Across All 16 Verticals (`SHIP`, Type 2)
- **Problem:** Only `MembershipStaffView.tsx:622-669` renders `BeadTabs` (`Directory | Attendance | Payroll | History`); the other 15 verticals render `StandardStaffScreen.tsx` and are locked out of timesheets, payroll runs, salary advances, and payroll/punch history despite `useStaffFoundation.ts` already supplying the data `[Observed]`.
- **Proposal:** Promote the 4-tab `BeadTabs` shell directly into `StandardStaffScreen.tsx`, preserving per-vertical capability flags (e.g., `supportsStaffBadgeCard`, solo freelancer optional payroll tab) and strict `canViewSensitivePayroll` gating on the Payroll tab `[Inferred]`.

### S3 — Production `QuickPointageModal` Kiosk (`SHIP`, Type 2)
- **Problem:** `QuickPointageModal.tsx` lacks live camera QR scanning, WebNFC / keyboard-wedge USB HID listener, search beyond the first 8 employees (`slice(0, 8)`), inline error feedback for unrecognized codes, clocked-in/out status badges, and double-punch debounce `[Observed]`.
- **Proposal:** Add live barcode/QR camera toggle (falling back gracefully when permission is denied), optional WebNFC tap reader (`NDEFReader` where supported) + rapid HID keyboard buffer detection, searchable full staff list with live `In / Out` indicator, clear inline error banner on invalid badge/PIN, 30-second duplicate-punch confirmation/debounce, and audio/visual chime feedback `[Inferred]`. Keep offline punches compatible with the Wave 1 offline sync queue `[Inferred]`.

### S4 — Termination Guard, Offboarding Checklist, *Solde de Tout Compte* & *Certificat de Travail* (`SHIP`, Type 1)
- **Problem:** Clicking `"Terminate"` (`Fin de contrat`) in `StaffInspectorDrawer.tsx:518-523` fires `terminateStaffMember()` immediately with zero guardrails, leaving badges/PINs/advances unresolved and failing Law 90-11 Art. 67 exit documentation `[Observed]` `[Benchmarked]`.
- **Proposal:** Replace instant termination with a guided **Offboarding Modal** containing: (1) termination reason & effective date (Algiers timezone), (2) automatic check of pending `SalaryAdvance` balance, (3) one-click revocation of NFC badge, 4-digit PIN, and login credentials, (4) itemized ***Reçu pour Solde de Tout Compte*** preview (pro-rata days worked, unused annual leave balance at `2.5 d/mo`, optional notice/severance, advance deduction, net final payout), and (5) printable EN/FR/AR ***Certificat de Travail*** with QR verification stamp `[Inferred]`. Requires legal/accountant review of default severance & leave-accrual formulas `[Inferred]`. (Cross-reference: ongoing leave requests & shift handovers remain in Wave 3.)

### S5 — Dynamic Category Workweek, Algerian Public Holidays, Real Shift Hours & Bulk Actions (`SHIP`, Type 2)
- **Problem:** `StaffAttendanceSubView.tsx` hardcodes Sat–Thu (6 days), omits Friday for 7-day sectors (`membership_session`, `pos_inventory`, `rental_booking`, `agriculture_farming`), assumes static `8h / 7.75h / 4h` durations instead of real clock-in/out deltas, ignores Algerian statutory/Hijri holidays, and lacks bulk attendance fill or CSV export `[Observed]`.
- **Proposal:** Derive active week columns from category workweek config (`sat_thu`, `sun_thu`, `seven_days` with Friday marked appropriately), overlay configurable Algerian fixed & Hijri public holidays (with configurable `+100%` holiday work flag), compute real daily hours from paired `in`/`out` timestamps (falling back cleanly to manual status hours when unpaired), and add `"Mark All Present"`, `"Copy Previous Week"`, and timesheet CSV export `[Inferred]`.

### S6 — Complete Employee Dossier (`nss`, `hireDate`, `contractEndDate`, `trialEndDate`) & Compliance Vault (`SHIP`, Type 2)
- **Problem:** `StaffModal.tsx` omits form inputs for `nss` (shown on payslips at `PayslipPrintModal.tsx:326`), `hireDate` (silently set to today UTC), `contractEndDate` (CDD renewals), and `trialEndDate` (*période d'essai*), and provides no document attachment slot for signed contract, national ID, CNAS affiliation, or medical fitness certificate `[Observed]`.
- **Proposal:** Add `nss` format validation, explicit `hireDate`, `contractEndDate`, and `trialEndDate` pickers, expiring-soon alert badges on the Staff directory & header banner (30/15/7 days before CDD or trial end), and an encrypted, RBAC-gated document list inside `StaffModal` / `StaffInspectorDrawer` `[Inferred]`. (Ensure strict PII scoping per Wave 1 Law 18-07 principles.)

### S7 — Variable Pay Inputs + Bulk Mark-Paid & Hold Resolution (`SHIP`, Type 1)
- **Problem:** `algerianPayroll.ts:42-46` already computes `primesCotisables`, `primesNonImposables`, `overtimeHours50`, and `overtimeHours100`, while `evaluateStaffPayrollHolds` blocks slips with exceptions — yet admins have no UI inside `StaffPayrollSubView.tsx` to enter overtime/bonuses/allowances, mark multiple slips paid at once, or resolve/override blocked slips `[Observed]`.
- **Proposal:** Add a per-slip **Adjust Earnings / Hours Drawer** supporting `+50%` daytime overtime, `+100%` night/holiday overtime (with Law 90-11 `8 h/week` soft warning `[Benchmarked]`), recurring or one-off *primes cotisables* / non-taxable allowances (panier, transport), and manual override resolution with mandatory audit note to unblock held slips `[Inferred]`. Add multi-select **"Mark Selected Paid"** with disbursement date & method confirmation `[Inferred]`.

### S8 — Salary Advance Installment Schedules & Signed *Bon d'Acompte* Voucher (`SHIP`, Type 2)
- **Problem:** `SalaryAdvanceModal.tsx` deducts 100% of an advance in the next payroll run (potentially wiping out net pay or causing opaque carryover), doesn't show an employee's existing pending balance, and produces no signed receipt `[Observed]`.
- **Proposal:** Display current unpaid advance balance when selecting a staff member, allow choosing `1` (lump sum) or `2–6` monthly installments (auto-tracked into payroll runs with remaining schedule visible in `StaffPayrollSubView`), and generate a printable/shareable EN/FR/AR ***Bon d'Acompte*** voucher with employer/employee signature lines `[Inferred]`.

### S9 — Algerian Statutory & Mass-Payout Exports (`TEST FIRST`, Type 1)
- **Problem:** Payroll admins still must re-type data manually into CNAS `teledeclaration.cnas.dz`, DGI Jibayatic G50, and Algérie Poste CCP / bank e-banking portals, and print payslips one by one `[Observed]` `[Benchmarked]`.
- **Proposal:** Build an export hub inside `StaffPayrollSubView` & `StaffHistorySubView` offering: (a) **CNAS DAS fixed-width TXT pair** (`D[YY]E[CNAS].TXT` & `D[YY]S[CNAS].TXT`, centimes, zero delimiters) with pre-flight validator flagging missing `NSS`/birth dates, (b) **Monthly G50 IRG-Salaires summary CSV/PDF**, (c) **CCP & Bank *Virement* batch file templates** (selectable bank profile), and (d) **Bulk Payslip PDF / ZIP pack** `[Inferred]`. **Why `TEST FIRST`:** Real bank/Algérie Poste magnetic formats and CNAS portal acceptance must be tested against live sample files accepted by Algerian accountants before claiming compliance `[Inferred]`.

### S10 — Staff Self-Service Companion View & Inspector Credential Reset Hub (`TEST FIRST`, Type 1)
- **Problem:** Non-admin staff cannot view their own verified payslips, punch history, or digital badge without asking a manager, while managers must open the 1,592-line `StaffModal.tsx` just to reset a forgotten 4-digit PIN or revoke a lost badge — and `StaffInspectorDrawer.tsx` lacks a payslip history tab `[Observed]`.
- **Proposal:** Add a **Credentials & Payslips** section inside `StaffInspectorDrawer` (one-click PIN regenerate, password reset trigger, badge revoke, last 6 payslips + pending advance balance) and test a read-only **My Space** companion mode for authenticated staff showing only their own badge, clocked hours, and finalized payslips `[Inferred]`. **Why `TEST FIRST`:** Multi-tenant privacy risk (`currentUser` viewing strictly own record only) and low-end mobile adoption among frontline workers require usability and security validation before full rollout `[Inferred]`.

---

## Stage 4 — Concept Tiers & Working Backwards PR/FAQ (S1–S4 Core Bundle)

### Concept Tiers (Scope Trade-offs)
- **Minimal**: Ship **S1** (KPI filter, Algiers TZ, dynamic year, currency, persisted pins) + **S2** (enable existing 4-tab shell inside `StandardStaffScreen.tsx` across all 16 verticals) — unblocks 15 verticals with minimal regression risk `[Inferred]`.
- **Recommended**: Ship **S1–S8** sequentially across 4 focused sprints (unified 4-tab shell, production QR/NFC/HID kiosk, guided Law 90-11 offboarding + *Solde de Tout Compte*, dynamic workweek & real shift hours, complete `nss`/contract/trial dossier, variable pay & hold resolution UI, advance installments & signed voucher) while validating S9/S10 in parallel `[Inferred]`.
- **Bold**: Add **S9** (direct CNAS DAS fixed-width TXT, G50/IRG summary, CCP/bank *virement* batch files, bulk PDF/ZIP payslips) + **S10** (staff self-service mobile companion + inspector one-click credential hub) once Stage 5 accountant/bank and IDOR security tests pass `[Inferred]`.

> **[Draft — Not Real User Quote]** All testimonials and customer quotes below are illustrative internal working-backwards drafts, **not** interviews or verified user quotes.

### Press Release Draft
**Atrium Unifies Complete HR, Attendance, Algerian Payroll & Safe Offboarding Across All 16 Business Categories**  
*Algiers — Draft Launch* — Every Atrium business — from clinics and auto garages to construction contractors, retail shops, and fitness clubs — now gets the full 4-tab Staff workspace (`Directory`, `Attendance`, `Payroll`, `History`) inside one screen, backed by a fast camera-QR/NFC check-in kiosk, Algeria-timezone-accurate hours, dynamic workweeks, and a guided Law 90-11 offboarding receipt builder. Owners stop bouncing between spreadsheets to finish payday and stop worrying about accidental one-click employee deletions.

> **[Draft — Not Real User Quote]:** *"Before this, half our clinics couldn't even see the Payroll tab inside Staff, and our cashiers wasted ten minutes every shift typing badge numbers manually. Now every branch closes attendance and prints a clean *Solde de Tout Compte* in minutes."* — Illustrative Clinic Director persona

### Internal FAQ
1. **Why unify `StandardStaffScreen.tsx` instead of copying tabs to 15 files?** Copying creates 16 drifting forks; centralizing inside `StandardStaffScreen.tsx` (with capability flags) keeps RBAC, RTL Arabic, and payroll logic consistent everywhere `[Inferred]`.
2. **Do we fabricate missing CNAS/bank EDI specs?** No — S9 is gated `TEST FIRST` until verified against accepted `teledeclaration.cnas.dz` and partner-bank sample files `[Inferred]`.
3. **Will enabling Payroll in 15 verticals expose salaries to managers?** No — `canViewSensitivePayroll` (`src/utils/staffRules.ts:410-422`) already hides salary/CCP/RIB and gates the Payroll tab strictly to authorized executive/HR roles `[Observed]`.
4. **How does S4 protect against wrong legal severance math?** The *Solde de Tout Compte* modal presents every line item as editable before locking/printing, displays a statutory calculation basis note, and requires explicit admin confirmation `[Inferred]`.

---

## Stage 5 — Validation Plan (`TEST FIRST` Bets & XYZ Hypotheses)

> **Validation Status:** **Not yet executed.** Zero user interviews, usability tests, or live EDI file submissions have been run in this environment. Do **not** claim S9 or S10 validated until the experiments below pass.

### S9 — CNAS DAS / G50 / CCP-Bank Export
- **XYZ Hypothesis:** *If we export pre-validated CNAS DAS fixed-width TXT files and bank/CCP transfer templates directly from closed payroll runs, at least **4 of 6 Algerian SME accountants** will pass a dry-run portal/format check with **zero structural rejection errors** within 15 minutes of export (vs. manual spreadsheet re-entry).* `[Hypothesis]`
- **Method:** Concierge / Wizard-of-Oz file test with 5–6 target Algerian accountants & SMB owners across 3+ verticals (retail, clinic, contractor) + real validation in CNAS official utility/test validator and 2–3 local banks (e.g., BNA, BEA, CPA, Algérie Poste CCP).
- **Pass / Fail Threshold:** **PASS** if >= 4/6 accountants complete dry-run with `0` delimiter/encoding/centime-rounding errors and >= 80% prefer Atrium export over their current Excel macro; **FAIL** if >= 2 structural rejections remain or banks require incompatible proprietary specs (pivot: ship CNAS DAS + G50 + universal CSV first).

### S10 — Staff Self-Service Companion View
- **XYZ Hypothesis:** *If frontline staff can view only their own finalized payslips, monthly hours, and digital badge via a mobile-friendly self-view, at least **50% of invited staff** will open it within 7 days of payday and **manager "check my hours/pay" interruptions will drop by >= 30%** over 2 payroll cycles.* `[Hypothesis]`
- **Method:** Prototype usability test with 8–10 frontline staff (low-end Android + Arabic RTL + French) + security pen-test confirming zero horizontal privilege escalation (IDOR) between staff IDs.
- **Pass / Fail Threshold:** **PASS** if >= 7/8 locate latest net pay & clock-out timestamp unaided in < 30 s, >= 50% open within 7 days in pilot, and `0` cross-staff data leaks occur; **FAIL** if < 35% adopt or any authorization defect appears (pivot: double down on signed WhatsApp/PDF Payslip Share instead of a separate login portal).

---

## Stage 6 — Engineering & UX Readiness (8-State Matrix, Flags & Rollback)

### 8-State Matrix Across New/Updated Staff Flows
| State | S2 4-Tab Shell | S3 Kiosk Modal | S4 Offboarding Modal | S5 Attendance Grid | S7 Variable Pay / Holds | S8 Advance Installments | S9 Statutory Export |
|---|---|---|---|---|---|---|---|
| **Empty** | Contextual empty state CTA per tab | Full searchable prompt + "Add Staff" link if 0 | Block terminate with clear guidance if already terminated | Prompt to mark day or copy previous week | Zero-row explainer listing supported primes/overtime | "No active advances" compact card | Disable export + explain "Close a run first" |
| **Loading** | `TabTransitionPanel` skeleton per tab | Camera initializing spinner + HID ready state | Calculating leave/advance balance skeleton | Week switch shimmer preserving column headers | Slip recalculation button spinner | Balance fetch spinner | Progress bar + record count during ZIP/TXT build |
| **Error** | Tab boundary fallback with retry | Inline red error banner (unrecognized code / camera denied) | Preserve form state; show exact failed step (e.g., advance fetch) | Rollback optimistic cycle on save failure | Inline Law 90-11 warning (>8h/wk) or numeric validation error | Inline cap error (`>80%` salary) | Pre-flight error list (missing NSS, bad CCP key, invalid dates) |
| **Partial / Degraded** | Show Attendance/Directory if payroll role denied | Manual search/PIN fallback when camera/NFC/offline | Allow saving draft offboarding if PDF print unavailable | Show unpaired `in` punch as amber "Missing Out" | Flag held slips with clear reason badges; allow partial run review | Show paid vs. remaining installments clearly | Allow exporting ready slips while listing skipped/invalid rows |
| **Success** | Instant tab state + URL/session retention | Green banner + chime + timestamp + In/Out pill flip | Confirmation toast + printable Solde & Certificat modal | Instant cell update + recalculated weekly total | Recalculated net + audit note stamped on slip | Created voucher preview + updated payroll deduction preview | Download triggered + immutable export history log entry |
| **RTL / Arabic** | Mirror `BeadTabs`, tables, drawers (`dir="rtl"`) | Mirror arrow/badge layout; keep PIN/QR LTR (`bdi`) | Arabic official *شهادة عمل* & *مخالصة* print templates | Mirror Sat→Fri grid ordering and chevron arrows | Proper `tabular-nums` alignment for DZD amounts | Arabic *سند سلفة* print layout with RTL signatures | Keep fixed-width ASCII/Latin TXT spec compliant for portals |
| **Keyboard / A11y** | Arrow keys in `BeadTabs`; focus restore | Auto-focus scan input; Escape closes; `aria-live` result | Focus trap; destructive confirm requires explicit button | Arrow/Enter cycling on grid cells with `aria-label` | Tab-friendly numeric entry; `aria-describedby` hold notes | Proper `<label>` + error announcement on installments | Accessible checklist & clear non-color status icons |
| **Offline / Low-Net** | Read cached directory/attendance cleanly | Queue punches locally with "Pending sync" indicator | Draft locally; require online confirm to revoke active auth | Optimistic local update synced later | Block final payroll lock/approve offline (prevent race) | Queue draft voucher; warn before payroll deduction | Generate TXT/PDF client-side from verified snapshot |
| **Onboarding** | 1-time inline hint highlighting new Attendance/Payroll/History tabs | Quick setup tip for camera/NFC permission + test scan | Guided 3-step explainer on first termination (no surprise delete) | Auto-select vertical default workweek with editable tooltip | First-run walkthrough badge on optional Overtime/Primes drawer | Inline note explaining 1–6 month installment deduction | Pre-flight checklist showing required CNAS/NIF/NSS fields |

### Feature Flags, RBAC & Rollback Criteria
- **Feature flags:** `staff.unified_tabs_v2` (canary across 2 non-membership verticals first, then all 15), `staff.kiosk_qr_nfc`, `staff.offboarding_wizard`, `staff.variable_pay_ui`, `staff.statutory_exports_dz` (hidden until S9 passes), `staff.self_service_view` (hidden until S10 passes).
- **Security & Privacy:** Strictly preserve `canViewSensitivePayroll` on Payroll tab, `StaffPayrollSubView`, `StaffHistorySubView` salaries, and S9 exports; encrypt/scope S6 document attachments via signed short-lived URLs; log every termination, override, PIN reset, and export to audit trail without logging raw passwords/PINs/NSS in client console logs `[Inferred]`.
- **Instant Kill-Switch Triggers:** Immediately disable the affected feature flag (`< 5 min` remote toggle, no redeploy required) if: (1) any unauthorized role accesses salary/NSS/CCP data (`0`-tolerance security stop), (2) payroll net calculation deviates from `algerianPayroll.ts` unit suite (`> 0 DZD` regression), (3) kiosk punch failure/duplicate rate exceeds `1%` over 24 h, or (4) JS crash rate on Staff screen exceeds `0.5%`.

---

## Stage 7 — Measurement, Experimentation & Lifecycle Criteria

### Core Metrics & Instrumentation (Once Telemetry Is Enabled)
- **Primary KPI (North Star for Staff Screen):** Monthly Payroll Close Completion Rate (runs progressing `draft → approved → paid` inside Atrium without manual CSV abandonment).
- **Secondary KPIs:** % of non-membership verticals visiting Attendance/Payroll tabs weekly; Kiosk scan-to-confirm latency (p95 < 1.5 s) & failed-scan rate; % of terminations completing checklist + generating *Certificat de Travail*; Advance carryover dispute rate.
- **Guardrail Metrics:** Cross-role unauthorized view attempts (`0`), Attendance midnight date-mismatch bugs (`0`), Payroll calculation discrepancy tickets (`0`), Staff screen load LCP (< 2.5 s on 4G Android).

### Experiment Design Rules
- **MDE & Power:** Size A/B or stepped-wedge vertical canary rollouts for **minimum detectable effect (MDE) of +15% relative lift** in Payroll tab adoption (`alpha = 0.05`, `power = 0.80`) before declaring victory.
- **SRM Check:** Run Sample Ratio Mismatch check (`node researching-app-features/scripts/check-srm.mjs`) on flagged cohorts (expected 50/50 or 10/90 split; investigate if `p < 0.001`).
- **Novelty & Primacy Cycles:** Measure across **at least 2 full monthly payroll cycles (~60 days)** because monthly payroll features spike artificially on days 25–31 and suffer novelty bias in cycle 1.
- **Twyman's Law Guard:** Any extreme spike (e.g., > 200% overnight jump in punches or instant 100% payroll close rate) must be audited for double-counted punches, test/demo orgs, or mis-scoped event firing before shipping.
- **Holdout Group:** Maintain a **5–10% vertical/org holdout** during canary for S2 and S7 to separate seasonal payday spikes from true feature lift.
- **PMF & Sunset Criteria:** A `TEST FIRST` item (S9/S10) graduates to GA only when >= 40% of active eligible businesses use it in **2 consecutive payroll cycles** and report >= 70% "very disappointed if removed" / strong qualitative retention signal; otherwise iterate once or **sunset behind flag after 90 days** if weekly active usage stays `< 5%`.

---

## Suggested Implementation Sequence (For Future Build Turns — No Code Changed Here)
1. **Sprint 1 (Fast Wins, Type 2):** Ship **S1** (KPI bug, Algiers TZ, dynamic year, currency, persisted pins) + **S2** (enable 4-tab shell across all 16 verticals).
2. **Sprint 2 (Daily Ops & Safety):** Ship **S3** (`QuickPointageModal` QR/NFC/HID/search/error/debounce) + **S4** (Termination guard, checklist, *Solde de Tout Compte* & *Certificat de Travail*).
3. **Sprint 3 (Attendance & Dossier Depth):** Ship **S5** (dynamic workweek, holidays, real hours, bulk actions) + **S6** (`nss`, hire/contract/trial dates, alerts & doc vault).
4. **Sprint 4 (Payroll Control):** Ship **S7** (variable pay UI, bulk mark-paid, hold resolution) + **S8** (advance installments & signed voucher).
5. **Parallel Discovery Track:** Execute Stage 5 validation for **S9** (accountant/bank/CNAS EDI tests) and **S10** (self-service usability + IDOR security review) before writing production code for either.
