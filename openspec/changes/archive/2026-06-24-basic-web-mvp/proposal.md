# Proposal: Basic Web MVP

## Intent

Create MusicColor's first client-only web MVP: an interactive music-theory tool for exploring the circle of fifths, selecting keys, entering chord progressions, and receiving practical harmonic analysis.

## Scope

### In Scope
- React + Vite + TypeScript + Tailwind SPA with `tonal` wrapped by pure domain functions.
- Interactive SVG circle of fifths inspired by the reference: concentric rings, pastel zones, soft shadow, controls below.
- Default Spanish note naming, with American nomenclature toggle.
- Key detail view with diatonic chords and T/S/D tonal-function markers.
- Chord progression input, key detection, roman numerals, diatonic/non-diatonic labels.

### Out of Scope
- Audio/MIDI playback, OCR/image upload, accounts, sharing, persistence.
- Advanced modes, modulation detection, tritone/augmented-sixth deep analysis.
- Exact visual clone of the reference image.
- Astro or other content-site frameworks in V1; this is an interactive app, not a content site.

## Capabilities

### New Capabilities
- `interactive-circle-of-fifths`: SVG circle selection, key highlighting, notation toggle, and responsive controls.
- `chord-progression-analysis`: Chord entry, key ranking, roman numerals, diatonic status, and MVP non-diatonic explanations.

### Modified Capabilities
- None.

## Approach

Use React for UI, Vite for setup, TypeScript for safety, Tailwind for general UI/layout/responsive styling, and `tonal` for music primitives. Keep `src/domain/` React-free: key detection, roman numerals, non-diatonic classification, circle data, and tonal functions are pure/testable. UI components consume domain output through hooks/state. The circle visualization uses SVG/CSS/custom geometry rather than relying on Tailwind utilities for shape math.

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `package.json` / tooling | New | Vite, React, TypeScript, Tailwind, test tooling. |
| `src/domain/` | New | Pure music-analysis logic around `tonal`. |
| `src/components/` | New | Circle, chord input, analysis panel, controls. |
| `src/styles/` | New | Tailwind setup plus pastel visual tokens, responsive layout, shadows. |
| `openspec/specs/` | New | Specs for the two capabilities above. |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| MVP exceeds 400-line review budget | High | Split into chained PR-sized work units. |
| Ambiguous key detection | Med | Show top candidates with scores and allow override later. |
| Enharmonic mismatches | Med | Normalize with `tonal` inside domain layer. |
| Small mobile SVG targets | Low | Use generous hit areas and responsive SVG sizing. |

## Rollback Plan

Revert the MVP scaffold and generated specs as one change, or roll back individual PR slices: tooling/domain, circle UI, progression analysis, then polish. No data migration is required.

## Dependencies

- `react`, `react-dom`, `vite`, `typescript`, `tailwindcss`, `tonal`; test runner to be selected during design/tasks.

## Success Criteria

- [ ] User can select a key from the circle and see diatonic chords/functions.
- [ ] User can enter a progression and see top key candidates plus roman numerals.
- [ ] Non-diatonic MVP cases show borrowed/secondary-dominant/foreign labels.
- [ ] Spanish note naming is default; American naming can be toggled.
