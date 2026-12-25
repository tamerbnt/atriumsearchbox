# Execution, Rollout & Experimentation Playbook (Stages 6–7)

Ship safely behind controls, verify causality with statistical rigor, and retire features that stop earning their keep.

## Stage 6 — Execution & Safe Rollout

### 1. Thin Vertical Slice
Define the smallest end-to-end slice delivering complete user value (UI → state → backend/storage → error handling → analytics). Defer polish layers to v1.1 rather than shipping broken horizontal layers.

### 2. Mandatory State & Edge-Case Matrix
Every feature spec must explicitly define all 8 states:
- **Loading:** Skeleton / progress indicator / optimistic state (avoid layout shift).
- **Empty / Zero-Data:** Explain value + single clear primary action.
- **First-Time Onboarding:** Contextual guidance without modal walls.
- **Offline / Flaky Network:** Cached read / retry queue / clear status banner.
- **Error / Partial Failure:** Human cause + exact recovery action (never generic *"Something went wrong"*).
- **Permission Denied:** Graceful fallback + link to OS/browser settings without nagging loops.
- **Destructive Action Confirmation:** Clear consequence naming the item affected.
- **Undo / Recovery:** Reversibility window (e.g., toast Undo, Trash/Archive) whenever feasible.

### 3. Internal Dogfood Funnel (Google Model)
1. **Fishfood:** Core product pod (engineers + designer + PM) testing raw early builds.
2. **Teamfood:** Target internal department or small trusted cohort matching the real use case.
3. **Dogfood:** Broad internal daily use to catch edge cases, performance issues, and annoyance fatigue.

### 4. Progressive Rollout & Kill Switch
Wrap new behavior in a **feature flag** with an **instant kill switch** (disable without code rollback/redeploy).
- Standard ramp: **Canary `1%` → `5%` → `25%` → `50%` → `100%`**.
- Hold each step long enough to observe error logs, latency, and guardrail alerts.
- Define **exact auto-halt / kill-switch trigger** (e.g., *"crash rate `+0.2%`, p95 latency `+150ms`, or checkout error rate `>1%`"*).

---

## Stage 7 — Experimentation Rigor & Lifecycle

### 5. A/B Testing Rigor Checklist *(Type 1 & Live Traffic Experiments)*
1. **Pre-test MDE (Minimum Detectable Effect):** Confirm sample size and baseline rate can detect a lift worth the engineering cost before starting (avoid underpowered tests).
2. **SRM (Sample Ratio Mismatch) — First Gate:** Run `node scripts/check-srm.mjs --expected <ratios> --observed <counts>`.
   - Chi-square goodness-of-fit test (`p < 0.01`, e.g., `chi2 > 6.635` for 2 arms).
   - **Rule:** If SRM triggers, **stop immediately and mark results invalid**. Investigate crashes, redirect drops, bot filtering, or logging bugs before trusting any lift.
3. **Novelty & Primacy Effect Check:** Run for **complete weekly cycles** (minimum 1–2 weeks; longer for low-frequency actions) and segment **new vs. returning users** to separate curiosity spikes from durable value.
4. **Twyman's Law Sanity Check:** *"Any figure that looks surprisingly large is almost certainly wrong."* Audit double-firing events, tracking leaks, or survivorship bias before celebrating big wins.
5. **Global Holdout *(Type 1 / Strategic Portfolios)*:** Keep a small long-term holdout (`1%–5%`) excluded from cumulative changes over 3–12 months to catch cannibalization and measure true net impact.

### 6. Sean Ellis PMF Check *(Major New Features / Products)*
Ask active users who experienced the core value:
> *"How would you feel if you could no longer use this [product/feature]?"*
- Options: `Very disappointed` | `Somewhat disappointed` | `Not disappointed`
- Benchmark: **`>= 40%` "Very disappointed"** signals strong fit ready to scale; `< 40%` means iterate before aggressive rollout.

### 7. Feature Sunsetting & Deprecation Lifecycle
Prevent permanent feature bloat by defining retirement rules upfront:
- **Sunset Triggers:** Usage `< X%` of active users after 90 days, disproportionate maintenance/bug cost, or strategic pivot.
- **Deprecation Notice:** Clear in-product warning + data export/migration path + date before removal.
- **Flag & Code Cleanup:** Remove dead feature flags and unused code paths promptly after full ramp or sunset.

## Exit Gate
- All 8 UI/system states addressed.
- Feature flag, progressive ramp, and numeric kill-switch trigger defined.
- SRM/MDE/Novelty/Twyman checks included for experiments, plus explicit sunset criteria for Type 1 features.
