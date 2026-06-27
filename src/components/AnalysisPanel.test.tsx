/**
 * AnalysisPanel component tests.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnalysisPanel } from './AnalysisPanel';

describe('AnalysisPanel', () => {
  const notation = 'spanish' as const;

  describe('Empty progression', () => {
    it('shows empty state message', () => {
      render(<AnalysisPanel progression={[]} activeKey={null} notation={notation} />);
      expect(screen.getByText(/añadí acordes para ver el análisis/i)).toBeInTheDocument();
    });
  });

  describe('Diatonic progression — C-F-G-Am in C major', () => {
    const progression = ['C', 'F', 'G', 'Am'];

    it('shows C major as top candidate', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      expect(screen.getAllByText(/do mayor/i).length).toBeGreaterThan(0);
    });

    it('shows C chord and roman analysis', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('C')).toBeInTheDocument();
      expect(screen.getByText('I')).toBeInTheDocument();
    });

    it('shows diatónico status label', () => {
      render(<AnalysisPanel progression={progression} activeKey="C:major" notation={notation} />);
      expect(screen.getAllByText('diatónico').length).toBeGreaterThan(0);
    });
  });

  describe('D7 — secondary dominant', () => {
    it('shows secondary dominant label', () => {
      render(<AnalysisPanel progression={['D7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText(/secondary dominant/i)).toBeInTheDocument();
    });

    it('shows non-diatónico status', () => {
      render(<AnalysisPanel progression={['D7']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('no diatónico')).toBeInTheDocument();
    });
  });

  describe('Ab — borrowed from parallel minor', () => {
    it('shows borrowed label', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText(/borrowed from parallel minor/i)).toBeInTheDocument();
    });

    it('shows non-diatónico status', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      expect(screen.getByText('no diatónico')).toBeInTheDocument();
    });
  });

  describe('F#maj7 — foreign chord', () => {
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
      expect(screen.getAllByText(/c major/i).length).toBeGreaterThan(0);
    });
  });

  describe('Key candidates', () => {
    it('shows C major at 100% when progression matches C major perfectly', () => {
      render(
        <AnalysisPanel progression={['C', 'F', 'G', 'Am']} activeKey="C:major" notation="american" />,
      );
      expect(screen.getAllByText(/c major/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText('100%').length).toBeGreaterThan(0);
    });

    it('shows percentage score for candidates', () => {
      render(<AnalysisPanel progression={['C', 'F', 'G', 'Am']} activeKey="C:major" notation={notation} />);
      const pctTexts = screen.getAllByText(/\d+%/);
      expect(pctTexts.length).toBeGreaterThan(0);
    });
  });

  describe('Tonal function badges', () => {
    it('shows T badge for tonic chords', () => {
      render(<AnalysisPanel progression={['C']} activeKey="C:major" notation={notation} />);
      const tIcons = screen.getAllByLabelText('Tónica');
      expect(tIcons.length).toBeGreaterThan(0);
    });

    it('shows D badge for dominant chord', () => {
      render(<AnalysisPanel progression={['G']} activeKey="C:major" notation={notation} />);
      const dIcons = screen.getAllByLabelText('Dominante');
      expect(dIcons.length).toBeGreaterThan(0);
    });

    it('shows tonic icon for tonic chord in minor key', () => {
      render(<AnalysisPanel progression={['Am']} activeKey="A:minor" notation={notation} />);
      const tonicIcons = screen.getAllByLabelText('Tónica');
      expect(tonicIcons.length).toBeGreaterThan(0);
    });

    it('non-diatonic chord shows no function icon in the chord row', () => {
      render(<AnalysisPanel progression={['Ab']} activeKey="C:major" notation={notation} />);
      const abRow = screen.getByText('Ab').closest('div[class*="border-b"]');
      const rowIcons = abRow?.querySelectorAll('svg[role="img"]');
      expect(rowIcons?.length ?? 0).toBe(0);
    });
  });
});
