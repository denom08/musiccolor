/**
 * CircleOfFifths — SVG concentric-ring interactive circle.
 *
 * PR 2: Renders outer (degree/accidental), middle (major), inner (minor) rings.
 * Click/tap selects a key and updates App state via useMusicColorState.
 * Touch targets are ≥44px via generous SVG hit-radius.
 */

import { useCallback } from 'react';
import { getCircleKeys, toSpanishNote, accidentalLabel, diatonicOverlay } from '../domain/circle';
import type { KeyId, Notation } from '../types';

// ── SVG geometry constants ───────────────────────────────────────────────────
const VB = 100;          // viewBox 0 0 100 100
const CX = 50;          // center x
const CY = 50;          // center y
const R_OUTER  = 44;     // outermost — now used for accidentals ring
const R_MAJOR  = 35;     // middle ring — major key labels
const R_MINOR  = 25;     // inner ring — minor key labels
const R_DEGREE = 41;    // outer label — Roman degree numbers (overlay labels use this zone)
const HIT_RADIUS = 49;  // click/tap target extends to edge

const SEGMENTS = 12;
const SEG_DEG = 360 / SEGMENTS; // 30° per segment

// ── Geometry helpers ────────────────────────────────────────────────────────

/** Clockwise angle from top (0° = top, clockwise positive). */
function deg(idx: number, offset = 0): number {
  return idx * SEG_DEG + offset - 90; // -90 shifts 0 to top
}

function rad(d: number): number {
  return (d * Math.PI) / 180;
}

/** Point on circle at angle (degrees clockwise-from-top) and radius. */
function pt(angleDeg: number, r: number): [number, number] {
  const radAngle = rad(angleDeg);
  return [
    parseFloat((CX + r * Math.cos(radAngle)).toFixed(3)),
    parseFloat((CY + r * Math.sin(radAngle)).toFixed(3)),
  ];
}

