/**
 * MusicColor — MVP SPA
 *
 * PR 3: Chord progression input + analysis panel wired to state.
 * PR 2: Interactive circle of fifths + key detail panel.
 * PR 1: Project scaffold + domain layer.
 */

import { CircleOfFifths } from './components/CircleOfFifths';
import { ControlsPanel } from './components/ControlsPanel';
import { KeyDetailPanel } from './components/KeyDetailPanel';
import { ChordProgressionInput } from './components/ChordProgressionInput';
import { AnalysisPanel } from './components/AnalysisPanel';
import { useMusicColorState } from './hooks/useMusicColorState';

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 flex flex-col gap-4 p-4 pb-8">
      {/* Header */}
      <header className="text-center pt-2">
        <h1 className="text-2xl font-bold text-indigo-700 tracking-tight">
          MusicColor
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Círculo de quintas interactivo
        </p>
      </header>

      {/* Two-column desktop layout */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_320px] gap-4 items-start">
        {/* Left — dominant circle column */}
        <div className="flex flex-col gap-4">
          <section aria-label="Círculo de quintas">
            <CircleOfFifths
              selectedKey={selectedKey}
              notation={notation}
              showEnharmonics={showEnharmonics}
              showDiatonicOverlay={showDiatonicOverlay}
              onSelectKey={selectKey}
            />
          </section>

          <ControlsPanel
            notation={notation}
            showEnharmonics={showEnharmonics}
            showDiatonicOverlay={showDiatonicOverlay}
            onNotationChange={setNotation}
            onToggleEnharmonics={toggleEnharmonics}
            onToggleDiatonicOverlay={toggleDiatonicOverlay}
          />
        </div>

        {/* Right — compact panels column */}
        <div className="flex flex-col gap-3">
          <section aria-label="Detalle de tonalidad">
            <KeyDetailPanel selectedKey={selectedKey} notation={notation} />
          </section>

          <section aria-label="Entrada de progresión">
            <ChordProgressionInput
              progression={progression}
              onAddChord={addChord}
              onRemoveChord={removeChord}
              onClear={clearProgression}
            />
          </section>

          <section aria-label="Análisis de progresión">
            <AnalysisPanel
              progression={progression}
              activeKey={selectedKey}
              notation={notation}
            />
          </section>
        </div>
      </div>
    </div>
  );
}

export default App;
