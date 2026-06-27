/**
 * ControlsPanel component tests.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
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
    expect(screen.getByText('Español')).toBeInTheDocument();
  });

  it('renders enharmonic layer toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Enarmonía')).toBeInTheDocument();
  });

  it('renders diatonic overlay layer toggle', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.getByText('Trama tonal')).toBeInTheDocument();
  });

  it('does not render disabled future controls', () => {
    render(<ControlsPanel {...defaultProps} />);
    expect(screen.queryByText('Tonal Mesh')).not.toBeInTheDocument();
    expect(screen.queryByText('Armadura')).not.toBeInTheDocument();
  });

  it('calls onNotationChange when Americana is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('Americana'));
    expect(onNotationChange).toHaveBeenCalledWith('american');
  });

  it('calls onNotationChange when Español is clicked', async () => {
    const user = userEvent.setup();
    const onNotationChange = vi.fn();
    render(<ControlsPanel {...defaultProps} onNotationChange={onNotationChange} />);
    await user.click(screen.getByText('Español'));
    expect(onNotationChange).toHaveBeenCalledWith('spanish');
  });

  it('calls onToggleEnharmonics when Enarmonía is clicked', async () => {
    const user = userEvent.setup();
    const onToggleEnharmonics = vi.fn();
    render(<ControlsPanel {...defaultProps} onToggleEnharmonics={onToggleEnharmonics} />);
    await user.click(screen.getByText('Enarmonía'));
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
