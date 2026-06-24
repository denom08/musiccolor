/**
 * Domain: Chord progression analysis.
 *
 * Chord validation, diatonic/non-diatonic classification,
 * key ranking, and non-diatonic explanation labels.
 * Pure domain logic — no React, no UI state.
 */

import { Chord } from 'tonal';
import type { ChordAnalysis, KeyCandidate, KeyId } from '../types';
import { getKeyData, allMajorKeys, allMinorKeys, getRomanNumeral, getTonalFunction } from './keys';

/**
 * Validate if a chord symbol string is syntactically recognised.
 */
export function validateChord(chord: string): { valid: boolean; error?: string } {
  if (!chord || chord.trim() === '') {
    return { valid: false, error: 'Chord cannot be empty' };
  }
  const c = Chord.get(chord.trim());
  if (!c || c.empty) {
    return { valid: false, error: `Unrecognised chord: ${chord}` };
  }
  return { valid: true };
}

/**
 * Analyse a single chord against a given key.
 * Returns ChordAnalysis with roman numeral, diatonic status, label, and function.
 */
export function analyseChord(chordSymbol: string, keyId: KeyId): ChordAnalysis {
  const roman = getRomanNumeral(chordSymbol, keyId);
  const isDiatonic = roman !== null;
  const function_ = isDiatonic ? getTonalFunction(chordSymbol, keyId) ?? undefined : undefined;

  let label: string | undefined;

  if (!isDiatonic) {
    label = explainNonDiatonic(chordSymbol, keyId);
  }

  return {
    chord: chordSymbol,
    roman: roman ?? undefined,
    status: isDiatonic ? 'diatonic' : 'non-diatonic',
    label,
    function: function_,
  };
}

/**
 * Rank all candidate keys by how many chords in the progression are diatonic.
 * Returns top N candidates sorted by score descending.
 */
export function rankKeys(chords: string[], topN = 3): KeyCandidate[] {
  if (chords.length === 0) return [];

  const allKeys = [...allMajorKeys(), ...allMinorKeys()];
  const scores: KeyCandidate[] = [];

  for (const keyId of allKeys) {
    const { matched, total } = countDiatonic(chords, keyId);
    const score = total === 0 ? 0 : matched / total;
    scores.push({ key: keyId, score, matched, total });
  }

  scores.sort((a, b) => b.score - a.score || b.matched - a.matched);
  return scores.slice(0, topN);
}

/**
 * Count how many chords in a progression are diatonic to a given key.
 */
export function countDiatonic(
  chords: string[],
  keyId: KeyId,
): { matched: number; total: number } {
  let matched = 0;
  for (const chord of chords) {
    if (getRomanNumeral(chord, keyId) !== null) {
      matched++;
    }
  }
  return { matched, total: chords.length };
}

/**
 * Classify a non-diatonic chord and return an explanation label.
 * MVP patterns: secondary dominant, borrowed from parallel minor, foreign.
 */
export function explainNonDiatonic(chordSymbol: string, keyId: KeyId): string {
  if (isSecondaryDominant(chordSymbol, keyId)) {
    const target = findSecondaryTarget(chordSymbol, keyId);
    return target ? `secondary dominant (V7/${target})` : 'secondary dominant';
  }

  const [root, mode] = keyId.split(':');
  if (mode === 'major') {
    const borrowed = explainBorrowed(chordSymbol);
    if (borrowed) return borrowed;
  }

  return 'foreign';
}

/**
 * Check if a chord is a secondary dominant in the given key.
 * A secondary dominant is a dominant-7th chord built on the V of a diatonic chord.
 */
// Absolute circle of fifths: position maps pitch to its fifth-above position
// C=0, G=1, D=2, A=3, E=4, B=5, F#=6, C#=7, G#=8, D#=9, A#=10, F=11
const CIRCLE_OF_FIFTHS = [
  'C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'G#', 'D#', 'A#', 'F',
] as const;

