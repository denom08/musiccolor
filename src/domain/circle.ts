/**
 * Domain: Circle of Fifths — data and geometry.
 *
 * Provides circle ordering, relative minor mapping, degree labels,
 * and segment metadata. Pure data/logic — no React, no SVG.
 */

import type { CircleSegment, KeyId, Mode } from '../types';

// Circle of fifths order (clockwise): C G D A E B F# C# G# D# A# F
const CIRCLE_OF_FIFTHS_MAJOR = [
  'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F',
] as const;

// Relative minor triads (natural minor, circle order)
const RELATIVE_MINOR_TRIADS = [
  'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'D#m', 'A#m', 'E#m', 'B#m', 'F##m', 'Dm',
] as const;

// Higher-contrast key-identity palette (jewel tones, circle-of-fifths order)
const MAJOR_COLORS = [
  '#FFF3B0', // C  — cream gold
  '#FFD580', // G  — warm gold
  '#FFBF5C', // D  — amber
  '#F89860', // A  — orange-rose
  '#E8829C', // E  — rose
  '#C9A5D4', // F# — soft violet
  '#B48FC4', // C# — purple
  '#A97DB8', // G# — deep violet
  '#D4AAD4', // D# — mauve
  '#B5D4ED', // Bb — sky blue
  '#95B8D4', // Eb — steel blue
  '#8FB6D4', // Ab — blue-gray
] as const;

export interface CircleKeyData {
  major: string;
  minor: string;
  degree: number; // 0–11 in circle-of-fifths order
  color: string;
}

/**
 * Return all 12 circle-of-fifths key pairs (major + relative minor)
 * in circle-of-fifths order.
 */
export function getCircleKeys(): CircleKeyData[] {
  return CIRCLE_OF_FIFTHS_MAJOR.map((major, i) => ({
    major,
    minor: RELATIVE_MINOR_TRIADS[i].replace('m', ':minor') as KeyId,
    degree: i,
    color: MAJOR_COLORS[i],
  }));
}

/**
 * Given a KeyId like "C:minor" or "G:major", return its degree position
 * in the circle of fifths (0 = C major / A minor).
 */
export function keyDegree(keyId: KeyId): number {
  const [root, mode] = keyId.split(':') as [string, Mode];
  if (mode === 'major') {
    const idx = CIRCLE_OF_FIFTHS_MAJOR.indexOf(root as typeof CIRCLE_OF_FIFTHS_MAJOR[number]);
    return idx === -1 ? 0 : idx;
  }
  // minor: find index of its relative major
  const minorTriad = RELATIVE_MINOR_TRIADS[0].replace('m', '');
  const idx = RELATIVE_MINOR_TRIADS.indexOf(`${root}m` as typeof RELATIVE_MINOR_TRIADS[number]);
  return idx === -1 ? 0 : idx;
}

/**
 * Given a major key root, return the relative minor root.
 * e.g. "C" → "A", "G" → "E"
 */
export function relativeMinor(majorRoot: string): string {
  const idx = CIRCLE_OF_FIFTHS_MAJOR.indexOf(majorRoot as typeof CIRCLE_OF_FIFTHS_MAJOR[number]);
  if (idx === -1) return majorRoot;
  // minor triads in RELATIVE_MINOR_TRIADS are in same index
  return RELATIVE_MINOR_TRIADS[idx].replace('m', '');
}

/**
 * Given a minor key root, return the relative major root.
 * e.g. "A" → "C", "E" → "G"
 */
export function relativeMajor(minorRoot: string): string {
  const idx = RELATIVE_MINOR_TRIADS.indexOf(`${minorRoot}m` as typeof RELATIVE_MINOR_TRIADS[number]);
  if (idx === -1) return minorRoot;
  return CIRCLE_OF_FIFTHS_MAJOR[idx];
}

/**
 * Map circle degree (0–11) to scale degree index (0–6) within a major key.
 */
export function degreeToScaleIndex(degree: number): number {
  return ((degree % 7) + 7) % 7;
}

/**
 * Accidentals label for a circle-of-fifths position.
 * 0 = C/A (no accidentals), 1-5 = sharps clockwise, 6 = shared 6#/6b
 * bottom position, 7-11 = flats counter-clockwise.
 */
export function accidentalLabel(degree: number): string {
  const d = ((degree % 12) + 12) % 12;
  if (d === 0) return '0';
  if (d >= 1 && d <= 6) return `${d}#`;
  // d === 7 -> 5b, d === 8 -> 4b, ..., d === 11 -> 1b.
  // The shared 6b label is rendered together with 6# at degree 6.
  return `${12 - d}b`;
}

