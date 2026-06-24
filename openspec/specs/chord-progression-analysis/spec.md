# Chord Progression Analysis Specification

## Purpose

A chord progression input and analysis system that detects likely keys, displays roman numeral analysis, classifies diatonic/non-diatonic chords, and provides MVP-level explanations for foreign chords.

## Requirements

### Requirement: Chord Entry

The system SHALL accept chord symbols via text input. Each chord SHALL be parsed and validated before analysis.

#### Scenario: Enter valid chord

- GIVEN an empty progression
- WHEN the user types "Am" and confirms
- THEN "Am" is added to the progression list
- AND the analysis updates

#### Scenario: Enter invalid chord

- GIVEN an empty progression
- WHEN the user types "XYZ"
- THEN the system shows a validation error
- AND the chord is NOT added to the progression

#### Scenario: Clear progression

- GIVEN a progression with 3 chords
- WHEN the user clicks "clear"
- THEN all chords are removed and the analysis resets

### Requirement: Key Detection

The system SHALL rank candidate keys by how many input chords are diatonic in each key. The system SHALL display the top 3 candidates with match scores.

#### Scenario: Unambiguous key

- GIVEN the progression ["C", "F", "G", "Am"]
- WHEN analysis runs
- THEN C major is ranked first with 100% diatonic match
- AND at least 2 alternative keys are shown with lower scores

#### Scenario: Ambiguous key

- GIVEN the progression ["C", "Am"]
- WHEN analysis runs
- THEN both C major and A minor appear as top candidates
- AND their scores reflect the ambiguity

#### Scenario: Empty progression

- GIVEN no chords entered
- WHEN analysis runs
- THEN no key candidates are shown

### Requirement: Roman Numeral Display

The system SHALL display each chord as a roman numeral relative to the selected or top-ranked key.

#### Scenario: Diatonic chord in C major

- GIVEN key is C major and progression contains "F"
- WHEN analysis renders
- THEN "F" displays as "IV"

#### Scenario: Minor chord in major key

- GIVEN key is C major and progression contains "Am"
- WHEN analysis renders
- THEN "Am" displays as "vi" (lowercase)

#### Scenario: Key change

- GIVEN a progression analyzed in C major
- WHEN the user selects A minor as the key
- THEN all roman numerals recalculate relative to A minor

### Requirement: Diatonic Classification

The system SHALL label each chord as diatonic or non-diatonic relative to the active key.

#### Scenario: Diatonic chord

- GIVEN key is C major and chord is "G"
- WHEN classification runs
- THEN the chord is labeled "diatonic"

#### Scenario: Non-diatonic chord

- GIVEN key is C major and chord is "D7"
- WHEN classification runs
- THEN the chord is labeled "non-diatonic"

### Requirement: Non-Diatonic Explanation (MVP)

The system SHALL provide an explanation label for non-diatonic chords using two MVP patterns: secondary dominant and borrowed from parallel minor. Chords matching neither pattern SHALL be labeled "foreign."

#### Scenario: Secondary dominant

- GIVEN key is C major and chord is "D7"
- WHEN classification runs
- THEN the label is "secondary dominant (V7/V)"

#### Scenario: Borrowed from parallel minor

- GIVEN key is C major and chord is "Ab"
- WHEN classification runs
- THEN the label is "borrowed from parallel minor (bVI)"

#### Scenario: Foreign chord

- GIVEN key is C major and chord is "F#maj7"
- WHEN classification runs
- THEN the label is "foreign" with no specific origin explanation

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
