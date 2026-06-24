/**
 * Core domain types for MusicColor.
 * These are plain TypeScript types — no React dependency.
 */

export type Notation = 'spanish' | 'american';
export type Mode = 'major' | 'minor';
export type KeyId = `${string}:${Mode}`;
export type TonalFunction = 'T' | 'S' | 'D' | 'SD';
export type ChordStatus = 'diatonic' | 'non-diatonic';

export interface ChordAnalysis {
  chord: string;
  roman?: string;
  status: ChordStatus;
  label?: string;
  function?: TonalFunction;
}

export interface KeyCandidate {
  key: KeyId;
  score: number;
  matched: number;
  total: number;
}

export interface DiatonicChord {
  numeral: string;
  chord: string;
  function: TonalFunction;
}

export interface CircleSegment {
  keyId: KeyId;
  degree: number; // 0–11, circle-of-fifths order
  label: string;
  color: string;
}
