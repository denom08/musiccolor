/**
 * ControlsPanel component tests.
 *
 * Verifies:
 * - All three functional toggles render (notation, enharmonics, degrees)
 * - No disabled StubToggle placeholders remain
 * - Active toggles fire callbacks correctly
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ControlsPanel } from './ControlsPanel';

describe('ControlsPanel', () => {
  const defaultProps = {
    notation: 'spanish' as const,
    showEnharmonics: false,
    showDiatonicOverlay: false,
    onNotationChange: vi.fn(),
    onToggleEnharmonics: vi.fn(),
    onToggleDiatonicOverlay: vi.fn(),
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders notation toggle buttons', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('American')).toBeInTheDocument();
    expect(screen.getByText('Español')).toBeInTheDocument();
  });

  it('renders enharmonics toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Enharmonics')).toBeInTheDocument();
  });

  it('renders diatonic overlay toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Trama')).toBeInTheDocument();
  });

  it('does not render disabled StubToggle placeholders', () => {
    const { container } = render(<ControlsPanel {...defaultProps} />);
    const disabledButtons = container.querySelectorAll('button[disabled]');
    expect(disabledButtons).toHaveLength(0);
  });

  it('calls onNotationChange when American is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('American'));
    expect(onNotationChange).toHaveBeenCalledWith('american');
  });

  it('calls onNotationChange when Español is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('Español'));
    expect(onNotationChange).toHaveBeenCalledWith('spanish');
  });

  it('calls onToggleEnharmonics when Enharmonics is clicked', async () => {
    const user = userEvent.setup();
    const onToggleEnharmonics = vi.fn();
    render(<ControlsPanel {...defaultProps} onToggleEnharmonics={onToggleEnharmonics} />);
    await user.click(screen.getByText('Enharmonics'));
    expect(onToggleEnharmonics).toHaveBeenCalledTimes(1);
  });

  it('calls onToggleDiatonicOverlay when Trama is clicked', async () => {
    const user = userEvent.setup();
    const onToggleDiatonicOverlay = vi.fn();
    render(<ControlsPanel {...defaultProps} onToggleDiatonicOverlay={onToggleDiatonicOverlay} />);
    await user.click(screen.getByText('Trama'));
    expect(onToggleDiatonicOverlay).toHaveBeenCalledTimes(1);
  });
});
