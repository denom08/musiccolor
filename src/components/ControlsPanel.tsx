/**
 * ControlsPanel — Toggle buttons below the circle.
 *
 * PR 2 scope: enharmonic spelling toggle, scale-degrees toggle.
 * Secondary-dominant and majorized-V toggles are visible but disabled (MVP stubs).
 */

import type { Notation } from '../types';

interface ControlsPanelProps {
  notation: Notation;
  showEnharmonics: boolean;
  showScaleDegrees: boolean;
  onNotationChange: (n: Notation) => void;
  onToggleEnharmonics: () => void;
  onToggleScaleDegrees: () => void;
}

export function ControlsPanel({
  notation,
  showEnharmonics,
  showScaleDegrees,
  onNotationChange,
  onToggleEnharmonics,
  onToggleScaleDegrees,
}: ControlsPanelProps) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {/* Notation toggle */}
      <div className="flex items-center gap-2 panel text-sm">
        <span className="text-gray-500 font-medium">Notas</span>
        <button
          onClick={() => onNotationChange('american')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            notation === 'american'
              ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
              : 'bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100'
          }`}
        >
          American
        </button>
        <button
          onClick={() => onNotationChange('spanish')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            notation === 'spanish'
              ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
              : 'bg-gray-50 text-gray-500 border border-transparent hover:bg-gray-100'
          }`}
        >
          Español
        </button>
      </div>

      {/* Enharmonic spelling toggle */}
      <ToggleButton
        label="Enharmonics"
        active={showEnharmonics}
        onClick={onToggleEnharmonics}
        activeColor="bg-violet-100 text-violet-700 border-violet-300"
        inactiveColor="bg-gray-50 text-gray-500"
      />

      {/* Scale degrees toggle */}
      <ToggleButton
        label="Grados"
        active={showScaleDegrees}
        onClick={onToggleScaleDegrees}
        activeColor="bg-sky-100 text-sky-700 border-sky-300"
        inactiveColor="bg-gray-50 text-gray-500"
      />

      {/* Stubs — visible but inactive in MVP */}
      <StubToggle label="2° dominantes" />
      <StubToggle label="V mayor" />
    </div>
  );
}

interface ToggleButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  activeColor: string;
  inactiveColor: string;
}

function ToggleButton({ label, active, onClick, activeColor, inactiveColor }: ToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
        active ? `${activeColor}` : `${inactiveColor} border-transparent`
      }`}
    >
      {label}
    </button>
  );
}

function StubToggle({ label }: { label: string }) {
  return (
    <button
      disabled
      className="px-3 py-1.5 rounded-lg text-sm font-medium border border-dashed border-gray-300 bg-gray-50 text-gray-300 cursor-not-allowed"
      title="Disponible en versión futura"
    >
      {label}
    </button>
  );
}
