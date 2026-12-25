# Shared Client Screen — Plain-Language Guide (Why, How & Where in the UI)

Here is a plain-language breakdown of all 10 Client-screen features — **why** each matters, **how it works**, and **where it appears in the UI**.

---

## Do Now (`SHIP` — Bugs & Daily Friction)

### 1. C1 — Fix Balance Wipe, Consent Safety, Silent Errors & Delete Undo
* **Why:** Several bugs right now can corrupt real money or break Algerian data-privacy rules (Law 18-07 / 25-11):
  * Recording a **partial payment** (e.g., 20,000 DA on a 100,000 DA debt) wipes the client’s entire balance to **0**.
  * Saving a client defaults marketing consent to **checked** and overwrites separate Email/WhatsApp choices.
  * Bulk email campaigns don’t check if a client **opted out**, risking fines and complaints.
  * If loading clients fails, the screen silently hides the error or shows old data with no warning.
  * Deleting one client fires immediately with no confirmation or undo.
* **How it works:**
  * Payments subtract only the **amount actually paid** (e.g., `100,000 − 20,000 = 80,000 DA`) instead of resetting to zero.
  * New clients start with marketing consent **unchecked**; Email and WhatsApp permissions stay independent; bulk campaigns automatically skip anyone marked `Opt-out` or without permission for that channel.
  * Failed loads show a clear retry notice; deleting a single client asks to confirm and gives a timed **Undo** toast; rapid back-to-back edits keep version numbers in sync so saves don’t clash.
* **Where in the UI:**
  * **Record Payment modal:** confirmation toast showing `"Paid X · Remaining Y"` and updated balance immediately in the table and Client 360 header.
  * **Add/Edit Client modal:** unchecked-by-default Email / WhatsApp consent checkboxes.
  * **Bulk Campaign modal:** live counter before sending (`"X eligible · Y skipped: opted out · Z skipped: missing email"`).
  * **Top of Client list:** dismissible retry banner when data fails to load or is showing cached offline data.
  * **Row menu / Delete button:** confirmation dialog + bottom Undo toast.

### 2. C2 — Save Custom CRM Fields + Fix Currency, Dates & Pinned Clients
* **Why:** Users can create custom fields (like *Delivery Zone* or *VAT Exemption*) and type values into them, **but there is no Save button** — everything disappears when you close the panel. Also, several numbers still hardcode `DA`/`DZD` even when a business uses another currency, dates use UTC instead of Algiers time, and pinned clients reset on page refresh.
* **How it works:**
  * Adds an explicit **Save** button (and a warning if you leave with unsaved edits) so custom field values are actually stored on that client.
  * Replaces hardcoded `DA`/`DZD` with the business’s configured currency and formats dates in `Africa/Algiers` time.
  * Saves pinned clients so favorites stay at the top after refreshing or coming back later.
* **Where in the UI:**
  * **Customer 360 → Vault / Details tab → Custom CRM Fields:** inline **Save changes** button and subtle `"Saved"` timestamp underneath the field inputs.
  * **Customer 360 header, Timeline, Wallet & Billing summary:** formatted in the business’s currency and local date/time.
  * **Client list table:** pin icon on each row that stays pinned after reload.

### 3. C3 — Remove Hidden List Caps & Add Search
* **Why:** Several lists silently cut off older records with no clue they were hidden — invoices stop at **10**, timeline items at **20**, the link-related-client dropdown at **50**, wallet ledger at **8** (or **5**), notes at **6**, and the batch badge print sheet at **8**. Businesses with lots of clients or history literally can’t find older items.
* **How it works:**
  * Adds **Load more** buttons and quick filters so nothing is hidden forever.
  * Replaces the fixed 50-item related-party dropdown with a searchable typeahead box across *all* clients.
  * Adds page navigation (`Page 1 of N`) and `"Select all filtered"` for printing CR80 badge sheets.
* **Where in the UI:**
  * **Customer 360 → Billing tab:** `"Show more invoices"` button + count (`"Showing 10 of 42"`).
  * **Customer 360 → Timeline tab:** filter chips (All / Invoices / Payments / Messages / Notes) + `"Load more"`.
  * **Customer 360 → Relationships tab:** searchable client picker instead of a truncated dropdown.
  * **Customer 360 → Wallet & Notes sections:** `"View full history"` expand button.
  * **Client list → Batch Badge Print modal:** pagination bar (`< 1 / 4 >`) or select-all option.

---

## Next Up (`DEFER` — High-Value Improvements)

### 4. C4 — Live Algerian Fiscal/Phone Check & Duplicate Warning Before Saving
* **Why:** Right now the Add/Edit form only checks that the name isn’t blank. Staff can type invalid `NIF`/`NIS`/`AI`/`RC` codes (causing B2B invoices to be rejected) and accidentally create duplicate clients because duplicate detection only shows *after* you save and open the profile.
* **How it works:**
  * Checks formats as you type: **NIF** (15 digits; accepts legacy 20 with a note), **NIS** (15 digits), **AI** (11 digits), **RC** standard CNRC format, and Algerian phone numbers (`+213` / `05–07` / landlines).
  * Runs the duplicate check *inside* the form before saving, offering **Open existing**, **Link to existing**, or **Create anyway**.
* **Where in the UI:**
  * **Add/Edit Client modal:** small green check / amber warning helper right under Phone, NIF, NIS, AI, and RC inputs.
  * **Top banner inside the Add/Edit modal** (above Save): yellow alert card listing possible matching clients as soon as a phone, email, or NIF matches.

