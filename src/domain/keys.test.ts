/**
 * Tests for keys.ts domain module.
 * Spec scenarios: C-F-G-Am diatonic chords.
 */

import { describe, it, expect } from 'vitest';
import { getKeyData, getRomanNumeral, getTonalFunction, allMajorKeys, allMinorKeys } from './keys';

describe('keys', () => {
  describe('getKeyData — C major', () => {
    const keyData = getKeyData('C:major');

    it('has 7 diatonic chords', () => {
      expect(keyData.diatonicChords).toHaveLength(7);
    });

    it('I is C (major)', () => {
      const i = keyData.diatonicChords[0];
      expect(i.numeral).toBe('I');
      expect(i.chord).toBe('C');
    });

    it('IV is F (major)', () => {
      const iv = keyData.diatonicChords.find(dc => dc.numeral === 'IV');
      expect(iv?.chord).toBe('F');
    });

    it('V is G (major)', () => {
      const v = keyData.diatonicChords.find(dc => dc.numeral === 'V');
      expect(v?.chord).toBe('G');
    });

    it('vi is Am', () => {
      const vi = keyData.diatonicChords.find(dc => dc.numeral === 'vi');
      expect(vi?.chord).toBe('Am');
    });

    it('vii° is Bdim with a diminished fifth', () => {
      const leadingTone = keyData.diatonicChords[6];
      expect(leadingTone.numeral).toBe('vii°');
      expect(leadingTone.chord).toBe('Bdim');
    });

    it('keeps the 7th degree diminished in every major key', () => {
      for (const keyId of allMajorKeys()) {
        const leadingTone = getKeyData(keyId).diatonicChords[6];
        expect(leadingTone.numeral).toBe('vii°');
        expect(leadingTone.chord).toMatch(/dim$/);
      }
    });

    it('I has T (tonic) function', () => {
      const i = keyData.diatonicChords[0];
      expect(i.function).toBe('T');
    });

    it('IV has T (tonic) function', () => {
      const iv = keyData.diatonicChords.find(dc => dc.numeral === 'IV');
      expect(iv?.function).toBe('T');
    });

    it('V has D (dominant) function', () => {
      const v = keyData.diatonicChords.find(dc => dc.numeral === 'V');
      expect(v?.function).toBe('D');
    });
  });

  describe('getRomanNumeral', () => {
    it('C is I in C major', () => {
      expect(getRomanNumeral('C', 'C:major')).toBe('I');
    });

    it('F is IV in C major', () => {
      expect(getRomanNumeral('F', 'C:major')).toBe('IV');
    });

    it('G is V in C major', () => {
      expect(getRomanNumeral('G', 'C:major')).toBe('V');
    });

    it('Am is vi in C major', () => {
      expect(getRomanNumeral('Am', 'C:major')).toBe('vi');
    });

    it('Bdim is vii° in C major', () => {
      expect(getRomanNumeral('Bdim', 'C:major')).toBe('vii°');
    });

    it('returns null for non-diatonic chord', () => {
      expect(getRomanNumeral('D7', 'C:major')).toBeNull();
    });
  });

  describe('getTonalFunction', () => {
    it('C has T function in C major', () => {
      expect(getTonalFunction('C', 'C:major')).toBe('T');
    });

    it('G has D function in C major', () => {
      expect(getTonalFunction('G', 'C:major')).toBe('D');
    });

    it('F has T function in C major', () => {
      expect(getTonalFunction('F', 'C:major')).toBe('T');
    });

    it('returns null for non-diatonic chord', () => {
      expect(getTonalFunction('D7', 'C:major')).toBeNull();
    });
  });

  describe('allMajorKeys', () => {
    it('contains 12 keys', () => {
      expect(allMajorKeys()).toHaveLength(12);
    });

    it('contains C:major', () => {
      expect(allMajorKeys()).toContain('C:major');
    });
  });

  describe('allMinorKeys', () => {
    it('contains 12 keys', () => {
      expect(allMinorKeys()).toHaveLength(12);
    });

    it('contains A:minor', () => {
      expect(allMinorKeys()).toContain('A:minor');
    });
  });
});
