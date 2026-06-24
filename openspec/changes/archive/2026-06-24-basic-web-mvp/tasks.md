# Tasks: Basic Web MVP

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~900–1100 (greenfield SPA, domain logic, tests, tooling) |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 → PR 2 → PR 3 |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Project scaffold + domain layer | PR 1 | Configs, tooling, pure music logic with tests |
| 2 | Circle UI + key detail | PR 2 | SVG circle, key detail panel, state hook |
| 3 | Progression analysis + polish | PR 3 | Chord input, analysis panel, integration tests |

---

## Phase 1: Project Scaffold + Domain Layer

- [x] 1.1 Create `package.json` with React, Vite, TypeScript, Tailwind, tonal, Vitest, Testing Library deps
- [x] 1.2 Create `vite.config.ts`, `tsconfig*.json`, `postcss.config.js`, `tailwind.config.ts`
- [x] 1.3 Create `index.html` and `src/main.tsx` SPA entry point
- [x] 1.4 Create `src/styles/index.css` with Tailwind layers, theme tokens, base styles
- [x] 1.5 Create `src/types/index.ts` — `Notation`, `Mode`, `KeyId`, `TonalFunction`, `ChordAnalysis`, `KeyCandidate` interfaces
- [x] 1.6 Create `src/domain/notes.ts` — note naming, enharmonic formatting, Spanish/American adapters
- [x] 1.7 Create `src/domain/circle.ts` — circle ordering, relative minors, degree labels, segment metadata
- [x] 1.8 Create `src/domain/keys.ts` — diatonic chords, roman numerals, tonal functions (T/S/D)
- [x] 1.9 Create `src/domain/progression.ts` — chord validation, key ranking, diatonic/non-diatonic classification
- [x] 1.10 Write `src/domain/*.test.ts` — Vitest table tests: C-F-G-Am, D7, Ab, F#maj7 per spec scenarios

---

## Phase 2: Circle UI + Key Detail

- [x] 2.1 Create `src/hooks/useMusicColorState.ts` — selected key, notation toggle, progression list, toggles state
- [x] 2.2 Create `src/components/CircleOfFifths.tsx` — SVG concentric rings (outer/middle/inner), click/tap targets ≥44px
- [x] 2.3 Create `src/components/ControlsPanel.tsx` — enharmonic toggle, scale-degrees toggle, placeholder toggles (inactive in MVP)
- [x] 2.4 Create `src/components/KeyDetailPanel.tsx` — diatonic chords grid, T/S/D function icons, selected key label
- [x] 2.5 Write `src/components/CircleOfFifths.test.tsx` — RTL test: segment click updates selected key

---

## Phase 3: Progression Analysis + Polish

- [x] 3.1 Create `src/components/ChordProgressionInput.tsx` — text input, validation, add/clear buttons
- [x] 3.2 Create `src/components/AnalysisPanel.tsx` — top-3 key candidates, roman numerals, diatonic/non-diatonic labels, non-diatonic explanations
- [x] 3.3 Wire chord input → `useMusicColorState` → analysis recalc in `src/App.tsx`
- [x] 3.4 Write `src/components/ChordProgressionInput.test.tsx` — valid chord added, invalid blocked, clear resets
- [x] 3.5 Write `src/components/AnalysisPanel.test.tsx` — diatonic/non-diatonic labels match spec examples (D7→secondary dominant, Ab→borrowed, F#maj7→foreign)
- [x] 3.6 Final smoke: no console errors on `npm run dev`, responsive at 375px viewport