# Shared Task Screen — Feature Research & Prioritization Report

**Verdict:** `SHIP` (P0 bundle **T1–T3**, RICE `100.94–180.50`) · Sequence **T4–T8** (`DEFER`, RICE `43.75–90.00`) · Gate **T9–T10** (`TEST FIRST`, capped at `55%` confidence)
**Door Type:** Type 2 (Two-way door — reversible bugfixes, persistence, UX & notification wiring) for **T1–T8**; Type 1 (One-way door — relational dependency schema / 4th collection view architecture) for **T9–T10**
**DRI Role:** Product Engineering Lead (Shared Operations & Task Engine)
**Active Context Flags:** `codebase-audit` | `web-saas`
**Scope:** Shared Tasks workspace (`TasksWorkspace.tsx`, `TaskSlideOverInspector.tsx`, `QuickTaskModal.tsx`, `TaskCalendarPod.tsx`, `RoutineConfigModal.tsx`, `TaskDropdown.tsx`, and `tasksService.ts`) across all 16 business categories — pure research, **zero application code modified**.
**Evidence Baseline:** Direct static inspection of source files (`[Observed]`), external SMB task/ops review & workflow benchmarks (`[Benchmarked]`), logical deductions (`[Inferred]`), and unverified assumptions (`[Hypothesis]`). No live user interviews or analytics telemetry were available in this session.

---

## Stage 1 — Diagnosis (Non-Solution Problem Statement)

### 1.1 Problem Statement
Multi-branch SMB operators, managers, and shift staff across all 16 Atrium categories rely on a single shared operational workflow to assign daily follow-ups, run recurring shift checklists, and keep team work visible across unreliable networks — yet today, edits, bulk updates, saved filters, recurring schedules, and deadline reminders silently drop state, misfire on recurrence intervals, hide sync failures, or block direct navigation back to the work item at hand `[Observed]`. As a result, teams risk missed customer follow-ups, lost checklist completion history, inaccurate shift handovers, accidental task closures, and eroded trust in cross-device sync `[Inferred]`.

### 1.2 Already Built — Excluded From Missing-Feature Proposals
Do **not** re-propose these existing capabilities (`[Observed]`):
- 4-tab workspace (`My Day`, `Team Board`, `Daily Routines`, permission-gated `Automations`), List / Grid / Calendar toggle, KPI filter banner (`Active Open`, `Overdue & Blocked`, `Daily Routine Rate`), `downloadCsvSafe`, `Archive 90d+`, Shift-click multi-select, and floating bulk bar (`TasksWorkspace.tsx:113, 256, 1320-1344, 1859-1895, 2483-2490`).
- Multi-staff assignment (`direct`, `on_shift_role`, `team_pool`), claim-from-pool, blocked-reason prompt, single-task delete with Undo toast, task `@mention` comment notifications, and category-specific task starter presets (`QuickTaskModal.tsx:71, 461-471`; `TasksWorkspace.tsx:760-807, 819-910`).
- Recurring routine template configurator with Algerian `Sun–Thu` / `Mon–Fri` workweek toggle, `skipWeekends`, `skipHolidays`, and automation safety valves (`dryRun`, `dailyCap`, `killSwitched`) (`RoutineConfigModal.tsx:374-396`; `tasksService.ts:1824-1906`).
- Topbar `TaskDropdown` with open/active filter, inline checklist toggle, and stable row ordering while checking items (`TaskDropdown.tsx:266, 335-363, 470-490`).
- Supabase offline-first caching & hydration across `tasks`, `task_assignees`, `task_checklist_items`, `task_comments`, `task_activity`, `task_recurrences`, and `automation_rules` (`tasksService.ts:1937-2206`).

