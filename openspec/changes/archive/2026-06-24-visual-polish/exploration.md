# Exploration: visual-polish

## Answer First

Transform the MusicColor MVP from a vertically-stacked demo into an integrated desktop app where the **circle of fifths is the visual protagonist**, colors carry **tonal-function meaning** (T/S/D), and the layout uses a **two-column composition** on desktop. Zero functional changes — pure visual/hierarchy/UX refinement across 6 component files + 1 domain file + Tailwind config.

## Current State

The MVP is a single-page React app with a **vertical stack layout** (`flex-col`, `max-w-lg`, `gap-6`). Five sections stack top-to-bottom: header, circle, controls, key detail, chord input, analysis. The circle SVG is constrained to `max-w-md` (~448px). Segment colors are an arbitrary pastel rainbow hardcoded in `domain/circle.ts` with no music-theory meaning. T/S/D functions are rendered as colored text badges. Controls are full-size toggle buttons including disabled stubs.

### Specific visual problems

| Problem | Root cause (file) |
|---------|-------------------|
| Circle too small, not dominant | `App.tsx` wraps in `max-w-lg`; `CircleOfFifths.tsx` uses `max-w-md` |
| Weak label contrast | SVG `fontSize 3.2/2.6` in `viewBox=100`; gray fills on pastel backgrounds |
| Arbitrary pastel rainbow | `domain/circle.ts` `MAJOR_COLORS[]` — 12 hardcoded hex values, no function logic |
| Controls compete with circle | `ControlsPanel.tsx` — full `px-3 py-1.5` buttons with stubs visible |
| T/SD/D are plain letters | `KeyDetailPanel.tsx` + `AnalysisPanel.tsx` — text badges, no iconography |
| Stacked demo layout | `App.tsx` — single `flex-col`, no responsive grid, no two-column desktop |
| Excess vertical whitespace | `gap-6`, `p-4 pb-8`, `pt-4` on header; each panel is a separate card |

## Affected Areas

| File | Why affected | Change type |
|------|-------------|-------------|
| `src/App.tsx` | Layout restructure: two-column desktop grid | CSS classes + JSX restructure |
| `src/components/CircleOfFifths.tsx` | Larger SVG, improved label sizing/contrast, selection highlight | SVG geometry + CSS |
| `src/components/ControlsPanel.tsx` | Compact controls, hide/remove stubs | CSS classes |
| `src/components/KeyDetailPanel.tsx` | T/S/D icon badges, refined card styling | JSX + CSS |
| `src/components/AnalysisPanel.tsx` | T/S/D icon badges (same pattern as KeyDetail) | JSX + CSS |
| `src/components/ChordProgressionInput.tsx` | Minor: compact styling to match | CSS classes |
| `src/domain/circle.ts` | Replace arbitrary pastel palette with function-based colors | Data change |
| `src/styles/index.css` | New utility classes, possible CSS grid helpers | CSS additions |
| `tailwind.config.ts` | New color tokens for tonal-function palette | Config |

**NOT affected**: `domain/keys.ts`, `domain/notes.ts`, `domain/progression.ts`, `hooks/useMusicColorState.ts`, `types/index.ts` — domain logic and state remain untouched.

## Approaches

### 1. Incremental Tailwind Polish (RECOMMENDED)

Restructure layout with Tailwind responsive utilities (`md:grid md:grid-cols-2`), replace color palette in domain, improve SVG label sizing, add inline SVG icons for T/S/D. No new dependencies.

- **Pros**: Zero new deps. Stays within existing Tailwind + inline SVG paradigm. Each component change is isolated and reviewable. Domain color change is a single array swap.
- **Cons**: Inline SVG icons for T/S/D need manual design (simple geometric shapes). Tailwind responsive grid requires testing at multiple breakpoints.
- **Effort**: Medium (~6-8 files, ~300-400 changed lines)
- **Key decisions**:
  - Circle size: `max-w-xl` or `max-w-2xl` on desktop (from current `max-w-md`)
  - Color mapping: T=warm gold/amber, S=cool blue, D=red/orange (Riemannian tradition)
  - Icons: circle=T, square=S, triangle=D (Riemannian tradition, already noted in MVP explore)
  - Layout: `grid-cols-[1fr_auto]` on desktop, stacked on mobile

### 2. CSS Modules + Design Token System

Extract all styling into CSS Modules with a formal design-token system (CSS custom properties for colors, spacing, typography). More structured but heavier.

- **Pros**: Better separation of concerns. Design tokens make future theming trivial. CSS isolation prevents Tailwind specificity issues.
- **Cons**: Significant refactor — every component needs import changes. Over-engineered for a visual polish pass. Adds complexity without user-visible benefit beyond what Tailwind provides.
- **Effort**: High (~500+ changed lines, new file structure)

### 3. Component Library (shadcn/ui or similar)

Import a component library for polished controls, cards, and badges.

- **Pros**: Instant visual upgrade. Professional-looking controls out of the box.
- **Cons**: Heavy dependency for a small app. Visual style may clash with custom circle SVG. Overkill for "polish what we have." Loses the custom character of the app.
- **Effort**: Medium-High (integration + customization + bundle impact)

### Why Option 1 Wins