### 5. C5 — B2B Payment Terms, Hard Credit-Hold & Protected Balance
* **Why:** Currently `Over credit` is just a passive filter, and anyone editing a client can type over their current balance directly. Distribution, garage, manufacturing, and contractor businesses need real guardrails so staff don’t keep shipping to over-limit accounts.
* **How it works:**
  * Lets managers assign **payment terms** (`Cash on Delivery`, `Net 15`, `Net 30`, `Net 60`, or custom) and toggle a **Credit Hold**.
  * Makes the client’s running balance **read-only** (derived from invoices & payments). Any manual opening-balance change requires a **manager override + reason**, logged in the audit trail.
  * When a new credit invoice pushes the client past their credit limit (or they are on Credit Hold), invoicing stops unless a manager approves an override.
* **Where in the UI:**
  * **Add/Edit Client modal → Credit & Billing section:** Payment Terms selector, Credit Limit input, Credit Hold switch, and locked Balance field with an `"Adjust balance (manager)"` button.
  * **Client list row:** visible `"Credit Hold"` or `"Over limit"` status badge.
  * **New Invoice composer:** warning banner + disabled Save button when blocked, with `"Manager override"` option.

### 6. C6 — Safer Bulk Actions & Richer Campaign Templates
* **Why:** Multi-selecting clients today only supports VIP, Delete, and Campaigns — you can’t tag, move stages, or reassign a branch in bulk. Campaign messages also miss useful variables like client `NIF` or invoice due date, and have a small placeholder replacement bug.
* **How it works:**
  * Expands the bulk selection bar so managers can update multiple clients at once (with undo where applicable) and preview exactly who will be messaged vs. skipped before sending.
  * Adds `{{nif}}`, `{{due_date}}`, and `{{company_phone}}` message tokens and fixes the `{{amount}}` template bug.
* **Where in the UI:**
  * **Sticky floating toolbar at the bottom of the Client list** (appears when 1+ rows are checked): buttons for *Tag*, *Change Stage*, *Assign Branch*, *Export CSV*, and *Send Campaign*.
  * **Bulk Campaign composer:** clickable token chips under the message box + consent breakdown summary before hitting Send.

### 7. C7 — Real Document Vault (Actual File Upload, Preview, Download & Expiry)
* **Why:** The current Document Vault **only saves the file name and size** — it never uploads the actual file, creates a fake `24 KB PDF` when you type a name manually, and gives you no way to view, download, delete, or track expired documents (like RC, insurance, driver licenses, or *carte fellah*).
* **How it works:**
  * Uploads actual PDF/image/DOCX files to private, tenant-locked cloud storage.
  * Generates secure temporary links so authorized staff can **preview** or **download** the real file, **soft-delete** outdated files with an audit record, and add an optional **expiry date** that flags renewals 30 days ahead.
  * Removes the fake-size text entry (or relabels it clearly as *"Log paper copy location — no digital file"*).
* **Where in the UI:**
  * **Customer 360 → Vault tab:** drag-and-drop / upload button with progress bar, optional *Expiry Date* field, and on each document row: **Preview**, **Download**, **Delete** buttons plus an `"Expires in X days"` badge.

### 8. C8 — Bring the Other 7 Verticals Up to Full Parity
* **Why:** 9 business categories share the full-featured `VerticalClientsWorkspace`, while **7 categories** (*Medical, Trading, Education, Appointments, Freelance, Venue*, and *Membership*) use older standalone screens that miss list-level email/WhatsApp sending, RFM filters, smart presets (`Dormant 45d`, `Over credit`, `Missing tax`), duplicate merge shortcuts, and/or unified billing actions.
* **How it works:**
  * Packages the shared CRM toolbar, smart filter chips, campaign button, and Customer 360 billing tab into reusable components plugged into those 7 screens — without rewriting their custom vertical tables or fields (like patient charts or student records).
* **Where in the UI:**
  * **Top toolbar and slide-over inspector** of those 7 vertical Client/Patient/Student/Member/Renter screens, matching the layout and controls of the main Clients screen.

---

## Test Before Building (`TEST FIRST` — Bigger External / Schema Bets)

### 9. C9 — Automated WhatsApp Business API & Auto-Stop Opt-Out
* **Why:** Today WhatsApp sending opens a manual chat checklist for staff to tap one by one. Businesses want automated appointment/payment reminders and automatic removal of anyone who replies `STOP` / `ARRÊT` / `إيقاف` — **but** Meta charges per-message fees and requires business verification and template approval.
* **How it works:**
  * Connects to Meta’s official WhatsApp Business API to send approved EN/FR/AR templates directly from Atrium, tracks sent/delivered/read status on the timeline, and automatically sets `Opt-out` when a client replies `STOP`.
* **Where in the UI:**
  * **Bulk Campaign modal & Automation rules:** new `"Automated WhatsApp (API)"` channel alongside manual Click-to-WhatsApp, plus delivery status ticks on the **Customer 360 → Timeline**.
  * *Recommended first step:* put a lightweight `"Interested in automated WhatsApp?"` opt-in button inside the existing WhatsApp modal to check real demand before paying for Meta integration.

### 10. C10 — Corporate Parent / Branch Accounts & Multiple Contacts
* **Why:** Bigger B2B clients (factories, contractors, logistics chains) often have one headquarters paying the bill, several delivery sites, and separate people for buying, accounting, and receiving. Today each one tends to become a separate, unconnected client record.
* **How it works:**
  * Lets one **Parent Company** hold multiple linked **sites/subsidiaries** and named **contacts** (Buyer, Accountant, Site Manager), with one combined statement/balance and optional shared credit limit.
* **Where in the UI:**
  * **Customer 360 → Relationships / Overview tab:** expandable `"Company Structure"` tree showing parent, child branches, and contact roles.
  * **Billing tab:** toggle between `"This site only"` and `"Consolidated company balance"`.
  * *Recommended first step:* interview 12 B2B businesses first to confirm enough customers actually need this before changing the core database schema.
