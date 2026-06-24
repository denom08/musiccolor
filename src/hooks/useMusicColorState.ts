/**
 * MusicColor State Hook
 *
 * Owns all local UI state: selected key, notation preference,
 * toggle flags, and (stub) progression list for PR 3.
 */

import { useState, useCallback } from 'react';
import type { KeyId, Notation } from '../types';

const DEFAULT_KEY: KeyId = 'C:major';

export interface MusicColorState {
  selectedKey: KeyId;
  notation: Notation;
  showEnharmonics: boolean;
  showScaleDegrees: boolean;
  // PR 3 stubs
  progression: string[];
}

export interface MusicColorActions {
  selectKey: (keyId: KeyId) => void;
  setNotation: (notation: Notation) => void;
  toggleEnharmonics: () => void;
  toggleScaleDegrees: () => void;
  // PR 3 stubs
  addChord: (chord: string) => void;
  removeChord: (index: number) => void;
  clearProgression: () => void;
}

export function useMusicColorState(): MusicColorState & MusicColorActions {
  const [selectedKey, setSelectedKey] = useState<KeyId>(DEFAULT_KEY);
  const [notation, setNotation] = useState<Notation>('spanish');
  const [showEnharmonics, setShowEnharmonics] = useState(false);
  const [showScaleDegrees, setShowScaleDegrees] = useState(false);
  // PR 3 stub — kept in state but not wired to UI in PR 2
  const [progression, setProgression] = useState<string[]>([]);

  const selectKey = useCallback((keyId: KeyId) => {
    setSelectedKey(keyId);
  }, []);

  const toggleEnharmonics = useCallback(() => {
    setShowEnharmonics(prev => !prev);
  }, []);

  const toggleScaleDegrees = useCallback(() => {
    setShowScaleDegrees(prev => !prev);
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
    showScaleDegrees,
    progression,
    selectKey,
    setNotation,
    toggleEnharmonics,
    toggleScaleDegrees,
    addChord,
    removeChord,
    clearProgression,
  };
}