### 1.3 Cross-References to Prior Research Waves (No Double-Counting)
- **Wave 1–4 shared reports:** Global offline sync queue (W1), universal saved views/columns (W2), Recycle Bin (W3), `.ics` calendar feed (W4), record-level `@mentions` (W4), shift handover & Law 90-11 leave (W3). This report strictly targets **Task-screen-specific defects, unhooked schema fields, and Task/Routine/Calendar/Dropdown UX gaps**.

---

## Stage 2 — Research & Evidence

### 2.1 Repo-Verified Findings (`[Observed]`)
1. **Silent hydration errors, missing bulk audit trail & unsafe bulk delete:**
   - `tasksService.ts:1971-2019`: All 6 child/companion queries (`task_assignees`, `task_checklist_items`, `task_comments`, `task_activity`, `task_recurrences`, `automation_rules`) swallow Supabase errors via `.then((r: any) => (r.error ? [] : r.data || []))`, hiding RLS/network drops.
   - `TasksWorkspace.tsx:336-340`: `hydrateWorkspaceFromSupabase` failure (`res.ok === false`) is silently ignored unless `networkMode === 'offline'`.
   - `tasksService.ts:1453-1540`: `bulkUpdateTasks` records **zero `task_activity` audit entries** (`newActivity: []`) for bulk complete, priority, cancel, reassign, or delete.
   - `TasksWorkspace.tsx:913-932, 2488`: **Bulk delete fires immediately with no confirmation dialog and no Undo toast** (unlike single delete at lines `781-807`).
   - `tasksService.ts:833, 947, 996, 1122, 1189, 1380`: Mutations pass `expectedVersion: task.version` (`line 360`) without incrementing `version` locally between rapid writes.
   - `TasksWorkspace.tsx:273`: `pinnedTaskIds` is plain React `useState` (lost on reload).
   - `QuickTaskModal.tsx:212-221`: `new Date(\`${datePart}T${timePart}:00\`)` parses due timestamps in the browser's timezone instead of `Africa/Algiers` (`UTC+01:00`).
2. **Broken Saved Filter Views:**
   - `TasksWorkspace.tsx:996-1013`: `handleSaveCurrentFilter` only saves `status`, `priority`, `onlyMyDay`, and `onlyOverdue` — omitting `assigneeFilter`, `kindFilter`, `searchQuery`, and `sortBy`/`sortDir`.
   - `TasksWorkspace.tsx:499-509`: When *applying* a saved filter, `filteredTasks` **only checks `status` and `onlyOverdue`**, completely ignoring `priority` and `onlyMyDay`!
   - `tasksService.ts:1784-1800`: `deleteFilter` exists in the service but has **no UI trigger anywhere**; saved views are `localStorage`-only despite setting `isShared: true` (`TasksWorkspace.tsx:1012`).
3. **Routine recurrence, checklist data-loss & fake automation run bugs:**
   - `tasksService.ts:856-863`: Completing any `routine_checklist` task hardcodes `intervalDays: 1` and ignores the template's `frequency` (`weekly`/`weekdays`), `timeOfDay`, and `skipWeekends`/`skipHolidays` flags — so **weekly routines respawn tomorrow**.
   - `tasksService.ts:1066-1081`: `updateTask` matches checklist steps by **exact `label` string** (`current.checklist.find((c) => c.label === label)`). Fixing a typo in a checklist step inside `QuickTaskModal` **wipes `done`, `doneAt`, and `doneBy`** and recreates the row.
   - `tasksService.ts:1659`: `upsertRoutineTemplate` removes and recreates all assignees (`removedAssigneeIds: cur.assignees.map(...)`) on every save, discarding `acceptedAt`.
   - `QuickTaskModal.tsx:446-459`: Edit-mode Status dropdown omits `'blocked'`.
   - `RoutineConfigModal.tsx:538-541`: Delete Template fires immediately with **no confirm dialog or Undo**.
   - `TasksWorkspace.tsx:1025-1045`: `handleExecuteAutomation` passes **hardcoded fake `sampleCandidates`** (`auto_ref_${toAlgiersDateString()}`) instead of querying real overdue invoices / expiring records / low stock.
