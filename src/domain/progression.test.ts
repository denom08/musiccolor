/**
 * Tests for progression.ts domain module.
 * Spec scenarios: C-F-G-Am (diatonic), D7 (secondary dominant), Ab (borrowed), F#maj7 (foreign).
 */

import { describe, it, expect } from 'vitest';
import {
  validateChord,
  analyseChord,
  rankKeys,
  countDiatonic,
  explainNonDiatonic,
  analyseProgression,
} from './progression';

describe('progression', () => {
  describe('validateChord', () => {
    it('accepts valid chords', () => {
      expect(validateChord('Am')).toEqual({ valid: true });
      expect(validateChord('C')).toEqual({ valid: true });
      expect(validateChord('G7')).toEqual({ valid: true });
    });

    it('rejects empty chord', () => {
      const result = validateChord('');
      expect(result.valid).toBe(false);
      expect(result.error).toBe('Chord cannot be empty');
    });

    it('rejects unrecognised chord', () => {
      const result = validateChord('XYZ');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('Unrecognised');
    });
  });

  describe('analyseChord — C-F-G-Am in C major', () => {
    const keyId = 'C:major';

    it('C is diatonic as I', () => {
      const result = analyseChord('C', keyId);
      expect(result.status).toBe('diatonic');
      expect(result.roman).toBe('I');
      expect(result.function).toBe('T');
    });

    it('F is diatonic as IV', () => {
      const result = analyseChord('F', keyId);
      expect(result.status).toBe('diatonic');
      expect(result.roman).toBe('IV');
      expect(result.function).toBe('T');
    });

    it('G is diatonic as V', () => {
      const result = analyseChord('G', keyId);
      expect(result.status).toBe('diatonic');
      expect(result.roman).toBe('V');
      expect(result.function).toBe('D');
    });

    it('Am is diatonic as vi', () => {
      const result = analyseChord('Am', keyId);
      expect(result.status).toBe('diatonic');
      expect(result.roman).toBe('vi');
      expect(result.function).toBe('T'); // vi is Riemannian tonic (mediant) in major
    });
  });

  describe('D7 — secondary dominant in C major (scenario from spec)', () => {
    it('D7 is non-diatonic', () => {
      const result = analyseChord('D7', 'C:major');
      expect(result.status).toBe('non-diatonic');
    });

    it('D7 has secondary dominant label', () => {
      const result = analyseChord('D7', 'C:major');
      expect(result.label).toContain('secondary dominant');
    });
  });

  describe('Ab — borrowed from parallel minor (scenario from spec)', () => {
    it('Ab is non-diatonic in C major', () => {
      const result = analyseChord('Ab', 'C:major');
      expect(result.status).toBe('non-diatonic');
    });

    it('Ab is labelled as borrowed from parallel minor', () => {
      const result = analyseChord('Ab', 'C:major');
      expect(result.label).toContain('borrowed from parallel minor');
    });
  });

  describe('F#maj7 — foreign chord (scenario from spec)', () => {
    it('F#maj7 is non-diatonic in C major', () => {
      const result = analyseChord('F#maj7', 'C:major');
      expect(result.status).toBe('non-diatonic');
    });

    it('F#maj7 is labelled foreign', () => {
      const result = analyseChord('F#maj7', 'C:major');
      expect(result.label).toBe('foreign');
    });
  });

  describe('rankKeys', () => {
    it('C:major scores 100% for C-F-G-Am', () => {
      const candidates = rankKeys(['C', 'F', 'G', 'Am']);
      const cMajor = candidates.find(c => c.key === 'C:major');
      expect(cMajor?.score).toBe(1);
      expect(cMajor?.matched).toBe(4);
    });

    it('returns top 3 candidates', () => {
      const candidates = rankKeys(['C', 'F', 'G', 'Am']);
      expect(candidates).toHaveLength(3);
    });

    it('C major ranks first for C-F-G-Am', () => {
      const candidates = rankKeys(['C', 'F', 'G', 'Am']);
      expect(candidates[0].key).toBe('C:major');
    });

    it('returns empty for empty progression', () => {
      expect(rankKeys([])).toEqual([]);
    });
  });

  describe('countDiatonic', () => {
    it('C-F-G-Am: 4/4 diatonic to C major', () => {
      const result = countDiatonic(['C', 'F', 'G', 'Am'], 'C:major');
      expect(result).toEqual({ matched: 4, total: 4 });
    });

    it('D7: 0/1 diatonic to C major', () => {
      const result = countDiatonic(['D7'], 'C:major');
      expect(result).toEqual({ matched: 0, total: 1 });
    });
  });

  describe('explainNonDiatonic', () => {
    it('D7 is secondary dominant', () => {
      expect(explainNonDiatonic('D7', 'C:major')).toContain('secondary dominant');
    });

    it('Ab is borrowed', () => {
      expect(explainNonDiatonic('Ab', 'C:major')).toContain('borrowed');
    });

    it('F#maj7 is foreign', () => {
      expect(explainNonDiatonic('F#maj7', 'C:major')).toBe('foreign');
    });
  });

  describe('analyseProgression', () => {
    it('C-F-G-Am returns C major as top candidate', () => {
      const result = analyseProgression(['C', 'F', 'G', 'Am']);
      expect(result.activeKey).toBe('C:major');
      expect(result.candidates[0].key).toBe('C:major');
      expect(result.candidates[0].score).toBe(1);
    });

    it('empty progression returns empty analyses', () => {
      const result = analyseProgression([]);
      expect(result.analyses).toEqual([]);
      expect(result.candidates).toEqual([]);
      expect(result.activeKey).toBeNull();
    });

    it('D7 shows secondary dominant label', () => {
      const result = analyseProgression(['D7']);
      expect(result.analyses[0].status).toBe('non-diatonic');
      expect(result.analyses[0].label).toContain('secondary dominant');
    });
  });
});
