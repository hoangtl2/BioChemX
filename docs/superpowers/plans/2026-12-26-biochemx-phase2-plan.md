# BioChemX — Phase 2 & Overnight Execution Plan (`overnight/2026-12-26`)

- **Branch:** `overnight/2026-12-26` (never force-push or push directly to `main`)
- **Design Spec:** `docs/superpowers/specs/2026-12-26-biochemx-design.md`

## Milestone 1 — Phase 2 Games (4 Remaining Chemistry 12 Games)
1. **Task M1.1 — Phase 2 Multi-Subject Infrastructure + Domino Chuỗi Phản Ứng (`#/chem/domino`):**
   - Extend `GameId` (`domino | memory | electrochem | equilibrium`), `SubjectManifest`, `ContentRepository`, `ProgressStore` (backwards-compatible `progressStore` additive fields: `dominoBest`, `memoryBest`, `electrochemBest`, `equilibriumBest`), `router.ts`, `validate-data.mjs`, `public/data/bio/manifest.json`, `public/data/chem/manifest.json`.
   - Build `src/games/chem/domino/` (linear reaction chains `A → B → ... → Z`, reagent/condition tray with decoys, CSS "Nổ bình" shake + heart loss + rollback + side-product explanation, *Vượt ngục (3 tim)* + *Speedrun* timer modes) + verified `public/data/chem/domino/chem12-chains.json` (≥ 6 chains) + unit tests.
2. **Task M1.2 — Phản Xạ Chớp Nhoáng (`#/:subject/memory`, subject-agnostic):**
   - Build `src/games/shared/memory/` (3D CSS flip cards, 60–90s timer, 4×3 and 4×4 grids, visual `colorHex` swatches for precipitates/complexes/flames, IUPAC/odor pairs, best score saved via `progressStore`) + verified `public/data/chem/memory/chem12-cards.json` (3 decks) + unit tests.
3. **Task M1.3 — Kỹ Sư Pin Điện & Điện Phân (`#/chem/electrochem`):**
   - Build `src/games/chem/electrochem/` with built-in CTGDPT 2018 standard electrode potential `E°` reference table & interactive SVG cells:
     - Mode 1: *Lắp Pin Galvani* (assign Anode/Cathode, electron direction, salt-bridge ion flow, `E°_pin` -> lights LED/voltmeter).
     - Mode 2: *Vận Hành Bình Điện Phân* (discharge order at Cathode & Anode including `H₂O` and inert/active electrodes + product & pH prediction).
   - Verified `public/data/chem/electrochem/chem12-cells.json` (≥ 8 problems) + unit tests.
4. **Task M1.4 — Cần Gạt Cân Bằng (`#/chem/equilibrium`) + 7-Game Hub & Nav Integration:**
   - Build `src/games/chem/equilibrium/` (12 perturbations × 6s/turn, 3 reactor stability hearts, SVG temperature/pressure dial, 3 tactile levers Thuận/Nghịch/Không đổi, brief explanation pause on wrong/timeout) + verified `public/data/chem/equilibrium/chem12-lechatelier.json` (≥ 3 reversible systems × 12 turns) + unit tests.
   - Update `src/subjects/chem.ts`, `src/app/Layout.tsx`, `src/app/HomeHub.tsx`, `src/app/Illustration.tsx`, `src/app/App.tsx` to showcase all 7 Chemistry games cleanly across desktop & mobile (`320px–1440px`).

## Milestone 2 — Bắc Ninh HSG 12 Research, Full 44-Question Exam & Pack Expansion (Dual-Verified)
- Web research Bắc Ninh provincial HSG Chemistry 12 (CTGDPT 2018, 44q / 20pt rubric & Part II grading rule).
- Author + dual-verify (Gemini + Codex + Python audit script in `/tmp/`) a complete **44-question 20-point Boss Exam** (`30 MCQ × 0.3 + 8 T/F × 1.0 + 6 Short Answer × 0.5 = 20.0`, 4 Bosses, custom SVG figures), expand Detective to ≥ 12 organic cases, expand Impostor to ≥ 12 trap cases.

## Milestone 3 — Unified UI/UX Upgrade (`docs/design-rules.md`)
- Distill `/ui-ux-pro-max`, `/design-taste-frontend`, `/frontend-design` once into `docs/design-rules.md`, then elevate visual vitality, tactile micro-interactions, and mobile ergonomics across Home Hub + all 7 games (zero violet/lavender, zero emoji UI icons, ≥ 44px targets, `prefers-reduced-motion`).

## Milestone 4 — DNS `biochemx.me` Check & Live Chromium Visual QA
- Verify official GitHub Pages 4 IPv4 A records vs `biochemx.me` DNS; create `public/CNAME` only if live & matching.
- Serve `dist/` over local HTTP server, run Playwright Chromium across Home + all 7 games at `1440px` & `390px` in Light & Dark modes, inspect screenshots in `/tmp/biochemx-qa` visually, fix any issues, shut down server, clean `/tmp/biochemx-qa`.

## Milestone 5 — Bounded Overnight Improvement Loop (Max 6 Single Rounds = 2 × A→B→C)
- 5-minute `schedule` pause between rounds, check `.stop-overnight` before every task & commit, cap at 6 rounds (or 2 consecutive no-op rounds), keep `docs/overnight-log.md` updated throughout.
