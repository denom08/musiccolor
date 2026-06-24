# Exploration: circle-tonality-overlay

## Answer First

Three surgical corrections to the circle SVG: **(1)** center labels at each sector's angular midpoint instead of its start edge, **(2)** add a thin outermost ring displaying accidental counts (0, 1#, 2#, …, 1b, 2b…), **(3)** draw a contiguous 7-segment arc overlay for the selected key's diatonic chords with Roman-numeral degree labels. All three are SVG-only presentation changes — domain logic already exists in `circle.ts` and `keys.ts`, and tonal's `Key.majorKey().alteration` provides accidental counts directly. Existing 146 tests remain green; new tests cover the three domain helpers and the overlay geometry.

---

## Current State

The circle renders three concentric rings (outer/major, middle/major-label, inner/minor) inside a 100×100 viewBox. Labels are placed at `pt(deg(idx), R_MAJOR)` — the **start boundary** of each 30° segment — which makes them hug the sector edge instead of sitting centered. There is no accidentals ring and no diatonic overlay. The `showScaleDegrees` toggle draws per-segment Roman numerals but they are positioned with a hardcoded `-8°` offset rather than computed from the selected key's diatonic arc.

### Root Causes

| Issue | Root cause |
|-------|-----------|
| Labels not centered | `deg(idx)` returns the segment's start angle; midpoint needs `deg(idx, SEG_DEG/2)` i.e. +15° |
| No accidentals ring | Never implemented; `R_OUTER=46` leaves only 3 units to viewBox edge — need to shrink existing radii |
| No diatonic overlay | `showScaleDegrees` draws degrees per-segment (all 12 sectors) instead of a contiguous 7-segment highlight for the selected key |

---

## Key Geometric Insight

**The 7 diatonic chords of any major key always occupy 7 contiguous segments on the circle of fifths.** For a major key at circle position P, the arc spans positions `(P-1) mod 12` through `(P+5) mod 12`. Minor keys share the same arc as their relative major (same key signature).

Example — C major (P=0): positions 11, 0, 1, 2, 3, 4, 5 → F, C, G, D, A, E, B.

This means the overlay is always a single SVG arc path spanning exactly 7 segments — no arbitrary polygon needed.

---

## Affected Areas

- `src/components/CircleOfFifths.tsx` — Label centering, overlay arc, accidentals ring rendering
- `src/domain/circle.ts` — New helpers: `diatonicArc(keyId)`, `accidentalLabel(degree)`, geometry for arc midpoints
- `src/domain/circle.test.ts` — Tests for new domain helpers
- `src/components/CircleOfFifths.test.tsx` — Tests for overlay rendering, accidentals ring, centered labels
- `src/types/index.ts` — Possibly add `DiatonicArc` interface (minor)

NOT affected: `keys.ts`, `notes.ts`, `progression.ts`, `useMusicColorState.ts`, `AnalysisPanel.tsx`, `ControlsPanel.tsx`.

---

## Approaches

### 1. Label Centering Fix

**Approach**: Change label position from `pt(deg(idx), R)` to `pt(deg(idx, SEG_DEG / 2), R)` for both major and minor labels.

- Pros: One-line change per label, zero risk to existing behavior
- Cons: None
- Effort: **Trivial**

### 2. Outer Accidentals Ring