4. **Inspector truncation & `TaskDropdown` click-trap:**
   - `TaskSlideOverInspector.tsx:410`: Audit log silently stops at `item.activity.slice(0, 10)` with no `"Load more"`.
   - `TaskSlideOverInspector.tsx:323-396`: Comments cannot be edited or deleted, and `@mention` only picks **one** staff member via a dropdown.
   - `TaskSlideOverInspector.tsx:536-548`: Due date and linked record cannot be edited inline without launching `QuickTaskModal`.
   - `TaskDropdown.tsx:695-705`: Clicking **anywhere** on a task card immediately toggles it `done` — no Undo toast, no confirmation, and **no button to open that task's inspector drawer**.
5. **Unreachable `linkId` & shallow deep-links:**
   - `QuickTaskModal.tsx:753-778`: Users can select `linkType` and type a free-text `linkLabel`, but there is **no record picker**, leaving `linkId` blank.
   - `TasksWorkspace.tsx:2309-2314`: Clicking `"Open Record"` calls `setScreenAction(jump.targetScreen)` without passing `linkId`, landing at the top of the destination module instead of focusing the linked client/invoice/member.
6. **Calendar grid clipping & workweek bug:**
   - `TaskCalendarPod.tsx:73`: Month view hardcodes `Array.from({ length: 35 })` — **6-week months silently clip days 30–31**!
   - `TaskCalendarPod.tsx:37, 68, 72`: Hardcodes `startOfWeekSunday` instead of respecting `getDefaultWorkweekMode(category)` (`sun_thu` vs `mon_fri`). Read-only pills (no drag-to-reschedule, no quick-done, no mobile Day agenda).
7. **Unhooked schema fields (`evidenceUrls`, `requiresApproval`, `remindAt` / `task_due_soon`):**
   - `types/index.ts:9173, 9178` & `tasksService.ts:2104, 2107`: `evidenceUrls` and `requiresApproval` exist in types/create input, yet are **never read/written to Supabase** and hardcoded to `[]` / `false` on hydrate with zero UI.
   - `grep` across `src/`: `task_due_soon` and `remindAt` are stored and listed in notification preferences, yet **no scheduler or trigger ever fires `task_due_soon` or overdue escalations**.

### 2.2 External Market & Operations Benchmarks (`[Benchmarked]`)
- **SMB Task Management Complaints (G2 / Capterra / Reddit themes):** Recurring frustrations include (1) recurring tasks breaking checklist history or failing to respect weekly/holiday rules (`reddit.com`), (2) cosmetic `"blocked"` statuses without real dependency chaining (`reddit.com`), (3) notification blindness vs. critical overdue tasks silently slipping through cracks (`reddit.com`), and (4) sluggish mobile/offline sync causing data-overwrite conflicts in dead zones (`reddit.com`) `[Benchmarked]`.
- **Operations & Shift Handover Standards:** Structured shift transitions require mandatory **photo proof** (preventing "pencil-whipping" on cleaning/opening/maintenance checks), **SLA countdowns**, automatic **overdue escalation** (supervisor → manager at 80% / 100% SLA), and **offline-capable mobile tap checklists** with digital sign-off (`mestric.com`, `teamassurance.com`, `gaiasphere.io`, `productoo.com`) `[Benchmarked]`.

### 2.3 Key Hypotheses Requiring Validation (`[Hypothesis]`)
- **`H1` (for T9):** At least half of multi-step operational tenants (Manufacturing, Contractor, Auto Garage, Trading) actively manage sequential task chains where cosmetic `blockedReason` text causes out-of-order work `[Hypothesis]`.
- **`H2` (for T10):** Non-project teams (POS, Medical, Appointment) prefer List/My Day over Kanban, whereas project/garage/manufacturing teams want a drag-and-drop status board `[Hypothesis]`.

