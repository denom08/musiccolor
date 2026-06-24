/**
 * ChordProgressionInput — Text entry for chord symbols.
 *
 * Accepts a chord symbol, validates it via domain validateChord,
 * and manages the progression list via useMusicColorState actions.
 */

import { useState, useRef } from 'react';
import { validateChord } from '../domain/progression';

interface ChordProgressionInputProps {
  progression: string[];
  onAddChord: (chord: string) => void;
  onRemoveChord: (index: number) => void;
  onClear: () => void;
}

export function ChordProgressionInput({
  progression,
  onAddChord,
  onRemoveChord,
  onClear,
}: ChordProgressionInputProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const { valid, error: validationError } = validateChord(trimmed);
    if (!valid) {
      setError(validationError ?? 'Chord no reconocido');
      inputRef.current?.focus();
      return;
    }

    onAddChord(trimmed);
    setInput('');
    setError(null);
    inputRef.current?.focus();
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    setInput(e.target.value);
    if (error) setError(null);
  }

  function handleClear() {
    setInput('');
    setError(null);
    onClear();
  }

  return (
    <div className="panel space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">
          Progresión
        </h2>
        {progression.length > 0 && (
          <button
            onClick={handleClear}
            className="text-xs px-2.5 py-1 rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors border border-gray-200"
            type="button"
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Chord pills */}
      {progression.length > 0 && (
        <div className="flex flex-wrap gap-2 min-h-[2rem]">
          {progression.map((chord, i) => (
            <span
              key={`${chord}-${i}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm font-medium border border-indigo-200 group"
            >
              {chord}
              <button
                onClick={() => onRemoveChord(i)}
                className="ml-0.5 w-4 h-4 rounded-full bg-indigo-200 text-indigo-700 hover:bg-indigo-300 flex items-center justify-center text-xs leading-none transition-colors"
                aria-label={`Eliminar ${chord}`}
                type="button"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Ej: Am, D7, G, Cmaj7…"
            className={`w-full px-3 py-2 rounded-xl border text-sm text-gray-800 placeholder-gray-400 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-colors ${
              error
                ? 'border-rose-400 bg-rose-50 focus:ring-rose-300'
                : 'border-gray-200 focus:border-indigo-300'
            }`}
            aria-label="Añadir acorde"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'chord-error' : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          {error && (
            <p id="chord-error" className="mt-1 text-xs text-rose-500" role="alert">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          aria-label="Añadir"
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 active:bg-indigo-800 transition-colors shadow-sm"
        >
          +
        </button>
      </form>

      {progression.length === 0 && !error && (
        <p className="text-xs text-gray-400 text-center py-1">
          Escribe un acorde y presiona + para añadirlo
        </p>
      )}
    </div>
  );
}
