# Delta for Chord Progression Analysis

## MODIFIED Requirements

### Requirement: Tonal Function Markers

The system SHALL display tonal function as geometric inline icons for diatonic chords: a circle for Tonic (T), a square for Subdominant (S/SD), and a triangle for Dominant (D). The icon SHALL appear alongside the chord's roman numeral.

#### Scenario: Tonic function

- GIVEN key is C major and chord is "C" (I)
- WHEN functions render
- THEN the chord shows a circle icon representing tonic

#### Scenario: Dominant function

- GIVEN key is C major and chord is "G" (V)
- WHEN functions render
- THEN the chord shows a triangle icon representing dominant

#### Scenario: Subdominant function

- GIVEN key is C major and chord is "F" (IV)
- WHEN functions render
- THEN the chord shows a square icon representing subdominant

#### Scenario: Non-diatonic chord has no function

- GIVEN key is C major and chord is "D7"
- WHEN functions render
- THEN no tonal function icon is shown for this chord

(Previously: tonal function markers displayed letter abbreviations T, S, D as text.)
