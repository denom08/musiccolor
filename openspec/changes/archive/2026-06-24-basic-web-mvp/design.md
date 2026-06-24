# Design: Basic Web MVP

## Technical Approach

Create a client-only React + Vite + TypeScript SPA. Because the repo is greenfield, establish patterns explicitly: `src/domain/` contains React-free music logic wrapped around `tonal`; `src/hooks/` adapts domain results to UI state; `src/components/` renders the circle, controls, chord entry, and analysis panels. Tailwind handles layout/responsive/panels; SVG + small geometry helpers handle circle paths and hit targets.

## Architecture Decisions

| Decision | Choice | Alternatives considered | Rationale |
|---|---|---|---|
| Layering | Domain → hooks → components | Put analysis directly in components | Keeps music rules pure, testable, and reusable; prevents React state from leaking into core analysis. |
| Visualization | Custom SVG segments generated from geometry helpers | Canvas, CSS-only circles, chart library | SVG gives accessible targets, scalable labels, styling control, and matches concentric-ring requirements without overfitting Tailwind to geometry. |
| State | Local React state + custom hooks | Global store | MVP has no persistence/accounts and one page; local state is simpler and rollback-safe. |
| Testing | Vitest + React Testing Library + jsdom | No tests, E2E-first | Vite-native unit tests protect pure theory logic and component behavior before adding heavier browser automation. |
| Nomenclature | Internal American pitch classes, format at display edge | Store Spanish names internally | `tonal` expects American names; display adapters avoid enharmonic/naming drift. |

## Data Flow

```text
User input/click
  └─ App state/hooks
      ├─ domain/circle.ts → CircleOfFifths SVG labels/segments
      ├─ domain/keys.ts → KeyDetailPanel diatonic chords + T/S/D
      └─ domain/progression.ts → AnalysisPanel candidates + numerals + labels
```

Key sequence: click segment → `useSelectedKey` updates active key → domain recalculates diatonic data and progression analysis → panels rerender. Progression sequence: submit chord → parse/validate → update chord list → rank keys → render top 3 and per-chord analysis.

## File Changes

| File | Action | Description |
|---|---|---|
| `package.json` | Create | Scripts and deps: React, Vite, TypeScript, Tailwind, tonal, Vitest, Testing Library. |
| `index.html`, `vite.config.ts`, `tsconfig*.json`, `postcss.config.js`, `tailwind.config.ts` | Create | App/tooling configuration. |
| `src/main.tsx`, `src/App.tsx` | Create | SPA entry and page composition. |
| `src/styles/index.css` | Create | Tailwind layers, theme tokens, base styles. |
| `src/domain/notes.ts` | Create | Note naming, enharmonic formatting, Spanish/American adapters. |
| `src/domain/circle.ts` | Create | Circle ordering, relative minors, degree labels, segment metadata. |
| `src/domain/keys.ts` | Create | Diatonic chords, roman numerals, tonal functions. |
| `src/domain/progression.ts` | Create | Chord validation, key ranking, diatonic/non-diatonic classification. |
| `src/domain/*.test.ts` | Create | Unit coverage for core music rules. |
| `src/hooks/useMusicColorState.ts` | Create | Local app state: selected key, toggles, progression. |
| `src/components/CircleOfFifths.tsx` | Create | SVG concentric circle with accessible click/tap targets. |
| `src/components/ControlsPanel.tsx`, `KeyDetailPanel.tsx`, `ChordProgressionInput.tsx`, `AnalysisPanel.tsx` | Create | UI controls and result panels. |
| `src/components/*.test.tsx` | Create | Component behavior tests. |

## Interfaces / Contracts

```ts
type Notation = 'spanish' | 'american';
type Mode = 'major' | 'minor';
type KeyId = `${string}:${Mode}`;
type TonalFunction = 'T' | 'S' | 'D';
type ChordAnalysis = { chord: string; roman?: string; status: 'diatonic' | 'non-diatonic'; label?: string; function?: TonalFunction };
type KeyCandidate = { key: KeyId; score: number; matched: number; total: number };
```

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Unit | note formatting, enharmonics, circle data, diatonic chords, roman numerals, key ranking, secondary-dominant/borrowed/foreign labels | Vitest table tests against spec examples (`C-F-G-Am`, `D7`, `Ab`, `F#maj7`). |
| Integration/component | selection updates detail, notation toggle persists in session state, invalid chord blocks add, clear resets, key change recalculates numerals | React Testing Library with jsdom. |
| E2E | Not in V1 baseline | Defer Playwright until user flows stabilize. |

## Migration / Rollout

No migration required. Roll out as chained work units because scaffold + domain + UI likely exceeds the 400-line review budget.

## Open Questions

None.
