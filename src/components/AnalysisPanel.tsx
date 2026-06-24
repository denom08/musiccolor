/**
 * AnalysisPanel — Displays chord progression analysis.
 *
 * Shows:
 * - Top-3 key candidates ranked by diatonic match score
 * - Per-chord roman numerals, diatonic status, and tonal function
 * - Non-diatonic explanation labels (secondary dominant, borrowed, foreign)
 */

import { useMemo } from 'react';
import { analyseProgression } from '../domain/progression';
import { formatPitch } from '../domain/notes';
import { getKeyData } from '../domain/keys';
import { FunctionIcon } from './FunctionIcon';
import type { ChordAnalysis, KeyCandidate, KeyId, Notation } from '../types';

interface AnalysisPanelProps {
  progression: string[];
  activeKey: KeyId | null;
  notation: Notation;
}

// Function badge config — color only; FunctionIcon provides the shape
const FUNCTION_STYLES: Record<string, { color: string }> = {
  T:  { color: 'bg-emerald-100 text-emerald-700 border-emerald-300' },
  S:  { color: 'bg-amber-100 text-amber-700 border-amber-300' },
  D:  { color: 'bg-rose-100 text-rose-700 border-rose-300' },
  SD: { color: 'bg-orange-100 text-orange-700 border-orange-300' },
};

const STATUS_LABEL: Record<string, { text: string; color: string }> = {
  diatonic:     { text: 'diatónico',     color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  'non-diatonic': { text: 'no diatónico', color: 'bg-amber-50 text-amber-600 border-amber-200' },
};

function keyLabel(keyId: KeyId, notation: Notation): string {
  const [root, mode] = keyId.split(':');
  const modeLabel = mode === 'major'
    ? (notation === 'spanish' ? 'Mayor' : 'Major')
    : (notation === 'spanish' ? 'Menor' : 'Minor');
  return `${formatPitch(root, notation)} ${modeLabel}`;
}

function CandidateCard({ candidate, notation, isTop }: { candidate: KeyCandidate; notation: Notation; isTop: boolean }) {
  const pct = Math.round(candidate.score * 100);
  return (
    <div className={`flex flex-col gap-1 px-3 py-2 rounded-xl border text-xs ${isTop ? 'bg-indigo-50 border-indigo-200' : 'bg-gray-50 border-gray-200'}`}>
      <span className={`font-semibold ${isTop ? 'text-indigo-700' : 'text-gray-700'}`}>
        {keyLabel(candidate.key, notation)}
      </span>
      <div className="flex items-center gap-1.5">
        <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${pct === 100 ? 'bg-emerald-400' : pct >= 50 ? 'bg-amber-400' : 'bg-gray-400'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="text-gray-500 font-medium tabular-nums">{pct}%</span>
      </div>
      <span className="text-gray-400">
        {candidate.matched}/{candidate.total} acordes
      </span>
    </div>
  );
}

function ChordRow({ analysis, notation }: { analysis: ChordAnalysis; notation: Notation }) {
  const fn = analysis.function;
  const fnStyle = fn ? FUNCTION_STYLES[fn] : null;
  const statusStyle = STATUS_LABEL[analysis.status] ?? STATUS_LABEL['non-diatonic'];

  return (
    <div className="flex items-start gap-2 py-2 border-b border-gray-100 last:border-0">
      {/* Chord symbol */}
      <span className="w-16 text-sm font-bold text-gray-800 pt-0.5 shrink-0">
        {analysis.chord}
      </span>

      {/* Roman numeral */}
      {analysis.roman && (
        <span className="w-10 text-sm font-semibold text-indigo-600 pt-0.5 shrink-0">
          {analysis.roman}
        </span>
      )}
      {!analysis.roman && (
        <span className="w-10 text-xs text-gray-400 pt-0.5 shrink-0">—</span>
      )}

      {/* Status badge */}
      <span className={`text-xs px-1.5 py-0.5 rounded-full border font-medium shrink-0 ${statusStyle.color} ${statusStyle.text ? '' : ''}`}>
        {statusStyle.text}
      </span>

      {/* Tonal function */}
      {fnStyle && fn && (
        <span
          className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full border font-semibold shrink-0 ${fnStyle.color}`}
          title={fn === 'T' ? 'Tónica' : fn === 'S' ? 'Subdominante' : fn === 'SD' ? 'Subdominante' : 'Dominante'}
        >
          <FunctionIcon function={fn} size="sm" />
        </span>
      )}

      {/* Non-diatonic explanation */}
      {analysis.label && (
        <span className="text-xs text-gray-500 italic leading-tight">
          {analysis.label}
        </span>
      )}
    </div>
  );
}

export function AnalysisPanel({ progression, activeKey, notation }: AnalysisPanelProps) {
  const { analyses, candidates } = useMemo(
    () => analyseProgression(progression, activeKey ?? undefined),
    [progression, activeKey],
  );

  if (progression.length === 0) {
    return (
      <div className="panel">
        <h2 className="text-base font-semibold text-gray-800 mb-3">
          Análisis
        </h2>
        <p className="text-sm text-gray-400 text-center py-4">
          Añade acordes para ver el análisis
        </p>
      </div>
    );
  }

  const topCandidate = candidates[0];

  return (
    <div className="panel space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-gray-800">
          Análisis
        </h2>
        {topCandidate && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200 font-medium">
            {keyLabel(topCandidate.key, notation)}
          </span>
        )}
      </div>

      {/* Key candidates */}
      {candidates.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-wide mb-2 font-medium">
            Tonalidades candidatas
          </p>
          <div className="flex flex-col gap-1.5">
            {candidates.map((c) => (
              <CandidateCard key={c.key} candidate={c} notation={notation} isTop={c === topCandidate} />
            ))}
          </div>
        </div>
      )}

      {/* Per-chord breakdown */}
      <div>
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1 font-medium">
          Desglose por acorde
        </p>
        <div className="divide-y divide-gray-100">
          {analyses.map((a) => (
            <ChordRow key={a.chord + a.chord} analysis={a} notation={notation} />
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 border-t border-gray-100">
        {([
          { fn: 'T' as const, label: 'Tónica' },
          { fn: 'SD' as const, label: 'Subdominante' },
          { fn: 'D' as const, label: 'Dominante' },
        ]).map(({ fn, label }) => (
          <span key={fn} className="inline-flex items-center gap-1.5 text-xs text-gray-600">
            <FunctionIcon function={fn} size="sm" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
