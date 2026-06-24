/**
 * Domain: Note naming and formatting.
 *
 * Wraps tonal v4's Note module; provides Spanish/American display adapters
 * and enharmonic formatting. All functions are pure and React-free.
 */

import { Note, Chord } from 'tonal';

// American pitch class → Spanish name (natural notes)
const NATURAL_SPANISH: Record<string, string> = {
  C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
};

// Sharp pitch class → Spanish name (using # notation)
const SHARP_SPANISH: Record<string, string> = {
  'C#': 'Do#', 'D#': 'Re#', 'F#': 'Fa#', 'G#': 'Sol#', 'A#': 'La#',
};

// Flat pitch class → Spanish name (using b notation)
const FLAT_SPANISH: Record<string, string> = {
  Db: 'Reb', Eb: 'Mib', Gb: 'Solb', Ab: 'Lab', Bb: 'Sib',
};

// Bidirectional enharmonic map: sharp ↔ flat
const ENHARMONIC_MAP: Record<string, string> = {
  'C#': 'Db', Db: 'C#',
  'D#': 'Eb', Eb: 'D#',
  'F#': 'Gb', Gb: 'F#',
  'G#': 'Ab', Ab: 'G#',
  'A#': 'Bb', Bb: 'A#',
};

export interface NoteInfo {
  american: string;
  spanish: string;
  pitchClass: string;
  midi?: number;
  freq?: number;
}

/**
 * Get full note information for a given note name (e.g. "C", "Db4", "La#").
 */
export function getNoteInfo(note: string): NoteInfo | null {
  const n = Note.get(note);
  if (!n || n.empty) return null;

  const pc = n.pc as string;
  return {
    american: pc,
    spanish: toSpanish(pc),
    pitchClass: pc,
    midi: n.midi ?? undefined,
    freq: n.freq ?? undefined,
  };
}

/**
 * Convert a pitch class to Spanish name.
 * Sharps → "Do#" style, Flats → "Reb" style.
 */
function toSpanish(pc: string): string {
  if (NATURAL_SPANISH[pc]) return NATURAL_SPANISH[pc];
  if (SHARP_SPANISH[pc]) return SHARP_SPANISH[pc];
  if (FLAT_SPANISH[pc]) return FLAT_SPANISH[pc];
  return pc;
}

/**
 * Format a pitch class for display in a given notation.
 */
export function formatPitch(pitchClass: string, notation: 'spanish' | 'american'): string {
  if (notation === 'american') return pitchClass;
  return toSpanish(pitchClass);
}

/**
 * Get the enharmonic equivalent of a pitch class.
 * e.g. "F#" → "Gb", "Db" → "C#"
 */
export function getEnharmonic(pitchClass: string): string | null {
  return ENHARMONIC_MAP[pitchClass] ?? null;
}

/**
 * Convert an accidental-sharp pitch to its flattened equivalent.
 * e.g. "F#" → "Gb", "C#" → "Db"
 */
export function toFlat(pitchClass: string): string | null {
  return ENHARMONIC_MAP[pitchClass] ?? null;
}

/**
 * Return all 12 pitch classes in order (C → B).
 */
export function allPitchClasses(): string[] {
  return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
}

/**
 * Validate if a string is a recognised note name.
 */
export function isValidNote(name: string): boolean {
  const n = Note.get(name);
  return !!n && !n.empty;
}

/**
 * Validate if a string is a recognised chord symbol.
 */
export function isValidChord(name: string): boolean {
  const c = Chord.get(name);
  return !!c && !c.empty;
}