---

## Stage 3 — Align & Prioritize (Kano + RICE + HEART/GSM)

**Primary Metric:** Task execution & sync integrity rate — percentage of task edits, routine completions, and saved-view applications completing with **zero dropped state, zero silent sync errors, and zero accidental closures** (baseline not yet instrumented `[Hypothesis]`; instrument event counters before rollout).
**Guardrail Metrics:** (1) Bulk delete accidental-loss reports (`target = 0`), (2) Routine next-due-date mismatch vs. template `frequency` (`target = 0%`), (3) Notification noise complaints / mute rate (`< 5%` opt-out per 30 days), (4) Task screen p95 hydration latency (`<= 700ms`), (5) Mobile/offline conflict overwrite count (`target = 0`).

### Deterministic RICE Ranking (`node researching-app-features/scripts/score-rice.mjs --json`)
Formula: `adjustedScore = ((Reach * Impact * (Confidence/100)) / Effort) - riskPenalty`. Confidence `< 60%` deterministically caps verdict at `TEST FIRST`.

| Rank | ID | Feature | Kano | Reach | Impact | Conf. | Effort (pw) | Risk | Score | Verdict | Door |
|---:|:---:|---|---|---:|---:|---:|---:|---:|---:|:---:|:---:|
| 1 | **T1** | Cloud Sync Integrity, Audit Logs, Bulk Delete Safety, `version` Sync, `Africa/Algiers` Due Dates & Persistent Pins | *Must-Be* | 95 | 3.0 | 95% | 1.5 | 0.0 | **180.50** | `SHIP` | Type 2 |
| 2 | **T2** | Fix Saved Filter Views (Full Spec Save/Apply, Delete/Rename UI & Cloud Sync) | *Must-Be* | 80 | 2.0 | 95% | 1.0 | 0.0 | **152.00** | `SHIP` | Type 2 |
| 3 | **T3** | Fix Routine Recurrence, Checklist Typo Data-Loss, `QuickTaskModal` `'blocked'`, Template Delete Confirm & Real Automation Candidates | *Must-Be* | 85 | 2.5 | 95% | 2.0 | 0.0 | **100.94** | `SHIP` | Type 2 |
| 4 | **T4** | Inspector Polish (Uncap Activity `slice(0,10)`, Inline Due Edit, Multi-`@Mention`/Edit Comments) & `TaskDropdown` Safe-Open/Undo | *Performance* | 75 | 2.0 | 90% | 1.5 | 0.0 | **90.00** | `DEFER` | Type 2 |
| 5 | **T5** | Real Linked-Record Search Picker (`linkId`) & Exact Deep-Link Navigation | *Performance* | 80 | 2.0 | 90% | 2.0 | 0.0 | **72.00** | `DEFER` | Type 2 |
| 6 | **T6** | 42-Cell Calendar Fix, Workweek Start Mode, Drag-to-Reschedule & Mobile Day Agenda | *Performance* | 70 | 2.0 | 90% | 2.0 | 0.0 | **63.00** | `DEFER` | Type 2 |
| 7 | **T7** | Photo Proof / Evidence Attachments (`evidenceUrls`) & Manager Approval Gate (`requiresApproval`) | *Attractive* | 70 | 2.0 | 85% | 2.5 | 0.0 | **47.60** | `DEFER` | Type 2 |
| 8 | **T8** | Live `task_due_soon` Reminders, SLA Overdue Escalation & Shift-End Handover Digest | *Performance* | 70 | 2.5 | 75% | 3.0 | 0.0 | **43.75** | `DEFER` | Type 2 |
| 9 | **T9** | Task Dependencies (`Blocked By` / `Blocks`) & Auto-Unblock | *Attractive* | 50 | 2.5 | 55% | 5.0 | 0.5 | **13.25** | `TEST FIRST` | Type 1 |
| 10 | **T10** | Drag-and-Drop Kanban Board View (`To Do → Done`) with WIP Limits | *Attractive* | 55 | 2.0 | 55% | 4.5 | 0.5 | **12.94** | `TEST FIRST` | Type 1 |

