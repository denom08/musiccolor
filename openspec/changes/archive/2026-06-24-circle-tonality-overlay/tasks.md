# Tasks: Circle Tonality Overlay

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~280–380 |
| 400-line budget risk | Medium |
| Chained PRs recommended | No |
| Suggested split | Single PR |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: No
Chained PRs recommended: No
Chain strategy: pending
400-line budget risk: Medium

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Full implementation: domain helpers + SVG fixes + renamed toggle + tests | PR 1 | Single work unit; tests beside code |

## Phase 1: Domain Helpers

- [x] 1.1 Add `accidentalLabel(degree: number): string` to `src/domain/circle.ts` — returns "0" at C, "1#"–"7#" clockwise (degrees 1–7), "1b"–"4b" counter-clockwise (degrees 8–11). Note: flat keys Ab(8) through F(11) yield 1b–4b.
- [x] 1.2 Add `DiatonicOverlay` interface and `diatonicOverlay(keyId: KeyId): DiatonicOverlay` to `src/domain/circle.ts` — returns `startDegree`, ordered `segmentDegrees[7]`, and `labels` (major: I ii iii IV V vi vii°; minor: i ii° III iv v VI VII). Start degree = `(keyDegree(keyId) - 1 + 12) % 12`.
- [x] 1.3 Add unit tests in `src/domain/circle.test.ts` for `accidentalLabel` covering C(0), G(1), F(11), and C wrap case; for `diatonicOverlay` covering C major, G major, F major, C minor wrap.

## Phase 2: SVG Component (CircleOfFifths.tsx)

- [x] 2.1 Shrink radii to make room for outer accidentals ring: `R_OUTER` reduced from 46→44; `R_MAJOR` from 36→35; `R_MINOR` from 26→25; `R_DEGREE` from 44→41. The accidentals ring now occupies the outermost zone.
- [x] 2.2 Fix label coordinates: `pt(deg(idx), R_MAJOR)` → `pt(deg(idx, SEG_DEG / 2), R_MAJOR)` for major labels; same midpoint offset for minor labels; enharmonic labels also use midpoint.
- [x] 2.3 Remove the old all-key scale-degree loop (`showScaleDegrees` outer numeral rendering per segment) — the diatonic overlay replaces this.
- [x] 2.4 Add accidentals ring: 12 text labels rendered at `R_OUTER` (midpoint offset) via `accidentalLabel(degree)` for each circle position.
- [x] 2.5 Render diatonic overlay: in a `<g>` keyed by `showDiatonicOverlay && selectedKey`, compute `diatonicOverlay(selectedKey)` and draw one contiguous 7-sector annular `<path>` with `largeArcFlag=1`, `sweep=1` outer arc / `sweep=0` inner arc to handle 0° wrap correctly; seven `<text>` degree labels placed at midpoint positions of each sector.
- [x] 2.6 Rename `showScaleDegrees` prop → `showDiatonicOverlay` in `CircleOfFifthsProps` and throughout the component.

## Phase 3: State & Wiring

- [x] 3.1 In `src/hooks/useMusicColorState.ts`: rename `showScaleDegrees` → `showDiatonicOverlay` in `MusicColorState`, `MusicColorActions`, and the hook body; keep default `false`. `toggleScaleDegrees` → `toggleDiatonicOverlay`.
- [x] 3.2 In `src/App.tsx`: rename `showScaleDegrees` → `showDiatonicOverlay` in destructuring and in the two prop-pass sites (CircleOfFifths, ControlsPanel).
- [x] 3.3 In `src/components/ControlsPanel.tsx`: rename `showScaleDegrees` → `showDiatonicOverlay` in Props interface, prop usage, and the `ToggleButton` call site; label updated to "Trama".

## Phase 4: Tests

- [x] 4.1 Update `src/components/CircleOfFifths.test.tsx`: updated prop name `showDiatonicOverlay`; added assertions for accidentals ring presence (12 labels including '0', '1#', '1b'), overlay appearing when key selected + toggle on, overlay absent when toggle off.
- [x] 4.2 Update `src/components/ControlsPanel.test.tsx`: updated prop names and toggle assertions for rename; button label "Grados" → "Trama".
- [x] 4.3 Update `src/domain/circle.test.ts`: added tests for `accidentalLabel` (C/G/F/wrap cases) and `diatonicOverlay` (C major, G major, F major, C minor, C major 0° wrap geometry, G major non-wrap reference).

## Implementation Order

Domain helpers first (1.x) because the SVG component depends on their output. SVG fixes next (2.x) as the core visual change. State wiring (3.x) is isolated from geometry — safe to do after SVG is stable. Tests (4.x) last, after all production code is in place, to verify behavior against the spec scenarios.