The MVP already has a clean component structure and Tailwind is working. The problems are **specific and local**: wrong layout, wrong colors, weak contrast, missing icons. A surgical Tailwind polish addresses each problem directly without introducing new abstractions or dependencies. The domain layer's color array is a single-point change. The SVG icons are 3 simple geometric shapes.

## Detailed Approach (Option 1)

### A. Layout Restructure (`App.tsx`)

```
Mobile (< md): Current vertical stack (unchanged behavior)
Desktop (>= md):
  ┌─────────────────────────────────────┐
  │  Header (compact)                    │
  ├──────────────────┬──────────────────┤
  │                  │  Key Detail      │
  │  Circle          │  Panel           │
  │  (dominant)      │                  │
  │                  ├──────────────────┤
  │                  │  Controls        │
  ├──────────────────┴──────────────────┤
  │  Chord Input + Analysis             │
  └─────────────────────────────────────┘
```

- Container: `max-w-6xl mx-auto` (from `max-w-lg`)
- Grid: `md:grid md:grid-cols-[1fr_minmax(280px,360px)] gap-6`
- Circle section: `md:col-start-1 md:row-start-1 md:row-span-2`
- Key detail: `md:col-start-2 md:row-start-1`
- Controls: integrated into key detail area or as compact toolbar
- Progression + Analysis: `md:col-span-2` below the grid

### B. Circle Dominance (`CircleOfFifths.tsx`)

- Container: `max-w-md` → `max-w-lg md:max-w-xl` (or larger)
- SVG labels: `fontSize 3.2` → `4` (major), `fontSize 2.6` → `3.2` (minor)
- Label fill: increase contrast — darker fills on pastel backgrounds
- Selected segment: stronger highlight (thicker stroke, subtle glow filter)
- Center mark: keep MusicColor five-dot signature

### C. Tonal-Function Color Palette (`domain/circle.ts`)

Replace `MAJOR_COLORS[]` with function-aware palette. Each segment's color reflects its diatonic function relative to C major (the default/starting key):

| Degree | Function | Color family | Hex example |
|--------|----------|-------------|-------------|
| 0 (C) | T | Warm gold | `#FBBF24` |
| 1 (G) | D | Warm red-orange | `#F87171` |
| 2 (D) | T? → actually II | Neutral/transition | `#A78BFA` |
| 3 (A) | T (vi) | Warm amber | `#FCD34D` |
| 4 (E) | T (iii) | Warm | `#FDE68A` |
| 5 (B) | D (vii) | Red-orange | `#FB923C` |
| ... | ... | ... | ... |

**Alternative**: Keep the circle colors as a **neutral gradient** (e.g., warm-to-cool spectrum by fifth-distance) and let the T/S/D function colors appear only in the KeyDetailPanel and AnalysisPanel badges. This avoids conflating "key identity" with "function relative to selected key."

**Recommended**: The second alternative. Circle segment colors should represent **key identity** (position in the circle), not function. Function is relative to the selected key and belongs in the detail panels. Refine the pastel palette for better aesthetics and contrast, but don't map it to T/S/D.

### D. T/S/D Iconography (`KeyDetailPanel.tsx`, `AnalysisPanel.tsx`)

Replace text badges with small inline SVG icons:

- **T (Tónica)**: Circle — stability, home
- **S (Subdominante)**: Square — movement away
- **D (Dominante)**: Triangle — tension, resolution

Create a shared `FunctionIcon` component (or inline SVGs) used in both panels. Keep the color coding (emerald/amber/rose) but add the geometric shape.

### E. Compact Controls (`ControlsPanel.tsx`)

- Remove stub toggles (`2° dominantes`, `V mayor`) — they're disabled MVP stubs adding visual noise
- Reduce button padding: `px-3 py-1.5` → `px-2 py-1`
- Consider segmented control pattern instead of individual buttons
- Or: integrate controls as a toolbar row within the KeyDetailPanel header

### F. Typography & Spacing

- Reduce gap between sections: `gap-6` → `gap-4` (mobile), `gap-6` (desktop)
- Compact header: reduce `pt-4` padding
- Panel cards: reduce `p-4` → `p-3` for secondary panels

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| Responsive layout breaks at tablet widths (768-1024px) | Medium | Test at sm/md/lg/xl breakpoints; use `minmax()` for flexible grid |
| SVG label size changes cause text overflow in segments | Low | viewBox is scalable; test with long Spanish labels (e.g., "Do#") |
| Color palette change feels subjective | Medium | Keep changes minimal — refine existing pastels for contrast, don't redesign from scratch |
| Removing stub controls breaks user expectations | Low | They were disabled/grayed out; no user could interact with them |
| Two-column layout wastes space on narrow desktops | Low | Use `minmax(280px, 360px)` for sidebar; falls back to stacked below 768px |

## Delivery Forecast

- **Estimated changed lines**: ~300-400 (CSS class changes across 6 components + 1 domain file + tailwind config)
- **Decision needed before apply**: No — within 400-line review budget
- **Chained PRs recommended**: No
- **400-line budget risk**: Low

## Ready for Proposal

**Yes.** The scope is clear: visual-only changes across well-understood files. No domain logic changes, no new dependencies, no functional risk. The orchestrator should proceed to `sdd-propose` to formalize scope and approach.