export interface DiatonicOverlay {
  /** Circle-of-fifths degree where the diatonic span starts (0-11). */
  startDegree: number;
  /** Seven rendered circle positions for diatonic chords, in scale-degree order. */
  segmentDegrees: number[];
  /** Render metadata for each diatonic chord, in scale-degree order. */
  items: DiatonicOverlayItem[];
  /** Roman-numeral labels for each chord (major: I ii iii IV V vi vii°; minor: i ii° III iv v VI VII). */
  labels: string[];
}

export interface DiatonicOverlayItem {
  segmentDegree: number;
  ring: 'major' | 'minor';
  label: string;
}

function wrapDegree(degree: number): number {
  return ((degree % 12) + 12) % 12;
}

function majorRootDegree(root: string): number {
  const idx = CIRCLE_OF_FIFTHS_MAJOR.indexOf(root as typeof CIRCLE_OF_FIFTHS_MAJOR[number]);
  return idx === -1 ? 0 : idx;
}

function minorRootDegree(root: string): number {
  const idx = RELATIVE_MINOR_TRIADS.indexOf(`${root}m` as typeof RELATIVE_MINOR_TRIADS[number]);
  return idx === -1 ? majorRootDegree(root) : idx;
}

/**
 * Build diatonic overlay metadata for a selected key.
 * Each degree is mapped to the same rendered ring used by the visible chord:
 * major chords on the outer/major ring, minor and diminished chords on the
 * inner/minor ring. This keeps the overlay pedagogically honest.
 */
export function diatonicOverlay(keyId: KeyId): DiatonicOverlay {
  const [root, mode] = keyId.split(':') as [string, Mode];

  const isMajor = mode === 'major';
  const labels = isMajor
    ? ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
    : ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'];

  const tonicDegree = majorRootDegree(root);
  const minorTonicDegree = minorRootDegree(root);
  const majorSupertonicDegree = root === 'F' ? majorRootDegree('G') : wrapDegree(tonicDegree - 1);
  const items: DiatonicOverlayItem[] = isMajor
    ? [
        { segmentDegree: tonicDegree, ring: 'major', label: labels[0] },
        { segmentDegree: majorSupertonicDegree, ring: 'minor', label: labels[1] },
        { segmentDegree: wrapDegree(tonicDegree + 1), ring: 'minor', label: labels[2] },
        { segmentDegree: wrapDegree(tonicDegree - 1), ring: 'major', label: labels[3] },
        { segmentDegree: wrapDegree(tonicDegree + 1), ring: 'major', label: labels[4] },
        { segmentDegree: tonicDegree, ring: 'minor', label: labels[5] },
        { segmentDegree: wrapDegree(tonicDegree + 2), ring: 'minor', label: labels[6] },
      ]
    : [
        { segmentDegree: minorTonicDegree, ring: 'minor', label: labels[0] },
        { segmentDegree: wrapDegree(minorTonicDegree + 2), ring: 'minor', label: labels[1] },
        { segmentDegree: minorTonicDegree, ring: 'major', label: labels[2] },
        { segmentDegree: wrapDegree(minorTonicDegree - 1), ring: 'minor', label: labels[3] },
        { segmentDegree: wrapDegree(minorTonicDegree + 1), ring: 'minor', label: labels[4] },
        { segmentDegree: wrapDegree(minorTonicDegree - 1), ring: 'major', label: labels[5] },
        { segmentDegree: wrapDegree(minorTonicDegree + 1), ring: 'major', label: labels[6] },
      ];

  const segmentDegrees = items.map(item => item.segmentDegree);
  const startDegree = Math.min(...segmentDegrees);

  return { startDegree, segmentDegrees, items, labels };
}

// Spanish note names for circle labels
const TO_SPANISH: Record<string, string> = {
  C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
  'C#': 'Do#', 'Db': 'Reb', 'D#': 'Re#', 'Eb': 'Mib',
  'F#': 'Fa#', 'Gb': 'Solb', 'G#': 'Sol#', 'Ab': 'Lab', 'A#': 'La#', 'Bb': 'Sib',
  'B#': 'Do', 'E#': 'Fa', 'F##': 'Sol', 'B##': 'Do#',
};

export function toSpanishNote(root: string): string {
  return TO_SPANISH[root] ?? root;
}

/**
 * Return the circle segment data for every key (major + minor).
 * Used by the SVG renderer to draw all segments.
 */
export function getCircleSegments(notation: 'spanish' | 'american'): CircleSegment[] {
  const keys = getCircleKeys();
  const segments: CircleSegment[] = [];

  for (const { major, minor, degree, color } of keys) {
    const majorLabel = notation === 'spanish' ? toSpanishNote(major) : major;
    const minorRoot = minor.replace(':minor', '');
    const minorLabel = (notation === 'spanish' ? toSpanishNote(minorRoot) : minorRoot) + 'm';

    segments.push({
      keyId: `${major}:major` as KeyId,
      degree,
      label: majorLabel,
      color,
    });
    segments.push({
      keyId: minor as KeyId,
      degree,
      label: minorLabel,
      color,
    });
  }

  return segments;
}
