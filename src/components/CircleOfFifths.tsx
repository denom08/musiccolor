/**
 * CircleOfFifths — SVG concentric-ring interactive circle.
 *
 * PR 2: Renders outer (degree/accidental), middle (major), inner (minor) rings.
 * Click/tap selects a key and updates App state via useMusicColorState.
 * Touch targets are ≥44px via generous SVG hit-radius.
 */

import { useCallback } from 'react';
import { getCircleKeys, toSpanishNote, accidentalLabel, diatonicOverlay } from '../domain/circle';
import type { DiatonicOverlayItem } from '../domain/circle';
import type { KeyId, Notation } from '../types';

// ── SVG geometry constants ───────────────────────────────────────────────────
const VB = 100;          // viewBox 0 0 100 100
const CX = 50;          // center x
const CY = 50;          // center y
const R_OUTER  = 42;     // visible outer boundary for major key segments
const R_MAJOR  = 35;     // middle ring - major key labels
const R_MINOR  = 21.75;  // inner ring - minor key labels
const R_MINOR_INNER = 15.5;
const R_MAJOR_INNER = 28;
const R_CENTER = 13.8;
const R_ACCIDENTAL = 46.5; // separate outer guide radius for accidentals
const HIT_RADIUS = 49;  // click/tap target extends to edge

const ACCIDENTAL_RING_FILL = '#f2f2f1';
const MAJOR_RING_FILL = '#f7df9b';
const MINOR_RING_FILL = '#d8c6ff';
const FUNCTION_COLORS = {
  tonic: '#10b981',
  subdominant: '#f43f5e',
  dominant: '#3b82f6',
} as const;

const SEGMENTS = 12;
const SEG_DEG = 360 / SEGMENTS; // 30° per segment

// ── Geometry helpers ────────────────────────────────────────────────────────

