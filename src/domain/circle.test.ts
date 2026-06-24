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
});
