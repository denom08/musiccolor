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

  it('renders accidentals labels in the outer ring with shared 6#/6b bottom', () => {
    const { container } = render(<CircleOfFifths {...defaultProps} />);
    // The accidentals ring shows sharps on the right, flats on the left,
    // and both 6# / 6b in the shared bottom position.
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('0');
    expect(texts).toContain('1#');
    expect(texts).toContain('6#');
    expect(texts).toContain('6b');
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
    // When a segment is selected, its stroke should be black (#111827)
    const paths = container.querySelectorAll('path[stroke="#111827"]');
    expect(paths.length).toBeGreaterThan(0);
  });


  it('renames diminished diatonic chords when trama is active', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="american"
        selectedKey="C:major"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('Bdim');
    expect(texts).not.toContain('Bm');
  });

  it('shows the Spanish major leading-tone as a diminished fifth in the trama', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="spanish"
        selectedKey="C:major"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('Si 5 dim');
    expect(texts).not.toContain('Sidim');
  });

  it('renames the D major leading-tone chord to C#dim', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="american"
        selectedKey="D:major"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('C#dim');
    expect(texts).not.toContain('C#m');
  });


  it('keeps C# major diminished label on B#dim instead of wrapping to Adim', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="american"
        selectedKey="C#:major"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('B#dim');
    expect(texts).not.toContain('Adim');
  });


  it('uses Spanish diminished labels for theoretical sharp roots', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="spanish"
        selectedKey="C#:major"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('Do 5 dim');
    expect(texts).not.toContain('B#dim');
  });

  it('keeps A# minor overlay aligned on the sharp-side minor sector', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        notation="spanish"
        selectedKey="A#:minor"
        showDiatonicOverlay={true}
      />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(texts).toContain('Do 5 dim');
    expect(texts).toContain('Do#');
  });

  it('renders one overlay sector per diatonic chord', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} showDiatonicOverlay={true} />,
    );
    const overlay = container.querySelector('[aria-label="Diatonic overlay"]');
    expect(overlay).toBeInTheDocument();
    expect(overlay!.querySelectorAll('path')).toHaveLength(7);
    expect(overlay!.querySelectorAll('text')).toHaveLength(14);
  });

  it('stacks each tonal chord name above its degree inside the same sector', () => {
    const { container } = render(
      <CircleOfFifths
        {...defaultProps}
        selectedKey="F#:minor"
        showDiatonicOverlay={true}
      />,
    );

    const overlay = container.querySelector('[aria-label="Diatonic overlay"]');
    const groups = Array.from(overlay!.querySelectorAll('g'));
    expect(groups).toHaveLength(7);

    for (const group of groups) {
      const [chordLabel, degreeLabel] = Array.from(group.querySelectorAll('text'));
      expect(chordLabel).toBeInTheDocument();
      expect(degreeLabel).toBeInTheDocument();
      expect(chordLabel.getAttribute('x')).toBe(degreeLabel.getAttribute('x'));
      expect(Number(chordLabel.getAttribute('y'))).toBeLessThan(Number(degreeLabel.getAttribute('y')));
    }

    const overlayTexts = Array.from(overlay!.querySelectorAll('text')).map(t => t.textContent ?? '');
    expect(overlayTexts).toContain('Sol# 5 dim');
    expect(overlayTexts.some(text => text.startsWith('ii'))).toBe(true);
  });

  it('keeps tonal degree labels from overlapping lateral chord names across the circle', () => {
    const selectedKeys = [
      'C:major', 'G:major', 'D:major', 'A:major', 'E:major', 'B:major',
      'F#:major', 'C#:major', 'G#:major', 'D#:major', 'A#:major', 'F:major',
      'A:minor', 'E:minor', 'B:minor', 'F#:minor', 'C#:minor', 'G#:minor',
      'D#:minor', 'A#:minor', 'E#:minor', 'B#:minor', 'F##:minor', 'D:minor',
    ] as const;

    for (const selectedKey of selectedKeys) {
      const { container, unmount } = render(
        <CircleOfFifths
          {...defaultProps}
          selectedKey={selectedKey}
          showDiatonicOverlay={true}
        />,
      );

      const chordBoxes = getSvgTextBoxes(container, 'option');
      const degreeBoxes = getSvgTextBoxes(container, 'Diatonic overlay');
      const overlaps = degreeBoxes.flatMap(degree =>
        chordBoxes
          .filter(chord => boxesOverlap(degree, chord))
          .map(chord => `${degree.text}/${chord.text}`),
      );

      expect(overlaps, `${selectedKey} overlaps: ${overlaps.join(', ')}`).toEqual([]);
      unmount();
    }
  });
});

interface SvgTextBox {
  text: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function getSvgTextBoxes(container: HTMLElement, groupLabel: string): SvgTextBox[] {
  return Array.from(container.querySelectorAll('text'))
    .filter(text => (
      text.closest('g[aria-label]')?.getAttribute('aria-label') === groupLabel ||
      text.closest('g[role]')?.getAttribute('role') === groupLabel
    ))
    .map(text => {
      const fontSize = Number(text.getAttribute('font-size') ?? '2.8');
      const x = Number(text.getAttribute('x'));
      const y = Number(text.getAttribute('y'));
      const width = (text.textContent ?? '').length * fontSize * 0.62;
      const height = fontSize;

      return {
        text: text.textContent ?? '',
        left: x - width / 2,
        right: x + width / 2,
        top: y - height / 2,
        bottom: y + height / 2,
      };
    });
}

function boxesOverlap(a: SvgTextBox, b: SvgTextBox): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}
