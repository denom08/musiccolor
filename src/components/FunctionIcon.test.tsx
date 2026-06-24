/**
 * FunctionIcon component tests.
 *
 * Verifies:
 * - T renders as circle, S/SD as square, D as triangle
 * - Accessible aria-label present
 * - Size variants render correctly
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FunctionIcon } from './FunctionIcon';

describe('FunctionIcon', () => {
  describe('Shape mapping', () => {
    it('renders circle for T (tonic)', () => {
      render(<FunctionIcon function="T" />);
      const svg = screen.getByRole('img');
      expect(svg).toBeInTheDocument();
      // Circle element inside SVG
      expect(svg.querySelector('circle')).toBeInTheDocument();
      expect(svg.querySelector('rect')).not.toBeInTheDocument();
      expect(svg.querySelector('polygon')).not.toBeInTheDocument();
    });

    it('renders square for S (subdominant)', () => {
      render(<FunctionIcon function="S" />);
      const svg = screen.getByRole('img');
      expect(svg.querySelector('rect')).toBeInTheDocument();
      expect(svg.querySelector('circle')).not.toBeInTheDocument();
      expect(svg.querySelector('polygon')).not.toBeInTheDocument();
    });

    it('renders square for SD (subdominant variant)', () => {
      render(<FunctionIcon function="SD" />);
      const svg = screen.getByRole('img');
      expect(svg.querySelector('rect')).toBeInTheDocument();
      expect(svg.querySelector('circle')).not.toBeInTheDocument();
      expect(svg.querySelector('polygon')).not.toBeInTheDocument();
    });

    it('renders triangle for D (dominant)', () => {
      render(<FunctionIcon function="D" />);
      const svg = screen.getByRole('img');
      expect(svg.querySelector('polygon')).toBeInTheDocument();
      expect(svg.querySelector('circle')).not.toBeInTheDocument();
      expect(svg.querySelector('rect')).not.toBeInTheDocument();
    });
  });

  describe('Accessible labels', () => {
    it('uses default Tónica label for T', () => {
      render(<FunctionIcon function="T" />);
      expect(screen.getByLabelText('Tónica')).toBeInTheDocument();
    });

    it('uses default Subdominante label for S', () => {
      render(<FunctionIcon function="S" />);
      expect(screen.getByLabelText('Subdominante')).toBeInTheDocument();
    });

    it('uses default Subdominante label for SD', () => {
      render(<FunctionIcon function="SD" />);
      expect(screen.getByLabelText('Subdominante')).toBeInTheDocument();
    });

    it('uses default Dominante label for D', () => {
      render(<FunctionIcon function="D" />);
      expect(screen.getByLabelText('Dominante')).toBeInTheDocument();
    });

    it('uses custom label when provided', () => {
      render(<FunctionIcon function="T" label="Test label" />);
      expect(screen.getByLabelText('Test label')).toBeInTheDocument();
    });
  });

  describe('Size variants', () => {
    it('renders sm size (16x16 viewBox)', () => {
      render(<FunctionIcon function="T" size="sm" />);
      const svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('width', '16');
      expect(svg).toHaveAttribute('height', '16');
    });

    it('renders md size (20x20 viewBox) by default', () => {
      render(<FunctionIcon function="T" />);
      const svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('width', '20');
      expect(svg).toHaveAttribute('height', '20');
    });

    it('renders md size explicitly', () => {
      render(<FunctionIcon function="D" size="md" />);
      const svg = screen.getByRole('img');
      expect(svg).toHaveAttribute('width', '20');
      expect(svg).toHaveAttribute('height', '20');
    });
  });
});
