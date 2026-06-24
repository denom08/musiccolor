# Exploration: Basic Web MVP

## Answer First

Build a **React + Vite + TypeScript** SPA using the **`tonal`** music theory library. The app is client-only (no backend for MVP). The circle of fifths is an SVG component. Chord analysis is a pure-function domain layer wrapping `tonal`. Estimated MVP scope: 5 screens/views, ~15-20 components, zero backend.

## Current State

Greenfield. No source code, no dependencies, no build system. The openspec scaffold and Engram context exist from sdd-init. Product vision and MVP scope were approved in a prior session.

## MVP Scope (In / Out)

### In Scope
| Feature | Description |
|---------|-------------|
| Circle of Fifths | Interactive SVG. Click a segment to select key. |
| Key Detail View | Highlight diatonic chords for selected key, show tonal-function icons (T/S/D). |
| Chord Progression Input | User enters chord symbols (text input or clickable chord buttons). |
| Key Detection | Infer most likely key(s) from the entered progression. |
| Roman Numeral Analysis | Show each chord as a roman numeral relative to detected key. |
| Diatonic Classification | Mark each chord as diatonic or non-diatonic. |
| Non-Diatonic Explanation | Label origin: borrowed from parallel minor, secondary dominant, etc. |

### Out of Scope (Future Roadmap)
- Image upload / OCR of sheet music chord symbols
- Audio playback / MIDI
- User accounts, persistence, sharing
- Modes beyond major/minor (Dorian, Mixolydian, etc.)
- Modulation detection within a single progression

## Affected Areas

Nothing exists yet. The following domains need to be created from scratch:

| Domain | Purpose |
|--------|---------|
| `src/components/CircleOfFifths/` | Interactive SVG circle of fifths |
| `src/components/ChordInput/` | Chord progression entry UI |
| `src/components/AnalysisPanel/` | Roman numeral display, diatonic markers, explanations |
| `src/domain/keyDetection/` | Key inference algorithm |
| `src/domain/romanNumeral/` | Chord-to-roman-numeral mapping |
| `src/domain/nonDiatonic/` | Classification of non-diatonic chords |
| `src/domain/tonalFunction/` | T/S/D function assignment |
| `src/data/` | Static data (chord dictionaries, icon mappings) |

## Approaches

### 1. React + Vite + TypeScript + tonal (RECOMMENDED)

- **Pros**: `tonal` is TypeScript-native and battle-tested (8.5k weekly downloads, used by Solfej, Chordify, muted.io). React's declarative model maps cleanly to SVG interactivity. Huge ecosystem for UI components. Vite gives instant HMR.
- **Cons**: Larger initial bundle than Svelte (~45KB gzipped for React + ReactDOM). More boilerplate for simple things.
- **Effort**: Medium
- **Key libraries**: `tonal`, `react`, `react-dom`, `vite`, `typescript`
- **Styling**: Tailwind CSS (rapid prototyping) or CSS Modules (isolation)

### 2. Svelte + Vite + TypeScript + tonal

- **Pros**: Smaller bundle, less boilerplate, built-in reactivity without useState. Great for small-to-medium apps.
- **Cons**: Smaller ecosystem. Fewer music-theory examples to reference. Svelte 5 runes are a recent paradigm shift — less community documentation.
- **Effort**: Low-Medium
- **Risk**: If the app grows complex (state machines for analysis flow), Svelte's simplicity may become a limitation.

### 3. Vanilla TypeScript + Web Components

- **Pros**: Zero framework dependency. Full control. Smallest possible bundle.
- **Cons**: Must build state management, routing, and component lifecycle from scratch. Slowest to MVP. Reinventing solved problems.
- **Effort**: High
- **Verdict**: Not recommended for MVP. Premature optimization.

### Why Option 1 Wins

The decision hinges on three factors:
1. **`tonal` compatibility** — It's TypeScript-first and works identically across frameworks, but the React ecosystem has the most examples and integrations.
2. **Time-to-MVP** — React + Vite + Tailwind is the fastest path from zero to interactive prototype.
3. **Future-proofing** — If the app grows (audio, OCR, backend), React's ecosystem scales without rewrites.

## Domain Architecture

