# Proposal: Visual Polish

## Intent

Make the completed MVP feel like a focused music-learning app, not a rough demo: the circle of fifths becomes the visual protagonist, supporting panels become compact, and tonal-function cues become clearer. Core behavior, Spanish naming defaults, analysis logic, audio/OCR/backend scope stay unchanged.

## Scope

### In Scope
- Larger circle with stronger label contrast, selection emphasis, and refined palette.
- Responsive layout: stacked mobile, two-column desktop with circle dominant.
- Compact controls and removal of disabled future-feature stubs.
- Improved typography, spacing, contrast, and card hierarchy.
- Geometric T/S/D iconography: circle=T, square=SD/S, triangle=D.

### Out of Scope
- Backend, persistence, OCR, audio, or new dependencies.
- New harmonic-analysis behavior or changes to key/progression algorithms.
- Changing Spanish notation as the default.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `interactive-circle-of-fifths`: visual hierarchy, responsive layout, refined circle styling, and control requirements change because disabled placeholder toggles are removed.
- `chord-progression-analysis`: tonal-function markers become geometric T/S/D icons while preserving existing classification behavior.

## Approach

Use the recommended incremental Tailwind polish: update JSX structure/classes, refine SVG sizing/contrast, replace noisy disabled controls, and add shared inline geometric function icons. Keep implementation local to UI components and existing domain color data; avoid libraries and domain-logic changes.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `src/App.tsx` | Modified | Responsive shell and two-column desktop composition. |
| `src/components/CircleOfFifths.tsx` | Modified | Larger SVG, contrast, selected-state polish. |
| `src/components/ControlsPanel.tsx` | Modified | Compact controls; remove disabled stubs. |
| `src/components/KeyDetailPanel.tsx` | Modified | Function icon badges and card hierarchy. |
| `src/components/AnalysisPanel.tsx` | Modified | Function icon badges reused in analysis. |
| `src/components/ChordProgressionInput.tsx` | Modified | Compact visual alignment. |
| `src/domain/circle.ts` | Modified | Refined key-identity palette only. |
| `src/styles/index.css`, `tailwind.config.ts` | Modified | Shared polish utilities/tokens if needed. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Tablet layout feels cramped | Med | Test breakpoints; use flexible sidebar widths. |
| SVG labels overflow after enlargement | Low | Test Spanish/American/enharmonic labels. |
| Palette changes become subjective | Med | Refine contrast without redesigning meaning. |

## Rollback Plan

Revert this change set. Since no state, backend, or analysis logic changes are planned, rollback restores previous UI without data migration.

## Dependencies

- Existing React + Tailwind setup only.

## Success Criteria

- [ ] Desktop shows a clear two-column hierarchy with a larger circle.
- [ ] Mobile remains usable and stacked without horizontal scroll.
- [ ] Disabled future-feature controls are gone.
- [ ] T/S/D are represented with geometric icons in detail and analysis views.
- [ ] Spanish naming default and existing interactions still behave as before.