---

## Stage 4 — Concept & Craft (3 Tiers + Concrete UI Placement)

### 4.1 Scoped Solution Tiers
- **Minimal**: Ship **T1 only** (`1.5 pw`) — surface hydrate errors, confirm/undo bulk delete, write `task_activity` on bulk actions, sync `version`, persist `pinnedTaskIds`, fix `Africa/Algiers` `dueAt` parsing. Low risk, zero schema change.
- **Recommended**: Ship **T1 + T2 + T3** (`4.5 pw`, all `SHIP`) — adds full Saved View save/apply/delete/sync (**T2**) and fixes weekly/weekday routine respawning, checklist label-wipe bug, missing `'blocked'` status in edit modal, template delete confirm, and clearly labels/wires real automation candidates (**T3**).
- **Bold**: Ship **T1–T8** (`15.5 pw`) — adds inspector polish + safe `TaskDropdown` (**T4**), real record-link picker/deep-links (**T5**), 42-cell draggable calendar (**T6**), photo proof & manager approval (**T7**), and live reminders/overdue escalation/shift handover (**T8**).

### 4.2 Exact Craft Spec for Recommended Bundle (`T1–T3`) + PR/FAQ Note
- **Sync / Error Banner (`TasksWorkspace` top):** When `hydrateWorkspaceFromSupabase` fails or any child table errors, show a non-blocking amber/red inline banner above `ScreenKpiBanner`: *"Cloud sync incomplete (checklists/comments may be outdated). [Retry]"* — never silently render `[]`.
- **Bulk Delete Guard (`KineticFloatingBulkBar`):** Clicking Delete opens a compact confirm dialog (`"Delete X selected tasks? You can undo for 8 seconds."`), logs `bulk_deleted` to `task_activity`, and shows a timed Undo toast restoring all `X` tasks.
- **Saved Views Drawer / Chips (`ScreenCollectionToolbar`):** Saving persists `status`, `priority`, `assignee`, `kind`, `search`, `alertsOnly`, `onlyMyDay`, `sortBy/Dir` (local + Supabase `task_saved_filters`). Applying enforces *every* stored field. Each saved view tile adds Rename & Delete (`Trash2`) icon actions with confirmation.
- **Routine Recurrence & Checklist Identity (`tasksService` + `RoutineConfigModal`):** Store `recurrenceId` link to template and compute next due date using the template's real `frequency` (`daily` / `weekdays` / `weekly`), `timeOfDay`, `workweekMode`, `skipWeekends`, and `skipHolidays`. Update checklist items by stable `id` (preserving `done`, `doneAt`, `doneBy` when renaming text) instead of exact `label` match. Add `'blocked'` + reason field inside `QuickTaskModal` edit mode, add confirm/undo on template delete, and disable/label `"Sample preview"` vs. real query runner on `handleExecuteAutomation`.
- **Motion & RTL:** Preserve existing `TabTransitionPanel`, `KineticSlideOverInspector`, and spring transitions; keep dates, times (`Africa/Algiers`), counts, and `tabular-nums` in `dir="ltr"` inside Arabic RTL layouts.
- **Draft Stakeholder Quote `[Draft — Not Real User Quote]`:** *"I used to fix one typo in a morning checklist and lose every checked box, and our weekly fridge check kept coming back every morning. Now views actually filter properly, deletes are undoable, and I trust what's synced."*

---

## Stage 5 — Validation & Pretotype Plan (Not Yet Executed)

> **Status:** None of the validation tests below have been executed in this session. Do **not** promote **T9** or **T10** past `TEST FIRST` until these run with real participants.

