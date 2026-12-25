# BioChemx — Phase 1 Implementation Plan (Chemistry 12 HSG + Multi-Subject Architecture)

- **Design Spec:** `docs/superpowers/specs/2026-12-26-biochemx-design.md`
- **Target Repo:** `git@github.com:hoangtl2/BioChemX.git` (`main`)
- **Execution Workflow:** Architect/Boss delegates each task to `codex exec -m gpt-6.3-astra -c model_reasoning_effort="low"`, reviews diff + runs validation/tests/build ("nghiệm thu"), then commits and pushes to GitHub before starting the next task.

---

## Task Breakdown (Phase 1)

### Task 1 — Project Scaffold, Porcelain Lab Design System, Multi-Subject Shell & GitHub Actions
- **Deliverables:**
  - `package.json`, `tsconfig.json`, `vite.config.ts` (`base: './'`), `vitest.config.ts`, `index.html` (loading `Be Vietnam Pro`, `JetBrains Mono`, KaTeX stylesheet).
  - Design tokens (`src/styles/tokens.css`, `src/index.css`) implementing Light (*Bàn Sứ Trắng* `#F5F7FA` / `#FFFFFF` / `#0B5ED7` chem / `#15803D` bio) and Dark (*Phòng Phổ Tối* `#0D1520` / `#152030` / `#38BDF8` chem / `#4ADE80` bio), zero violet/lavender, zero emoji UI icons, `≥ 44px` touch targets, `prefers-reduced-motion`.
  - Multi-subject registry (`src/subjects/chem.ts`, `src/subjects/bio.ts`, `src/subjects/index.ts`).
  - Backend-ready service interfaces & static adapters (`src/services/types.ts`, `src/services/staticContentRepo.ts`, `src/services/localProgressStore.ts`, `src/services/index.ts`).
  - App shell (`src/app/App.tsx`, `src/app/Layout.tsx`, `src/app/ThemeContext.tsx`, `src/app/HomeHub.tsx`) with custom SVG BioChemx logo, Subject Switcher (`Hóa 12` | `Sinh 12 · Sắp mở`), Light/Dark toggle, and Hash routes (`#/`, `#/:subject`, `#/:subject/boss`, `#/:subject/boss/:examId`, `#/:subject/detective`, `#/:subject/impostor`).
  - Base `public/data/subjects.json`, `public/data/chem/manifest.json`, `public/data/bio/manifest.json`, `scripts/validate-data.mjs`, `.github/workflows/deploy.yml`.
- **Acceptance Gate:** `npm run validate:data`, `npm run typecheck`, `npm run build` all pass with 0 errors.

### Task 2 — Domain Schemas, 20-Point Scoring Engine, `ChemText` (KaTeX + Tables) & Unit Tests
- **Deliverables:**
  - `src/domain/schemas/index.ts` (typed schemas for `SubjectManifest`, `BossExam`, `BossQuestion`, `DetectivePack`, `ImpostorPack`, `ProgressSnapshot`).
  - `src/domain/scoring/bossScoring.ts`:
    - Exact 20-point rubric (`part1: 0.3`, `part2: 1.0` with `[0.1, 0.25, 0.5, 1.0]` curve, `part3: 0.5`), partial-run max-score calculation, HP damage & Combo ×1.5 rules (`≥ 3/4` on Part II keeps/increments combo).
    - Part III normalization (`numeric` accepting `,` and `.` + `numericTolerance`; `statement_list` stripping spaces/commas/semicolons so `1, 2, 3` matches `123`).
  - `src/domain/scoring/detectiveScoring.ts` & `src/domain/scoring/impostorScoring.ts`.
  - Shared UI components:
    - `src/components/ChemText.tsx`: renders KaTeX + `mhchem` (`\ce{...}`, `$...$`) with safe error fallback AND responsive Markdown tables (`| ... |`).
    - `src/components/ImageLightbox.tsx`: full-screen zoom modal with Escape/backdrop close.
    - `src/components/ReferenceModal.tsx`: subject-aware quick reference modal (Chemistry: Bảng Nguyên Tử Khối & Quy ước đề).
  - Unit tests (`src/domain/scoring/__tests__/*.test.ts`, `src/services/__tests__/localProgressStore.test.ts`).
- **Acceptance Gate:** `npm test`, `npm run typecheck`, `npm run build` all pass.

