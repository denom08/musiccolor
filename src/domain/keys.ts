/**
 * Domain: Keys — diatonic chords, roman numerals, tonal functions.
 *
 * Wraps tonal v4's Key.majorKey / Key.minorKey APIs.
 * Produces pure domain data for key detail display. No React, no UI state.
 */

import { Key, Chord } from 'tonal';
import type { ChordAnalysis, DiatonicChord, KeyId, Mode, TonalFunction } from '../types';

// Major key roman numerals: I ii iii IV V vi vii°.
// The 7th degree is a diminished triad because its fifth is diminished.
const MAJOR_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] as const;
const MAJOR_FUNCTIONS: TonalFunction[] = ['T', 'SD', 'T', 'T', 'D', 'T', 'D'];

// Minor key roman numerals and functions (natural minor: i, ii, bIII, iv, v, bVI, bVII)
const MINOR_NUMERALS = ['i', 'ii', 'bIII', 'iv', 'v', 'bVI', 'bVII'] as const;
const MINOR_FUNCTIONS: TonalFunction[] = ['T', 'SD', 'T', 'SD', 'D', 'SD', 'SD'];

export interface KeyData {
  keyId: KeyId;
  root: string;
  mode: Mode;
  diatonicChords: DiatonicChord[];
}

/**
 * Get full diatonic chord data for a key.
 * Uses tonal v4's Key.majorKey / Key.minorKey API.
 */
export function getKeyData(keyId: KeyId): KeyData {
  const [root, mode] = keyId.split(':') as [string, Mode];

  let triads: string[];
  let numerals: readonly string[];
  let functions: TonalFunction[];

  if (mode === 'major') {
    triads = Key.majorKey(root).triads as string[];
    numerals = MAJOR_NUMERALS;
    functions = MAJOR_FUNCTIONS;
  } else {
    const key = Key.minorKey(root);
    triads = (key.natural as { triads?: string[] } | undefined)?.triads ?? [];
    numerals = MINOR_NUMERALS;
    functions = MINOR_FUNCTIONS;
  }

  const diatonicChords: DiatonicChord[] = triads.map((chord, i) => ({
    numeral: numerals[i],
    chord,
    function: functions[i],
  }));

  return { keyId, root, mode, diatonicChords };
}

/**
 * Check if a chord is a dominant-7th chord (has major third + minor seventh).
 */
function isDominant7(chordSymbol: string): boolean {
  const intervals = Chord.get(chordSymbol)?.intervals ?? [];
  return intervals.includes('3M') && intervals.includes('7m');
}

/**
 * Get the roman numeral for a chord in a given key.
 * Returns null if the chord is not diatonic to the key.
 * Special case: dominant-7th chords are never diatonic (V7 ≠ V triad).
 */
export function getRomanNumeral(chordSymbol: string, keyId: KeyId): string | null {
  // Dominant-7th chords are never plain diatonic triads
  if (isDominant7(chordSymbol)) return null;

  const [root, mode] = keyId.split(':') as [string, Mode];

  let triads: string[];
  if (mode === 'major') {
    triads = Key.majorKey(root).triads as string[];
  } else {
    const key = Key.minorKey(root);
    triads = (key.natural as { triads?: string[] } | undefined)?.triads ?? [];
  }

  const chordObj = Chord.get(chordSymbol);
  if (!chordObj || chordObj.empty) return null;
  const chordTonic = chordObj.tonic;
  const chordQuality = chordObj.quality;

  for (let i = 0; i < triads.length; i++) {
    const diatonicChordObj = Chord.get(triads[i]);
    if (!diatonicChordObj || diatonicChordObj.empty) continue;
    if (
      diatonicChordObj.tonic === chordTonic &&
      diatonicChordObj.quality === chordQuality
    ) {
      return mode === 'major' ? MAJOR_NUMERALS[i] : MINOR_NUMERALS[i];
    }
  }

  return null;
}

/**
 * Get the tonal function for a diatonic chord in a given key.
 * Returns null for non-diatonic chords (including dominant-7ths).
 */
export function getTonalFunction(chordSymbol: string, keyId: KeyId): TonalFunction | null {
  // Dominant-7th chords are not plain diatonic triads
  if (isDominant7(chordSymbol)) return null;

  const [root, mode] = keyId.split(':') as [string, Mode];

  let triads: string[];
  let functions: TonalFunction[];
  if (mode === 'major') {
    triads = Key.majorKey(root).triads as string[];
    functions = MAJOR_FUNCTIONS;
  } else {
    const key = Key.minorKey(root);
    triads = (key.natural as { triads?: string[] } | undefined)?.triads ?? [];
    functions = MINOR_FUNCTIONS;
  }

  const chordObj = Chord.get(chordSymbol);
  if (!chordObj || chordObj.empty) return null;
  const chordTonic = chordObj.tonic;
  const chordQuality = chordObj.quality;

  const idx = triads.findIndex(t => {
    const dcObj = Chord.get(t);
    return dcObj?.tonic === chordTonic && dcObj?.quality === chordQuality;
  });
  if (idx === -1) return null;

  return functions[idx] ?? null;
}

/**
 * List all 12 major keys as KeyIds.
 */
export function allMajorKeys(): KeyId[] {
  return [
    'C:major', 'G:major', 'D:major', 'A:major', 'E:major', 'B:major',
    'F#:major', 'C#:major', 'G#:major', 'D#:major', 'A#:major', 'F:major',
  ];
}

/**
 * List all 12 minor keys as KeyIds.
 */
export function allMinorKeys(): KeyId[] {
  return [
    'A:minor', 'E:minor', 'B:minor', 'F#:minor', 'C#:minor', 'G#:minor',
    'D#:minor', 'A#:minor', 'E#:minor', 'B#:minor', 'F##:minor', 'D:minor',
  ];
}
