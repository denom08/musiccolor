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

      it('startDegree is 11 (C is the 12th chord going backwards)', () => {
        expect(overlay.startDegree).toBe(11);
      });

      it('has 7 segment degrees in render order', () => {
        expect(overlay.segmentDegrees).toEqual([11, 1, 3, 4, 6, 8, 10]);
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
        expect(overlay.segmentDegrees).toEqual([0, 2, 4, 5, 7, 9, 11]);
      });

      it('labels are I ii iii IV V vi vii° for major', () => {
        expect(overlay.labels).toEqual(['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']);
      });
    });

    describe('F major', () => {
      const overlay = diatonicOverlay('F:major');

      it('startDegree is 10', () => {
        expect(overlay.startDegree).toBe(10);
      });

      it('segment degrees wrap correctly around 0', () => {
        expect(overlay.segmentDegrees).toEqual([10, 0, 2, 3, 5, 7, 9]);
      });
    });

    describe('C minor (wrap case)', () => {
      const overlay = diatonicOverlay('C:minor');

      it('startDegree is 11', () => {
        expect(overlay.startDegree).toBe(11);
      });

      it('segment degrees wrap across 0', () => {
        expect(overlay.segmentDegrees).toEqual([11, 1, 3, 4, 6, 8, 10]);
      });

      it('labels are i ii° III iv v VI VII for minor', () => {
        expect(overlay.labels).toEqual(['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']);
      });
    });

    describe('C major wrap — 0° boundary geometry', () => {
      it('C major overlay spans positions that cross the 0°/top boundary', () => {
        // C major segmentDegrees = [11,1,3,4,6,8,10]
        // Positions 11 (F, 330°) and 1 (C, 30°) are on opposite sides of 0°,
        // requiring the SVG arc to sweep through 360°/0°. This is the key wrap test.
        const overlay = diatonicOverlay('C:major');
        expect(overlay.segmentDegrees).toEqual([11, 1, 3, 4, 6, 8, 10]);
        // F (11) is before C (1) numerically — proves the arc must wrap
        expect(overlay.segmentDegrees[0]).toBe(11);
        expect(overlay.segmentDegrees[1]).toBe(1);
      });

      it('G major does NOT require arc wrap — all positions in ascending order', () => {
        // G major positions [0,2,4,5,7,9,11] are all ≤ 11, no numerical wrap needed
        const overlay = diatonicOverlay('G:major');
        expect(overlay.segmentDegrees[0]).toBe(0);
        expect(overlay.segmentDegrees[6]).toBe(11);
        // Verify no element after an element is smaller (no wrap)
        const sorted = [...overlay.segmentDegrees].sort((a, b) => a - b);
        expect(sorted).toEqual([0, 2, 4, 5, 7, 9, 11]);
      });
    });
  });
});
