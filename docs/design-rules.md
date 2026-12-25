# BioChemX Design Rules (`docs/design-rules.md`)

Distilled once from `ui-ux-pro-max`, `design-taste-frontend`, and `frontend-design` for consistent, tactile, zero-slop UI across all BioChemX subjects and games.

---

## 1. Visual Identity & Color System
- **Themes:**
  - **Bàn Thí Nghiệm Sứ Trắng (Light):** Canvas `#F5F7FA`, Surface `#FFFFFF`, Muted `#EEF2F7`, Border `#DCE3EE` / `#B8C5D9`, Text `#0F172A` / `#475569`.
  - **Phòng Phổ Tối (Dark):** Canvas `#0D1520`, Surface `#152030`, Muted `#1B293D`, Border `#243447` / `#354A63`, Text `#F1F5F9` / `#94A3B8`.
- **Subject Primary Accents:**
  - Chemistry (`[data-subject="chem"]`): Cobalt `#0B5ED7` (light) / Sky `#38BDF8` (dark).
  - Biology (`[data-subject="bio"]`): Emerald `#15803D` (light) / Mint `#4ADE80` (dark).
- **Semantic Accents:**
  - Analytical Teal (`--accent-success`): `#0F766E` / `#2DD4BF` (Detective, Equilibrium, correct feedback).
  - Catalyst Amber (`--accent-amber`): `#D97706` / `#FBBF24` (Domino, Electrochem, streak, combo, hints).
  - Alert Crimson (`--accent-danger`): `#DC2626` / `#F87171` (Impostor, wrong feedback, shield damage, explosion).
- **Hard Bans:**
  - **ZERO violet, purple, indigo, or lavender** in UI chrome, accents, gradients, or diagram fills (except literal chemistry indicator swatches when chemically accurate, e.g. neutral litmus).
  - **ZERO emoji** as UI icons — 100% Lucide React icons or custom inline SVG.
  - **Minimum contrast ≥ 4.5:1** for all body and label text in both Light and Dark themes.

## 2. Typography & Copy Discipline
- **Families:** `Be Vietnam Pro` for all UI & prose (`16px` base, `1.55–1.6` line-height, headings `-0.03em` tracking, max reading measure `< 78ch`); `JetBrains Mono` with `font-variant-numeric: tabular-nums` strictly for numerical readouts (scores, timers, HP, voltages, wavenumbers, formulas/data tables).
- **No AI Slop Copy or Chrome:**
  - Never use `text-transform: uppercase` on eyebrows, badges, or secondary labels — use clean sentence case in natural Vietnamese.
  - Never use decorative numbered eyebrows (`01 / 02 / 03`) unless representing an actual ordered sequence.
  - Keep all user-facing UI text, button verbs, chemistry terms (CTGDPT 2018 IUPAC), and errors in crisp, direct Vietnamese.

## 3. Layout, Rhythm & Responsive Safety
- **Equal Edges:** All primary page content aligns to `.wrap` (`min(1160px, 94%)`) with consistent radii (`20px` outer panels, `12px–14px` interactive cards/buttons, `999px` status pills).
- **Touch & Accessibility Floor:**
  - Every interactive button, link, card action, and toggle has **`min-height: 44px; min-width: 44px`** and at least `8px` gap between adjacent targets.
  - Always preserve `:focus-visible` (`3px solid var(--accent-primary); outline-offset: 2px`).
  - Every icon-only button has `aria-label`; decorative SVGs use `aria-hidden="true"`.
- **Zero Horizontal Overflow:** `0px` horizontal scroll from `320px` to `1440px+`. Tables, KaTeX blocks, and SVG diagrams scale fluidly (`max-width: 100%`, `overflow-x: auto` inside local containers only).
- **Tailwind CSS v4 Rule:** Keep element resets in `src/index.css` strictly inside `@layer base`.

## 4. Motion & Tactile Micro-Interactions
- **Timing:** `180ms–260ms` with crisp deceleration (`cubic-bezier(0.22, 1, 0.36, 1)`). Animate GPU-composited properties (`transform`, `opacity`, `box-shadow`, `border-color`) — never animate `width`/`height` layout thrashing except progress fills via `transform` or clean bar transitions.
- **Tactile Feedback:**
  - Linked cards lift gently (`translateY(-2px)`) with crisp subtle elevation on hover and press (`scale(0.985)`) on `:active`; directional arrows nudge `translateX(3px)`.
  - No scroll-triggered card fade-ins, no random blinking, no 3D hover tilt.
- **Game Signature Moments:**
  - **Boss 2.0:** Smooth HP bar drain, shield crack shake, combo pulse, crisp skill card hover.
  - **Domino:** Flask explosion shake (`260ms`) on wrong trap card + glowing reaction step connectors.
  - **Memory:** Tactile 3D CSS flip (`240ms`) with subtle lab back-pattern + clean match confirm pulse.
  - **Electrochem:** Animated electron flow dashes (`stroke-dashoffset`) on completed Galvani circuit + LED glow + crisp electrode slot selection.
  - **Equilibrium:** Smooth damped SVG gauge needle (`240ms`) + reactor status glow (steady teal / warning amber / alert crimson) + tactile 3-way lever controls.
  - **Detective & Impostor:** Tactile reagent tubes with fluid hover + forensic evidence step highlight.
- **Reduced Motion:** Always honor `@media (prefers-reduced-motion: reduce)` by disabling animations/transitions cleanly without hiding any content.

## 5. SVG Standards
- Standalone data SVGs in `public/data/chem/images/` stay `< 15 KB`, crisp white `#FFFFFF` rounded canvas with `#DCE3EE` border (legible in both Light & Dark modes), no external fonts/URLs, high-contrast `#0F172A` ink.
