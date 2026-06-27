/**
 * AnalysisPanel — displays chord progression analysis.
 *
 * Shows key candidates, per-chord roman numerals, diatonic status and tonal
 * function markers for the current progression.
 */

import { useMemo } from 'react';
import { analyseProgression } from '../domain/progression';
import { formatPitch } from '../domain/notes';
import { FunctionIcon } from './FunctionIcon';
import type { ChordAnalysis, KeyCandidate, KeyId, Notation } from '../types';

interface AnalysisPanelProps {
  progression: string[];
  activeKey: KeyId | null;
  notation: Notation;
}

const FUNCTION_STYLES: Record<string, { color: string }> = {
  T: { color: 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' },
  S: { color: 'border-amber-300/40 bg-amber-300/10 text-amber-200' },
  D: { color: 'border-rose-300/40 bg-rose-300/10 text-rose-200' },
  SD: { color: 'border-orange-300/40 bg-orange-300/10 text-orange-200' },
};

const STATUS_LABEL: Record<string, { text: string; color: string }> = {
  diatonic: { text: 'diatónico', color: 'border-emerald-300/40 bg-emerald-300/10 text-emerald-200' },
  'non-diatonic': { text: 'no diatónico', color: 'border-amber-300/40 bg-amber-300/10 text-amber-200' },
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
    <div className={`flex flex-col gap-1 rounded-xl border px-3 py-2 text-xs ${
      isTop ? 'border-blue-300/40 bg-blue-300/10' : 'border-white/10 bg-slate-950/30'
    }`}>
      <span className={isTop ? 'font-black text-blue-100' : 'font-bold text-slate-300'}>
        {keyLabel(candidate.key, notation)}
      </span>
      <div className="flex items-center gap-1.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full ${pct === 100 ? 'bg-emerald-300' : pct >= 50 ? 'bg-amber-300' : 'bg-slate-500'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="font-bold tabular-nums text-slate-400">{pct}%</span>
      </div>
      <span className="text-slate-500">
        {candidate.matched}/{candidate.total} acordes
      </span>
    </div>
  );
}

function ChordRow({ analysis }: { analysis: ChordAnalysis }) {
  const fn = analysis.function;
  const fnStyle = fn ? FUNCTION_STYLES[fn] : null;
  const statusStyle = STATUS_LABEL[analysis.status] ?? STATUS_LABEL['non-diatonic'];

  return (
    <div className="flex flex-wrap items-start gap-2 border-b border-white/10 py-2 last:border-0">
      <span className="w-16 shrink-0 pt-0.5 text-sm font-black text-slate-100">
        {analysis.chord}
      </span>

      {analysis.roman ? (
        <span className="w-10 shrink-0 pt-0.5 text-sm font-black text-blue-200">
          {analysis.roman}
        </span>
      ) : (
        <span className="w-10 shrink-0 pt-0.5 text-xs font-bold text-slate-500">—</span>
      )}

      <span className={`shrink-0 rounded-full border px-1.5 py-0.5 text-xs font-bold ${statusStyle.color}`}>
        {statusStyle.text}
      </span>

      {fnStyle && fn && (
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs font-bold ${fnStyle.color}`}
          title={fn === 'T' ? 'Tónica' : fn === 'S' ? 'Subdominante' : fn === 'SD' ? 'Subdominante' : 'Dominante'}
        >
          <FunctionIcon function={fn} size="sm" />
        </span>
      )}

      {analysis.label && (
        <span className="min-w-40 flex-1 text-xs italic leading-tight text-slate-400">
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
      <section className="rounded-2xl border border-white/10 bg-slate-950/30 p-4" aria-label="Análisis">
        <h3 className="text-base font-black text-slate-100">Análisis</h3>
        <p className="py-6 text-center text-sm font-semibold text-slate-500">
          Añadí acordes para ver el análisis.
        </p>
      </section>
    );
  }

  const topCandidate = candidates[0];

  return (
    <section className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/30 p-4" aria-label="Análisis">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-slate-100">Análisis</h3>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Comparado contra la tonalidad activa.
          </p>
        </div>
        {topCandidate && (
          <span className="shrink-0 rounded-full border border-blue-300/40 bg-blue-300/10 px-2 py-1 text-xs font-black text-blue-100">
            {keyLabel(topCandidate.key, notation)}
          </span>
        )}
      </div>

      {candidates.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-slate-500">
            Tonalidades candidatas
          </p>
          <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
            {candidates.map((c) => (
              <CandidateCard key={c.key} candidate={c} notation={notation} isTop={c === topCandidate} />
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-1 text-xs font-black uppercase tracking-[0.2em] text-slate-500">
          Desglose por acorde
        </p>
        <div>
          {analyses.map((a, index) => (
            <ChordRow key={`${a.chord}-${index}`} analysis={a} />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 pt-3">
        {([
          { fn: 'T' as const, label: 'Tónica' },
          { fn: 'SD' as const, label: 'Subdominante' },
          { fn: 'D' as const, label: 'Dominante' },
        ]).map(({ fn, label }) => (
          <span key={fn} className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
            <FunctionIcon function={fn} size="sm" />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}
