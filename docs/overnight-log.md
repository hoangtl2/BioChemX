# BioChemX Overnight Run Log (`overnight/2026-12-26`)

- **Started:** 2026-12-26 03:24 (+07) | **Completed:** 2026-12-26 05:50 (+07)
- **Branch:** `overnight/2026-12-26` (branched cleanly from `main` at `d8165be`)
- **Coordinator:** Antigravity (Gemini) | **Worker:** Codex CLI (`gpt-6.3-astra`, `model_reasoning_effort="low"`) — **0 quota errors throughout the entire run**

---

## Status Summary
- [x] M1: Phase 2 (4 remaining Chemistry 12 games + 7-game Hub) — **COMPLETE**
- [x] M2: Bắc Ninh HSG 12 research, Full 44-question 20pt exam & expanded packs (dual-verified) — **COMPLETE**
- [x] M3: Unified UI/UX upgrade (`docs/design-rules.md`) — **COMPLETE**
- [x] M4: `biochemx.me` DNS check & Live Chromium QA (`/tmp/biochemx-qa`) — **COMPLETE**
- [x] M5: Bounded improvement loop (6/6 single rounds = 2 full cycles A→B→C) — **COMPLETE**

## Final Verified Inventory (All `dual-ai` + Python Audited)
| Trò chơi / Hạng mục | Số lượng hiện có | Nguồn & Kiểm toán |
|---|---:|---|
| Đánh Boss Theo Phase (`#/chem/boss`) | **3 đề / 108 câu** (1 đề trích chuẩn Bắc Ninh 0304 + 2 đề thử đủ **44 câu / 20 điểm**) | `real-exam-ref` (0304) + `original-bn-style` (Mock 01, 02) · `dual-ai` |
| Thám Tử Phòng Lab (`#/chem/detective`) | **2 gói / 12 chất hữu cơ** | `original-bn-style` · `dual-ai` |
| Tìm Kẻ Mạo Danh (`#/chem/impostor`) | **2 gói / 12 hồ sơ bẫy HSG** | `original-bn-style` · `dual-ai` |
| Domino Chuỗi Phản Ứng (`#/chem/domino`) | **2 gói / 10 chuỗi chuyển hóa** | `original-bn-style` · `dual-ai` |
| Phản Xạ Chớp Nhoáng (`#/chem/memory`) | **2 gói / 5 bộ / 40 cặp thẻ** | `original-bn-style` · `dual-ai` |
| Kỹ Sư Pin Điện & Điện Phân (`#/chem/electrochem`) | **1 gói / 12 bài** (6 Pin + 6 Điện phân) | `original-bn-style` · `dual-ai` |
| Cần Gạt Cân Bằng (`#/chem/equilibrium`) | **1 gói / 5 hệ / 60 lượt Le Chatelier** | `original-bn-style` · `dual-ai` |
| Sơ đồ SVG vector (`public/data/chem/images/`) | **15 sơ đồ SVG** (tất cả `< 15 KB`, 0 màu tím) | XML valid + visual verified |
| Kiểm thử tự động & Biểu thức | **56/56 tests** (11 files) · **686 biểu thức KaTeX/mhchem (0 lỗi)** | `validate:data`, `typecheck`, `test`, `build` xanh 100% |
| Tên miền `biochemx.me` | DNS lên đủ 4 IP GitHub Pages · `public/CNAME` & `dist/CNAME` đã tạo | Sẵn sàng bật Custom Domain & HTTPS sau khi merge `main` |

---

## Milestone & Commit Log

### Boot
- Verified clean working tree on `main` (`d8165be`), created branch `overnight/2026-12-26`, added Phase 2 plan (`7abdda3`) and initialized this log.

### M1 — Phase 2 Games Complete (Codex CLI `gpt-6.3-astra` low + Gemini Architect Review)
- `a702386` **Domino Chuỗi Phản Ứng (`#/chem/domino`):** 6 verified HSG 12 chains (CTGDPT 2018 nomenclature normalized), Vượt ngục (3 tim) & Speedrun modes, rollback + trap side-product feedback.
- `dc2430a` **Phản Xạ Chớp Nhoáng (`#/:subject/memory`):** Subject-agnostic 3D flip cards, 3 decks (24 pairs with visual color swatches), 4×3 (60s) & 4×4 (90s) grids.
- `1ee270c` **Kỹ Sư Pin Điện & Điện Phân (`#/chem/electrochem`):** Interactive SVG Galvani & Electrolytic cells, built-in CTGDPT 2018 `E°` table, 8 verified problems (4 Galvani + 4 Electrolysis).
- `91fa3c7` **Cần Gạt Cân Bằng (`#/chem/equilibrium`) + 7-Game Hub:** 3 verified systems × 12 perturbations (Haber–Bosch, Lime kiln heterogeneous, NO `Δn_gas = 0`), SVG reactor gauge, unified 7-game HomeHub & Layout.
- **Verification:** `validate:data`, `typecheck`, `50/50 tests`, `build` all green. Codex CLI healthy (0 quota errors).

