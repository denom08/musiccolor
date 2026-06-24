/**
 * KeyDetailPanel — Shows diatonic chords, Roman numerals,
 * and Riemannian T/SD/D function markers for the selected key.
 */

import { getKeyData } from '../domain/keys';
import { formatPitch } from '../domain/notes';
import { FunctionIcon } from './FunctionIcon';
import type { KeyId, Notation, TonalFunction } from '../types';

interface KeyDetailPanelProps {
  selectedKey: KeyId;
  notation: Notation;
}

// Function label config — FunctionIcon provides the shape; color/style only
const FUNCTION_CONFIG: Record<TonalFunction, { label: string; color: string }> = {
  T:  { label: 'Tónica',     color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  S:  { label: 'Subdominante', color: 'bg-amber-100 text-amber-700 border-amber-300' },
  D:  { label: 'Dominante',  color: 'bg-rose-100 text-rose-700 border-rose-300' },
  SD: { label: 'Subdominante', color: 'bg-orange-100 text-orange-700 border-orange-300' },
};

function formatRoot(root: string, notation: Notation): string {
  return formatPitch(root, notation);
}

export function KeyDetailPanel({ selectedKey, notation }: KeyDetailPanelProps) {
  const keyData = getKeyData(selectedKey);
  const { mode } = keyData;

  const keyLabel =
    `${formatPitch(keyData.root, notation)} ${mode === 'major' ? (notation === 'spanish' ? 'Mayor' : 'Major') : (notation === 'spanish' ? 'Menor' : 'Minor')}`;

  return (
    <div className="panel space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">{keyLabel}</h2>
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
          mode === 'major'
            ? 'bg-blue-50 text-blue-600 border-blue-200'
            : 'bg-purple-50 text-purple-600 border-purple-200'
        }`}>
          {mode === 'major' ? 'Modo Mayor' : 'Modo Menor'}
        </span>
      </div>

      {/* Diatonic chord grid */}
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-2 font-medium">
          Acordes diatónicos
        </p>
        <div className="grid grid-cols-4 gap-2">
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

      {/* Function legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-gray-100">
        {([
          { fn: 'T' as const, config: FUNCTION_CONFIG.T },
          { fn: 'SD' as const, config: FUNCTION_CONFIG.SD },
          { fn: 'D' as const, config: FUNCTION_CONFIG.D },
        ]).map(({ fn, config }) => (
          <span
            key={fn}
            className={`inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full border font-medium ${config.color}`}
          >
            <FunctionIcon function={fn} size="sm" />
            {config.label}
          </span>
        ))}
      </div>
    </div>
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
    <div className="flex flex-col items-center gap-1 p-2 bg-gray-50 rounded-xl border border-gray-200 hover:border-gray-300 transition-colors">
      <span className="text-lg font-bold text-gray-700">{numeral}</span>
      <span className="text-sm font-semibold text-gray-800">{chord}</span>
      <span
        className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full border font-medium ${functionColor}`}
        title={functionLabel}
      >
        <FunctionIcon function={fn} size="sm" />
      </span>
    </div>
  );
}

function formatChord(chord: string, notation: Notation): string {
  // Chord symbols like "Am", "Cmaj7", "Bdim"
  // Root note may need Spanish conversion
  const match = chord.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chord;
  const [, root, suffix] = match;
  return `${formatRoot(root, notation)}${suffix}`;
}