1. **Automated QA Smoke for P0 Bundle (`T1–T3`):**
   - **XYZ Hypothesis:** At least **100% of scripted QA checks** across T1–T3 (partial child-table RLS failure, bulk delete + undo, full saved-filter round-trip, weekly routine completion, checklist rename preserving `done`) will pass on staging within 1 test cycle.
   - **Pass / Fail Threshold:** **Pass** if `0` data-loss regressions, `0` wrong next-due-dates on `weekly`/`weekdays` templates, `0` silent sync failures. **Fail** if any single assertion fails.
2. **Painted-Door Test for `T9` (Task Dependencies — Type 1):**
   - **XYZ Hypothesis:** If we show an optional *"Link prerequisite task (Beta)"* button inside the `Blocked Reason` modal for 30 days, **at least 20% of tenants who mark >= 3 tasks `blocked`** will click it and complete a 2-question workflow poll.
   - **Pass / Fail Threshold:** **Pass (build pilot)** if `>= 20%` CTR and `>= 10` responses cite sequential blocking. **Fail (keep free-text reason)** if `< 8%`.
3. **Painted-Door + NN/g Usability Tasks for `T10` (Kanban View — Type 1):**
   - **XYZ Hypothesis:** At least **35% of active `Team Board` users in Manufacturing / Garage / Contractor / Project verticals** will toggle a `"Board (Kanban)"` preview option and prefer it over List in a 5-user non-leading usability session.
   - **Non-Leading NN/g Tasks:** (1) *"Show me how you track work that moved from assigned to waiting on a supplier today."* (2) *"You finished step 2 of yesterday's routine and need to update the wording on step 3—walk me through it."* (3) *"Find tasks assigned to Karim that are overdue."*
   - **Pass / Fail Threshold:** **Pass** if `>= 35%` vertical interest AND SUS `>= 68` (`calc-sus.mjs`) on prototype. **Fail** if `< 15%`.
   - **Synthesis Format:** Capture task completion (Pass/Fail/Assist), SEQ (1–7), friction quotes, and patterns in a standard **Rainbow Spreadsheet** (rows = observations, columns = participants P1–P5).

---

## Stage 6 — Execute, State Matrix & Rollout Plan

### 6.1 Thin Vertical Slice (`T1–T3`)
1. Slice A (`T1`): Error-propagating `hydrateWorkspaceFromSupabase` + retry banner + bulk-delete confirm/undo/activity log + `version` sync + `Africa/Algiers` `buildDueIso` + persisted `pinnedTaskIds`.
2. Slice B (`T2`): Complete `TaskSavedFilter.filterSpec` save/apply + Rename/Delete UI + optional Supabase table sync.
3. Slice C (`T3`): Template-aware `computeNextRecurrenceDate`, ID-based checklist diff in `QuickTaskModal`, `'blocked'` status in edit modal, template delete confirm/undo, real/explicit automation runner guard.

### 6.2 Required State Matrix

