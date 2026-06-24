# Delta for Interactive Circle of Fifths

## MODIFIED Requirements

### Requirement: Concentric Ring Layout

The system SHALL render a circle of fifths with three concentric rings: an outer ring for accidentals/scale degrees, a middle ring for major keys, and an inner ring for relative minor keys. A central icon or label SHALL occupy the center.

On desktop viewports (>=768px), the circle SHALL be the dominant visual element in a two-column layout.

#### Scenario: Default render

- GIVEN no key is selected
- WHEN the circle loads
- THEN all 12 major segments, 12 relative-minor segments, and the outer degree ring are visible
- AND the central area displays a music icon or empty placeholder

#### Scenario: Responsive sizing

- GIVEN a viewport width of 375px or greater
- WHEN the circle renders
- THEN the SVG scales to fit available width without horizontal scroll
- AND each segment's touch/click target is at least 44x44 CSS pixels

#### Scenario: Desktop dominant circle

- GIVEN a viewport width of 768px or greater
- WHEN the page renders
- THEN the circle occupies the primary column and is visually larger than on mobile
- AND supporting panels occupy a compact secondary column

(Previously: responsive sizing only required fit-to-width with no desktop-specific sizing or two-column layout.)

### Requirement: Visual Style

The system SHALL use a refined color palette with sufficient contrast for segment labels, a soft drop shadow on the circle container, and a white background behind the circle. The selected key segment SHALL have a distinct emphasis style.

#### Scenario: Segment contrast

- GIVEN the circle is rendered
- WHEN the user views it
- THEN segment labels are legible against their background colors (WCAG AA contrast minimum)
- AND segments use distinct colors that group related keys

#### Scenario: Selection emphasis

- GIVEN a key is selected
- WHEN the user views the circle
- THEN the selected segment has a visually distinct border or highlight

#### Scenario: Shadow and background

- GIVEN the circle is rendered
- WHEN viewed on any supported viewport
- THEN a subtle drop shadow appears around the circle
- AND the circle sits on a white background panel

(Previously: pastel color zones with no explicit contrast requirement or selection emphasis style.)

### Requirement: Control Toggles

The system SHALL provide toggle controls below the circle for: enharmonic spelling and scale degrees display. The system SHALL NOT render disabled or placeholder controls for unimplemented features.

#### Scenario: Degree toggle

- GIVEN the circle is rendered
- WHEN the user enables "show degrees"
- THEN the outer ring displays Roman numeral degree labels (I, ii, iii...) for the selected key

#### Scenario: Enharmonic toggle

- GIVEN the circle shows F# / C# / G#
- WHEN the user enables enharmonic flattening
- THEN labels switch to Gb / Db / Ab equivalents

#### Scenario: No disabled placeholders

- GIVEN the controls area renders
- WHEN the user views it
- THEN only functional toggles (enharmonic, degrees) are visible
- AND no disabled or placeholder controls appear

(Previously: included disabled placeholder controls for "secondary dominants" and "majorized V".)
