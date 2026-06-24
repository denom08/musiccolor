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

// Pastel colors for each major key segment (matching tailwind config)
const MAJOR_COLORS = [
  '#FFFACD', // C
  '#FFE5B4', // G
  '#FFDAB9', // D
  '#FFD1DC', // A
  '#FFB6C1', // E
  '#E6E6FA', // F#
  '#D8BFD8', // C#
  '#EE82EE', // G# (violet — reused)
  '#FFFACD', // D# (placeholder)
  '#B0E0E6', // Bb
  '#B0C4DE', // Eb
  '#ADD8E6', // Ab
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

// Spanish note names for circle labels
const TO_SPANISH: Record<string, string> = {
  C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si',
  'C#': 'Do#', 'Db': 'Reb', 'D#': 'Re#', 'Eb': 'Mib',
  'F#': 'Fa#', 'Gb': 'Solb', 'G#': 'Sol#', 'Ab': 'Lab', 'A#': 'La#', 'Bb': 'Sib',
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