**Approach**: Shrink existing radii proportionally (R_OUTER 46→43, R_MAJOR 36→33, R_MINOR 26→23) and add a new ring at R_ACCIDENTALS=47 with inner radius 44. Each of the 12 segments displays the accidental count for that circle position. Data comes from `Math.abs(Key.majorKey(root).alteration)` + direction (#/b).

- Pros: Uses tonal's existing `alteration` field; thin ring is visually clean
- Cons: Requires adjusting ALL radii and the center decoration radius; touch targets still OK (segments get slightly narrower but remain >44px at 375px viewport)
- Effort: **Medium**

**Alternative (rejected)**: Expand viewBox to 110×110. Rejected because it changes the coordinate system for every existing element and creates a larger diff.

### 3. Diatonic Overlay (Trama/Tonality Highlight)

**Approach**: When a key is selected, render a thick arc path covering the 7 diatonic segments. The arc uses a new `arcSpanPath(startIdx, count, innerR, outerR)` helper. Overlay sits between the major ring's inner and outer edges with a semi-transparent fill and a bold stroke. Degree labels (I, ii, iii, IV, V, vi, vii) are placed at each segment's angular midpoint within the arc.

- Pros: Matches the reference screenshot's visual language; contiguous arc is simple geometry; degree labels reinforce music theory
- Cons: Need to handle arc wrapping (when startIdx + 7 > 12, the arc crosses the 0° boundary — SVG arc handles this naturally with large-arc-flag); minor keys need their own degree labels (i, ii°, bIII, iv, v, bVI, bVII)
- Effort: **Medium-High**

**Minor key overlay**: Same 7-segment arc (same positions as relative major), but with minor degree labels. The arc highlight color should differ slightly to indicate major vs minor mode.

### 4. Replace `showScaleDegrees` Toggle

**Approach**: The existing toggle draws per-segment degrees for ALL keys simultaneously (cluttered). Replace it with the diatonic overlay which shows degrees ONLY for the selected key. The toggle becomes "show diatonic overlay" instead of "show scale degrees".

- Pros: Cleaner UX; matches reference; eliminates visual clutter
- Cons: Changes existing toggle semantics — need to update ControlsPanel label and test
- Effort: **Low** (part of overlay work)

---

## Recommendation

Implement all three corrections as a single change:

1. **Geometry constants**: Shrink radii (R_OUTER 46→43, R_MAJOR 36→33, R_MINOR 26→23, add R_ACCIDENTALS=47, R_ACC_INNER=44). Update center decoration radius.
2. **Label centering**: Use `deg(idx, SEG_DEG/2)` for all label positions.
3. **Accidentals ring**: New domain function `accidentalCountLabel(circleDegree: number): string` returning "0", "1#", "2#", …, "1b", "2b", etc. Render as thin outermost ring.
4. **Diatonic overlay**: New domain function `diatonicArc(keyId: KeyId): { start: number; degrees: string[] }`. Render as thick semi-transparent arc with degree labels at segment midpoints.
5. **Toggle rename**: `showScaleDegrees` → `showDiatonicOverlay` (or keep prop name, change visual behavior).

---

## Risks

| Risk | Mitigation |
|------|-----------|
| Radius changes break existing test assertions (e.g., `stroke="#4f46e5"` test) | Tests check attributes, not geometry coordinates — safe. Verify with test run. |
| 7-segment arc wrapping across 0° boundary | SVG arc `large-arc-flag` handles >180° arcs; 7 segments = 210° which IS a large arc. Set flag=1. |
| Touch targets shrink with smaller radii | At 375px viewport, each segment arc at R_OUTER is ~19px wide × ~12px tall — still above 44px diagonal. Verify with measurement. |
| `showScaleDegrees` semantic change breaks ControlsPanel test | Update both component and test in same work unit. |
| Spanish notation for degree labels | Degree labels are Roman numerals (I, ii, iii…) — notation-independent. No issue. |

---

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | ~300–400 |
| 400-line budget risk | Medium |
| Chained PRs recommended | No (if kept tight) |
| Suggested split | Single PR — all three corrections are visually coupled |
| Delivery strategy | ask-on-risk |

Decision needed before apply: Yes — confirm radius shrink values match user's visual expectation.

---

## Ready for Proposal

**Yes.** The exploration has identified clear root causes, a recommended approach with concrete geometry values, and all affected files. The orchestrator should tell the user:

> "We found why labels look off-center (they're placed at sector edges, not midpoints), and we have a clear plan for all three corrections: center labels, add an accidentals ring, and draw a 7-segment diatonic overlay with degree labels. The domain logic already exists in tonal — this is primarily SVG geometry work. Ready to proceed to proposal?"
