/**
 * KeyDetailPanel — selected key learning summary.
 *
 * Shows the selected key, its diatonic chords, roman numerals and tonal
 * function markers in the same dark visual language as the main shell.
 */

import { getKeyData } from '../domain/keys';
import { formatPitch } from '../domain/notes';
import { FunctionIcon } from './FunctionIcon';
import type { KeyId, Notation, TonalFunction } from '../types';

interface KeyDetailPanelProps {
  selectedKey: KeyId;
  notation: Notation;
}

const FUNCTION_CONFIG: Record<TonalFunction, { label: string; color: string }> = {
  T: { label: 'Tónica', color: 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' },
  S: { label: 'Subdominante', color: 'border-amber-300/40 bg-amber-300/10 text-amber-200' },
  D: { label: 'Dominante', color: 'border-rose-300/40 bg-rose-300/10 text-rose-200' },
  SD: { label: 'Subdominante', color: 'border-orange-300/40 bg-orange-300/10 text-orange-200' },
};

function formatRoot(root: string, notation: Notation): string {
  return formatPitch(root, notation);
}

export function KeyDetailPanel({ selectedKey, notation }: KeyDetailPanelProps) {
  const keyData = getKeyData(selectedKey);
  const { mode } = keyData;

  const modeLabel = mode === 'major'
    ? (notation === 'spanish' ? 'Mayor' : 'Major')
    : (notation === 'spanish' ? 'Menor' : 'Minor');
  const keyLabel = `${formatPitch(keyData.root, notation)} ${modeLabel}`;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/10" aria-label="Detalle de tonalidad">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-300">
            Ahora estás en
          </p>
          <h3 className="mt-1 text-2xl font-black tracking-tight text-white">{keyLabel}</h3>
        </div>
        <span className={`shrink-0 rounded-full border px-3 py-1 text-xs font-black ${
          mode === 'major'
            ? 'border-blue-300/40 bg-blue-300/10 text-blue-200'
            : 'border-purple-300/40 bg-purple-300/10 text-purple-200'
        }`}>
          {mode === 'major' ? 'Modo mayor' : 'Modo menor'}
        </span>
      </div>

      <div className="mt-5">
        <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
          Acordes diatónicos
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
          {keyData.diatonicChords.map(({ numeral, chord, function: fn }) => {
            const config = FUNCTION_CONFIG[fn];
            return (
              <ChordCard
                key={numeral}
                numeral={numeral}
                chord={formatChord(chord, notation)}
                function={fn}
                functionLabel={config.label}
                functionColor={config.color}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <p className="mb-3 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
          Funciones
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {([
            { fn: 'T' as const, config: FUNCTION_CONFIG.T },
            { fn: 'SD' as const, config: FUNCTION_CONFIG.SD },
            { fn: 'D' as const, config: FUNCTION_CONFIG.D },
          ]).map(({ fn, config }) => (
            <span
              key={fn}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-bold ${config.color}`}
            >
              <FunctionIcon function={fn} size="sm" />
              {config.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

interface ChordCardProps {
  numeral: string;
  chord: string;
  function: TonalFunction;
  functionLabel: string;
  functionColor: string;
}

function ChordCard({
  numeral,
  chord,
  function: fn,
  functionLabel,
  functionColor,
}: ChordCardProps) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 bg-slate-950/30 p-3 text-center transition-colors hover:border-white/20">
      <span className="text-base font-black text-slate-100">{numeral}</span>
      <span className="text-sm font-bold text-blue-100">{chord}</span>
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs font-bold ${functionColor}`}
        title={functionLabel}
      >
        <FunctionIcon function={fn} size="sm" />
      </span>
    </div>
  );
}

function formatChord(chord: string, notation: Notation): string {
  const match = chord.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chord;
  const [, root, suffix] = match;
  if (notation === 'spanish' && suffix === 'dim') {
    return `${formatRoot(root, notation)} 5 dim`;
  }

  return `${formatRoot(root, notation)}${suffix}`;
}
