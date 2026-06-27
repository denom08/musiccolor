/**
 * MusicColor State Hook
 *
 * Owns all local UI state: selected key, notation preference, visualization
 * flags, and the chord progression currently being analyzed.
 */

import { useCallback, useState } from 'react';
import type { KeyId, Notation } from '../types';

const DEFAULT_KEY: KeyId = 'C:major';

export interface MusicColorState {
  selectedKey: KeyId;
  notation: Notation;
  showEnharmonics: boolean;
  showDiatonicOverlay: boolean;
  progression: string[];
}

export interface MusicColorActions {
  selectKey: (keyId: KeyId) => void;
  setNotation: (notation: Notation) => void;
  toggleEnharmonics: () => void;
  toggleDiatonicOverlay: () => void;
  addChord: (chord: string) => void;
  removeChord: (index: number) => void;
  clearProgression: () => void;
}

export function useMusicColorState(): MusicColorState & MusicColorActions {
  const [selectedKey, setSelectedKey] = useState<KeyId>(DEFAULT_KEY);
  const [notation, setNotation] = useState<Notation>('spanish');
  const [showEnharmonics, setShowEnharmonics] = useState(false);
  const [showDiatonicOverlay, setShowDiatonicOverlay] = useState(true);
  const [progression, setProgression] = useState<string[]>([]);

  const selectKey = useCallback((keyId: KeyId) => {
    setSelectedKey(keyId);
  }, []);

  const toggleEnharmonics = useCallback(() => {
    setShowEnharmonics(prev => !prev);
  }, []);

  const toggleDiatonicOverlay = useCallback(() => {
    setShowDiatonicOverlay(prev => !prev);
  }, []);

  const addChord = useCallback((chord: string) => {
    setProgression(prev => [...prev, chord]);
  }, []);

  const removeChord = useCallback((index: number) => {
    setProgression(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearProgression = useCallback(() => {
    setProgression([]);
  }, []);

  return {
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
  };
}
