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
    showScaleDegrees: false,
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

  it('renders scale-degree Roman numerals when showScaleDegrees=true', () => {
    const { container } = render(
      <CircleOfFifths {...defaultProps} showScaleDegrees={true} />,
    );
    const texts = Array.from(container.querySelectorAll('text')).map(t => t.textContent ?? '');
    // Major scale numerals I, IV, V appear for all keys
    expect(texts.some(t => t === 'I')).toBe(true);
    expect(texts.some(t => t === 'IV')).toBe(true);
    expect(texts.some(t => t === 'V')).toBe(true);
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
});
