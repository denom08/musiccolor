/**
 * KeyDetailPanel component tests.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { KeyDetailPanel } from './KeyDetailPanel';

describe('KeyDetailPanel', () => {
  it('shows the selected major key as a learning summary', () => {
    render(<KeyDetailPanel selectedKey="C:major" notation="spanish" />);

    expect(screen.getByText('Do Mayor')).toBeInTheDocument();
    expect(screen.getByText('Modo mayor')).toBeInTheDocument();
    expect(screen.getByText('Acordes diatónicos')).toBeInTheDocument();
    expect(screen.getByText('Tónica')).toBeInTheDocument();
    expect(screen.getByText('Dominante')).toBeInTheDocument();
    expect(screen.getByText('vii\u00b0')).toBeInTheDocument();
    expect(screen.getByText('Si 5 dim')).toBeInTheDocument();
    expect(screen.queryByText('Sidim')).not.toBeInTheDocument();
  });

  it('uses American notation when requested', () => {
    render(<KeyDetailPanel selectedKey="A:minor" notation="american" />);

    expect(screen.getByText('A Minor')).toBeInTheDocument();
    expect(screen.getByText('Modo menor')).toBeInTheDocument();
  });
});