/** SVG arc path for one ring between two adjacent segment boundaries. */
function arcPath(
  idx: number,
  innerR: number,
  outerR: number,
  large = 0,
): string {
  const startAngle = deg(idx);
  const endAngle = deg((idx + 1) % SEGMENTS);

  const [x1, y1] = pt(startAngle, outerR);
  const [x2, y2] = pt(endAngle, outerR);
  const [x3, y3] = pt(endAngle, innerR);
  const [x4, y4] = pt(startAngle, innerR);

  return [
    `M ${x1} ${y1}`,
    ` A ${outerR} ${outerR} 0 ${large} 1 ${x2} ${y2}`,
    ` L ${x3} ${y3}`,
    ` A ${innerR} ${innerR} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}

// ── Component ───────────────────────────────────────────────────────────────

interface CircleOfFifthsProps {
  selectedKey: KeyId;
  notation: Notation;
  showEnharmonics: boolean;
  showDiatonicOverlay: boolean;
  onSelectKey: (keyId: KeyId) => void;
}

export function CircleOfFifths({
  selectedKey,
  notation,
  showEnharmonics,
  showDiatonicOverlay,
  onSelectKey,
}: CircleOfFifthsProps) {
  const circleKeys = getCircleKeys();

  const handleClick = useCallback(
    (keyId: KeyId) => {
      onSelectKey(keyId);
    },
    [onSelectKey],
  );

  return (
    <div className="circle-panel aspect-square" aria-label="Círculo de quintas interactivo">
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className="w-full h-full"
        role="listbox"
        aria-label="Círculo de quintas — seleccione una tonalidad"
      >
        {/* ── Segment backgrounds (all 24 keys) ─────────────────── */}
        {circleKeys.map(({ major, minor, degree }, idx) => {
          const majorKeyId = `${major}:major` as KeyId;
          const minorKeyId = minor as KeyId;
          const isMajorSelected = selectedKey === majorKeyId;
          const isMinorSelected = selectedKey === minorKeyId;
          const isSelected = isMajorSelected || isMinorSelected;

          const majorLabel = notation === 'spanish' ? toSpanishNote(major) : major;
          const minorRoot = minor.replace(':minor', '');
          const minorLabel =
            (notation === 'spanish' ? toSpanishNote(minorRoot) : minorRoot) + 'm';

          // Midpoint of segment for centered labels
          const [mx, my] = pt(deg(idx, SEG_DEG / 2), R_MAJOR);
          const [nx, ny] = pt(deg(idx, SEG_DEG / 2), R_MINOR);

          return (
            <g key={keyIdPair(majorKeyId, minorKeyId)}>
              {/* Major segment path */}
              <SegmentPath
                idx={idx}
                innerR={R_MAJOR - 7}
                outerR={R_OUTER}
                color={circleKeys[idx].color}
                selected={isMajorSelected}
                onClick={() => handleClick(majorKeyId)}
                label={majorLabel}
                labelX={mx}
                labelY={my}
                labelSize={notation === 'spanish' && major.length > 1 ? 2.8 : 3.2}
              />
              {/* Minor segment path (inset wedge) */}
              <MinorSegmentPath
                idx={idx}
                innerR={R_MINOR - 5}
                outerR={R_MAJOR - 7}
                color={circleKeys[idx].color}
                selected={isMinorSelected}
                onClick={() => handleClick(minorKeyId)}
                label={minorLabel}
                labelX={nx}
                labelY={ny}
              />
              {/* Enharmonic label (outer edge, alternate spelling) */}
              {showEnharmonics && (
                <EnharmonicLabel
                  idx={idx}
                  major={major}
                  notation={notation}
                  isSelected={isSelected}
                />
              )}
            </g>
          );
        })}

        {/* ── Accidentals ring (outermost) ─────────────────────── */}
        {circleKeys.map(({ major, degree }, idx) => {
          const [ax, ay] = pt(deg(idx, SEG_DEG / 2), R_OUTER);
          const label = accidentalLabel(degree);
          return (
            <text
              key={`acc-${idx}`}
              x={ax}
              y={ay}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="2.2"
              fill="#6b7280"
              style={{ pointerEvents: 'none', userSelect: 'none' }}
            >
              {label}
            </text>
          );
        })}

        {/* ── Diatonic overlay (selected key, keyed by state) ────── */}
        {showDiatonicOverlay && selectedKey && (() => {
          const overlay = diatonicOverlay(selectedKey);
          const { segmentDegrees, labels } = overlay;

          // Chord boundaries: for each chord i, compute [startAngle, endAngle]
          // chord i spans from pos[i]*SEG_DEG-90 to pos[i]*SEG_DEG+SEG_DEG-90
          const chordStartAngles = segmentDegrees.map(pos => deg(pos));
          const chordEndAngles = segmentDegrees.map(pos => deg(pos + 1));

          // Annular sector: outer arc from chord[0].end to chord[6].end
          // inner arc from chord[6].start back to chord[0].start
          const outerStartAngle = chordEndAngles[0];
          const outerEndAngle = chordEndAngles[6];
          const innerStartAngle = chordStartAngles[6];
          const innerEndAngle = chordStartAngles[0];

          const [ox1, oy1] = pt(outerStartAngle, R_OUTER);
          const [ox2, oy2] = pt(outerEndAngle, R_OUTER);
          const [ix1, iy1] = pt(innerStartAngle, R_MAJOR - 7);
          const [ix2, iy2] = pt(innerEndAngle, R_MAJOR - 7);

          const overlayPath = [
            `M ${ox1} ${oy1}`,
            ` A ${R_OUTER} ${R_OUTER} 0 1 1 ${ox2} ${oy2}`,
            ` L ${ix1} ${iy1}`,
            ` A ${R_MAJOR - 7} ${R_MAJOR - 7} 0 0 0 ${ix2} ${iy2}`,
            'Z',
          ].join(' ');

          return (
            <g aria-label="Diatonic overlay">
              <path
                d={overlayPath}
                fill="#4f46e5"
                fillOpacity="0.15"
                stroke="#4f46e5"
                strokeWidth="0.4"
                strokeOpacity="0.5"
              />
              {/* Seven degree labels at chord midpoints */}
              {segmentDegrees.map((pos, i) => {
                const midAngle = deg(pos, SEG_DEG / 2);
                const [lx, ly] = pt(midAngle, (R_OUTER + R_MAJOR - 7) / 2);
                return (
                  <text
                    key={`overlay-deg-${i}`}
                    x={lx}
                    y={ly}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="3"
                    fontWeight="bold"
                    fill="#4f46e5"
                    fillOpacity="0.9"
                    style={{ pointerEvents: 'none', userSelect: 'none' }}
                  >
                    {labels[i]}
                  </text>
                );
              })}
            </g>
          );
        })()}

        {/* ── Center decoration ──────────────────────────────────── */}
        <circle cx={CX} cy={CY} r={R_MINOR - 6} fill="white" />
        <circle
          cx={CX}
          cy={CY}
          r={R_MINOR - 6}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="0.3"
        />
        {/* MusicColor icon mark */}
        <MusicColorCenterMark />
      </svg>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function keyIdPair(...ids: KeyId[]): string {
  return ids.join('|');
}

interface SegmentPathProps {
  idx: number;
  innerR: number;
  outerR: number;
  color: string;
  selected: boolean;
  onClick: () => void;
  label: string;
  labelX: number;
  labelY: number;
  labelSize?: number;
}

function SegmentPath({
  idx,
  innerR,
  outerR,
  color,
  selected,
  onClick,
  label,
  labelX,
  labelY,
  labelSize = 3.2,
}: SegmentPathProps) {
  const path = arcPath(idx, innerR, outerR);
  const hitPath = arcPath(idx, innerR - 1, HIT_RADIUS);

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }} role="option" aria-selected={selected}>
      {/* Hit area (larger, invisible) */}
      <path d={hitPath} fill="transparent" stroke="none" />
      {/* Visible segment */}
      <path
        d={path}
        fill={color}
        stroke={selected ? '#4f46e5' : '#e5e7eb'}
        strokeWidth={selected ? 1.0 : 0.35}
        opacity={selected ? 1 : 0.88}
      />
      {/* Key label */}
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={labelSize}
        fontWeight={selected ? 'bold' : 'semibold'}
        fill={selected ? '#1e1b4b' : '#312e81'}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {label}
      </text>
    </g>
  );
}

interface MinorSegmentPathProps {
  idx: number;
  innerR: number;
  outerR: number;
  color: string;
  selected: boolean;
  onClick: () => void;
  label: string;
  labelX: number;
  labelY: number;
}

function MinorSegmentPath({
  idx,
  innerR,
  outerR,
  color,
  selected,
  onClick,
  label,
  labelX,
  labelY,
}: MinorSegmentPathProps) {
  const path = arcPath(idx, innerR, outerR);
  const hitPath = arcPath(idx, innerR - 1, outerR + 2);

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }} role="option" aria-selected={selected}>
      <path d={hitPath} fill="transparent" stroke="none" />
      <path
        d={path}
        fill={color}
        stroke={selected ? '#4f46e5' : '#e5e7eb'}
        strokeWidth={selected ? 1.0 : 0.35}
        opacity={selected ? 1 : 0.78}
      />
      <text
        x={labelX}
        y={labelY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="2.6"
        fontWeight={selected ? 'bold' : 'normal'}
        fill={selected ? '#1e1b4b' : '#3730a3'}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        {label}
      </text>
    </g>
  );
}

interface EnharmonicLabelProps {
  idx: number;
  major: string;
  notation: Notation;
  isSelected: boolean;
}

const ENHARMONIC_ALTERNATIVES: Record<string, string> = {
  'F#': 'Gb', 'C#': 'Db', 'G#': 'Ab', 'D#': 'A#', 'A#': 'Bb',
  'F': 'E#', 'C': 'B#', 'G': 'F#', 'D': 'C#', 'A': 'G#', 'E': 'D#', 'B': 'A#',
};

function EnharmonicLabel({ idx, major, notation, isSelected }: EnharmonicLabelProps) {
  const alt = ENHARMONIC_ALTERNATIVES[major];
  if (!alt) return null;

  const displayAlt =
    notation === 'spanish'
      ? toSpanishNote(alt)
      : alt;

  const [tx, ty] = pt(deg(idx, SEG_DEG / 2), R_MAJOR + 3);
  return (
    <text
      x={tx}
      y={ty}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize="2"
      fill={isSelected ? '#9ca3af' : '#d1d5db'}
      style={{ pointerEvents: 'none', userSelect: 'none' }}
    >
      {displayAlt}
    </text>
  );
}

function MusicColorCenterMark() {
  return (
    <g>
      {/* Five-dot mark — MusicColor signature */}
      <circle cx={CX} cy={CY} r="1.5" fill="#6366f1" opacity="0.85" />
      <circle cx={CX - 3.5} cy={CY - 2} r="0.9" fill="#6366f1" opacity="0.5" />
      <circle cx={CX + 3.5} cy={CY - 2} r="0.9" fill="#6366f1" opacity="0.5" />
      <circle cx={CX - 2.5} cy={CY + 3} r="0.9" fill="#6366f1" opacity="0.5" />
      <circle cx={CX + 2.5} cy={CY + 3} r="0.9" fill="#6366f1" opacity="0.5" />
    </g>
  );
}
