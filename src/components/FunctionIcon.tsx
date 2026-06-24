/**
 * FunctionIcon — Shared geometric icon for tonal functions.
 *
 * T → circle
 * S / SD → square
 * D → triangle
 *
 * No domain imports — presentational only.
 */

interface FunctionIconProps {
  /** Tonal function: T (tonic), S (subdominant), SD (subdominant variant), D (dominant) */
  function: 'T' | 'S' | 'SD' | 'D';
  /** Optional accessible label override */
  label?: string;
  /** Icon size: 'sm' (16px) | 'md' (20px, default) */
  size?: 'sm' | 'md';
}

const SIZE_MAP = {
  sm: { container: 16, shape: 8, stroke: 1.2 },
  md: { container: 20, shape: 10, stroke: 1.5 },
};

const TITLE_MAP: Record<FunctionIconProps['function'], string> = {
  T: 'Tónica',
  S: 'Subdominante',
  SD: 'Subdominante',
  D: 'Dominante',
};

export function FunctionIcon({ function: fn, label, size = 'md' }: FunctionIconProps) {
  const { container, shape, stroke } = SIZE_MAP[size];
  const title = label ?? TITLE_MAP[fn];

  const cx = container / 2;
  const cy = container / 2;
  const r = shape / 2;

  return (
    <svg
      width={container}
      height={container}
      viewBox={`0 0 ${container} ${container}`}
      aria-label={title}
      role="img"
      className="shrink-0"
    >
      {fn === 'T' && (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="currentColor"
          strokeWidth={stroke}
          stroke="currentColor"
          opacity={0.85}
        />
      )}
      {fn === 'S' && (
        <rect
          x={cx - r}
          y={cy - r}
          width={shape}
          height={shape}
          fill="currentColor"
          opacity={0.85}
        />
      )}
      {fn === 'SD' && (
        <rect
          x={cx - r}
          y={cy - r}
          width={shape}
          height={shape}
          fill="currentColor"
          opacity={0.85}
        />
      )}
      {fn === 'D' && (
        <polygon
          points={`${cx},${cy - r} ${cx + r},${cy + r * 0.75} ${cx - r},${cy + r * 0.75}`}
          fill="currentColor"
          opacity={0.85}
        />
      )}
    </svg>
  );
}
