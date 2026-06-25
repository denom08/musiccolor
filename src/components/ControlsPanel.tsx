/**
 * ControlsPanel - right-side visualization controls.
 *
 * This panel mirrors the platform direction: notation controls first, then
 * progressive overlays, with advanced harmonic tools presented as cards.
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
    <div className="space-y-7">
      <section className="space-y-4" aria-label="Nomenclatura">
        <SectionTitle icon="≡" label="Notation" />
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <p className="text-base font-black text-slate-200">Nombre de notas</p>
          <p className="mt-1 text-sm text-slate-400">
            Elige si pensas en Do/Re/Mi o C/D/E.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <SegmentedButton
              label="Espanol"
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
      </section>

      <section className="space-y-4" aria-label="Capas visuales">
        <SectionTitle icon="◉" label="Overlays" accent />
        <div className="space-y-3">
        <LayerToggle
          label="Enarmonia"
          description="Muestra equivalencias como F# / Gb."
          active={showEnharmonics}
          onClick={onToggleEnharmonics}
        />
        <LayerToggle
          label="Trama tonal"
          description="Resalta los acordes diatonicos de la tonalidad."
          active={showDiatonicOverlay}
          onClick={onToggleDiatonicOverlay}
        />
        <LayerToggle
          label="Armadura"
          description="Disponible siempre como contexto de tonalidad."
          active={true}
          disabled
          title="La armadura se muestra siempre en esta version."
        />
        </div>
      </section>

      <section className="rounded-2xl border border-amber-400/70 bg-amber-400/5 p-4 shadow-[0_0_0_1px_rgba(251,191,36,0.08)]">
        <p className="text-sm font-black uppercase tracking-[0.2em] text-amber-300">
          Tonal Mesh
        </p>
        <p className="mt-3 text-sm font-semibold leading-6 text-slate-300">
          Capa avanzada para visualizar relaciones geometricas entre acordes
          de la tonalidad seleccionada.
        </p>
        <button
          type="button"
          disabled
          className="mt-5 w-full cursor-not-allowed rounded-xl bg-slate-700/70 px-4 py-3 text-sm font-black text-slate-300"
        >
          Activate Mesh
        </button>
      </section>
      </div>
  );
}

interface SectionTitleProps {
  icon: string;
  label: string;
  accent?: boolean;
}

function SectionTitle({ icon, label, accent = false }: SectionTitleProps) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-black uppercase tracking-[0.22em] ${
        accent ? 'text-amber-300' : 'text-blue-200'
      }`}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </p>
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
  onClick?: () => void;
  disabled?: boolean;
  title?: string;
}

function LayerToggle({
  label,
  description,
  active,
  onClick,
  disabled = false,
  title,
}: LayerToggleProps) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      title={title}
      className={`flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-left transition ${
        disabled ? 'cursor-not-allowed opacity-60' : 'hover:-translate-y-0.5 hover:bg-white/[0.06]'
      }`}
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
