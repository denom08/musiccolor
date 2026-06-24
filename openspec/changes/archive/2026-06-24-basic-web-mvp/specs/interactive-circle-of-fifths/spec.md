# Interactive Circle of Fifths Specification

## Purpose

An interactive SVG circle of fifths that lets users select keys, visualize diatonic relationships, and toggle notation preferences. Inspired by a concentric reference layout — not a 1:1 clone.

## Requirements

### Requirement: Concentric Ring Layout

The system SHALL render a circle of fifths with three concentric rings: an outer ring for accidentals/scale degrees, a middle ring for major keys, and an inner ring for relative minor keys. A central icon or label SHALL occupy the center.

#### Scenario: Default render

- GIVEN no key is selected
- WHEN the circle loads
- THEN all 12 major segments, 12 relative-minor segments, and the outer degree ring are visible
- AND the central area displays a music icon or empty placeholder

#### Scenario: Responsive sizing

- GIVEN a viewport width of 375px or greater
- WHEN the circle renders
- THEN the SVG scales to fit available width without horizontal scroll
- AND each segment's touch/click target is at least 44×44 CSS pixels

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

The system SHALL use pastel color zones for each segment group, a soft drop shadow on the circle container, and a white background behind the circle.

#### Scenario: Pastel segments

- GIVEN the circle is rendered
- WHEN the user views it
- THEN segments use distinct pastel colors that group related keys

#### Scenario: Shadow and background

- GIVEN the circle is rendered
- WHEN viewed on any supported viewport
- THEN a subtle drop shadow appears around the circle
- AND the circle sits on a white background panel

### Requirement: Control Toggles

The system SHALL provide toggle controls below the circle for: enharmonic spelling, scale degrees display, and placeholders for future toggles (secondary dominants, majorized V).

#### Scenario: Degree toggle

- GIVEN the circle is rendered
- WHEN the user enables "show degrees"
- THEN the outer ring displays Roman numeral degree labels (I, ii, iii…) for the selected key

#### Scenario: Enharmonic toggle

- GIVEN the circle shows F# / C# / G#
- WHEN the user enables enharmonic flattening
- THEN labels switch to Gb / Db / Ab equivalents

#### Scenario: Future toggle placeholders

- GIVEN the controls area renders
- WHEN the user views it
- THEN disabled/placeholder controls for "secondary dominants" and "majorized V" are visible but inactive