| State | Expected Behavior |
|---|---|
| **Onboarding** | Empty workspace shows vertical-aware starter guidance (`New Task`, `Configure Routines`, brief note on `My Day` vs `Team Board` vs `Sun–Thu` workweek). |
| **Empty** | Zero tasks shows clean CTA; zero filter hits shows `"Reset Filters"`; zero saved views hides empty section gracefully — **never** shows empty state for a failed cloud read. |
| **Loading** | Existing `SkeletonCollectionScreen` / `SkeletonTable` / `SkeletonCardGrid`; `"Load more"` and Retry show inline spinners without clearing visible tasks. |
| **Error** | Partial or full Supabase hydrate failure shows retryable banner naming affected data (e.g., checklists/comments/rules); failed saves revert local state and retain form draft. |
| **Partial/Degraded** | Stale cached tasks stay usable with timestamp badge; offline mutations queue safely; automation runner disables live mode when offline or missing server query. |
| **Success** | Toast shows exact outcome (`"Done · Next weekly occurrence: Tue 09:00"`, `"5 tasks deleted · Undo"`, `"View saved"`). |
| **RTL/Arabic** | Dates (`Africa/Algiers`), counts, `HH:MM`, and checklist fractions render `dir="ltr"` + `tabular-nums`; chevrons, drawers, and `TaskDropdown` mirror cleanly. |
| **Permission** | Read-only auditors and `view_only` roles see disabled actions with clear lock tooltip; only managers (`canManageAutomations`) edit/delete shared views, automation rules, and `requiresApproval` sign-offs. |
| **Destructive** | Bulk task delete, routine template delete, and saved-view delete require explicit confirmation modal before firing. |
| **Undo** | Single delete, bulk delete, and accidental `TaskDropdown` completion offer an 8-second `Undo` toast calling `restoreDeletedTask` / status revert. |
| **Keyboard/A11y** | `Enter`/`Space` toggles checkboxes, `Escape` closes modals returning focus to trigger, every icon button has localized `aria-label`, `>= 4.5:1` badge contrast. |
| **Offline/Low-Net** | Reads serve local cache clearly marked offline; edits queue with `expectedVersion` reconciliation on reconnect; `evidenceUrls` (T7) queue photos in IndexedDB until online. |

### 6.3 Rollout Funnel & Instant Kill-Switch
- **Internal Funnel:** `Fishfood` (engineering, 1 day) → `Teamfood` (all internal test workspaces, 2 days) → `Dogfood` (pilot tenants, 3 days).
- **Canary Rollout:** `10%` tenants (24h soak) → `50%` (48h) → `100%` behind `TASKS_INTEGRITY_V2` and `TASKS_SAVED_VIEWS_V2` flags.
- **Instant Kill-Switch:** Flip `TASKS_SAVED_VIEWS_V2=false` or `TASKS_ROUTINE_SCHEDULER_V2=false` (**keep T1 bulk-delete confirm/undo and sync error surfacing permanently enabled**). Trigger rollback if: (1) task hydration error rate exceeds `1.0%` over 15 minutes, (2) any version-conflict loop affects `> 0.5%` of writes, (3) any wrong recurrence spawn date is reported, or (4) p95 task-list load time regresses `> 30%`.

---

## Stage 7 — Measure & Lifecycle

- **A/B & Experiment Rigor (for future T9 / T10 Type 1 launches):**
  - Pre-register **MDE** (e.g., `>= 10%` relative improvement in on-time task completion), power `80%`, `alpha = 0.05`.
  - Run **Sample Ratio Mismatch (`check-srm.mjs`)** daily; if `p < 0.01`, halt lift interpretation immediately and debug assignment/tracking.
  - Run for **at least 2 full Algerian business weeks (Sun–Thu + Fri–Sat cycles)** to avoid novelty/primacy false wins.
  - Apply **Twyman's Law** sanity checks to any unusually large lift (`> 20%`). Maintain a `5%` **holdout** group for Type 1 launches (**T9**, **T10**) over 30–60 days to verify durable retention.
- **Post-Launch Follow-Up & Sunset Criteria:**
  - 30 days after **T7** (`evidenceUrls` / approval) or **T10** (Kanban), run a brief in-app usefulness check (target Sean Ellis PMF `>= 40%` *"very disappointed"* among target verticals).
  - **Sunset rule:** Any optional view/toggle used by `< 3%` of active weekly task users after 60 days enters deprecation review to prevent Task-screen bloat.
- **Final Lifecycle Decision:**
  - **`SHIP`:** **T1**, **T2**, **T3** (4.5 pw total, `>= 95%` confidence, zero Type 1 risk).
  - **`DEFER`:** **T4 → T5 → T6 → T7 → T8** (sequenced P1/P2 queue after T1–T3).
  - **`TEST FIRST`:** **T9** (Dependencies) & **T10** (Kanban Board) pending painted-door / usability evidence.