function circlePosition(root: string): number {
  return CIRCLE_OF_FIFTHS.indexOf(root as typeof CIRCLE_OF_FIFTHS[number]);
}

/**
 * Check if a chord is a secondary dominant in the given key.
 * A secondary dominant is a dominant-7th chord built on the V of a diatonic chord.
 */
function isSecondaryDominant(chordSymbol: string, keyId: KeyId): boolean {
  const intervals = Chord.get(chordSymbol)?.intervals ?? [];
  if (!intervals.includes('3M') || !intervals.includes('7m')) return false;

  const keyData = getKeyData(keyId);
  const chordRoot = Chord.get(chordSymbol)?.tonic;
  if (!chordRoot) return false;

  const chordPos = circlePosition(chordRoot);
  if (chordPos === -1) return false;

  // A chord is a secondary dominant if it is the V (a fifth above) of any diatonic chord's root
  for (const dc of keyData.diatonicChords) {
    const dcObj = Chord.get(dc.chord);
    if (!dcObj || dcObj.empty) continue;
    const dcRoot = dcObj.tonic;
    const dcPos = circlePosition(dcRoot);
    if (dcPos === -1) continue;
    // V of dcRoot is at position (dcPos + 1) mod 12
    const vOfDcPos = (dcPos + 1) % 12;
    if (vOfDcPos === chordPos) return true;
  }

  return false;
}

function findSecondaryTarget(chordSymbol: string, keyId: KeyId): string | null {
  const chordObj = Chord.get(chordSymbol);
  if (!chordObj || chordObj.empty) return null;

  const chordRoot = chordObj.tonic;
  const chordPos = circlePosition(chordRoot);
  if (chordPos === -1) return null;

  const keyData = getKeyData(keyId);

  // Find which diatonic chord this is the V of
  // chord is at position p, it is V of diatonic root at position (p+11)%12
  const targetPos = (chordPos + 11) % 12;
  const targetRoot = CIRCLE_OF_FIFTHS[targetPos];

  for (const dc of keyData.diatonicChords) {
    const dcObj = Chord.get(dc.chord);
    if (dcObj?.tonic === targetRoot) {
      return dc.numeral;
    }
  }

  return null;
}

function explainBorrowed(chordSymbol: string): string | null {
  const chordObj = Chord.get(chordSymbol);
  if (!chordObj || chordObj.empty) return null;

  const chordRoot = chordObj.tonic;
  const quality = chordObj.quality;

  // bVI in major (Ab in C)
  if (chordRoot === 'Ab' && quality === 'Major') return 'borrowed from parallel minor (bVI)';
  // bVII in major (Bb in C)
  if (chordRoot === 'Bb' && quality === 'Major') return 'borrowed from parallel minor (bVII)';
  // iv in major (Fm in C)
  if (chordRoot === 'F' && quality === 'Minor') return 'borrowed from parallel minor (iv)';

  return null;
}

/**
 * Full progression analysis: given a list of chords and an optional
 * active key (uses top candidate if not provided), return per-chord analyses.
 */
export function analyseProgression(
  chords: string[],
  activeKey?: KeyId,
): {
  analyses: ChordAnalysis[];
  candidates: KeyCandidate[];
  activeKey: KeyId | null;
} {
  if (chords.length === 0) {
    return { analyses: [], candidates: [], activeKey: null };
  }

  const candidates = rankKeys(chords);
  const resolvedKey = activeKey ?? candidates[0]?.key ?? null;

  const analyses = chords.map(chord => {
    const c = Chord.get(chord);
    if (!c || c.empty) return { chord, status: 'non-diatonic' as const, label: 'foreign' };
    if (!resolvedKey) return { chord, status: 'non-diatonic' as const, label: 'foreign' };
    return analyseChord(chord, resolvedKey);
  });

  return { analyses, candidates, activeKey: resolvedKey };
}
