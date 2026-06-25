/**
 * Tests for circle.ts domain module.
 */

import { describe, it, expect } from 'vitest';
import {
  getCircleKeys,
  keyDegree,
  relativeMinor,
  relativeMajor,
  degreeToScaleIndex,
  getCircleSegments,
  accidentalLabel,
  diatonicOverlay,
} from './circle';

describe('circle', () => {
  describe('getCircleKeys', () => {
    it('returns 12 entries', () => {
      expect(getCircleKeys()).toHaveLength(12);
    });

    it('C major is at degree 0', () => {
      const cMajor = getCircleKeys().find(k => k.major === 'C');
      expect(cMajor?.degree).toBe(0);
    });

    it('G major is at degree 1 (one fifth up)', () => {
      const gMajor = getCircleKeys().find(k => k.major === 'G');
      expect(gMajor?.degree).toBe(1);
    });

    it('F major is at degree 11 (one fifth down)', () => {
      const fMajor = getCircleKeys().find(k => k.major === 'F');
      expect(fMajor?.degree).toBe(11);
    });

    it('A minor is relative to C major', () => {
      const cMajor = getCircleKeys().find(k => k.major === 'C');
      expect(cMajor?.minor).toBe('A:minor');
    });

    it('E minor is relative to G major', () => {
      const gMajor = getCircleKeys().find(k => k.major === 'G');
      expect(gMajor?.minor).toBe('E:minor');
    });
  });

  describe('keyDegree', () => {
    it('C major degree is 0', () => {
      expect(keyDegree('C:major')).toBe(0);
    });

    it('G major degree is 1', () => {
      expect(keyDegree('G:major')).toBe(1);
    });

    it('A minor degree matches C major (0)', () => {
      expect(keyDegree('A:minor')).toBe(0);
    });
  });

  describe('relativeMinor', () => {
    it('C → A', () => {
      expect(relativeMinor('C')).toBe('A');
    });

    it('G → E', () => {
      expect(relativeMinor('G')).toBe('E');
    });

    it('F → D', () => {
      expect(relativeMinor('F')).toBe('D');
    });
  });

  describe('relativeMajor', () => {
    it('A → C', () => {
      expect(relativeMajor('A')).toBe('C');
    });

    it('E → G', () => {
      expect(relativeMajor('E')).toBe('G');
    });
  });

  describe('degreeToScaleIndex', () => {
    it('degree 0 → scale index 0 (I)', () => {
      expect(degreeToScaleIndex(0)).toBe(0);
    });

    it('degree 7 → scale index 0 (back to I after a cycle)', () => {
      expect(degreeToScaleIndex(7)).toBe(0);
    });
  });

  describe('getCircleSegments', () => {
    it('returns segments in american notation', () => {
      const segments = getCircleSegments('american');
      expect(segments.find(s => s.keyId === 'C:major')?.label).toBe('C');
      expect(segments.find(s => s.keyId === 'A:minor')?.label).toBe('Am');
    });

    it('returns segments in spanish notation', () => {
      const segments = getCircleSegments('spanish');
      expect(segments.find(s => s.keyId === 'C:major')?.label).toBe('Do');
      expect(segments.find(s => s.keyId === 'A:minor')?.label).toBe('Lam');
    });

    it('has 24 segments (12 major + 12 minor)', () => {
      expect(getCircleSegments('american')).toHaveLength(24);
    });
  });

  describe('accidentalLabel', () => {
    it('C/A returns "0"', () => {
      expect(accidentalLabel(0)).toBe('0');
    });

    it('G (degree 1) returns "1#"', () => {
      expect(accidentalLabel(1)).toBe('1#');
    });

    it('D (degree 2) returns "2#"', () => {
      expect(accidentalLabel(2)).toBe('2#');
    });

    it('degree 6 returns "6#" for the shared bottom sharp label', () => {
      expect(accidentalLabel(6)).toBe('6#');
    });

    it('degree 7 starts the flat side at "5b"', () => {
      expect(accidentalLabel(7)).toBe('5b');
    });

    it('F (degree 11) returns "1b" — flat side', () => {
      expect(accidentalLabel(11)).toBe('1b');
    });

    it('wrapping degree 12 returns "0" (C again)', () => {
      expect(accidentalLabel(12)).toBe('0');
    });

    it('negative degree wraps correctly', () => {
      expect(accidentalLabel(-1)).toBe('1b');
    });
  });

  describe('diatonicOverlay', () => {
    describe('C major', () => {
      const overlay = diatonicOverlay('C:major');

      it('startDegree is the first highlighted segment', () => {
        expect(overlay.startDegree).toBe(0);
      });

      it('has 7 segment degrees in render order', () => {
        expect(overlay.segmentDegrees).toEqual([0, 11, 1, 11, 1, 0, 2]);
      });

      it('labels are I ii iii IV V vi vii° for major', () => {
        expect(overlay.labels).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
      });
    });

    describe('G major', () => {
      const overlay = diatonicOverlay('G:major');

      it('startDegree is 0 (G is the first chord going backwards from G)', () => {
        expect(overlay.startDegree).toBe(0);
      });

      it('segment degrees start at G position', () => {
        expect(overlay.segmentDegrees).toEqual([1, 0, 2, 0, 2, 1, 3]);
      });

      it('labels are I ii iii IV V vi vii° for major', () => {
        expect(overlay.labels).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
      });
    });

    describe('F major', () => {
      const overlay = diatonicOverlay('F:major');

      it('startDegree is the first highlighted segment', () => {
        expect(overlay.startDegree).toBe(0);
      });

      it('segment degrees wrap correctly around 0', () => {
        expect(overlay.segmentDegrees).toEqual([11, 1, 0, 10, 0, 11, 1]);
      });
    });


    describe('C# major', () => {
      const overlay = diatonicOverlay('C#:major');

      it('keeps sharp-side diatonic chords aligned from C# onward', () => {
        expect(overlay.items).toEqual([
          { segmentDegree: 7, ring: 'major', label: 'I' },
          { segmentDegree: 6, ring: 'minor', label: 'ii' },
          { segmentDegree: 8, ring: 'minor', label: 'iii' },
          { segmentDegree: 6, ring: 'major', label: 'IV' },
          { segmentDegree: 8, ring: 'major', label: 'V' },
          { segmentDegree: 7, ring: 'minor', label: 'vi' },
          { segmentDegree: 9, ring: 'minor', label: 'vii\u00b0' },
        ]);
      });
    });

    describe('E minor', () => {
      const overlay = diatonicOverlay('E:minor');

      it('places degrees on the rendered chord rings', () => {
        expect(overlay.items).toEqual([
          { segmentDegree: 1, ring: 'minor', label: 'i' },
          { segmentDegree: 3, ring: 'minor', label: 'ii\u00b0' },
          { segmentDegree: 1, ring: 'major', label: 'III' },
          { segmentDegree: 0, ring: 'minor', label: 'iv' },
          { segmentDegree: 2, ring: 'minor', label: 'v' },
          { segmentDegree: 0, ring: 'major', label: 'VI' },
          { segmentDegree: 2, ring: 'major', label: 'VII' },
        ]);
      });

      it('labels are i ii° III iv v VI VII for minor', () => {
        expect(overlay.labels).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
      });
    });


    describe('A# minor', () => {
      const overlay = diatonicOverlay('A#:minor');

      it('uses the selected minor circle position as the tonal center', () => {
        expect(overlay.items).toEqual([
          { segmentDegree: 7, ring: 'minor', label: 'i' },
          { segmentDegree: 9, ring: 'minor', label: 'ii\u00b0' },
          { segmentDegree: 7, ring: 'major', label: 'III' },
          { segmentDegree: 6, ring: 'minor', label: 'iv' },
          { segmentDegree: 8, ring: 'minor', label: 'v' },
          { segmentDegree: 6, ring: 'major', label: 'VI' },
          { segmentDegree: 8, ring: 'major', label: 'VII' },
        ]);
      });
    });

    describe('render rings', () => {
      it('C major puts major, minor, and diminished degrees on their visible rings', () => {
        const overlay = diatonicOverlay('C:major');
        expect(overlay.items).toEqual([
          { segmentDegree: 0, ring: 'major', label: 'I' },
          { segmentDegree: 11, ring: 'minor', label: 'ii' },
          { segmentDegree: 1, ring: 'minor', label: 'iii' },
          { segmentDegree: 11, ring: 'major', label: 'IV' },
          { segmentDegree: 1, ring: 'major', label: 'V' },
          { segmentDegree: 0, ring: 'minor', label: 'vi' },
          { segmentDegree: 2, ring: 'minor', label: 'vii\u00b0' },
        ]);
      });
    });
  });
});
