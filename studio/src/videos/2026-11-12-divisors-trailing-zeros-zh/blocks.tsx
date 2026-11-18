import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, PINK, TEAL } from './parts';

// Figure B: the five-block towers of 30! (screen px, y down).
export const COLX = [460, 660, 860, 1060, 1260, 1460]; // columns for 5, 10, 15, 20, 25, 30
export const COLN = [5, 10, 15, 20, 25, 30];
export const BASE = 770;
export const BW = 150;
export const BH = 80;
export const rowY = (r: number) => 680 - 90 * r; // r = 0, 1, 2 (top y of the block)
export const ROWC = [TEAL, AMB, PINK];

/** One five-block: solid row colour, white 5. */
export const Blk: React.FC<{ x: number; y: number; color: string; o?: number; dy?: number; w?: number; h?: number; fs?: number; label?: string; glow?: number }> = ({ x, y, color, o = 1, dy = 0, w = BW, h = BH, fs = 48, label = '5', glow = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {glow > 0 && <rect x={x - 8} y={y + dy - 8} width={w + 16} height={h + 16} rx={18} fill="none" stroke={color} strokeWidth={6} opacity={glow} />}
      <rect x={x} y={y + dy} width={w} height={h} rx={12} fill={color} />
      <text x={x + w / 2} y={y + dy + h / 2 + 2} fill="#fff" fontFamily={ZH_FONT} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
        {label}
      </text>
    </g>
  );

export type TowerOpts = {
  b1?: (number | null)[]; // frame each row-1 block lands (null = not there)
  b2?: number | null; // row-2 block on column 25
  glow?: number[]; // per column glow 0..1
  labels?: number[]; // per column label opacity (drawn by the caller when absent)
  rowGlow?: [number, number, number];
  baseO?: number;
  scale?: number; // visual only: wrap in a transform
};

/** Row-1/row-2 blocks and the base line. Labels under the base are the caller's (they are tiles that fly down). */
export const Tower30: React.FC<TowerOpts> = ({ b1 = [], b2 = null, glow = [], rowGlow = [0, 0, 0], baseO = 1 }) => {
  const f = useCurrentFrame();
  const drop = (t: number | null | undefined) => (t === null || t === undefined ? 0 : ease(f, t, 12));
  return (
    <g>
      <line x1={330} x2={1590} y1={BASE} y2={BASE} stroke="#94a3b8" strokeWidth={3} opacity={baseO} />
      {COLX.map((cx, i) => {
        const p = drop(b1[i]);
        return <Blk key={`a${i}`} x={cx - BW / 2} y={rowY(0)} color={TEAL} o={p} dy={-(1 - p) * 90} glow={Math.max(glow[i] ?? 0, rowGlow[0] * 0.8)} />;
      })}
      {(() => {
        const p = drop(b2);
        return <Blk x={COLX[4] - BW / 2} y={rowY(1)} color={AMB} o={p} dy={-(1 - p) * 90} glow={Math.max(0, rowGlow[1])} />;
      })()}
    </g>
  );
};

/** Plain tile for a number strip / tower labels. */
export const Tile: React.FC<{ x: number; y: number; n: number | string; color?: string; bg?: string; o?: number; w?: number; h?: number; fs?: number; stroke?: string }> = ({ x, y, n, color = C.ink, bg = '#fff', o = 1, w = 100, h = 80, fs = 48, stroke = C.line }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={14} fill={bg} stroke={stroke} strokeWidth={3} />
      <text x={x + w / 2} y={y + h / 2 + 2} fill={color} fontFamily={ZH_FONT} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
        {n}
      </text>
    </g>
  );

/** Strip tile position for n = 1..30 (two rows of 15). */
export const stripXY = (n: number): [number, number] => {
  const i = (n - 1) % 15;
  return [135 + 110 * i, n <= 15 ? 150 : 250];
};

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};
