/**
 * ChordProgressionInput — text entry for chord symbols.
 *
 * Accepts a chord symbol, validates it via the domain layer and manages the
 * progression list through useMusicColorState actions.
 */

import { useRef, useState } from 'react';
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
      setError(validationError ?? 'Acorde no reconocido');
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
    <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4" aria-label="Entrada de progresión">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-slate-100">Progresión</h3>
          <p className="mt-1 text-xs font-semibold text-slate-400">
            Cargá acordes uno por uno.
          </p>
        </div>
        {progression.length > 0 && (
          <button
            onClick={handleClear}
            className="rounded-lg border border-white/10 bg-white/10 px-2.5 py-1 text-xs font-bold text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
            type="button"
          >
            Limpiar
          </button>
        )}
      </div>

      {progression.length > 0 && (
        <div className="mt-4 flex min-h-8 flex-wrap gap-2">
          {progression.map((chord, i) => (
            <span
              key={`${chord}-${i}`}
              className="inline-flex items-center gap-1 rounded-full border border-blue-300/30 bg-blue-300/10 px-2.5 py-1 text-sm font-bold text-blue-100"
            >
              {chord}
              <button
                onClick={() => onRemoveChord(i)}
                className="ml-0.5 grid h-5 w-5 place-items-center rounded-full bg-blue-100/15 text-xs leading-none text-blue-100 transition-colors hover:bg-blue-100/25"
                aria-label={`Eliminar ${chord}`}
                type="button"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <div className="flex-1">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            placeholder="Ej: Am, D7, G, Cmaj7..."
            className={`w-full rounded-xl border px-3 py-2 text-sm font-semibold text-slate-100 placeholder-slate-500 outline-none transition-colors focus:ring-2 ${
              error
                ? 'border-rose-400/70 bg-rose-950/30 focus:ring-rose-300/40'
                : 'border-white/10 bg-slate-950/50 focus:border-blue-300/60 focus:ring-blue-300/30'
            }`}
            aria-label="Añadir acorde"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'chord-error' : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          {error && (
            <p id="chord-error" className="mt-2 text-xs font-bold text-rose-300" role="alert">
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          aria-label="Añadir"
          className="rounded-xl bg-blue-500 px-4 py-2 text-sm font-black text-blue-950 shadow-sm transition-colors hover:bg-blue-400 active:bg-blue-600"
        >
          +
        </button>
      </form>

      {progression.length === 0 && !error && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500">
          Escribí un acorde y presioná + para añadirlo.
        </p>
      )}
    </section>
  );
}
