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
    showScaleDegrees,
    progression,
    selectKey,
    setNotation,
    toggleEnharmonics,
    toggleScaleDegrees,
    addChord,
    removeChord,
    clearProgression,
  } = useMusicColorState();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 flex flex-col items-center gap-6 p-4 pb-8">
      {/* Header */}
      <header className="w-full max-w-lg text-center pt-4">
        <h1 className="text-2xl font-bold text-indigo-700 tracking-tight">
          MusicColor
        </h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Círculo de quintas interactivo
        </p>
      </header>

      {/* Circle of Fifths */}
      <section aria-label="Círculo de quintas">
        <CircleOfFifths
          selectedKey={selectedKey}
          notation={notation}
          showEnharmonics={showEnharmonics}
          showScaleDegrees={showScaleDegrees}
          onSelectKey={selectKey}
        />
      </section>

      {/* Controls */}
      <ControlsPanel
        notation={notation}
        showEnharmonics={showEnharmonics}
        showScaleDegrees={showScaleDegrees}
        onNotationChange={setNotation}
        onToggleEnharmonics={toggleEnharmonics}
        onToggleScaleDegrees={toggleScaleDegrees}
      />

      {/* Key Detail Panel */}
      <section className="w-full max-w-lg" aria-label="Detalle de tonalidad">
        <KeyDetailPanel selectedKey={selectedKey} notation={notation} />
      </section>

      {/* Chord Progression Input */}
      <section className="w-full max-w-lg" aria-label="Entrada de progresión">
        <ChordProgressionInput
          progression={progression}
          onAddChord={addChord}
          onRemoveChord={removeChord}
          onClear={clearProgression}
        />
      </section>

      {/* Analysis Panel */}
      <section className="w-full max-w-lg" aria-label="Análisis de progresión">
        <AnalysisPanel
          progression={progression}
          activeKey={selectedKey}
          notation={notation}
        />
      </section>
    </div>
  );
}

export default App;
