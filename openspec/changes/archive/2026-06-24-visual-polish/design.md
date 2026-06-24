# Design: Visual Polish

## Technical Approach

Apply a surgical UI-only Tailwind/SVG polish pass. Keep `useMusicColorState` and all music-domain algorithms unchanged; update layout, SVG presentation, compact controls, and function-marker rendering in existing React components. The only domain-file change is the existing circle palette data used by the SVG renderer.

## Architecture Decisions

| Option | Tradeoff | Decision |
|---|---|---|
| Tailwind classes + existing SVG | Lowest churn; less formal token system | Use this. It matches current component style and protects the 300–400 line budget. |
| New component library | Faster generic polish, but adds dependency and visual mismatch | Reject. No new dependencies for visual-only scope. |
| Duplicate T/S/D shape markup in panels | Fewer files, but inconsistent icons/tests | Create `FunctionIcon.tsx` shared by `KeyDetailPanel` and `AnalysisPanel`. |
| Move colors to Tailwind tokens | Cleaner theming, but domain currently owns segment colors | Keep circle colors in `domain/circle.ts`; only remove stale Tailwind `cof` tokens if touched. |

## Data Flow

No behavior or data-flow change.

```text
useMusicColorState ── selectedKey/notation/toggles/progression ──> App layout
       │                                                        │
       ├─> CircleOfFifths: same key selection callbacks          │
       ├─> ControlsPanel: same functional toggles only           │
       └─> Panels: same analyses + new presentational icons
```

## File Changes

| File | Action | Description |
|---|---|---|
| `src/App.tsx` | Modify | Replace centered `max-w-lg` stack with `max-w-6xl` responsive shell: stacked mobile, `md:grid` desktop with dominant circle column and compact side panel. |
| `src/components/CircleOfFifths.tsx` | Modify | Increase rendered max size, add white/shadow panel wrapper, improve label weights/fills, stronger selected stroke/ring, preserve roles/click targets. |
| `src/components/ControlsPanel.tsx` | Modify | Remove `StubToggle`; compact functional controls only: notation, enharmonics, degrees. |
| `src/components/FunctionIcon.tsx` | Create | Shared geometric icon: circle=T, square=S/SD, triangle=D; accessible title/label support. |
| `src/components/KeyDetailPanel.tsx` | Modify | Use `FunctionIcon`, tighten card spacing, improve legend hierarchy. |
| `src/components/AnalysisPanel.tsx` | Modify | Use `FunctionIcon`, keep non-diatonic chords icon-free, fix current `candidate === candidate` highlight bug while polishing candidate cards. |
| `src/components/ChordProgressionInput.tsx` | Modify | Compact form/pills to align with new side-panel density. |
| `src/domain/circle.ts` | Modify | Swap arbitrary pastel list for higher-contrast key-identity palette only; no algorithm changes. |
| `src/styles/index.css` | Modify | Adjust `.panel` shadow/spacing and add optional `.circle-panel` utility if Tailwind classes get repetitive. |
| `src/components/*.test.tsx` | Modify/Create | Update tests for removed placeholders, geometric function icons, preserved interactions. |

## Interfaces / Contracts

New presentational contract only:

```ts
type FunctionIconProps = {
  function: 'T' | 'S' | 'SD' | 'D';
  label?: string;
  size?: 'sm' | 'md';
};
```

The component maps `S` and `SD` to the same square shape. It must not import domain functions or change analysis classification.

## Testing Strategy

| Layer | What to Test | Approach |
|---|---|---|
| Component | Circle still renders listbox/options, selects keys, shows degrees/enharmonics | Extend existing `CircleOfFifths.test.tsx`; assert wrapper class/selected aria where stable. |
| Component | Controls render only functional toggles | Add/extend `ControlsPanel.test.tsx`; assert no disabled placeholders and callbacks still fire. |
| Component | T/S/D render as geometric icons, non-diatonic has none | Update `AnalysisPanel.test.tsx`; add `KeyDetailPanel.test.tsx` or `FunctionIcon.test.tsx` with accessible labels. |
| Regression | Domain behavior unchanged | Run existing domain/component tests plus `npm run build`. |

## Migration / Rollout

No migration required. Ship as one reviewable visual-polish work unit with tests beside component changes.

## Open Questions

None.
