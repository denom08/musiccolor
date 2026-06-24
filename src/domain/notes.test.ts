/**
 * Tests for notes.ts domain module.
 */

import { describe, it, expect } from 'vitest';
import {
  getNoteInfo,
  formatPitch,
  getEnharmonic,
  toFlat,
  allPitchClasses,
  isValidNote,
  isValidChord,
} from './notes';

describe('notes', () => {
  describe('getNoteInfo', () => {
    it('returns correct spanish name for C', () => {
      const info = getNoteInfo('C');
      expect(info?.spanish).toBe('Do');
      expect(info?.american).toBe('C');
    });

    it('returns correct spanish name for G', () => {
      const info = getNoteInfo('G');
      expect(info?.spanish).toBe('Sol');
    });

    it('handles accidentals', () => {
      const info = getNoteInfo('F#');
      expect(info?.spanish).toBe('Fa#');
    });

    it('returns null for invalid note', () => {
      expect(getNoteInfo('XYZ')).toBeNull();
    });
  });

  describe('formatPitch', () => {
    it('formats C as Spanish Do', () => {
      expect(formatPitch('C', 'spanish')).toBe('Do');
    });

    it('formats C as American C', () => {
      expect(formatPitch('C', 'american')).toBe('C');
    });

    it('formats Db as Spanish Reb', () => {
      expect(formatPitch('Db', 'spanish')).toBe('Reb');
    });
  });

  describe('getEnharmonic', () => {
    it('returns Gb for F#', () => {
      expect(getEnharmonic('F#')).toBe('Gb');
    });

    it('returns C# for Db', () => {
      expect(getEnharmonic('Db')).toBe('C#');
    });

    it('returns null for C (no enharmonic needed)', () => {
      expect(getEnharmonic('C')).toBeNull();
    });
  });

  describe('toFlat', () => {
    it('converts F# to Gb', () => {
      expect(toFlat('F#')).toBe('Gb');
    });

    it('converts C# to Db', () => {
      expect(toFlat('C#')).toBe('Db');
    });

    it('returns null for C (no flat equivalent)', () => {
      expect(toFlat('C')).toBeNull();
    });
  });

  describe('allPitchClasses', () => {
    it('returns 12 pitch classes', () => {
      expect(allPitchClasses()).toHaveLength(12);
    });

    it('starts with C', () => {
      expect(allPitchClasses()[0]).toBe('C');
    });

    it('contains all natural notes', () => {
      const pcs = allPitchClasses();
      expect(pcs).toContain('C');
      expect(pcs).toContain('D');
      expect(pcs).toContain('E');
      expect(pcs).toContain('F');
      expect(pcs).toContain('G');
      expect(pcs).toContain('A');
      expect(pcs).toContain('B');
    });
  });

  describe('isValidNote', () => {
    it('returns true for valid notes', () => {
      expect(isValidNote('C')).toBe(true);
      expect(isValidNote('Db4')).toBe(true);
      expect(isValidNote('A#')).toBe(true);
    });

    it('returns false for invalid notes', () => {
      expect(isValidNote('H')).toBe(false);
      expect(isValidNote('')).toBe(false);
    });
  });

  describe('isValidChord', () => {
    it('returns true for common chords', () => {
      expect(isValidChord('Am')).toBe(true);
      expect(isValidChord('C')).toBe(true);
      expect(isValidChord('G7')).toBe(true);
      expect(isValidChord('Dmaj7')).toBe(true);
    });

    it('returns false for invalid chords', () => {
      expect(isValidChord('XYZ')).toBe(false);
      expect(isValidChord('')).toBe(false);
    });
  });
});
