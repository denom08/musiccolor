/**
 * ChordProgressionInput component tests.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChordProgressionInput } from './ChordProgressionInput';

describe('ChordProgressionInput', () => {
  const defaultProps = {
    progression: [] as string[],
    onAddChord: vi.fn(),
    onRemoveChord: vi.fn(),
    onClear: vi.fn(),
  };

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders an input and an add button', () => {
    render(<ChordProgressionInput {...defaultProps} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /añadir/i })).toBeInTheDocument();
  });

  it('shows placeholder text', () => {
    render(<ChordProgressionInput {...defaultProps} />);
    expect(screen.getByPlaceholderText(/ej: am, d7/i)).toBeInTheDocument();
  });

  it('explains the progression entry purpose', () => {
    render(<ChordProgressionInput {...defaultProps} />);
    expect(screen.getByText('Progresión')).toBeInTheDocument();
    expect(screen.getByText('Cargá acordes uno por uno.')).toBeInTheDocument();
  });

  it('calls onAddChord with the entered chord when valid', async () => {
    const user = userEvent.setup();
    const onAddChord = vi.fn();
    render(<ChordProgressionInput {...defaultProps} onAddChord={onAddChord} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'Am');
    await user.keyboard('{Enter}');

    expect(onAddChord).toHaveBeenCalledTimes(1);
    expect(onAddChord).toHaveBeenCalledWith('Am');
  });

  it('clears the input after adding a valid chord', async () => {
    const user = userEvent.setup();
    render(<ChordProgressionInput {...defaultProps} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'Am');
    await user.keyboard('{Enter}');

    expect(input).toHaveValue('');
  });

  it('shows an error and does not add chord for an invalid symbol', async () => {
    const user = userEvent.setup();
    const onAddChord = vi.fn();
    render(<ChordProgressionInput {...defaultProps} onAddChord={onAddChord} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'XYZ');
    await user.keyboard('{Enter}');

    expect(onAddChord).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(input).toHaveValue('XYZ');
  });

  it('adds G7 as a valid chord symbol', async () => {
    const user = userEvent.setup();
    const onAddChord = vi.fn();
    render(<ChordProgressionInput {...defaultProps} onAddChord={onAddChord} />);

    const input = screen.getByRole('textbox');
    await user.type(input, 'G7');
    await user.keyboard('{Enter}');

    expect(onAddChord).toHaveBeenCalledWith('G7');
  });

  it('does not call onAddChord for empty input submission', async () => {
    const user = userEvent.setup();
    const onAddChord = vi.fn();
    render(<ChordProgressionInput {...defaultProps} onAddChord={onAddChord} />);

    const input = screen.getByRole('textbox');
    await user.type(input, '   ');
    await user.keyboard('{Enter}');

    expect(onAddChord).not.toHaveBeenCalled();
  });

  it('displays a clear button when progression has chords', () => {
    const { rerender } = render(
      <ChordProgressionInput {...defaultProps} progression={['Am', 'Dm']} />,
    );
    expect(screen.getByRole('button', { name: /limpiar/i })).toBeInTheDocument();

    rerender(<ChordProgressionInput {...defaultProps} progression={[]} />);
    expect(screen.queryByRole('button', { name: /limpiar/i })).not.toBeInTheDocument();
  });

  it('calls onClear when clear button is clicked', async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(
      <ChordProgressionInput {...defaultProps} progression={['Am']} onClear={onClear} />,
    );

    await user.click(screen.getByRole('button', { name: /limpiar/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('displays chord pills for each chord in the progression', () => {
    render(
      <ChordProgressionInput
        {...defaultProps}
        progression={['Am', 'F', 'C', 'G']}
      />,
    );

    expect(screen.getByText('Am')).toBeInTheDocument();
    expect(screen.getByText('F')).toBeInTheDocument();
    expect(screen.getByText('C')).toBeInTheDocument();
    expect(screen.getByText('G')).toBeInTheDocument();
  });

  it('remove button on a chord pill calls onRemoveChord with correct index', async () => {
    const user = userEvent.setup();
    const onRemoveChord = vi.fn();
    render(
      <ChordProgressionInput
        {...defaultProps}
        progression={['Am', 'F']}
        onRemoveChord={onRemoveChord}
      />,
    );

    const removeButtons = screen.getAllByRole('button', { name: /eliminar/i });
    expect(removeButtons).toHaveLength(2);

    await user.click(removeButtons[0]);
    expect(onRemoveChord).toHaveBeenCalledWith(0);
  });

  it('clears the error when user starts typing again', async () => {
    const user = userEvent.setup();
    const onAddChord = vi.fn();
    render(<ChordProgressionInput {...defaultProps} onAddChord={onAddChord} />);

    const input = screen.getByRole('textbox');

    await user.type(input, 'BAD');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(input, 'A');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('has accessible aria-label on the text input', () => {
    render(<ChordProgressionInput {...defaultProps} />);
    expect(screen.getByLabelText(/añadir acorde/i)).toBeInTheDocument();
  });
});
