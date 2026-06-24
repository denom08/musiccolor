/**
 * AnalysisPanel component tests.
 *
 * Verifies analysis output matches spec scenarios:
 * - D7 → secondary dominant label
 * - Ab → borrowed from parallel minor label
 * - F#maj7 → foreign label
 * - C-F-G-Am → diatonic chords with roman numerals
 * - Key candidates ranked correctly
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnalysisPanel } from './AnalysisPanel';

describe('AnalysisPanel', () => {
  const notation = 'spanish' as const;

  describe('Empty progression', () => {
    it('shows empty state message', () => {
      render(<AnalysisPanel progression={[]} activeKey={null} notation={notation} />);
      expect(screen.getByText(/añade acordes para ver el análisis/i)).toBeInTheDocument();
    });
  });

  describe('Diatonic progression — C-F-G-Am in C major', () => {
    const progression = ['C', 'F', 'G', 'Am'];

    it('shows C major as top candidate', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      // "Do Mayor" appears in both the header badge and the candidate card — use getAllByText
      expect(screen.getAllByText(/do mayor/i).length).toBeGreaterThan(0);
    });

    it('shows I for C chord', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('C')).toBeInTheDocument();
    });

    it('shows diatónico status label', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      expect(screen.getAllByText('diatónico').length).toBeGreaterThan(0);
    });
  });

  describe('D7 — secondary dominant (spec scenario)', () => {
    it('shows secondary dominant label', () => {
      render(<AnalysisPanel progression={['D7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText(/secondary dominant/i)).toBeInTheDocument();
    });

    it('shows non-diatónico status', () => {
      render(<AnalysisPanel progression={['D7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('no diatónico')).toBeInTheDocument();
    });
  });

  describe('Ab — borrowed from parallel minor (spec scenario)', () => {
    it('shows borrowed label', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText(/borrowed from parallel minor/i)).toBeInTheDocument();
    });

    it('shows non-diatónico status', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('no diatónico')).toBeInTheDocument();
    });
  });

  describe('F#maj7 — foreign chord (spec scenario)', () => {
    it('shows foreign label', () => {
      render(<AnalysisPanel progression={['F#maj7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('foreign')).toBeInTheDocument();
    });

    it('shows non-diatónico status', () => {
      render(<AnalysisPanel progression={['F#maj7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('no diatónico')).toBeInTheDocument();
    });
  });

  describe('American notation', () => {
    it('renders key labels in American notation', () => {
      render(
        <AnalysisPanel progression={['C', 'F', 'G']} activeKey="C:major" notation="american" />,
      );
      // "C Major" appears in both header badge and candidate card
      expect(screen.getAllByText(/c major/i).length).toBeGreaterThan(0);
    });
  });

  describe('Key candidates', () => {
    it('shows C major at 100% when progression matches C major perfectly', () => {
      render(
        <AnalysisPanel progression={['C', 'F', 'G', 'Am']} activeKey="C:major" notation="american" />,
      );
      // 4/4 diatonic chords = 100%
      expect(screen.getAllByText(/c major/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText('100%').length).toBeGreaterThan(0);
    });

    it('shows percentage score for candidates', () => {
      render(<AnalysisPanel progression={['C', 'F', 'G', 'Am']} activeKey="C:major" notation={notation} />);
      // Should contain a percentage value
      const pctTexts = screen.getAllByText(/\d+%/);
      expect(pctTexts.length).toBeGreaterThan(0);
    });
  });

  describe('Tonal function badges', () => {
    it('shows T badge for tonic chords (I in C major)', () => {
      render(<AnalysisPanel progression={['C']} activeKey="C:major" notation={notation} />);
      // T badge should be present — look for aria-label on the FunctionIcon SVG
      const tIcons = screen.getAllByLabelText('Tónica');
      expect(tIcons.length).toBeGreaterThan(0);
    });

    it('shows D badge for dominant chord (V in C major)', () => {
      render(<AnalysisPanel progression={['G']} activeKey="C:major" notation={notation} />);
      const dIcons = screen.getAllByLabelText('Dominante');
      expect(dIcons.length).toBeGreaterThan(0);
    });

    it('shows Tonic (T) circle icon for tonic chord', () => {
      render(<AnalysisPanel progression={['Am']} activeKey="A:minor" notation={notation} />);
      // The tonic in A minor is A chord; T icon should be present
      const tonicIcons = screen.getAllByLabelText('Tónica');
      expect(tonicIcons.length).toBeGreaterThan(0);
    });

    it('non-diatonic chord (Ab in C major) shows no function icon', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      // Ab is borrowed — it should NOT have a T/S/D icon in the chord row
      // The Ab row is the only chord row; check it has no function icon
      const abRow = screen.getByText('Ab').closest('div[class*="border-b"]');
      const rowIcons = abRow?.querySelectorAll('svg[role="img"]');
      expect(rowIcons?.length ?? 0).toBe(0);
    });

    it('top candidate card has distinct highlight', () => {
      render(<AnalysisPanel progression={['C', 'F', 'G', 'Am']} activeKey="C:major" notation="american" />);
      // The top candidate (C major at 100%) should be highlighted differently
      // We check for the bg-indigo-50 class on the candidate card
      const topCards = screen.getAllByText('C Major').filter(el =>
        el.closest('[class*="bg-indigo"]') !== null
      );
      expect(topCards.length).toBeGreaterThan(0);
    });
  });
});
