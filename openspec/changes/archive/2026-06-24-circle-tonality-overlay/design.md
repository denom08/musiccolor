# Design: Circle Tonality Overlay

## Technical Approach

Make the circle visually correct with one focused SVG/domain slice: center all labels on 30° midpoints, reserve a thin outer ring for accidentals, and replace the old all-segment degree clutter with a selected-key diatonic overlay. Keep music analysis/state behavior intact; only rename the scale-degree toggle to the clearer diatonic-overlay concept.

## Architecture Decisions

| Decision | Choice | Alternatives considered | Rationale |
|---|---|---|---|
| Geometry ownership | Keep SVG point/path helpers in `CircleOfFifths.tsx`; add only pure circle metadata helpers to `circle.ts`. | Move all SVG path math to domain. | Domain stays React/SVG-free as today; component owns rendering math. |
| Label positions | Use `deg(idx, SEG_DEG / 2)` for major, minor, accidentals, and overlay degree labels. | Per-label offsets like current `-8°`. | Midpoint math fixes the root cause and is testable. |
| Accidentals | Add `accidentalLabel(degree)` in `circle.ts`, derived from circle position: `0`, clockwise sharps, counter-clockwise flats. | Call tonal from component. | Keeps display metadata pure and avoids UI dependency on tonal details. |
| Overlay shape | Draw one 7-sector annular SVG path plus seven degree text labels. | Seven separate highlighted wedges or arbitrary polygon. | One connected trama/wedge-like highlight matches the reference intent and avoids visual seams. |
| Toggle naming | Rename `showScaleDegrees` → `showDiatonicOverlay` through state, props, tests. | Keep old name with new behavior. | Slightly larger diff, but prevents future confusion. |

## Data Flow

```text
useMusicColorState ── selectedKey/showDiatonicOverlay ──▶ CircleOfFifths
        │                                                   │
        └── ControlsPanel toggle ◀──────────────────────────┘

circle.ts helpers ──▶ accidentals + overlay metadata ──▶ SVG rings/labels
```

## File Changes

| File | Action | Description |
|---|---|---|
| `src/domain/circle.ts` | Modify | Export `accidentalLabel(degree)` and `diatonicOverlay(keyId)` with start index, ordered segment indices, and degree labels. |
| `src/components/CircleOfFifths.tsx` | Modify | Shrink radii, center labels, render accidentals ring, render selected overlay, and remove old all-key degree loop. |
| `src/hooks/useMusicColorState.ts` | Modify | Rename overlay state/action while preserving default `false`. |
| `src/components/ControlsPanel.tsx` | Modify | Rename prop/callback and label the control as diatonic overlay/trama. |
| `src/App.tsx` | Modify | Wire renamed state/action into circle and controls. |
| Tests | Modify | Update circle/domain/control tests for labels, overlay toggle, wrap geometry, and renamed callbacks. |

## Interfaces / Contracts

```ts
interface DiatonicOverlay {
  startDegree: number;      // (keyDegree(selectedKey) - 1 + 12) % 12
  segmentDegrees: number[]; // seven normalized degrees in render order
  labels: string[];         // major: I ii iii IV V vi vii°; minor: i ii° III iv v VI VII
}
```

SVG arc wrapping rule: for span paths, compute `startAngle = deg(start)` and `endAngle = deg(start + count)` without modulo. Normalize only label segment indices. For seven sectors, set `largeArcFlag=1`, `sweep=1` for the outer arc and `sweep=0` for the inner arc; this preserves continuity when the visual path crosses the 0°/top boundary.

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Unit | Accidentals labels and overlay metadata for C, G, F, and wrap cases. | `circle.test.ts` exact arrays. |
| Component | Accidentals ring renders, centered labels use midpoint coordinates, overlay appears only when selected + toggle on. | React Testing Library DOM/path/text assertions. |
| Regression | Existing selection, notation, enharmonic labels, no disabled controls. | Keep/update current component tests. |

## Migration / Rollout

No migration required. Implementation should be one reviewable work unit with tests beside code. Estimated changed lines: ~280–380; 400-line budget risk: Medium. Chained PRs are not recommended unless implementation drifts beyond the SVG/domain/test slice.

## Open Questions

None.