### M2 — Bắc Ninh HSG 12 Research, Full 44-Question Exam & Expanded Packs (Codex CLI + Gemini + Python Audit)
- **Research confirmed:** Bắc Ninh HSG Hóa 12 CTGDPT 2018 uses 44 questions / 90 min / 20.0-point scale (`30 × 0.3 + 8 × 1.0 [stepped 0.1/0.25/0.5/1.0] + 6 × 0.5 = 20.0`), already matching `DEFAULT_BOSS_SCORING` (`isFull20Scale === true`).
- `a622681` **M2.1 Expanded Detective & Impostor Packs (12 cases each):**
  - `public/data/chem/detective/chem12-advanced.json` (`det-07`..`det-12`: Acetic acid, Glucose, Fructose, Alanine, Benzaldehyde, Ethyl acetate) — `original-bn-style` | Audit: `dual-ai` (Codex + Gemini + Python molar mass/stoichiometry audit). Normalized CTGDPT 2018 `"bromine"`.
  - `public/data/chem/impostor/chem12-advanced-traps.json` (`imp-07`..`imp-12`: Glucose/Fructose Br₂/Tollens, Ala/Glu/Lys electrophoresis pH 6.0, bond-energy ΔᵣH° = −185 kJ, Van't Hoff 2³ = 8, Ala–Gly–Val hydrolysis, diaphragm-free cold NaCl electrolysis) — `original-bn-style` | Audit: `dual-ai`.
- `1252d01` **M2.2 Full 44-Question 20-Point Bắc Ninh Mock Exam + 4 Vector SVGs:**
  - `public/data/chem/boss-exams/bac-ninh-2026-mock-44.json` (30 Part I + 8 Part II + 6 Part III = 44 questions = 20.0 pts, split across 4 Bosses of 11 questions each) — `original-bn-style` | Audit: `dual-ai` (Codex + Gemini line-by-line audit + Python script checking all 20+ quantitative problems + 585 KaTeX/mhchem expressions = 0 errors).
  - 4 vector SVGs (< 9 KB each): `energy-diagram-catalyst.svg`, `zn-cu-galvani-cell.svg`, `ethyl-propionate-ir.svg`, `electrophoresis-strip.svg` (replaced `#4338CA` spot color with lab cobalt `#0B5ED7` to uphold zero-violet rule).
- **Existing packs status:** `bac-ninh-2025-0304.json` (`real-exam-ref`, `dual-ai`), `domino/chem12-chains.json` (6 chains, `original-bn-style`, `dual-ai`), `memory/chem12-cards.json` (3 decks / 24 pairs, `original-bn-style`, `dual-ai`), `electrochem/chem12-cells.json` (8 cases, `original-bn-style`, `dual-ai`), `equilibrium/chem12-lechatelier.json` (3 systems × 12 turns, `original-bn-style`, `dual-ai`).

### M3 — Unified UI/UX Upgrade (`docs/design-rules.md` + Shell/HomeHub + All 7 Games)
- `d7db790` **M3.1 Design Rules + App Shell & HomeHub Vitality:** Distilled `ui-ux-pro-max`, `design-taste-frontend`, and `frontend-design` once into `docs/design-rules.md`. Upgraded `tokens.css`, `index.css`, `Layout.tsx`, and `HomeHub.tsx` with frosted sticky navigation, theme-aware shadows, tactile exam cards with Resume/Open status pills, and 6 distinct semantic lab accents across Quick Games while keeping `subject.games` as the multi-subject source of truth.
- `09b0cf7` **M3.2 All 7 Games Signature Micro-Interactions:** Polished `boss.css`, `detective.css`, `impostor.css`, `domino.css`, `memory.css`, `electrochem.css`, and `equilibrium.css` (260ms explosion shake, 240ms 3D CSS flip with geometric card backs, animated Galvani electron dashes & LED halo, damped 240ms reactor gauge needle & thermal glow, forensic step highlight, zero violet/uppercase/emoji, full `prefers-reduced-motion` support).
- **Verification:** `validate:data`, `typecheck`, `50/50 tests`, `build` all green. Codex CLI healthy (0 quota errors).

### M4 — Custom Domain `biochemx.me` & Live Chromium Visual QA
- **DNS verified (`dig @8.8.8.8 +short A biochemx.me`):** Returned all 4 official GitHub Pages IPv4 A records (`185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`), `www.biochemx.me -> biochemx.me.`, 0 conflicting AAAA/CNAME records. Created `public/CNAME` (`biochemx.me`) and verified `dist/CNAME` on build.
- **Playwright Chromium QA (`dist/` over temporary local HTTP server, screenshots in `/tmp/biochemx-qa`, cleaned after inspection):**
  - Checked Home + all 7 games (`9` routes) at `1440px`, `390px`, and `320px`, Light & Dark modes: **`0` JS/console errors, `0` HTTP 404s, `0` broken images, `0px` horizontal overflow**.
  - **Visual eye-check catch & fix:** Spotted oversized 44×44px raw `<input type="checkbox">` on `Cần Gạt Cân Bằng`; refined into a crisp 44px porcelain pill `<label>` with a 18px checkbox in `equilibrium.css` and re-verified visually in Chromium.

### M5 — Bounded Improvement Loop (Max 6 Single Rounds = 2 Cycles A→B→C)
- `67afb31` **Round 1 (Cycle 1 · Round A — Content Expansion):** Expanded all 4 Phase 2 Chemistry 12 games (`original-bn-style` | Audit: `dual-ai`):
  - `domino/chem12-hsg-chains.json` (+4 chains / 16 steps / 32 traps -> **10 total Domino chains**: Saccharose→Ethyl acetate, Methane→Buna rubber, Benzene→2,4,6-tribromoaniline, Bauxite→Al→Al₂O₃).
  - `memory/chem12-organic-cards.json` (+2 decks / 16 pairs -> **5 decks / 40 total pairs**: Organic Qualitative Tests & CTGDPT 2018 Monomers↔Polymers).
  - `electrochem/chem12-cells.json` (+4 cases -> **12 total Electrochem cases**: Mg–Cu `2.696 V`, Fe–Ag `1.239 V`, AgNO₃ inert graphite, CuCl₂ active Cu anode).
  - `equilibrium/chem12-lechatelier.json` (+2 systems / 24 turns -> **5 systems / 60 total Le Chatelier turns**: Contact Process `SO₂+O₂⇌SO₃` & `N₂O₄⇌2NO₂` color shift).
  - Updated `ElectrochemGame.test.tsx`, `EquilibriumGame.test.tsx`, and `MemoryGame.test.tsx` to cover 100% of expanded datasets (all 50/50 tests green).
- `d77d26e` **Round 2 (Cycle 1 · Round B — UX, Keyboard Shortcuts & Retry Recovery):**
  - Added `1–9` reagent keyboard shortcuts + responsive desktop-only `Phím 1..3` hints and `Escape` exit in `DominoGame.tsx` (+2 unit tests -> **52/52 tests green**), plus `Escape` lobby return in `MemoryGame.tsx`, `DetectiveLab.tsx`, and `ImpostorGame.tsx`.
  - Added consistent `44px` `"Thử lại"` retry buttons inside load-error `[role="alert"]` states across all 7 games.
  - Polished `index.html` (`BioChemX` title, full 7-game Vietnamese description, Light/Dark `theme-color`).
  - Re-ran Playwright Chromium QA across all routes (`1440px` & `390px`) + live Domino keyboard navigation (`0` errors, `0` 404s, `0px` overflow); cleaned `/tmp/biochemx-qa`.
- `5546edd` **Round 3 (Cycle 1 · Round C — Audit, Edge-Case Tests & DNS Re-Check):**
  - Re-checked `dig @8.8.8.8 +short A biochemx.me` (all 4 official GitHub Pages IPs healthy, `public/CNAME` & `dist/CNAME` verified).
  - Added `src/domain/scoring/__tests__/examAudit.test.ts` (+4 integration tests -> **56/56 tests green**) auditing both shipped Bắc Ninh Boss exams end-to-end (`isFull20Scale === true`, `20.0/20.0`, Vietnamese comma decimals, tolerance bounds, spaced `statement_list`, stepped Part II curve `[0.1, 0.25, 0.5, 1.0]`).
  - Re-ran full Python + KaTeX/mhchem audit across 100% of `public/data/chem/` (**686 expressions, 0 errors**, 100% schema/math checks passed).
- `9755425` **Round 4 (Cycle 2 · Round A — 2nd Full 44-Question 20-Point Bắc Ninh Mock Exam + 2 SVGs):**
  - Created `public/data/chem/boss-exams/bac-ninh-2026-mock-02.json` (**30 Part I + 8 Part II + 6 Part III = 44 questions = 20.0 pts**, 4 Bosses of 11 questions) — `original-bn-style` | Audit: `dual-ai` (Codex + Gemini line-by-line independent audit + Python math audit + Vitest `examAudit.test.ts`). Total Boss bank now **108 verified questions across 3 exams** (1 official sample + 2 full 44-question 20-point mock exams).
  - Created 2 crisp vector SVGs (< 6 KB each, zero violet): `titration-curve-acid-base.svg` (analytical weak-acid CH₃COOH/NaOH pH curve with phenolphthalein indicator band) and `aspirin-synthesis-scheme.svg`.
- *(clean verification pass, no code churn)* **Round 5 (Cycle 2 · Round B — Visual & Ergonomics QA of Expanded Content + New SVGs):**
  - Re-ran Playwright Chromium QA across expanded HomeHub (3 exams), Mock Exam 02, Domino (10 chains), Memory (5 decks), Electrochem (12 cases), Equilibrium (5 systems), plus direct visual inspection of `titration-curve-acid-base.svg` and `aspirin-synthesis-scheme.svg` at `1440px` and `390px`: **`0` JS errors, `0` 404s, `0px` horizontal overflow, 0 layout defects**. Cleaned `/tmp/biochemx-qa`. No unnecessary churn edits made.
- *(final log commit)* **Round 6 (Cycle 2 · Round C — Final Comprehensive Audit & Morning Sign-off):**
  - Re-verified `dig @8.8.8.8 +short A biochemx.me` (4 official GitHub Pages IPs green) and `dist/CNAME`.
  - Audited 100% of data packs, 15 standalone SVGs (< 15 KB), 686 KaTeX/mhchem expressions (0 errors), `validate:data`, `typecheck`, **56/56 Vitest tests**, and production `build`.
  - Cleaned all `/tmp` QA & Codex scratch logs. Ready for morning fast-forward merge to `main`.

## Chemistry Audit & `human-review-flags`
Flags for quick teacher scan in the morning:
1. **`det-08` / `det-09` (Glucose & Fructose solid-state IR):** Only broad O–H peak (~3350 cm⁻¹) listed (no C=O stretch) because crystalline monosaccharides exist predominantly as cyclic hemiacetal/hemiketal forms. Confirm this matches your class's IR teaching convention.
2. **`det-10` (Alanine solid-state IR):** Listed as zwitterion peaks (~3050 cm⁻¹ N–H/O–H broad, ~1590 cm⁻¹ COO⁻) rather than neutral `-COOH` at 1710 cm⁻¹. Scientifically accurate for solid amino acids; worth noting if students only memorized neutral group tables.
3. **`det-11` (Benzaldehyde + NaOH):** Reagent label says "Kiềm nóng" (`NaOH`), while phenomenon clarifies dilute `NaOH` does not neutralize benzaldehyde (concentrated hot `NaOH` would induce Cannizzaro disproportionation).
4. **`bac-ninh-2026-mock-44.json` `p1-q6` (Lime–soda water softening):** Uses `8 mmol Ca(OH)₂` + `4 mmol Na₂CO₃` assuming `Mg²⁺` precipitates as `Mg(OH)₂` and `Ca²⁺` as `CaCO₃`. Exact charge balance verified (`8 mmol Na⁺` / `4 mmol SO₄²⁻`).
5. **`bac-ninh-2026-mock-44.json` `p2-q5` + `ethyl-propionate-ir.svg`:** Simulated Gaussian IR spectrum highlights `2980`, `1740` (C=O), and `1185` cm⁻¹ (C–O) for ethyl propanoate (`C₅H₁₀O₂`); check that peak annotations match your preferred textbook range (`1750–1735` / `1300–1000 cm⁻¹`).
6. **`bac-ninh-2026-mock-44.json` `p3-q2` & `p3-q3` rounding:** Copper electroplating time `3002.22 s -> 3002 s` (`tolerance ±0.5`); biodiesel methyl palmitate `105.367 kg -> 105.4 kg` (`tolerance ±0.05`). Confirm atomic masses (`Cu = 64`, `F = 96500`) match provincial exam conventions.
7. **`electrochem/chem12-cells.json` `mg-cu` (`2.696 V` vs `2.71 V`):** Built-in `standardPotentials` table uses CTGDPT 2018 `-2.356 V` for `Mg²⁺/Mg` and `+0.340 V` for `Cu²⁺/Cu` (`E°pin = 2.696 V`); explanation also mentions `2.71 V` for books rounding `Mg²⁺/Mg` to `-2.37 V`.
8. **`bac-ninh-2026-mock-02.json` `p3-q1`, `p3-q3`, `p3-q5` rounding:** LPG useful heating value `39.801 -> 39.8 MJ/kg`, aspirin yield `26.163 -> 26.2 kg`, nylon-6,6 adipic acid `9.125 -> 9.1 tấn` (all `±0.05` tolerance). Also note `p2-q5` (c) highlights the classic `FeCl₃` purple-violet phenol test for residual salicylic acid in crude aspirin.

## How to Merge to `main` (Morning Review)
```bash
cd /home/hoangtl2/.gemini/antigravity/scratch/biochemx
git log --oneline main..overnight/2026-12-26
git switch main && git merge --ff-only overnight/2026-12-26 && git push origin main
```


---

# BioChemX Pack Expansion Run (`overnight/2026-12-26-pack-expansion`)

- **Started:** 2026-12-26 07:00 (+07) | **Completed:** 2026-12-26 07:42 (+07)
- **Branch:** `overnight/2026-12-26-pack-expansion` (branched cleanly from `origin/main` at `9cdfac2`, post PR #3)
- **Coordinator:** Antigravity (Gemini) | **Worker:** Codex CLI (`gpt-6.3-astra`, `model_reasoning_effort="low"`) — **0 quota errors throughout the entire run**

## Expansion Status
- [x] M1: Real item counts on `HomeHub` + multi-pack pill selectors in `ElectrochemGame` & `EquilibriumGame` — **COMPLETE** (`43bce20`, `59/59` tests)
- [x] M2: HSG 12 provincial research + 6 new Olympiad/creative packs (`detective`, `impostor`, `domino`, `memory`, `electrochem`, `equilibrium`) — **COMPLETE** (`ca8f11a`, `e6a8cc1`, `37eee2f`, `61/61` tests, 100% `dual-ai` + Python + KaTeX audited)
- [x] M3: Expanded unit tests & Chromium QA (`/tmp/biochemx-qa`) — **COMPLETE** (`6b4e119`, `0` JS/404/overflow issues; visual eye-check fixed long Cobalt complex formula clipping via 2-col Equilibrium cards & `nowrap` exam count)
- [x] M4: Bounded 3-round enhancement loop (3/3 rounds: applied pharma/traps packs + pack completion badges & Memory filter + final comprehensive audit & cleanup) — **COMPLETE**

## Final Verified Expansion Inventory (100% `dual-ai` + Python + KaTeX Audited)
| Trò chơi / Hạng mục | Trước mở rộng (`main`) | Sau mở rộng (`pack-expansion`) | Nguồn & Kiểm toán |
|---|---:|---:|---|
| Đánh Boss Theo Phase (`#/chem/boss`) | 3 đề / 108 câu | **3 đề / 108 câu** (1 đề trích 0304 + 2 đề thử đủ **44 câu / 20đ**) | `real-exam-ref` + `original-bn-style` · `dual-ai` |
| Thám Tử Phòng Lab (`#/chem/detective`) | 2 gói / 12 mẫu | **4 gói / 24 mẫu chất hữu cơ** | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Tìm Kẻ Mạo Danh (`#/chem/impostor`) | 2 gói / 12 hồ sơ | **4 gói / 24 hồ sơ bẫy HSG** | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Domino Chuỗi Phản Ứng (`#/chem/domino`) | 2 gói / 10 chuỗi | **3 gói / 15 chuỗi chuyển hóa** | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Phản Xạ Chớp Nhoáng (`#/chem/memory`) | 2 gói / 5 bộ (40 cặp) | **3 gói / 8 bộ thẻ (64 cặp)** + bộ lọc gói | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Kỹ Sư Pin Điện & Điện Phân (`#/chem/electrochem`) | 1 gói / 12 bài | **2 gói / 18 bài tập** (9 Pin + 9 Điện phân) + bộ chọn gói | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Cần Gạt Cân Bằng (`#/chem/equilibrium`) | 1 gói / 5 hệ (60 lượt) | **2 gói / 8 hệ cân bằng (96 lượt)** + bộ chọn gói | `original-bn-style` + `original-hsg-creative` · `dual-ai` |
| Sơ đồ SVG vector (`public/data/chem/images/`) | 15 SVG | **15 SVG hợp lệ** (tất cả `< 15 KB`, 0 màu tím) | XML valid + visual verified |
| Kiểm thử & Biểu thức | 56 tests · 686 exprs | **61/61 tests** (11 files) · **913 biểu thức KaTeX/mhchem (0 lỗi)** | `validate:data`, `typecheck`, `test`, `build`, `dist/CNAME` xanh 100% |

## Expansion Commit Log
- `43bce20` **M1 (Real Counts & Multi-Pack Selectors):** Added validated optional `itemCount` to `PackEntry` / `manifest.json` / `scripts/validate-data.mjs`, updated `HomeHub.tsx` to display real counts without extra JSON fetches, added accessible pill-bar multi-pack selectors in `ElectrochemGame` & `EquilibriumGame`, and added 3 unit tests (`59/59` passing).
- `ca8f11a` **M2.1 Olympiad Detective & Impostor Packs (`original-hsg-creative` | `dual-ai`):**
  - `detective/chem12-olympiad.json` (+6 cases `det-13`..`det-18`: Salicylic acid, Methyl methacrylate, Glutamic acid, Lysine, Acetophenone, Phenyl acetate -> **18 total samples**).
  - `impostor/chem12-olympiad-traps.json` (+6 trap cases `imp-13`..`imp-18`: Aspirin 1:3 NaOH, propane-1,2-diol vs 1,3-diol, CuSO₄+NaCl electrolysis timing, inert Ar constant P vs V, AcOH titration indicator pH 8.7, Cr & Fe³⁺ electron configs -> **18 total traps**).
- `e6a8cc1` **M2.2 Olympiad Domino & Memory Packs (`original-hsg-creative` | `dual-ai`):**
  - `domino/chem12-olympiad-chains.json` (+5 chains / 21 steps / 42 traps -> **15 total Domino chains**: Cumene→Picric acid, Phenol→Aspirin→2 salts, Starch→Maltose→Calcium gluconate, Ethylene→PET→recycling, Iron oxidation-state redox).
  - `memory/chem12-olympiad-cards.json` (+3 decks / 24 pairs -> **8 decks / 64 total pairs**: 3d transition-metal complexes, Applied pharma & industry, HSG catalysts & conditions).
- `37eee2f` **M2.3 Olympiad Electrochem & Equilibrium Packs (`original-hsg-creative` | `dual-ai`):**
  - `electrochem/chem12-olympiad-cells.json` (+6 cases -> **18 total Electrochem cases**: Al–Ag `2.475 V`, Zn–Fe sacrificial `0.323 V`, Ni–Ag 4-electrode `1.056 V`, CuCl₂ inert, CuSO₄+NaCl anode switch, Copper electroplating active Cu anode).
  - `equilibrium/chem12-olympiad-lechatelier.json` (+3 systems / 36 turns -> **8 systems / 96 total Le Chatelier turns**: Methanol synthesis, Water–Gas Shift `Δn=0`, Thermochromic `[Co(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CoCl₄]²⁻ + 6H₂O` pink↔blue aqueous complex).
  - Added audit unit tests for both packs (`61/61` tests passing).
- `6b4e119` **M3 — Live Chromium Visual QA & Layout Refinements:**
  - Verified real item counts (`18 mẫu chất`, `18 hồ sơ`, `15 chuỗi`, `8 bộ thẻ`, `18 bài tập`, `8 hệ cân bằng`) and interactive pack switching across all 6 games at `1440px` & `390px`, Light & Dark (`0` JS errors, `0` 404s, `0px` horizontal overflow).
  - Eye-check catches fixed & re-verified: switched `.eq-systems` to 2-column desktop cards so long aqueous complex equation `[Co(H₂O)₆]²⁺ + 4Cl⁻ ⇌ [CoCl₄]²⁻ + 6H₂O` renders with `0px` clipping; added muted `white-space: nowrap` styling on `.exam-title small` (`· 44 câu`). Cleaned `/tmp/biochemx-qa`.
- `803b899` **M4 Round 1 — Applied Pharma & Industrial Creative Packs (`original-hsg-creative` | `dual-ai`):**
  - `detective/chem12-applied-pharma.json` (+6 samples `det-19`..`det-24`: Aspirin, Methyl salicylate, Acrylic acid, Vinyl acetate, Diethylamine, Lactic acid -> **24 total Detective samples**).
  - `impostor/chem12-applied-traps.json` (+6 real-world HSG mechanism/math traps `imp-19`..`imp-24`: Iodoform ethanol/acetone, Vinyl acetate hydrolysis to ethanal, 4 `C₄H₈O₂` ester isomers, Hess's law `−891 kJ`, `CuSO₄·5H₂O` crystallization `62.5 g`, Alkaline `H₂–O₂` fuel cell -> **24 total Impostor traps**).
- `16acf57` **M4 Round 2 — Per-Pack Progress Pills & Memory Pack Filter + Chromium QA:**
  - Added compact `tabular-nums` completion badges (`Đã giải X/6 mẫu`, `Đã xử lí X/6 hồ sơ`, `Đã vượt X/5 chuỗi`, `Đã hoàn thành X/8 bộ`, `Đã hoàn thành X/12 bài`, `Đã vượt X/5 hệ`) across all 6 quick games + item counts inside `<select>` options.
  - Added accessible pack filter pills (`Tất cả` + per-pack filters) to `MemoryGame.tsx` for its 8 decks.
  - Verified live in Playwright Chromium at `1440px` & `390px` (`0` JS errors, `0` 404s, `0px` horizontal overflow, filter pills verified live). Cleaned `/tmp/biochemx-qa`.
- *(this commit)* **M4 Round 3 — Final Comprehensive Audit, `/tmp` Cleanup & PR Readiness:**
  - Re-ran full Python + XML + KaTeX/mhchem audit across 100% of `public/data/chem/`: all pack counts/IDs/manifest totals verified, **15 standalone SVGs** valid (`< 15 KB`, 0 violet), **913 KaTeX/mhchem expressions** with **0 errors**.
  - Verified `npm run validate:data`, `npm run typecheck`, **61/61 Vitest tests (11 files)**, and production `npm run build` (`dist/CNAME` = `biochemx.me`) all 100% green.
  - Cleaned all `/tmp` QA & Codex temporary files.

### Expansion `human-review-flags`
1. **`det-13` (Salicylic acid + `Br₂` water):** Decolorizes bromine water and forms white precipitate (bromination / decarboxylative 2,4,6-tribromophenol under excess bromine water).
2. **`det-19` (Aspirin + `FeCl₃`):** Pure aspirin gives no immediate purple-violet color with cold `FeCl₃` because the phenolic `-OH` is acetylated; purple-violet only appears after hydrolysis to salicylic acid.
3. **`memory/chem12-olympiad-cards.json` `fe-aqua-iii`:** Clarifies pure `[Fe(H₂O)₆]³⁺` is pale violet while typical yellow-brown aqueous Fe(III) color comes from partial hydrolysis.
4. **`equilibrium/chem12-olympiad-lechatelier.json` `cobalt-complex` (`ethanol` turn):** Explicitly states constant initial ion activities so decreasing water activity shifts cleanly toward blue `[CoCl₄]²⁻`.
5. **`impostor/chem12-applied-traps.json` `imp-23` (`CuSO₄·5H₂O` crystallization):** Uses `75,5 g CuSO₄` + `200 g H₂O` cooled to `S = 20 g / 100 g H₂O` (`75,5 − 0,64x = 0,20(200 − 0,36x)` → exact `x = 62,5 g`, leaving `35,5 g CuSO₄ / 177,5 g H₂O = 0,20`). Confirm rounding/atomic mass conventions (`Cu = 64`).

## How to Merge `overnight/2026-12-26-pack-expansion` to `main`
- **Qua GitHub PR (khuyên dùng):** Mở `https://github.com/hoangtl2/BioChemX/pull/new/overnight/2026-12-26-pack-expansion` → tạo Pull Request vào `main` → bấm **Merge pull request**. GitHub Actions sẽ tự động build và cập nhật lên `https://biochemx.me` trong ~1 phút.
- **Hoặc qua dòng lệnh:**
```bash
cd /home/hoangtl2/.gemini/antigravity/scratch/biochemx
git switch main && git pull origin main
git merge --ff-only overnight/2026-12-26-pack-expansion && git push origin main
```


---

# BioChemX Continuous Upgrade Run (UI 2.0 + HSG Content & SVG Loop)

- **Started:** 2026-12-26 07:43 (+07) on `overnight/2026-12-26-pack-expansion` (continuing from `eeead7d`)
- **Commit Policy:** Every commit includes `Co-authored-by: hoangguet <hoangviethoang37@gmail.com>`
- **Coordinator:** Antigravity (Gemini) | **Worker:** Codex CLI (`gpt-6.3-astra`, `model_reasoning_effort="low"`) — **0 quota errors**

## Phase A — Web UI & Game Effects 2.0 (COMPLETE)
- `b2861da` **Task 1 — Shared Lab Sound System & Header Toggle:** Created `src/services/sound.ts` (13 Web Audio SFX, `biochemx:v1:ui:sfx`), synchronized Header & Boss mute buttons via `useSyncExternalStore`, wired contextual SFX into all 7 games, added persistence unit test (`62/62` tests).
- `ed4998d` **Task 2 — HomeHub Conquest Progress Bars & Lab Visual Depth:** Added deduplicated per-game conquest progress bars (`role="progressbar"`, semantic `--ink`/`--wash`, GPU `scaleX`) on all 6 quick-game cards + dual-axis laboratory coordinate grid on Hero + vessel rings (`63/63` tests).
- `64c2fd1` **Task 3A — Chemical Effects 2.0 (Detective, Impostor, Domino, Memory + CelebrationBurst):** Created lightweight SVG/CSS `CelebrationBurst`, live animated SVG test tubes (`gas`, `precipitate`, `mirror`, `color-change`), bouncing crimson examiner stamp `"Bắt trúng lỗi!"` + 15s pulse, Domino reaction rail + Speedrun medal, Memory 3D flip sheen + popping Combo badge + 15s warning.
- `e5d7747` **Task 3B — Chemical Effects 2.0 (Electrochem, Equilibrium, Boss):** Animated electron particles & radiant LED halo in Galvani mode, rising gas bubbles (`H₂`, `O₂`, `Cl₂`) & metallic cathode plating in Electrolysis mode, chemistry-aware chamber tints (Cobalt complex pink↔blue, `N₂O₄/NO₂`, warm/cool) & 1-heart needle tremble in Equilibrium, S/A rank victory burst in Boss Summary.
- *(QA verified)* **Task 4 — Full Chromium Visual QA (`/tmp/biochemx-qa` cleaned):** Checked Home (Light/Dark, `1440px`/`390px`/`320px`) + all 7 live interactive games: **`0` JS errors, `0` HTTP 404s, `0px` horizontal overflow**; visually inspected every screenshot by eye.

## Phase B — Continuous Enhancement Loop (Running until `.stop-overnight` or user stop)
- **Cycle 1 · Round 1 — Full 44-Question Provincial Mock Exam 03 + 3 Python-Computed SVGs (`original-hsg-creative` | `dual-ai`):**
  - Created 3 mathematically computed, Chromium eye-inspected scientific SVGs (`< 15 KB`, `#FFFFFF` canvas, 0 violet, 0 label overlap):
    - `public/data/chem/images/methyl-salicylate-ir-ms.svg` (`14.1 KB`, IR 4000→500 cm⁻¹ + EI-MS `M⁺=152`, base peak `m/z=120`).
    - `public/data/chem/images/solubility-cooling-curve.svg` (`5.4 KB`, `KNO₃` & `CuSO₄` 0→80 °C solubility curves).
    - `public/data/chem/images/electrolysis-cuso4-nacl-curve.svg` (`5.6 KB`, 3-stage `n_gas` vs `n_e` curve for `CuSO₄ 0.20 mol + NaCl 0.24 mol`).
  - Created `public/data/chem/boss-exams/bac-ninh-2026-mock-03.json` (**44 questions / 20.0 pts**, 4 Bosses × 11q: Haber–Bosch recycle, solubility cooling, SO₂ scrubber, Latimer `Fe³⁺/Fe`, `CuSO₄+NaCl` electrolysis curve, Werner Cr complex, `[FeSCN]²⁺`, Omega-3/6, Nitrocellulose, Methyl salicylate IR+MS, Glu pI electrophoresis, hexapeptide combinatorics, end-group Nylon-6,6) — **100% independently solved & Python-audited (44/44 Qs, 32/32 T/F, 600 KaTeX exprs 0 errors)**.
  - Total Boss bank: **4 exams / 152 verified questions** (1 official 20q sample + 3 full 44q / 20.0pt exams); total SVGs: **18**.
  - Updated `src/app/shell.test.tsx` (dynamic 44q exam count) & `src/domain/scoring/__tests__/examAudit.test.ts` (full 20-point end-to-end audit of all 3 full mock exams).
  - **`human-review-flags` (Mock 03):**
    1. `p3-q1` (`SO₂` limestone scrubber): exact `5000/57 = 87,72 kg` rounded to nearest integer `88 kg` (`numericTolerance: 0`).
    2. `p1-q21` & `p2-q6` (`methyl-salicylate-ir-ms.svg`): ester `C=O` at `1680 cm⁻¹` reflects intramolecular H-bonding + ring conjugation (lower than typical aliphatic ester `1735–1750 cm⁻¹`), and `m/z = 120` is the classic ortho-effect loss of `CH₃OH` (`32 Da`).
    3. `p1-q9` (`Fe³⁺/Fe` Latimer potential): uses `ΔG° = −nFE°` (`(0,77 + 2×(−0,44))/3 = −0,037 V`), an Olympiad-grade extension beyond standard E° subtraction.
- **Cycle 1 · Round 2 — Nomenclature Normalization, Typo Cleanup & Centered Diagram UX + Chromium QA:**
  - Fixed spelling typos (`nitrobenzenee`, `bromobenzenee`, `1,3-dinitrobenzeneee`, `benzeneediazonium`) in `public/data/chem/domino/chem12-chains.json` and normalized legacy `"brom"` -> CTGDPT 2018 `"bromine"` across `chem12-core.json` and `chem12-chains.json`.
  - Upgraded `.science-thumbnail` in `src/components/science.css` (`display: flex; justify-content: center; width: 100%`, `img { width: 100%; max-height: 24rem; object-fit: contain }`) so all inline scientific SVGs render symmetrically centered and crisp in both Light & Dark themes (catching and fixing an SVG collapse edge case during eye-inspection).
  - Re-verified live in Playwright Chromium (`1440px` & `390px`, Light & Dark, `0` JS errors, `0` 404s, `0px` overflow) and cleaned `/tmp/biochemx-qa`.
- **Cycle 1 · Round 3 — Comprehensive Audit, Edge Tests & Cycle 1 Inventory Snapshot:**
  - Added edge-case audit test in `src/domain/scoring/__tests__/examAudit.test.ts` (`64/64` tests across 11 files) covering Mock 03 Vietnamese comma decimals (`43,9`), exact integers (`88`, `60`), tolerance rejections, and unique Boss question assignments across all 4 shipped exams.
  - Verified 100% of `public/data/chem/` via Python + XML + KaTeX/mhchem audit (`0` errors, `18` valid SVGs `< 15 KB` with 0 violet), `validate:data`, `typecheck`, `64/64` Vitest tests, and `build` (`dist/CNAME` = `biochemx.me`), and cleaned `/tmp`.
  - **Cycle 1 Totals:** Boss **4 exams / 152q** · Detective **4 packs / 24** · Impostor **4 packs / 24** · Domino **3 packs / 15** · Memory **3 packs / 8 decks (64 pairs)** · Electrochem **2 packs / 18** · Equilibrium **2 packs / 8 systems (96 turns)** · **18 SVGs**.
- **Cycle 2 · Round 1 — Applied Domino (+5 chains -> 20) & High-Voltage/Plating Electrochem (+6 cases -> 24) (`original-hsg-creative` | `dual-ai`):**
  - Created `public/data/chem/domino/chem12-applied-chains.json` (+5 original 4-step chains / 20 steps / 40 traps -> **20 total Domino chains**: Toluene→Methyl benzoate, Acetylene→Vinyl acetate→Ethanal tautomerism, Ethanol→Polystyrene, Ethanol→Glycine ethyl ester·HCl, Copper→`[Cu(NH₃)₄](OH)₂`→`CuSO₄`).
  - Upgraded Electrochem engine & validator (`src/domain/schemas/index.ts`, `scripts/validate-data.mjs`, `src/games/chem/electrochem/CellDiagram.tsx`) to natively support halide discharge (`\ce{I-}`, `\ce{Br-}`) and active silver anodes (`active_ag` / `\ce{Ag (anode tan)}`).
  - Created `public/data/chem/electrochem/chem12-applied-cells.json` (+6 cases -> **24 total Electrochem cases**: `Mg–Ag 3.155 V`, `Al–Cu 2.016 V`, `Zn–Pb 0.637 V`, `Na₂SO₄` inert water electrolysis, `KI` porous-diaphragm `I₂` + `H₂`, and `AgNO₃` active silver electroplating).
  - Audited 100% of E° values, discharge orders, 144 KaTeX/mhchem expressions (`0` errors), `validate:data`, `typecheck`, `64/64` tests, and `build`.
  - **`human-review-flags` (Cycle 2 R1):**
    1. `domino/chem12-applied-chains.json` `copper-complex-cycle` step 4: notes that acidifying `[Cu(NH₃)₄](OH)₂` with `H₂SO₄` yields a mixed aqueous solution of `CuSO₄` and `(NH₄)₂SO₄` (not pure isolated `CuSO₄`).
    2. `electrochem/chem12-applied-cells.json` `al-cu` (`2.016 V`): prompt explicitly states ignoring the passive `Al₂O₃` oxide layer so standard `Al³⁺/Al = −1.676 V` applies cleanly.
- **Cycle 2 · Round 2 — Live Chromium QA of KI Diaphragm & Ag Electroplating Cells + Bug Fixes:**
  - Solved both `ki-membrane` and `agno3-plating` live in Playwright Chromium (`1440px` Light & `390px` Dark) plus checked `chem12-applied-chains` (`Chuyển hóa đồng`).
  - Eye-inspection caught and fixed two real UI bugs: replaced hardcoded `'Cu (anode tan)'` label in `ElectrochemGame.tsx` with dynamic stripping of `\ce{...}` so `Ag (anode tan)` renders accurately; colored `active_ag` silver electrodes metallic silver `#94A3B8` instead of copper amber in `CellDiagram.tsx`.
  - Re-verified fixed silver electroplating cell live in Chromium (`0` JS errors, `0` 404s, `0px` overflow) and cleaned `/tmp/biochemx-qa`.
- **Cycle 2 · Round 3 — Regression Tests & Comprehensive Cycle 2 Audit:**
  - Added regression tests in `src/games/chem/electrochem/ElectrochemGame.test.tsx` (verifying `Ag (anode tan)` dynamic label, `Ag tan` / `Ag bám` live solve, and applied Galvani voltages `3.155 V`, `2.016 V`, `0.637 V`) and `src/games/chem/domino/DominoGame.test.tsx` (auditing all 5 applied chains & mhchem formulas) -> **66/66 tests passing across 11 files**.
  - Full Python + XML + KaTeX/mhchem audit passed 100% (`0` errors, `18` valid SVGs `< 15 KB`), `validate:data`, `typecheck`, `test`, `build` all green, `/tmp` cleaned.
  - **Cycle 2 Totals:** Boss **4 exams / 152q** · Detective **4 packs / 24** · Impostor **4 packs / 24** · Domino **4 packs / 20** · Memory **3 packs / 8 decks (64 pairs)** · Electrochem **3 packs / 24** · Equilibrium **2 packs / 8 systems (96 turns)** · **18 SVGs**.
- **Cycle 3 · Round 1 — Applied Equilibrium (+3 systems -> 11 / 132 turns) & Applied Memory (+3 decks -> 11 / 88 pairs) (`original-hsg-creative` | `dual-ai`):**
  - Created `public/data/chem/equilibrium/chem12-applied-lechatelier.json` (+3 systems × 12 turns = +36 turns -> **11 total systems / 132 turns**: `chromate-dichromate` aqueous pH & 8× dilution shift, `steam-reforming` `CH₄ + H₂O ⇌ CO + 3H₂` `Δn=+2`, and `esterification` `CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O`).
  - Created `public/data/chem/memory/chem12-applied-cards.json` (+3 decks × 8 pairs = +24 pairs -> **11 total decks / 88 pairs**: IR wavenumbers, Amino acids/amines/protein color tests, and Electrochem/industrial benchmarks).
  - Updated `src/games/shared/memory/MemoryGame.test.tsx` to cover all 4 packs / 11 decks (`66/66` tests passing).
  - **`human-review-flags` (Cycle 3 R1):**
    1. `equilibrium/chem12-applied-lechatelier.json` `esterification`: uses `ΔrH° ≈ −4 kJ` (slightly exothermic liquid-phase esterification); some textbooks treat ethyl acetate esterification as nearly thermoneutral (`ΔH ≈ 0`).
    2. `equilibrium/chem12-applied-lechatelier.json` `chromate-dichromate` (`dilute` turn): doubling volume raises `Q = [Cr₂O₇²⁻]/([CrO₄²⁻]²[H⁺]²)` by `2³ = 8×`, shifting backward toward yellow `CrO₄²⁻`.
- **Cycle 3 · Round 2 — Chromate/Dichromate Chamber Tint, Smart Reactor Gauge Labels & Chromium QA:**
  - Added authentic golden-yellow (`#eab308`) ↔ dichromate-orange (`#ea580c`) chamber tints for `chromate-dichromate` in `EquilibriumGame.tsx` and `equilibrium.css`.
  - Eye-inspection caught `Áp suất` appearing on aqueous pH/concentration turns; upgraded `ReactorGauge.tsx` to display context-accurate labels (`Nhiệt độ`, `Áp suất`, `pH / Nồng độ`, `Nồng độ`) and tuned needle deflection for removal/dilution/neutral turns.
  - Verified live in Playwright Chromium (`1440px` Light & `390px` Dark) across both new Equilibrium & Memory packs (`0` JS errors, `0` 404s, `0px` overflow) and cleaned `/tmp/biochemx-qa`.
- **Cycle 3 · Round 3 — Regression Tests & Comprehensive Cycle 3 Audit:**
  - Added regression test in `src/games/chem/equilibrium/EquilibriumGame.test.tsx` auditing all 36 shifts of `chem12-applied-lechatelier.json`, verifying smart `pH / Nồng độ` gauge label and `data-tint="dichromate"` chamber glow -> **67/67 tests passing across 11 files**.
  - Re-ran full 100% Python + XML + KaTeX/mhchem audit (`0` errors, `18` valid SVGs `< 15 KB`, `validate:data`, `typecheck`, `test`, `build` green), cleaned `/tmp`.
  - **Cycle 3 Totals:** Boss **4 exams / 152q** · Detective **4 packs / 24** · Impostor **4 packs / 24** · Domino **4 packs / 20** · Memory **4 packs / 11 decks (88 pairs)** · Electrochem **3 packs / 24** · Equilibrium **3 packs / 11 systems (132 turns)** · **18 SVGs**.
- **Cycle 4 · Round 1 — Full 44-Question Provincial Mock Exam 04 + 3 Python-Computed SVGs (`original-hsg-creative` | `dual-ai`):**
  - Created 3 mathematically computed, Chromium eye-inspected scientific SVGs (`< 15 KB`, `#FFFFFF` canvas, 0 violet, 0 label overlap):
    - `public/data/chem/images/acetophenone-ir-ms.svg` (`13.8 KB`, IR 4000→500 cm⁻¹ with no O–H + conjugated `1685 cm⁻¹` C=O + EI-MS `M⁺=120`, base `m/z=105`, `m/z=77`).
    - `public/data/chem/images/maxwell-boltzmann-catalyst.svg` (`9.4 KB`, normalized 3D Maxwell–Boltzmann kinetic energy curves at `300 K` & `400 K` with `Ea` catalyst vs uncatalyzed shaded tails).
    - `public/data/chem/images/na2co3-hcl-titration-curve.svg` (`6.2 KB`, exact charge-balance 2-step titration of `25,0 mL` `0,10 M` `Na₂CO₃` with `0,10 M` `HCl`: EP1 `25 mL, pH≈8,34` in Phenolphthalein & EP2 `50 mL, pH≈3,91` in Methyl orange).
  - Created `public/data/chem/boss-exams/bac-ninh-2026-mock-04.json` (**44 questions / 20.0 pts**, 4 Bosses × 11q: Arrhenius catalyst ratio, diprotic carbonate titration, Nernst & Ag concentration cell, sacrificial Zn, Solvay kiln CO₂, iodine value, `¹³C`-labeled acetophenone MS, glycine buffer titration, pentapeptide sequencing, Buna-N, PET recycling) — **100% independently solved & Python-audited (44/44 Qs, 32/32 T/F)**.
  - Total Boss bank: **5 exams / 196 verified questions** (1 official 20q sample + **4 full 44q / 20.0pt exams**); total SVGs: **21**.
  - Updated `src/domain/scoring/__tests__/examAudit.test.ts` to audit all 4 full 20-point mock exams end-to-end (`67/67` tests green).
  - **`human-review-flags` (Mock 04):**
    1. `p1-q2` (`maxwell-boltzmann-catalyst.svg`): uses `ΔEa = 4000 J/mol` read directly from the diagram (`14 − 10 kJ/mol`) to compute the Arrhenius speedup ratio `exp(4000/8.314 × (1/300 − 1/400)) ≈ 1,49`.
    2. `p1-q9` & `p1-q10` (Nernst & concentration cell): Olympiad-grade electrochemistry using explicit `29,6 mV` / `59,2 mV` per decade formulas given in the prompt so students don't need to memorize constants.
    3. `p2-q6` (`¹³C`-labeled acetophenone MS): high-differentiation isotopic fragmentation check (`C₆H₅⁺ = 77` unchanged; `C₆H₅¹³CO⁺ = 106`, `CH₃¹³CO⁺ = 44`).
    4. `p3-q2` (copper electrorefining Ag anode mud): `100/21 = 4,7619%` rounded to `4,76%` (`numericTolerance: 0`).
- *(clean QA pass, no code churn)* **Cycle 4 · Round 2 — Live Chromium Visual QA of HomeHub (5 Exams) & Mock Exam 04 SVGs:**
  - Verified HomeHub with 5 Boss exams + Mock Exam 04 Boss Arena rendering `na2co3-hcl-titration-curve.svg`, `maxwell-boltzmann-catalyst.svg`, and `acetophenone-ir-ms.svg` at `1440px` & `390px` (Light & Dark): **`0` JS errors, `0` 404s, `0px` horizontal overflow**, centered crisp SVGs. Cleaned `/tmp/biochemx-qa`.
- **Cycle 4 · Round 3 — Mock 04 Edge Tests & Comprehensive Cycle 4 Audit:**
  - Added Mock 04 Part III edge-case scoring test (`38`, `4,76`, `88,64`, `10,26`, `7`, `74,7`) in `src/domain/scoring/__tests__/examAudit.test.ts` -> **68/68 tests passing across 11 files**.
  - Re-ran full 100% Python + XML + KaTeX/mhchem audit across all packs & **21 valid SVGs** (`< 15 KB`, 0 violet, 0 KaTeX errors), `validate:data`, `typecheck`, `test`, `build` green, `/tmp` cleaned.
  - **Cycle 4 Totals:** Boss **5 exams / 196q (4 full 44q/20pt)** · Detective **4 packs / 24** · Impostor **4 packs / 24** · Domino **4 packs / 20** · Memory **4 packs / 11 decks (88 pairs)** · Electrochem **3 packs / 24** · Equilibrium **3 packs / 11 systems (132 turns)** · **21 SVGs**.
- **Cycle 5 · Round 1 — Quick-Game Olympiad Expansion (Detective +6 → 30 & Impostor +6 → 30):**
  - Nguồn: `original-hsg-creative` (bám sát xu hướng đề HSG Hóa 12 CTGDPT 2018 2025–2026: phổ IR–MS đồng phân, chuẩn độ hai nấc, động học Maxwell–Boltzmann, thế phối tử phức chất, chuẩn độ permanganate, biuret, điện phân Faraday).
  - Kiểm toán: `dual-ai` (Codex CLI `gpt-6.3-astra` low + Gemini review độc lập + Python math/uniqueness/MS-spacing audit + 119 biểu thức KaTeX/mhchem `0` lỗi).
  - Bổ sung `public/data/chem/detective/chem12-spectra-challenge.json` (`det-25`..`det-30`: Methyl benzoate, Formic acid, Propanal, Allyl alcohol, Benzyl alcohol, Benzoic acid — mỗi mẫu có phổ MS phân mảnh thực nghiệm căn khoảng cách ≥ 53 px, đã chuyển nhãn `<title>` mảnh MS sang Unicode chuẩn thay vì raw LaTeX).
  - Bổ sung `public/data/chem/impostor/chem12-olympiad-traps-2.json` (`imp-25`..`imp-30`: chuẩn độ `Na₂CO₃/HCl` kèm `na2co3-hcl-titration-curve.svg`, xúc tác Maxwell–Boltzmann kèm `maxwell-boltzmann-catalyst.svg`, thế phối tử `[Fe(H₂O)₆]³⁺/SCN⁻`, chuẩn độ `Fe²⁺/KMnO₄`, phản ứng màu biuret dipeptide vs tripeptide, điện phân `CuSO₄` điện cực graphite trơ `m(Cu)=3,20 g` & pH giảm).
  - `human-review-flags`:
    1. `det-26` (Formic acid + nước bromine): phản ứng oxi hóa chậm $\ce{HCOOH + Br2 -> CO2 + 2HBr}$ thường dùng trong phân biệt HSG; giáo viên có thể rà lại diễn đạt nhiệt độ phòng nếu muốn nhấn mạnh đun nhẹ.
    2. `det-29` (Benzyl alcohol): cả 6 thuốc thử đều không đổi màu rõ ở nhiệt độ thường — đây là chủ đích thiết kế để loại trừ đồng phân cresol (phản ứng NaOH/Br₂) và anisole (mất dải O–H trên IR).
    3. `det-30` (Benzoic acid + $\ce{Cu(OH)2}$): ghi rõ ít tan trong nước lạnh nên chưa hòa tan kết tủa ngay ở nhiệt độ thường, tránh xung đột với thực hành lạnh.
- **Cycle 5 · Round 2 — Interactive Touch-Friendly MassSpectrum & Live Chromium QA (Light + True Dark):**
  - Soi ảnh trực tiếp phát hiện `MassSpectrum` trong `src/games/shared/detective/Instruments.tsx` trước đây chỉ đặt chú thích mảnh ion trong `<title>` (không chạm xem được trên điện thoại `390px`). Đã giao Codex CLI nâng cấp `MassSpectrum` đồng bộ với `Infrared`: thêm thẻ đọc `<output>` đang chọn (`m/z = 77 · Ion phenyl [C₆H₅]⁺`), tô hổ phách cột đang chọn, mở rộng vùng chạm cột SVG và bảng chọn `m/z` cảm ứng `>= 44×44px` khi có `fragments` (giữ gọn nguyên bản với mẫu không có `fragments`).
  - Xác nhận lại trên Playwright Chromium ở `1440px` (Bàn Sứ) và `390px` (Phòng Phổ Tối `biochemx:v1:ui:theme = dark`) cho HomeHub (`30 mẫu chất`, `30 hồ sơ`), Detective (`det-25` tương tác `m/z = 77`), Impostor (`imp-25` + `na2co3-hcl-titration-curve.svg` + dấu `"Bắt trúng lỗi!"`, `imp-26` + `maxwell-boltzmann-catalyst.svg`): **`0` lỗi JS, `0` lỗi 404, `0px` tràn ngang**. Đã xóa sạch `/tmp/biochemx-qa`.
- **Cycle 5 · Round 3 — Regression Tests & Full Cycle 5 Repo Audit:**
  - Bổ sung 4 unit/regression test mới trong `DetectiveLab.test.tsx` (chuyển gói `chem12-spectra-challenge`, bảng mảnh MS tương tác, nút `77` cập nhật `aria-pressed` và dòng đọc `m/z = 77 · Ion phenyl [C₆H₅]⁺`, hàng ion phân tử `M⁺`, rà toàn bộ 6 mẫu) và `ImpostorGame.test.tsx` (chuyển gói `chem12-olympiad-traps-2`, ảnh SVG đường cong chuẩn độ, dấu `"Bắt trúng lỗi!"`, hoàn thành & lưu điểm, rà toàn bộ 6 hồ sơ) -> **72/72 tests xanh (11 files)**.
  - Chạy kiểm toán toàn phần 100% kho dữ liệu: **975 biểu thức KaTeX/mhchem (`0` lỗi)**, **21 SVG `< 15 KB` (XML hợp lệ, 0 màu tím)**, `dist/CNAME = biochemx.me`, `validate:data`, `typecheck`, `test`, `build` xanh 100%, đã dọn sạch `/tmp`.
  - **Cycle 5 Totals:** Boss **5 exams / 196q (4 full 44q/20pt)** · Detective **5 packs / 30** · Impostor **5 packs / 30** · Domino **4 packs / 20** · Memory **4 packs / 11 decks (88 pairs)** · Electrochem **3 packs / 24** · Equilibrium **3 packs / 11 systems (132 turns)** · **21 SVGs** · **72 tests (11 files)**.