/** Clockwise angle from top (0° = top, clockwise positive). */
function deg(idx: number, offset = 0): number {
  return idx * SEG_DEG + offset - 105; // -105 centers C/Do at north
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
  const overlayItems = showDiatonicOverlay ? diatonicOverlay(selectedKey).items : [];

  const handleClick = useCallback(
    (keyId: KeyId) => {
      onSelectKey(keyId);
    },
    [onSelectKey],
  );

  return (
    <div className="circle-panel aspect-square" aria-label="C?rculo de quintas interactivo">
      <svg
        viewBox={`0 0 ${VB} ${VB}`}
        className="w-full h-full"
        role="listbox"
        aria-label="C?rculo de quintas - seleccione una tonalidad"
      >
        <defs>
          <radialGradient id="centerGlow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fff7ad" />
            <stop offset="52%" stopColor="#c7f9cc" />
            <stop offset="100%" stopColor="#eef2ff" />
          </radialGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="1.2"
              stdDeviation="1.6"
              floodColor="#0f172a"
              floodOpacity="0.18"
            />
          </filter>
        </defs>

        <circle
          cx={CX}
          cy={CY}
          r={R_ACCIDENTAL + 1.5}
          fill={ACCIDENTAL_RING_FILL}
          stroke="#e7e5e4"
          strokeWidth="0.25"
        />

        {circleKeys.map(({ degree }, idx) => (
          <path
            key={`acc-bg-${degree}`}
            d={arcPath(idx, R_OUTER, R_ACCIDENTAL + 1.5)}
            fill={ACCIDENTAL_RING_FILL}
            stroke="#ffffff"
            strokeWidth="0.35"
          />
        ))}
        {/* ── Segment backgrounds (all 24 keys) ─────────────────── */}
        {circleKeys.map(({ major, minor, degree }, idx) => {
          const majorKeyId = `${major}:major` as KeyId;
          const minorKeyId = minor as KeyId;
          const isMajorSelected = selectedKey === majorKeyId;
          const isMinorSelected = selectedKey === minorKeyId;
          const isSelected = isMajorSelected || isMinorSelected;

          const majorLabel = notation === 'spanish' ? toSpanishNote(major) : major;
          const minorRoot = minor.replace(':minor', '');
          const minorRootLabel = notation === 'spanish' ? toSpanishNote(minorRoot) : minorRoot;
          const hasMajorOverlay = overlayItems.some(
            item => item.segmentDegree === idx && item.ring === 'major',
          );
          const hasMinorOverlay = overlayItems.some(
            item => item.segmentDegree === idx && item.ring === 'minor',
          );
          const isDiminishedInSelectedKey = overlayItems.some(
            item => item.segmentDegree === idx && item.ring === 'minor' && item.label.includes('\u00b0'),
          );
          const diminishedLabel = formatDiminishedFifthLabel(minorRoot, notation);
          const minorLabel = isDiminishedInSelectedKey
            ? ''
            : `${minorRootLabel}m`;
          const minorAriaLabel = isDiminishedInSelectedKey ? diminishedLabel : minorLabel;

          // Midpoint of segment for centered labels
          const [mx, my] = pt(deg(idx, SEG_DEG / 2), R_MAJOR);
          const [nx, ny] = pt(deg(idx, SEG_DEG / 2), R_MINOR);

          return (
            <g key={keyIdPair(majorKeyId, minorKeyId)}>
              {/* Major segment path */}
              <SegmentPath
                idx={idx}
                innerR={R_MAJOR_INNER}
                outerR={R_OUTER}
                color={MAJOR_RING_FILL}
                selected={isMajorSelected}
                onClick={() => handleClick(majorKeyId)}
                label={hasMajorOverlay ? '' : majorLabel}
                labelX={mx}
                labelY={my}
                labelSize={notation === 'spanish' && major.length > 1 ? 2.8 : 3.2}
              />
              {/* Minor segment path (inset wedge) */}
              <MinorSegmentPath
                idx={idx}
                innerR={R_MINOR_INNER}
                outerR={R_MAJOR_INNER}
                color={MINOR_RING_FILL}
                selected={isMinorSelected}
                onClick={() => handleClick(minorKeyId)}
                label={hasMinorOverlay ? '' : minorLabel}
                ariaLabel={minorAriaLabel}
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
          const [ax, ay] = pt(deg(idx, SEG_DEG / 2), R_ACCIDENTAL);
          const label = accidentalLabel(degree);
          const labels = degree === 6 ? ['6#', '6b'] : [label];
          return (
            <g key={`acc-${idx}`} style={{ pointerEvents: 'none', userSelect: 'none' }}>
              {labels.map((accLabel, labelIdx) => (
                <text
                  key={`acc-${idx}-${accLabel}`}
                  x={ax}
                  y={labels.length === 2 ? ay + (labelIdx === 0 ? -1.25 : 1.25) : ay}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="2.05"
                  fontWeight={degree === 6 ? '800' : '700'}
                  fill="#6b7280"
                >
                  {accLabel}
                </text>
              ))}
            </g>
          );
        })}

        {/* Diatonic overlay (selected key, keyed by state) */}
        {showDiatonicOverlay && selectedKey && (() => {
          return (
            <g aria-label="Diatonic overlay">
              {overlayItems.map(item => {
                const innerR = item.ring === 'major' ? R_MAJOR_INNER : R_MINOR_INNER;
                const outerR = item.ring === 'major' ? R_OUTER : R_MAJOR_INNER;
                const labelR = item.ring === 'major' ? R_MAJOR : R_MINOR;
                const midAngle = deg(item.segmentDegree, SEG_DEG / 2);
                const [lx, ly] = pt(midAngle, labelR);
                const chordLabel = formatOverlayChordLabel(
                  circleKeys[item.segmentDegree],
                  item,
                  notation,
                );
                const chordFontSize = overlayChordFontSize(chordLabel, item.ring);
                const degreeFontSize = item.label.length > 3 ? '1.8' : '2';
                const lineGap = item.ring === 'major' ? 2.45 : 2.25;

                return (
                  <g key={`overlay-${item.label}-${item.segmentDegree}-${item.ring}`}>
                    <path
                      d={arcPath(item.segmentDegree, innerR, outerR)}
                      fill={overlayFill(item.label)}
                      fillOpacity="0.42"
                      stroke="#111827"
                      strokeWidth="0.72"
                      strokeOpacity="0.92"
                      style={{ pointerEvents: 'none' }}
                    />
                    <text
                      x={lx}
                      y={ly - lineGap / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={chordFontSize}
                      fontWeight="900"
                      fill="#111827"
                      stroke="#ffffff"
                      strokeWidth="0.22"
                      paintOrder="stroke"
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {chordLabel}
                    </text>
                    <text
                      x={lx}
                      y={ly + lineGap / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={degreeFontSize}
                      fontWeight="800"
                      fill={overlayTextColor(item.label)}
                      fillOpacity="1"
                      style={{ pointerEvents: 'none', userSelect: 'none' }}
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })()}


        {/* ── Center decoration ──────────────────────────────────── */}
        <circle cx={CX} cy={CY} r={R_CENTER} fill="url(#centerGlow)" filter="url(#softShadow)" />
        <circle
          cx={CX}
          cy={CY}
          r={R_CENTER}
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
        stroke={selected ? '#111827' : '#ffffff'}
        strokeWidth={selected ? 0.9 : 0.35}
        opacity={selected ? 1 : 0.96}
      />
      {/* Key label */}
      {label && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={labelSize}
          fontWeight="800"
          fill={selected ? '#111827' : '#1f2937'}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {label}
        </text>
      )}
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
  ariaLabel: string;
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
  ariaLabel,
  labelX,
  labelY,
}: MinorSegmentPathProps) {
  const path = arcPath(idx, innerR, outerR);
  const hitPath = arcPath(idx, innerR - 1, outerR + 2);

  return (
    <g
      onClick={onClick}
      style={{ cursor: 'pointer' }}
      role="option"
      aria-label={ariaLabel}
      aria-selected={selected}
    >
      <path d={hitPath} fill="transparent" stroke="none" />
      <path
        d={path}
        fill={color}
        stroke={selected ? '#111827' : '#ffffff'}
        strokeWidth={selected ? 0.9 : 0.35}
        opacity={selected ? 1 : 0.94}
      />
      {label && (
        <text
          x={labelX}
          y={labelY}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="2.45"
          fontWeight={selected ? '800' : '700'}
          fill={selected ? '#111827' : '#1f2937'}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          {label}
        </text>
      )}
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

function overlayFill(label: string): string {
  if (['I', 'i', 'III', 'vi'].includes(label)) return FUNCTION_COLORS.tonic;
  if (['IV', 'iv', 'ii', 'VI'].includes(label) || label.startsWith('ii')) {
    return FUNCTION_COLORS.subdominant;
  }
  return FUNCTION_COLORS.dominant;
}

function overlayTextColor(label: string): string {
  if (['I', 'i', 'III', 'vi'].includes(label)) return '#047857';
  if (['IV', 'iv', 'ii', 'VI'].includes(label) || label.startsWith('ii')) {
    return '#be123c';
  }
  return '#1d4ed8';
}

function formatDiminishedFifthLabel(root: string, notation: Notation): string {
  if (notation === 'spanish') {
    return `${toSpanishNote(root)} 5 dim`;
  }

  return `${root}dim`;
}


function formatOverlayChordLabel(
  segment: { major: string; minor: string },
  item: DiatonicOverlayItem,
  notation: Notation,
): string {
  if (item.ring === 'major') {
    return notation === 'spanish' ? toSpanishNote(segment.major) : segment.major;
  }

  const minorRoot = segment.minor.replace(':minor', '');
  if (item.label.includes('\u00b0')) {
    return formatDiminishedFifthLabel(minorRoot, notation);
  }

  const rootLabel = notation === 'spanish' ? toSpanishNote(minorRoot) : minorRoot;
  return `${rootLabel}m`;
}

function overlayChordFontSize(label: string, ring: DiatonicOverlayItem['ring']): string {
  if (label.length > 7) return ring === 'major' ? '2.05' : '1.85';
  if (label.length > 4) return ring === 'major' ? '2.45' : '2.05';
  return ring === 'major' ? '2.8' : '2.35';
}

function MusicColorCenterMark() {
  return (
    <g>
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="5"
        fontWeight="900"
        fill="#f59e0b"
        style={{ pointerEvents: 'none', userSelect: 'none' }}
      >
        MC
      </text>
    </g>
  );
}
