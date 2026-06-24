# Delta for interactive-circle-of-fifths

## MODIFIED Requirements

### Requirement: Concentric Ring Layout

The system SHALL render a circle of fifths with four concentric zones: outermost accidentals ring, major ring, minor ring, and central label. Each segment label SHALL be positioned at the angular midpoint of its 30° sector.

The accidentals ring SHALL display key-signature counts per fifths position: `0` at C/A, sharps (`1#`–`7#`) clockwise, flats (`1b`–`7b`) counter-clockwise.

On desktop (>=768px), the circle SHALL be the dominant visual element.

(Previously: three rings with labels at segment start angles and no accidentals ring.)

#### Scenario: Default render

- GIVEN no key is selected
- WHEN the circle loads
- THEN 12 major segments, 12 minor segments, and the accidentals ring are visible
- AND each label is centered within its sector
- AND the ring shows `0`, sharps clockwise, flats counter-clockwise

#### Scenario: Responsive sizing

- GIVEN viewport width >= 375px
- WHEN the circle renders
- THEN the SVG scales without horizontal scroll
- AND each segment's touch target is at least 44×44 CSS px

#### Scenario: Desktop dominant circle

- GIVEN viewport width >= 768px
- WHEN the page renders
- THEN the circle occupies the primary column
- AND supporting panels occupy a compact secondary column

### Requirement: Visual Style

The system SHALL use a refined color palette with WCAG AA contrast, a soft drop shadow, and a white background. The selected key SHALL have distinct emphasis.

When a key is selected, the system SHALL render a single contiguous overlay spanning its seven diatonic chord sectors, with semi-transparent fill and distinct stroke. Each overlay sector SHALL display its scale-degree label (I, ii, iii, IV, V, vi, vii° for major; i, ii°, III, iv, v, VI, VII for minor) at the sector midpoint.

(Previously: emphasis was a border/highlight on the single selected segment only.)

#### Scenario: Segment contrast

- GIVEN the circle is rendered
- WHEN the user views it
- THEN labels are legible (WCAG AA) and segments use distinct grouping colors

#### Scenario: Selection emphasis with overlay

- GIVEN a key is selected
- WHEN the user views the circle
- THEN the selected segment has a distinct highlight
- AND a 7-sector overlay spans its diatonic chords
- AND each overlay sector shows its degree label centered

#### Scenario: Shadow and background

- GIVEN the circle is rendered
- WHEN viewed on any viewport
- THEN a subtle drop shadow appears and the circle sits on a white panel

### Requirement: Control Toggles

The system SHALL provide toggles for: enharmonic spelling and diatonic overlay. No disabled or placeholder controls SHALL appear.

#### Scenario: Overlay toggle on

- GIVEN a key is selected
- WHEN the user enables "show diatonic overlay"
- THEN the 7-sector overlay and degree labels appear for that key

#### Scenario: Overlay toggle with no selection

- GIVEN no key is selected
- WHEN the user enables "show diatonic overlay"
- THEN no overlay renders until a key is selected

#### Scenario: Enharmonic toggle

- GIVEN the circle shows F# / C# / G#
- WHEN the user enables enharmonic flattening
- THEN labels switch to Gb / Db / Ab

#### Scenario: No disabled placeholders

- GIVEN the controls area renders
- WHEN the user views it
- THEN only functional toggles (enharmonic, overlay) are visible
