# Platform, Accessibility, Codebase Audit & Ethics Checklist

Load only the sections matching active context flags (`codebase-audit`, `mobile-ios`, `mobile-android`, `web-saas`).

## 1. Codebase & UI Audit (`codebase-audit`)
- Walk real user flows end to end across source/routes/components (entry → happy path → error/empty/offline → exit).
- Inspect for missing states (no skeleton, blank white screens, swallowed errors, unconfirmed deletes, dead ends without Back/Cancel).
- Check hardcoded strings, inconsistent component tokens, duplicated forms, and unnecessary multi-step friction.
- Flag latency traps (blocking main thread, unpaginated lists, missing optimistic feedback causing double-taps).
- **Redact secrets/PII** if spotted in configs, fixtures, or comments; cite `path:line` only.

## 2. Apple HIG Audit (`mobile-ios`)
- Native navigation patterns (Tab Bar for top-level destinations, Navigation Stack for drill-down, standard Sheets, Context Menus).
- Preserve system gestures: never block edge swipe-back.
- Typography: San Francisco / system dynamic scaling (**Dynamic Type**) without clipped labels or truncated controls.
- Minimum touch target: **44 × 44 pt**.
- Dark Mode / Light Mode semantic color tokens (no harsh inverted bitmaps).
- **VoiceOver:** Explicit accessibility labels, hints, traits (`Button`, `Selected`, `Expanded`), and logical focus order.
- Haptics used sparingly to confirm meaningful actions, never noise.

## 3. Material Design 3 Audit (`mobile-android`)
- Structural MD3 components (Bottom Nav Bar on mobile, Navigation Rail on tablet/large screens, Top App Bar, FAB for single primary action).
- Preserve Android **predictive back** gesture and clear Up navigation.
- Typography: System font scaling (**sp** units) tested at large accessibility scale without overlapping text.
- Minimum touch target: **48 × 48 dp**.
- Elevation/surface tinting accurately separates hierarchy and modals.
- **TalkBack:** Meaningful content descriptions, semantic roles, live regions for dynamic errors/toasts.

## 4. Web & WCAG 2.2 AA Audit (`web-saas`)
- **Target Size (SC 2.5.8):** Minimum **24 × 24 CSS px** floor (aim `>=44 px` for touch-first flows), adequate spacing to prevent mis-taps.
- **Contrast (SC 1.4.3 & 1.4.11):** `>= 4.5:1` normal text, `>= 3:1` large text (`>=18 pt` / `14 pt` bold) and UI components/borders/icons.
- **Non-Color Indicators (SC 1.4.1):** Never rely solely on red/green color—pair with text labels and/or icons.
- **Focus Appearance (SC 2.4.11–12):** Keyboard focus ring visible, unobscured by sticky headers, strong contrast (`>=2 px` perimeter or equivalent).
- **Dragging Alternatives (SC 2.5.7):** Every drag-and-drop or slider action offers a single-pointer/click alternative (buttons/menu).
- Keyboard navigation works cleanly (`Tab`, `Enter`, `Space`, `Esc` closes modals and restores focus).
- Respect `prefers-reduced-motion` and responsive viewports without horizontal scroll.

## 5. Privacy, Trust & Anti-Dark-Pattern Audit *(All Platforms)*
- **Contextual Permission Pre-Prompts:** Explain *why* the app needs Camera, Location, Notifications, or Tracking *before* triggering the native OS prompt.
- **Symmetric Choices:** *Accept* and *Reject / Dismiss* carry equal visual weight—no tiny grey "No thanks" link.
- **Zero Confirmshaming:** Never guilt-trip users in decline/cancel buttons (*"No, I prefer wasting money"*).
- **No Forced Continuity / Hidden Billing:** Trial conversion date, price, and cancellation path clearly shown upfront; canceling is as easy as subscribing.
- **Unchecked Opt-Ins:** Marketing, telemetry sharing, and add-ons default to OFF (explicit affirmative consent).
- **Frictionless Deletion & Data Export:** Account deletion and export accessible directly inside settings—no forced support emails or maze menus.
- **Plain-Language Privacy:** Short, readable summary right next to data collection points.

## Severity & Ethics Penalty Mapping
- Any dark-pattern violation, inaccessible core flow (`WCAG AA` blocker), or forced permission trap adds **`+1` to `+3` RiskPenalty** in Stage 3 RICE scoring and must be flagged prominently in the Executive Verdict.
