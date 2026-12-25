# Concept & Craft Playbook (Stage 4)

Convert a single prioritized opportunity into concrete, buildable, unambiguous options.

## 1. DRI Assignment (Apple Model)
Name **one Directly Responsible Individual role** (e.g., *Lead Product Designer* or *Checkout Tech Lead*) accountable for the final decision, quality bar, and cross-functional trade-offs. Avoid committee ownership.

## 2. Divergent Ideation — Crazy 8s *(when exploring greenfield or stuck flows)*
- Generate **8 structurally distinct ideas** quickly (varying workflow, entry point, automation level, or mental model—not just 8 button colors).
- Push past the obvious first idea; include at least one inversion (*"what if this step disappeared completely?"*).

## 3. Apple "10-to-3-to-1" Design Funnel
- **Type 1 (Major Bets):** Explore broadly (6–10 rough paths internally) → prune weakest → present **3 finalists** → converge on **1 recommended direction**.
- **Type 2 (Small Tweaks):** Skip the 10-path sweep; directly compare **3 concise options** → recommend **1**.

### Mandatory 3-Tier Output Structure
Always output exactly **3 distinct options** before naming the winner:
1. **Minimal (Low-Effort):** Smallest safe change fixing the core friction; fastest time-to-learn.
2. **Recommended (Balanced):** Optimal ratio of user impact, craft quality, maintenance cost, and reversibility.
3. **Bold (Rethink):** Structural leap (automation, eliminating steps, paradigm shift) if constraints were looser.

Compare each option on: *Scope | Effort | Expected Upside | Guardrail / Privacy Risk | Reversibility | Why Pick / Reject*.

## 4. Paired Design Cadence
Balance two perspectives explicitly before locking a spec:
- **Blue-Sky Pass:** What is the ideal effortless user experience if implementation cost were zero?
- **Engineering-Reality Pass:** Which parts deliver 80% of that value safely inside existing architecture, latency budgets, and platform limits?

## 5. Pixel-Level Functional Specification (Eliminate Ambiguity)
Specify concrete details for the **Recommended** tier so engineering doesn't guess:
- **Entry Point & Trigger:** Exact screen, gesture, menu, or event.
- **Hierarchy & Layout:** Primary action vs. secondary/destructive actions, responsive breakpoints (`mobile`, `tablet`, `desktop`).
- **Typography & Microcopy:** Exact labels, helper text, error copy (state *what happened + how to fix*), confirmation copy. Never write `"TBD copy"`.
- **Motion & Tactile Feedback:** Transition trigger, duration/easing guidance, reduced-motion fallback, haptic cue (mobile).
- **Data Contract & Latency:** Optimistic UI vs. spinner vs. skeleton; timeout threshold; retry behavior.

## 6. Demo-Critique-Refine Check
Evaluate the recommended concept as a **walked end-to-end flow** (trigger → happy path → interrupted path → edge case → recovery), not abstract bullet points. Ask:
- *Where would a first-time user hesitate for >3 seconds?*
- *What can be removed without losing core value?*
- *What happens if the user hits Back/Undo mid-flow?*

## Exit Gate
- Single DRI role named.
- Exactly 3 distinct options (*Minimal / Recommended / Bold*) with explicit trade-offs.
- Recommended option specifies copy, flow, key interaction details, and feasibility constraints.
