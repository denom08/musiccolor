/**
 * CircleOfFifths component tests.
 *
 * Verifies:
 * - SVG renders with listbox role
 * - Segment click calls onSelectKey with correct KeyId
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CircleOfFifths } from './CircleOfFifths';

describe('CircleOfFifths', () => {
  const defaultProps = {
    selectedKey: 'C:major' as const,
    notation: 'spanish' as const,
    showEnharmonics: false,
    showDiatonicOverlay: false,
    onSelectKey: vi.fn(),
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders SVG with listbox role', () => {
    render(<CircleOfFifths {...defaultProps} />);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('renders with aria-label', () => {
    render(<CircleOfFifths {...defaultProps} />);
    // SVG has the specific label; wrapper div has a different one
    expect(screen.getByLabelText(/seleccione una tonalidad/i)).toBeInTheDocument();
  });

  it('calls onSelectKey when a segment is clicked', async () => {
    const user = userEvent.setup();
    const onSelectKey = vi.fn();
    render(<CircleOfFifths {...defaultProps} onSelectKey={onSelectKey} />);

    const options = screen.getAllByRole('option');
    expect(options.length).toBeGreaterThan(0);

    await user.click(options[0]);
    expect(onSelectKey).toHaveBeenCalledTimes(1);
    expect(onSelectKey).toHaveBeenCalledWith('C:major');
  });

  it('renders diatonic overlay with degree labels when selected + toggle on', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} showDiatonicOverlay={true} />,
    );
    const overlayLabel = container.querySelector('[aria-label="Diatonic overlay"]');
    expect(overlayLabel).toBeInTheDocument();
    const texts = Array.from(overlayLabel!.querySelectorAll('text')).map(t => t.textContent ?? '');
    // C major overlay shows I ii iii IV V vi vii°
    expect(texts).toContain('I');
    expect(texts).toContain('V');
  });

  it('does not render diatonic overlay when showDiatonicOverlay=false', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} showDiatonicOverlay={false} />,
    );
    const overlayLabel = container.querySelector('[aria-label="Diatonic overlay"]');
    expect(overlayLabel).not.toBeInTheDocument();
  });

  it('renders 12 accidentals labels in the outer ring', () => {
    const { container } = render(<CircleOfFifths {...defaultProps} />);
    // The accidentals ring has 12 labels: 0, 1#-7#, 1b-4b
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('0');
    expect(texts).toContain('1#');
    expect(texts).toContain('1b');
  });

  it('shows enharmonic labels when showEnharmonics=true', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} showEnharmonics={true} />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    // Gb is the enharmonic of F#
    expect(texts.some(t => t.includes('b'))).toBe(true);
  });

  it('renders with Spanish notation (default)', () => {
    const { container } = render(<CircleOfFifths {...defaultProps} />);
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    // Should contain Spanish note names
    expect(texts.some(t => t === 'Do')).toBe(true);
    expect(texts.some(t => t === 'Sol')).toBe(true);
  });

  it('renders with American notation when notation=american', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} notation="american" />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    // Should contain American note names
    expect(texts.some(t => t === 'C')).toBe(true);
    expect(texts.some(t => t === 'G')).toBe(true);
  });

  it('selected key segment is highlighted via aria-selected', () => {
    render(<CircleOfFifths {...defaultProps} selectedKey="G:major" />);
    const options = screen.getAllByRole('option');
    // Options with aria-selected=true correspond to selected segments
    const selectedOptions = options.filter(o => o.getAttribute('aria-selected') === 'true');
    expect(selectedOptions.length).toBeGreaterThan(0);
  });

  it('renders with .circle-panel wrapper class', () => {
    const { container } = render(<CircleOfFifths {...defaultProps} />);
    // container.firstChild is the circle-panel div wrapper
    expect(container.firstChild).toHaveClass('circle-panel');
  });

  it('renders selected segment with stronger stroke', () => {
    const { container } = render(<CircleOfFifths {...defaultProps} selectedKey="D:major" />);
    // When a segment is selected, its stroke should be indigo (#4f46e5)
    const paths = container.querySelectorAll('path[stroke="#4f46e5"]');
    expect(paths.length).toBeGreaterThan(0);
  });

  it('C major overlay inner arc uses largeArcFlag=0 (not 1) to draw correct 150° arc', () => {
    // Regression: for wrap keys like C major, the inner arc was incorrectly using
    // largeArcFlag=1 which drew a 300° arc instead of the intended 150° arc.
    // The inner arc flags should be "0 0 0" (largeArc=0, sweep=0).
    const { container } = render(
      <CircleOfFifths {...defaultProps} showDiatonicOverlay={true} />,
    );
    const overlayPath = container.querySelector('[aria-label="Diatonic overlay"] path');
    expect(overlayPath).toBeInTheDocument();
    const d = overlayPath!.getAttribute('d') ?? '';

    // Extract all arc commands from the path
    const arcMatches = d.match(/A[\d.\s\-]+/g) ?? [];
    expect(arcMatches.length).toBe(2); // outer arc + inner arc

    // Second arc (inner) should be "A {R} {R} 0 0 0" — largeArcFlag=0, sweep=0
    const innerArc = arcMatches[1];
    expect(innerArc).toMatch(/^\s*A\s+[\d.]+\s+[\d.]+\s+0\s+0\s+0\s/);
  });
});