### Task 3 — Independently Verified Bắc Ninh 2025–2026 (Mã 0304) Data Packs & Crisp Vector SVG Diagrams
- **Deliverables:**
  - 9 crisp, theme-friendly vector SVGs in `public/data/chem/images/` redrawn cleanly from Bắc Ninh 0304 figures (soap micelle, maltose equilibrium, methyl anthranilate, A/B/C isomers, PBAT monomers, rubber vulcanization, cellulose β-1,4 chain, Ag–Cu Galvani cell, NaCl/KCl solubility graph).
  - `public/data/chem/boss-exams/bac-ninh-2025-0304.json`: 20 verified HSG questions from Bắc Ninh 0304 across 3 themed Bosses covering Part I, Part II, and Part III (every answer independently verified chemically; rich `subStatements`, `trapHint`, `firstStepHint`, `explanation`, Markdown tables, SVG figures).
  - `public/data/chem/detective/chem12-core.json`: 6 verified mystery chemicals with IR peaks, MS data, full reagent reaction matrix, extra hints, candidates, and optimal deduction path.
  - `public/data/chem/impostor/chem12-traps.json`: 6 verified trap-filled HSG solutions drawn from real student misconceptions.
  - Updated `public/data/chem/manifest.json` + enhanced `scripts/validate-data.mjs` verifying all schemas, `questionIds`, and SVG asset paths.
- **Acceptance Gate:** `npm run validate:data` passes 100% with 0 warnings/errors; manual spot-check of all answers & SVGs.

### Task 4 — Game 1: Đánh Boss Theo Phase (`src/games/shared/boss/`)
- **Deliverables:**
  - Exam selector & mode picker (`#/:subject/boss`): Full Exam Run, Single Boss, or Single Part (I / II / III), plus Resume Checkpoint card if an unfinished run exists.
  - Boss Battle Arena (`#/:subject/boss/:examId`):
    - Segmented Boss HP bar with delayed red damage trail, Combo ×1.5 badge, 90-minute timer, Reference Sheet trigger.
    - Part I (with clickable scratch `✓/✗` toggle pills on every `(a)–(e)` sub-statement!), Part II (4-row a–d Đúng/Sai toggles), Part III (numeric / statement-list input + format hint + scratch `✓/✗`), SVG click-to-zoom, desktop keyboard shortcuts (`1–4`, `Enter`).
    - 3 one-time Skill Cards (*Soi bẫy*, *Mở khóa dòng đầu*, *Bỏ qua chiến thuật*) + Question Map navigator.
    - Auto-save checkpoint to `ProgressStore` after every submitted question.
    - Post-battle Summary screen: Part I/II/III breakdown, rank S/A/B/C, filterable **"Chỉ xem câu sai / thiếu ý"** detailed review.
- **Acceptance Gate:** `npm test`, `npm run typecheck`, `npm run build` pass cleanly; code review verifies zero hardcoded `chem` paths and full keyboard/mobile ergonomics.

### Task 5 — Game 2: Thám Tử Phòng Lab (`src/games/shared/detective/`)
- **Deliverables:**
  - Pack & mystery vial selector (`#/:subject/detective`) with best-score badges.
  - Interactive Lab Workbench:
    - Discovery bench displaying unlocked clues: interactive minimal SVG IR transmittance spectrum (`cm⁻¹`), SVG MS `m/z` bar chart, animated SVG test-tube results (precipitate color swatches, gas bubbles, silver mirror).
    - Clue purchasing rack (`Phổ IR -10đ`, `Khối lượng M (MS) -15đ`, `Thuốc thử tự chọn -15đ`, `Gợi ý đặc trưng -20đ`) with `100đ` tabular-nums budget counter.
    - Curated 6–8 compound deduction modal (wrong guess `-15đ`, floor 0), victory/reveal summary with optimal deduction path, progress saved via `ProgressStore`.
- **Acceptance Gate:** `npm test`, `npm run typecheck`, `npm run build` pass cleanly.

### Task 6 — Game 3: Tìm Kẻ Mạo Danh (`src/games/shared/impostor/`) & Home Hub Integration
- **Deliverables:**
  - Pack selector (`#/:subject/impostor`) with toggleable **"Ôn thong thả (tắt đồng hồ)"** (default 60s countdown).
  - Examiner Sheet UI: clickable numbered solution steps; clicking an impostor step circles it in crimson and opens 3–4 correction fixes; clicking a valid step flashes feedback & deducts `-5s` (max 3 strikes); post-case side-by-side comparison ("Bẫy cài sẵn vs Cách làm chuẩn").
  - Final Home Lab Hub (`#/chem`) polish showing live `ProgressStore` stats (Bosses cleared, best scores across all 3 games, active Boss checkpoint resume CTA, daily streak) and crisp mobile/desktop responsive layout.
- **Acceptance Gate:** `npm run validate:data`, `npm test`, `npm run typecheck`, `npm run build` + live local preview visual & functional QA across desktop & mobile viewports, Light & Dark mode.
