# Interactive Circle of Fifths Specification

## Purpose

An interactive SVG circle of fifths that lets users select keys, visualize diatonic relationships, and toggle notation preferences. Inspired by a concentric reference layout — not a 1:1 clone.

## Requirements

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

### Requirement: Key Selection

The system SHALL allow the user to select a key by clicking or tapping a major or minor segment. The selected key SHALL be visually highlighted.

#### Scenario: Select major key

- GIVEN the circle is rendered
- WHEN the user clicks the C major segment
- THEN the C major segment is highlighted
- AND the key detail view updates to show C major diatonic information

#### Scenario: Select relative minor

- GIVEN the circle is rendered
- WHEN the user clicks the A minor segment (inner ring)
- THEN the A minor segment is highlighted
- AND the key detail view updates to show A minor diatonic information

#### Scenario: Deselect on same key

- GIVEN C major is selected
- WHEN the user clicks C major again
- THEN the selection is cleared (or remains — implementation choice; behavior MUST be consistent)

### Requirement: Spanish Note Naming Default

The system SHALL display note names in Spanish notation (Do, Re, Mi…) by default. The user MAY toggle to American notation (C, D, E…).

#### Scenario: Default Spanish

- GIVEN the app loads for the first time
- WHEN the circle renders
- THEN segment labels use Spanish names (Do, Sol, Re…)

#### Scenario: Toggle to American

- GIVEN the circle shows Spanish names
- WHEN the user activates the "American notation" toggle
- THEN all segment labels switch to American names (C, G, D…)

#### Scenario: Preference persists during session

- GIVEN the user switched to American notation
- WHEN they navigate away and return within the same session
- THEN American notation is still active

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
