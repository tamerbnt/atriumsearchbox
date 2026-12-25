# Validation & Pretotyping Playbook (Stage 5)

Test riskiest `[Hypothesis]` items *before* investing full engineering effort. Never claim validation "passed" without real participant or experiment data.

## 1. Alberto Savoia Pretotyping
- **Law of Market Failure:** Most new ideas fail because nobody wants them, even when built well.
- **YODA (*Your Own Data*):** Prioritize observed behavioral evidence ("skin in the game") over opinions or polite compliments.

### Mandatory XYZ Hypothesis Format
```text
At least [X]% of [Y: specific user segment] will [Z: concrete observable action] within [Timeframe].
```
*Weak:* "Users will like smart reminders."
*Strong:* "At least 18% of active free-tier users who miss 2 weekly check-ins will enable smart reminders within 7 days of seeing the prompt."

### Choose the Lightest Pretotype (Ranked Cheapest → Heaviest)
| Method | When to Use | Skin-in-the-Game Signal |
| :--- | :--- | :--- |
| **Fake Door** | Testing demand for an unbuilt feature/button | Click rate + waitlist/email commit (be transparent; show "Coming soon" + undo, avoid deceptive dead ends) |
| **Video / YouTube Pretotype** | Explaining a novel concept before building | Watch completion + sign-up / pre-order conversion |
| **Pinocchio** | Static non-functional shell to test ergonomics/placement | Placement discovery, reachability, intent |
| **Concierge** | Delivering the outcome manually (user knows it's human) | Repeat requests, willingness to pay/share data |
| **Wizard of Oz** | Front-end looks automated; human runs backend | Task completion, accuracy bar, latency tolerance |
| **Provincial** | Roll out to one tiny micro-market / segment first | Real retention inside the bounded cohort |

## 2. NN/g Moderated Usability Testing Protocol
Default sample: **5–8 representative users per distinct persona** for qualitative issue discovery.
1. **Intro & Consent (2 min):** *"We're testing the product, not you. There are no wrong answers. Pause anytime."* Confirm recording consent.
2. **Warm-Up (3 min):** Current habit/context (anchored in a recent past event).
3. **Realistic Task Scenarios (20–30 min):** Goal-based prompts with **zero UI words or hints**.
   - *Bad (leading):* `"Click Export and save as CSV."`
   - *Good:* `"Your accountant asked for last month's expenses in a spreadsheet. Get that ready to send."`
4. **Think-Aloud Facilitation:** Stay silent during pauses; use neutral prompts only (*"What are you expecting to happen here?"*).
5. **Post-Task & Debrief (5 min):** Collect SEQ, SUS (if end-to-end flow), and *"What surprised you most?"*

## 3. Standardized Usability Metrics
- **SEQ (Single Ease Question — task level):** Immediately after each task: *"Overall, how difficult or easy was this task?"* (`1 = Very Difficult` to `7 = Very Easy`). Flag tasks scoring `< 5.0` mean for redesign.
- **SUS (System Usability Scale — overall flow):** 10 alternating Likert items (`1 = Strongly Disagree` to `5 = Strongly Agree`). Run `node scripts/calc-sus.mjs --scores ...` or compute:
  - Odd items (1,3,5,7,9): `score - 1`
  - Even items (2,4,6,8,10): `5 - score`
  - Sum all 10 × `2.5` → `0–100` scale. Benchmark: **68 average**, **`>=80` excellent**, `<50` critical friction.

## 4. Information Architecture Validation *(when navigation/labels change)*
- **Card Sorting** *(Open = users invent group names; Closed = users sort into your labels)*: Use before finalizing menus/settings.
- **Tree Testing:** Text-only hierarchy test with 3–5 findability tasks (no visual design clues). Pass benchmark: high direct success rate without backtracking.

## 5. Rainbow Spreadsheet Synthesis
Matrix for fast cross-participant pattern detection:
- **Rows:** Specific behaviors, tasks, confusions, or `[Hypothesis]` checks.
- **Columns:** `Participant P1..Pn` + `Count` + `Severity (0–4)` + `Fix / Next Step`.
- Mark cell with `✓` (observed) or color tag; patterns spanning **3+ of 5–8 users** form visible priority bands.

## Exit Gate
- Riskiest `[Hypothesis]` items mapped to at least one **XYZ Hypothesis** + pretotype/usability test.
- Tasks contain zero leading UI labels.
- Explicit pass/fail thresholds defined *before* testing begins.
