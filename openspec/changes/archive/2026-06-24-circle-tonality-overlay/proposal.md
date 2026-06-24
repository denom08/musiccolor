# Proposal: Circle Tonality Overlay

## Intent

Correct the circle visualization so it matches the intended reference: labels sit centered in their sectors, the selected tonality shows one connected diatonic overlay with scale degrees, and the outer ring shows key-signature accidentals.

## Scope

### In Scope
- Center major/minor labels within each 30° sector/cell.
- Add an outer accidentals ring: `0`, `1#`, `2#`, …, `1b`, `2b`, etc.
- Render a connected 7-sector selected-tonality overlay/trama with scale-degree labels.
- Preserve current selection, notation, enharmonic, and analysis behavior.

### Out of Scope
- New music-theory features beyond the selected-key visualization correction.
- Reworking chord progression analysis or app layout outside the circle.

## Capabilities

### New Capabilities
- None

### Modified Capabilities
- `interactive-circle-of-fifths`: refine visual requirements for centered sector labels, accidentals ring, and selected-key diatonic degree overlay.

## Approach

Apply surgical SVG/domain-helper changes. Move label coordinates from segment start angles to angular midpoints. Slightly shrink existing radii to make room for a thin outer accidentals ring. Add domain helpers for accidental labels and selected-key diatonic arc geometry; render one contiguous 7-segment overlay with Roman-numeral degree labels at segment midpoints. Keep tests focused on helper output and rendered SVG behavior.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/components/CircleOfFifths.tsx` | Modified | Label positioning, accidentals ring, overlay rendering |
| `src/domain/circle.ts` | Modified | Geometry and accidental/diatonic helper logic |
| `src/domain/circle.test.ts` | Modified | Helper coverage |
| `src/components/CircleOfFifths.test.tsx` | Modified | Rendered correction coverage |
| `src/types/index.ts` | Modified | Only if a shared overlay type is needed |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| SVG arc wrap around 0° renders incorrectly | Med | Test keys whose 7-sector span crosses the boundary |
| Radius changes affect touch targets | Low | Preserve >=44px target expectation from existing spec |
| Work exceeds 400 changed lines | Med | Keep implementation surgical; split only if tests/design expand |

## Rollback Plan

Revert the circle component, circle domain helper, type, and test changes from this change. Existing selection and analysis behavior should return to the pre-correction circle rendering.

## Dependencies

- Existing circle/key data and current test runner.
- Tonal key-signature alteration data if already available in domain code.

## Success Criteria

- [ ] Labels/notes/chords are visually centered within their circle sectors/cells.
- [ ] Selecting a tonality displays one connected 7-chord diatonic overlay with scale degrees.
- [ ] The circle includes an outer accidentals ring for every fifths position.
- [ ] Existing behavior and tests are preserved or intentionally updated for the corrected visualization.
