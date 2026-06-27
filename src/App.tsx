/**
 * HarmonicLink - focused practical theory workspace.
 *
 * The main screen now keeps one honest flow: explore the circle, read the
 * selected key context, analyze a real progression, then adjust only the
 * visualization controls that work.
 */

import { AnalysisPanel } from './components/AnalysisPanel';
import { ChordProgressionInput } from './components/ChordProgressionInput';
import { CircleOfFifths } from './components/CircleOfFifths';
import { ControlsPanel } from './components/ControlsPanel';
import { KeyDetailPanel } from './components/KeyDetailPanel';
import { getKeyData } from './domain/keys';
import { formatPitch } from './domain/notes';
import { useMusicColorState } from './hooks/useMusicColorState';
import type { KeyId, Notation } from './types';

function App() {
  const {
    selectedKey,
    notation,
    showEnharmonics,
    showDiatonicOverlay,
    progression,
    selectKey,
    setNotation,
    toggleEnharmonics,
    toggleDiatonicOverlay,
    addChord,
    removeChord,
    clearProgression,
  } = useMusicColorState();

  return (
    <div className="min-h-screen bg-[#07101f] text-slate-100">
      <header className="flex min-h-20 items-center justify-between border-b border-white/10 bg-[#0b1324] px-5 shadow-2xl shadow-black/20 sm:px-8">
        <div>
          <p className="text-2xl font-black tracking-tight text-blue-100 sm:text-3xl">HarmonicLink</p>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-blue-300/70">
            teoría práctica
          </p>
        </div>

        <div className="hidden rounded-full border border-amber-300/30 bg-amber-300/10 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-amber-200 sm:block">
          Círculo activo
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-5rem)] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px]">
        <main className="flex min-w-0 flex-col items-center gap-8 bg-[#07101f] px-4 py-8 sm:px-8">
          <section className="w-full max-w-4xl text-center">
            <p className="text-xs font-black uppercase tracking-[0.32em] text-amber-300">Círculo</p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Círculo de quintas
            </h1>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-slate-400">
              Elegí una tonalidad para ver sus acordes relativos, su trama tonal
              y las funciones que organizan la armonía.
            </p>
          </section>

          <section
            aria-label="Círculo de quintas"
            className="w-full max-w-[780px]"
          >
            <CircleOfFifths
              selectedKey={selectedKey}
              notation={notation}
              showEnharmonics={showEnharmonics}
              showDiatonicOverlay={showDiatonicOverlay}
              onSelectKey={selectKey}
            />
          </section>

          <div className="w-full max-w-5xl lg:hidden">
            <MobileKeySummary selectedKey={selectedKey} notation={notation} />
          </div>

          <section className="w-full max-w-5xl rounded-3xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl shadow-black/10 sm:p-5" aria-label="Analizar progresión">
            <div className="mb-5">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-amber-300">
                Analizar progresión
              </p>
              <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
                Probá una secuencia real de acordes
              </h2>
              <p className="mt-2 max-w-2xl text-sm font-semibold leading-6 text-slate-400">
                Escribí acordes como C, F, G o Am para comprobar si pertenecen
                a la tonalidad seleccionada y qué función cumplen.
              </p>
            </div>

            <div className="grid gap-4 xl:grid-cols-[minmax(280px,360px)_minmax(0,1fr)]">
              <ChordProgressionInput
                progression={progression}
                onAddChord={addChord}
                onRemoveChord={removeChord}
                onClear={clearProgression}
              />
              <AnalysisPanel
                progression={progression}
                activeKey={selectedKey}
                notation={notation}
              />
            </div>
          </section>
        </main>

        <aside className="border-t border-white/10 bg-[#0f1829] px-5 py-7 lg:border-l lg:border-t-0 lg:px-6">
          <div className="mb-6 hidden border-b border-white/10 pb-6 lg:block">
            <p className="text-xs font-black uppercase tracking-[0.24em] text-blue-200">
              Tonalidad seleccionada
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-100">
              Entendé lo que estás viendo
            </h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-400">
              El círculo no es decoración: cada selección debe devolverte una
              lectura musical concreta.
            </p>
          </div>

          <div className="space-y-6">
            <div className="hidden lg:block">
              <KeyDetailPanel selectedKey={selectedKey} notation={notation} />
            </div>
            <ControlsPanel
              notation={notation}
              showEnharmonics={showEnharmonics}
              showDiatonicOverlay={showDiatonicOverlay}
              onNotationChange={setNotation}
              onToggleEnharmonics={toggleEnharmonics}
              onToggleDiatonicOverlay={toggleDiatonicOverlay}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}

function MobileKeySummary({ selectedKey, notation }: { selectedKey: KeyId; notation: Notation }) {
  const keyData = getKeyData(selectedKey);
  const modeLabel = keyData.mode === 'major'
    ? (notation === 'spanish' ? 'Mayor' : 'Major')
    : (notation === 'spanish' ? 'Menor' : 'Minor');
  const keyLabel = `${formatPitch(keyData.root, notation)} ${modeLabel}`;
  const chords = keyData.diatonicChords.map(({ chord }) => formatChord(chord, notation));

  return (
    <section className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/10" aria-label="Resumen de tonalidad">
      <p className="text-xs font-black uppercase tracking-[0.22em] text-amber-300">
        Ahora estás en
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black tracking-tight text-white">{keyLabel}</h2>
        <span className="rounded-full border border-blue-300/40 bg-blue-300/10 px-3 py-1 text-xs font-black text-blue-200">
          {keyData.mode === 'major' ? 'Modo mayor' : 'Modo menor'}
        </span>
      </div>
      <p className="mt-3 text-sm font-semibold leading-6 text-slate-400">
        Estos son los acordes diatónicos que la app usa para comparar tu progresión.
      </p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Acordes diatónicos móviles">
        {chords.map((chord) => (
          <span key={chord} className="rounded-full border border-white/10 bg-slate-950/40 px-3 py-1 text-sm font-bold text-blue-100">
            {chord}
          </span>
        ))}
      </div>
    </section>
  );
}

function formatChord(chord: string, notation: Notation): string {
  const match = chord.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chord;
  const [, root, suffix] = match;
  if (notation === 'spanish' && suffix === 'dim') {
    return `${formatPitch(root, notation)} 5 dim`;
  }

  return `${formatPitch(root, notation)}${suffix}`;
}

export default App;
