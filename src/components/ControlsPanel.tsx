/**
 * ControlsPanel - working visualization controls only.
 *
 * Future modules stay out of this panel until they are real interactions.
 */

import type { Notation } from '../types';

interface ControlsPanelProps {
  notation: Notation;
  showEnharmonics: boolean;
  showDiatonicOverlay: boolean;
  onNotationChange: (n: Notation) => void;
  onToggleEnharmonics: () => void;
  onToggleDiatonicOverlay: () => void;
}

export function ControlsPanel({
  notation,
  showEnharmonics,
  showDiatonicOverlay,
  onNotationChange,
  onToggleEnharmonics,
  onToggleDiatonicOverlay,
}: ControlsPanelProps) {
  return (
    <section className="space-y-5" aria-label="Controles de visualización">
      <div>
        <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-200">
          Controles
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-400">
          Ajustá solo las capas que hoy cambian la lectura del círculo.
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
        <p className="text-base font-black text-slate-200">Nombre de notas</p>
        <p className="mt-1 text-sm text-slate-400">
          Elegí si pensás en Do/Re/Mi o C/D/E.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <SegmentedButton
            label="Español"
            active={notation === 'spanish'}
            onClick={() => onNotationChange('spanish')}
          />
          <SegmentedButton
            label="Americana"
            active={notation === 'american'}
            onClick={() => onNotationChange('american')}
          />
        </div>
      </div>

      <div className="space-y-3" aria-label="Capas visuales">
        <LayerToggle
          label="Enarmonía"
          description="Muestra equivalencias como F# / Gb."
          active={showEnharmonics}
          onClick={onToggleEnharmonics}
        />
        <LayerToggle
          label="Trama tonal"
          description="Resalta los acordes diatónicos de la tonalidad."
          active={showDiatonicOverlay}
          onClick={onToggleDiatonicOverlay}
        />
      </div>
    </section>
  );
}

interface SegmentedButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

function SegmentedButton({ label, active, onClick }: SegmentedButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-3 text-xs font-black uppercase tracking-[0.16em] transition-colors ${
        active
          ? 'bg-blue-500 text-blue-950 shadow-sm'
          : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
      }`}
    >
      {label}
    </button>
  );
}

interface LayerToggleProps {
  label: string;
  description: string;
  active: boolean;
  onClick: () => void;
}

function LayerToggle({
  label,
  description,
  active,
  onClick,
}: LayerToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-left transition hover:-translate-y-0.5 hover:bg-white/[0.06]"
      aria-pressed={active}
    >
      <span>
        <span className="block text-base font-black text-slate-200">{label}</span>
        <span className="mt-1 block text-sm font-semibold leading-5 text-slate-400">
          {description}
        </span>
      </span>
      <span
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
          active ? 'bg-amber-400' : 'bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
            active ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}