```
src/
├── domain/              ← Pure functions, no React, fully testable
│   ├── circleOfFifths.ts    Key relationships, fifth-distance
│   ├── keyDetection.ts      Score & rank candidate keys
│   ├── romanNumeral.ts      Chord → RN in a given key
│   ├── nonDiatonic.ts       Classify foreign chords
│   └── tonalFunction.ts     T / S / D assignment
├── components/          ← React UI
│   ├── CircleOfFifths/
│   ├── ChordInput/
│   └── AnalysisPanel/
├── hooks/               ← React hooks bridging domain ↔ UI
├── types/               ← Shared TypeScript types
└── App.tsx
```

**Critical rule**: The `domain/` layer has ZERO React imports. It wraps `tonal` with MusicColor-specific logic. This makes it trivially testable and portable.

## Key Detection Algorithm (Sketch)

```
Input:  chord[]  (e.g. ["C", "Am", "F", "G"])
Output: { key: string, score: number, romanNumerals: string[], diatonic: boolean[] }[]

For each candidate key K in [12 major + 12 minor]:
  1. Get diatonic chords of K via tonal Key.majorKey(K) / Key.minorKey(K)
  2. Count how many input chords match diatonic chords (case-insensitive, enharmonic-aware)
  3. Score = match_count / total_chords
  4. Bonus: +0.1 if progression starts or ends on tonic chord

Rank by score descending. Return top 3 with analysis.
```

## Non-Diatonic Classification Rules (MVP)

| Pattern | Label | Example |
|---------|-------|---------|
| Dominant 7th resolving up a P4 (not to I) | Secondary dominant | V7/ii in C → D7 |
| Diatonic in parallel minor but not in current key | Borrowed from parallel minor | bVI in C → Ab |
| Root is tritone away from an expected dominant | Tritone substitution | bII7 substituting V7 |
| None of the above | Foreign / unclassified | Show root + chord quality, no label |

MVP covers the first two patterns. Tritone sub and extended analysis are post-MVP.

## Tonal Function Mapping

| Function | Major chords | Minor chords |
|----------|-------------|--------------|
| **T** (Tonic) | I, vi | i, VI |
| **S** (Subdominant) | IV, ii | iv, ii° |
| **D** (Dominant) | V, vii° | V, vii° |
| **TD** (Tonic-Dominant) | iii | III |
| **SD** (Subdominant-Dominant) | — | iv (in some contexts) |

Icons: simple SVG glyphs (circle for T, square for S, triangle for D) — consistent with Riemannian tradition.

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Key detection ambiguity (e.g. all-diatonic progression fits 2+ keys equally) | Medium | Show top 3 candidates with scores; let user override |
| Enharmonic equivalence (F# = Gb) causing false mismatches | Medium | Use `tonal`'s enharmonic normalization before comparison |
| Non-diatonic classification is theoretically deep (Neapolitan, augmented sixth, etc.) | Medium | MVP limits to secondary dominant + borrowed. Label others as "foreign" with a TODO |
| SVG circle interaction on mobile (touch targets too small) | Low | Use generous hit areas, responsive sizing, test on 375px width |
| `tonal` API changes between major versions | Low | Pin major version, wrap all tonal calls in domain layer |

## Delivery Forecast

- **Estimated changed lines for MVP**: ~1500-2500 (new code, no existing codebase)
- **Decision needed before apply**: Yes — this exceeds the 400-line review budget
- **Chained PRs recommended**: Yes
- **400-line budget risk**: High (greenfield, all code is new)

Suggested PR chain:
1. **PR 1**: Project scaffold + domain layer (types, tonal wrappers, unit tests) — ~400 lines
2. **PR 2**: Circle of fifths SVG component + key selection — ~300 lines
3. **PR 3**: Chord input + key detection + roman numeral display — ~400 lines
4. **PR 4**: Non-diatonic classification + tonal function icons + polish — ~400 lines

## Ready for Proposal

**Yes.** The scope is clear, the stack is chosen, the domain boundaries are defined, and the risks are manageable. The orchestrator should proceed to `sdd-propose` to formalize scope, approach, and rollback plan, followed by `sdd-spec` for detailed requirements.
