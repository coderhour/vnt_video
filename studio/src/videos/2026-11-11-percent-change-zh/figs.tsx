import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import type { Pt } from '../../lib/grid';

// ---------- the 100-square grid (column c = 0…9 left→right, row r = 0… BOTTOM→top) ----------
export type Geo = { ox: number; oy: number; cell: number; pitch: number };
/** Long video: cell 44, pitch 48, bottom edge of row 0 at y 800 (captions own y > 850). */
export const G1: Geo = { ox: 290, oy: 800, cell: 44, pitch: 48 };
/** Short: cell 56, pitch 60, bottom of row 0 at y 1250. */
export const GS: Geo = { ox: 160, oy: 1250, cell: 56, pitch: 60 };

export const WHOLE = '#cdc4ff'; // old / whole cells (light violet, violet outline on the block)
export const SHADE = C.violet; // the shaded 20
export const PALE = '#e4e7f0'; // not-yet-shaded cells
export const UP = C.primary;
export const DN = C.amber;
export const BROWN = '#a0522d';
export const WATER = C.blue;

export const gx = (g: Geo, c: number) => g.ox + c * g.pitch;
/** Top edge of row r. */
export const gy = (g: Geo, r: number) => g.oy - r * g.pitch - g.cell;
/** y of the top of a block that is `rows` tall. */
export const topOf = (g: Geo, rows: number) => g.oy - (rows - 1) * g.pitch - g.cell;

export type CellStyle = { fill: string; o?: number; dx?: number; dy?: number; stroke?: string; sw?: number; hatch?: number } | null;

export const Hatch: React.FC = () => (
  <defs>
    <pattern id="pcHatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="14" height="14" fill="#f59f0a" fillOpacity={0.35} />
      <rect width="6" height="14" fill="#f59f0a" fillOpacity={0.95} />
    </pattern>
  </defs>
);

export const Cells: React.FC<{ g: Geo; cols?: number; rows: number; f: (c: number, r: number) => CellStyle }> = ({ g, cols = 10, rows, f }) => (
  <g>
    <Hatch />
    {Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols }, (_, c) => {
        const s = f(c, r);
        if (!s || (s.o ?? 1) <= 0) return null;
        const x = gx(g, c) + (s.dx ?? 0);
        const y = gy(g, r) + (s.dy ?? 0);
        return (
          <g key={`${c}-${r}`} opacity={s.o ?? 1}>
            <rect x={x} y={y} width={g.cell} height={g.cell} rx={7} fill={s.fill} stroke={s.stroke} strokeWidth={s.sw ?? 0} />
            {(s.hatch ?? 0) > 0 && <rect x={x} y={y} width={g.cell} height={g.cell} rx={7} fill="url(#pcHatch)" opacity={s.hatch} />}
          </g>
        );
      }),
    )}
  </g>
);

/** Outline around cells c0..c1 × r0..r1 (inclusive). */
export const Box: React.FC<{ g: Geo; c0: number; c1: number; r0: number; r1: number; color: string; w?: number; dash?: string; o?: number; dx?: number; fill?: string; pad?: number }> = ({ g, c0, c1, r0, r1, color, w = 6, dash, o = 1, dx = 0, fill = 'none', pad = 5 }) =>
  o <= 0 ? null : (
    <rect
      x={gx(g, c0) - pad + dx}
      y={gy(g, r1) - pad}
      width={(c1 - c0) * g.pitch + g.cell + 2 * pad}
      height={(r1 - r0) * g.pitch + g.cell + 2 * pad}
      rx={12}
      fill={fill}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      opacity={o}
    />
  );

/** Curly-ish bracket: vertical (x fixed, y0→y1) or horizontal (y fixed, x0→x1). */
export const Brace: React.FC<{ a: Pt; b: Pt; color: string; o?: number; side: 1 | -1; w?: number }> = ({ a, b, color, o = 1, side, w = 8 }) => {
  if (o <= 0) return null;
  const vertical = Math.abs(a[0] - b[0]) < 1;
  const d = 16 * side;
  const path = vertical
    ? `M ${a[0]} ${a[1]} L ${a[0] + d} ${a[1]} L ${a[0] + d} ${b[1]} L ${b[0]} ${b[1]}`
    : `M ${a[0]} ${a[1]} L ${a[0]} ${a[1] + d} L ${b[0]} ${a[1] + d} L ${b[0]} ${b[1]}`;
  return <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** A straight arrow. */
export const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (s: number): string => [b[0] - 26 * Math.cos(ang + s), b[1] - 26 * Math.sin(ang + s)].join(' ');
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

/** A rotated stamp ("NO"). */
export const Stamp: React.FC<{ p: Pt; text: string; color?: string; o?: number; size?: number; rot?: number }> = ({ p, text, color = C.red, o = 1, size = 90, rot = -14 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`rotate(${rot} ${p[0]} ${p[1]}) translate(${p[0]} ${p[1]}) scale(${0.8 + 0.2 * o}) translate(${-p[0]} ${-p[1]})`}>
      <rect x={p[0] - size * (0.45 + 0.55 * text.length)} y={p[1] - size * 0.62} width={size * (0.9 + 1.1 * text.length)} height={size * 1.24} rx={18} fill="none" stroke={color} strokeWidth={10} />
      <text x={p[0]} y={p[1]} fill={color} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fontFamily={ZH_FONT}>
        {text}
      </text>
    </g>
  );

/** A small price tag icon (drawn at p, 0.5 scale ≈ 70 px). */
export const TagIcon: React.FC<{ p: Pt; o?: number; color?: string; s?: number }> = ({ p, o = 1, color = C.violet, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <path d="M-34 -10 L-8 -36 L34 -36 L34 6 L8 32 Z" transform="translate(0 4)" fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={16} cy={-22} r={6} fill={color} />
    </g>
  );

/** A simple jacket icon. */
export const JacketIcon: React.FC<{ p: Pt; o?: number; color?: string }> = ({ p, o = 1, color = C.violet }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]})`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-22 -40 L-52 -26 L-62 22 L-40 26 L-38 -4 L-38 48 L38 48 L38 -4 L40 26 L62 22 L52 -26 L22 -40 Q0 -20 -22 -40 Z" />
      <path d="M0 -24 L0 48" />
    </g>
  );

/** Lock icon (brown cups). */
export const Lock: React.FC<{ p: Pt; o?: number; s?: number }> = ({ p, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <rect x={-13} y={-4} width={26} height={20} rx={4} fill="#fff" stroke={C.ink} strokeWidth={3} />
      <path d="M-8 -4 V-11 A8 8 0 0 1 8 -11 V-4" fill="none" stroke={C.ink} strokeWidth={3.5} />
    </g>
  );

/** Club icon (traps): a row of n dots. */
export const DotRow: React.FC<{ x: number; y: number; n: number; color: string; r?: number; gap?: number; o?: number; per?: number; shown?: number }> = ({ x, y, n, color, r = 11, gap = 30, o = 1, per = 20, shown }) => {
  if (o <= 0) return null;
  const k = shown ?? n;
  return (
    <g opacity={o}>
      {Array.from({ length: Math.min(n, k) }, (_, i) => (
        <circle key={i} cx={x + (i % per) * gap} cy={y + Math.floor(i / per) * gap} r={r} fill={i >= 40 ? UP : color} />
      ))}
    </g>
  );
};
