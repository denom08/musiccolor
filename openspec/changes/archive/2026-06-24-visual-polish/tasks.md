# Tasks: Visual Polish

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~250–350 |
| 400-line budget risk | Low |
| Chained PRs recommended | No |
| Suggested split | Single PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Low

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Full visual polish pass | PR 1 | All UI + domain palette changes; tests included |

---

## Phase 1: Foundation

- [x] 1.1 Create `src/components/FunctionIcon.tsx` — shared geometric icon: circle=T, square=S/SD, triangle=D; props `{ function: 'T'|'S'|'SD'|'D', label?: string, size?: 'sm'|'md' }`; accessible `title`; no domain imports
- [x] 1.2 Update `src/domain/circle.ts` — replace arbitrary pastel list with higher-contrast key-identity palette; no algorithm changes
- [x] 1.3 Add `.circle-panel` utility to `src/styles/index.css` — white background + subtle drop shadow for circle container

## Phase 2: Core UI Polish

- [x] 2.1 Refactor `src/components/CircleOfFifths.tsx` — increase max SVG size, add white/shadow panel wrapper, improve label weights/fills, stronger selected stroke/ring; preserve listbox role and click targets
- [x] 2.2 Update `src/components/ControlsPanel.tsx` — remove both `StubToggle` instances ("2° dominantes", "V mayor"); delete `StubToggle` function; keep only notation, enharmonics, degrees toggles
- [x] 2.3 Update `src/components/KeyDetailPanel.tsx` — replace text T/S/D badges with `FunctionIcon`; tighten card spacing; improve legend hierarchy

## Phase 3: Analysis Panel Fix + Polish

- [x] 3.1 Fix `AnalysisPanel.tsx` line 45 — `CandidateCard` `isTop` comparison bug (`candidate === candidate` always true); compare against parent scope `topCandidate` instead
- [x] 3.2 Update `src/components/AnalysisPanel.tsx` — replace text T/S/D badges with `FunctionIcon`; non-diatonic chords show no icon; polish candidate cards with correct top-candidate highlight
- [x] 3.3 Update `src/components/ChordProgressionInput.tsx` — compact form/pills to match side-panel density

## Phase 4: Responsive Layout

- [x] 4.1 Refactor `src/App.tsx` — replace centered `max-w-lg` vertical stack with `max-w-6xl` responsive shell: `flex-col` stacked mobile, `md:grid md:grid-cols-[1fr_320px]` desktop with dominant circle column left and compact panels column right

## Phase 5: Testing + Verification

- [x] 5.1 Extend `src/components/CircleOfFifths.test.tsx` — assert `.circle-panel` wrapper class renders; assert selected segment highlight visible; verify aria-selected on active option
- [x] 5.2 Extend `src/components/ControlsPanel.test.tsx` or add new test — assert no disabled/placeholder toggles render; assert all active toggles fire callbacks
- [x] 5.3 Extend `src/components/AnalysisPanel.test.tsx` — assert T/S/D render as geometric icons (circle/square/triangle shapes via `FunctionIcon`); assert non-diatonic chords show no function icon; assert top candidate card has distinct highlight
- [x] 5.4 Create `src/components/FunctionIcon.test.tsx` — test circle for T, square for S/SD, triangle for D; accessible label presence; size variants
- [x] 5.5 Run `npm run build` — verify clean build with no TypeScript or Vite errors
- [x] 5.6 Run `npm test` — verify all existing tests pass plus new assertions
