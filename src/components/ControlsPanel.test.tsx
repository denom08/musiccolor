/**
 * ControlsPanel component tests.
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
    expect(screen.getByText('Americana')).toBeInTheDocument();
    expect(screen.getByText('Espanol')).toBeInTheDocument();
  });

  it('renders enharmonic layer toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Enarmonia')).toBeInTheDocument();
  });

  it('renders diatonic overlay layer toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Trama tonal')).toBeInTheDocument();
  });

  it('renders armadura as a disabled always-on layer for now', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Armadura')).toBeInTheDocument();
    expect(screen.getByText('Armadura').closest('button')).toBeDisabled();
  });

  it('calls onNotationChange when Americana is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('Americana'));
    expect(onNotationChange).toHaveBeenCalledWith('american');
  });

  it('calls onNotationChange when Espanol is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('Espanol'));
    expect(onNotationChange).toHaveBeenCalledWith('spanish');
  });

  it('calls onToggleEnharmonics when Enarmonia is clicked', async () => {
    const user = userEvent.setup();
    const onToggleEnharmonics = vi.fn();
    render(<ControlsPanel {...defaultProps} onToggleEnharmonics={onToggleEnharmonics} />);
    await user.click(screen.getByText('Enarmonia'));
    expect(onToggleEnharmonics).toHaveBeenCalledTimes(1);
  });

  it('calls onToggleDiatonicOverlay when Trama tonal is clicked', async () => {
    const user = userEvent.setup();
    const onToggleDiatonicOverlay = vi.fn();
    render(<ControlsPanel {...defaultProps} onToggleDiatonicOverlay={onToggleDiatonicOverlay} />);
    await user.click(screen.getByText('Trama tonal'));
    expect(onToggleDiatonicOverlay).toHaveBeenCalledTimes(1);
  });
});
