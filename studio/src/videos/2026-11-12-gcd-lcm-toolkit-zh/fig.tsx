import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, VIO } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const NEUTRAL = '#e8edf5';
export const SLATE = '#8793a8';
export const GHOST = 0.3;

const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

/** One square cut off the rectangle (units); `rem` = the leftover rectangle [x, y, w, h] after the cut. */
export type Cut = { x: number; y: number; s: number; rem: [number, number, number, number] };
export type Tile = { x: number; y: number; s: number; cut: number };
export type TileSet = { tiles: Tile[]; at: number; step: number; color?: string; dashed?: boolean; out?: number; slide?: boolean; pulse?: [number, number] };

export const R_CUTS: Cut[] = [
  { x: 0, y: 0, s: 6, rem: [6, 0, 15, 6] },
  { x: 6, y: 0, s: 6, rem: [12, 0, 9, 6] },
  { x: 12, y: 0, s: 6, rem: [18, 0, 3, 6] },
  { x: 18, y: 0, s: 3, rem: [18, 3, 3, 3] },
];
/** 14 side-3 tiles of the 21 x 6 rectangle, row by row; each belongs to the cut square that contains it. */
export const R_TILES3: Tile[] = [0, 1].flatMap((j) =>
  [0, 1, 2, 3, 4, 5, 6].map((i): Tile => ({ x: 3 * i, y: 3 * j, s: 3, cut: i < 2 ? 0 : i < 4 ? 1 : i < 6 ? 2 : j === 0 ? 3 : -1 })),
);
/** 30 side-2 tiles (10 across, 3 down): they leave a 1-unit strip. */
export const R_TILES2: Tile[] = [0, 1, 2].flatMap((j) => Array.from({ length: 10 }, (_, i): Tile => ({ x: 2 * i, y: 2 * j, s: 2, cut: -1 })));
export const E1_CUTS: Cut[] = [
  { x: 0, y: 0, s: 1001, rem: [1001, 0, 308, 1001] },
  { x: 1001, y: 0, s: 308, rem: [1001, 308, 308, 693] },
  { x: 1001, y: 308, s: 308, rem: [1001, 616, 308, 385] },
  { x: 1001, y: 616, s: 308, rem: [1001, 924, 308, 77] },
];

export type Lab = { text: string; color: string };

export const RectFig: React.FC<{
  ox: number;
  oy: number;
  k: number;
  w: number;
  h: number;
  cuts: Cut[];
  cutAt: number[];
  lift?: number; // px a cut square rises (0 = ghost in place)
  restoreAt?: number; // all cuts come back (last first)
  glow?: number; // the last leftover glows green from this frame
  tileSets?: TileSet[];
  wl?: Lab | null; // label under the whole rectangle
  hl?: Lab | null; // label left of it
  lefts?: Lab[]; // labels under each leftover, one per cut
  hlFade?: number; // frame when the height label ghosts
  labSize?: number;
  labAt?: number[]; // frame each leftover label appears (default: 16 frames after its cut)
  o?: number;
}> = ({ ox, oy, k, w, h, cuts, cutAt, lift = 0, restoreAt, glow, tileSets = [], wl, hl, lefts, hlFade, labSize = 56, labAt, o = 1 }) => {
  const f = useCurrentFrame();
  const n = cuts.length;
  const rst = (i: number) => (restoreAt === undefined ? 0 : ease(f, restoreAt + (n - 1 - i) * 6, 14));
  const p = cuts.map((_, i) => ease(f, cutAt[i], 14) * (1 - rst(i)));
  const g = cuts.map((_, i) => ease(f, cutAt[i] + 10, 14) * (1 - rst(i)));
  let last = -1;
  p.forEach((v, i) => {
    if (v > 0.01) last = i;
  });
  const reg = last < 0 ? [0, 0, w, h] : cuts[last].rem;
  const P = (u: number, v: number): [number, number] => [ox + u * k, oy + v * k];
  const renderTile = (t: Tile, ts: TileSet, idx: number) => {
    const t0 = ts.at + idx * ts.step;
    const a = ease(f, t0, 8) * (1 - (ts.out === undefined ? 0 : ease(f, ts.out, 10)));
    if (a <= 0.01) return null;
    const col = ts.color ?? GRN;
    const pl = ts.pulse ? ease(f, ts.pulse[0], 6) * (1 - ease(f, ts.pulse[1], 6)) : 0;
    const dx = ts.slide ? (1 - ease(f, t0, 14)) * -t.s * k * 1.6 : 0;
    const [px, py] = P(t.x, t.y);
    const col2 = ts.dashed ? '#9aa3b5' : col;
    return (
      <rect
        key={`${t.x}-${t.y}-${t.s}`}
        x={px + dx + 2}
        y={py + 2}
        width={t.s * k - 4}
        height={t.s * k - 4}
        rx={Math.min(8, t.s * k * 0.12)}
        fill={ts.dashed ? 'rgba(154,163,181,0.12)' : `rgba(12,194,129,${0.15 + 0.2 * pl})`}
        stroke={col2}
        strokeWidth={Math.max(1.5, Math.min(4, t.s * k * 0.05)) + 3 * pl}
        strokeDasharray={ts.dashed ? `${Math.max(4, t.s * k * 0.1)} ${Math.max(3, t.s * k * 0.07)}` : undefined}
        opacity={a}
      />
    );
  };
  const allTiles = (cutIdx: number) =>
    tileSets.map((ts, si) =>
      ts.tiles.map((t, idx) => (t.cut === cutIdx ? <g key={`${si}-${idx}`}>{renderTile(t, ts, idx)}</g> : null)),
    );
  const gl = glow === undefined ? 0 : ease(f, glow, 12);
  const lastRem = cuts[n - 1].rem;
  const [lx, ly] = P(lastRem[0], lastRem[1]);
  return (
    <g opacity={o}>
      <rect x={P(reg[0], reg[1])[0]} y={P(reg[0], reg[1])[1]} width={reg[2] * k} height={reg[3] * k} fill={C.card} stroke={SLATE} strokeWidth={3} />
      {last === n - 1 && gl > 0 && (
        <rect x={lx} y={ly} width={lastRem[2] * k} height={lastRem[3] * k} fill={`rgba(12,194,129,${0.3 * gl})`} stroke={GRN} strokeWidth={4 + 6 * gl} style={{ filter: `drop-shadow(0 0 ${18 * gl}px rgba(12,194,129,0.9))` }} />
      )}
      {allTiles(-1)}
      {cuts.map((c, i) => {
        if (p[i] <= 0.01) return null;
        const [sx, sy] = P(c.x, c.y);
        const moving = g[i] < 0.6;
        return (
          <g key={i} transform={`translate(0 ${-lift * p[i]})`} opacity={1 - (1 - GHOST) * g[i]}>
            <rect x={sx} y={sy} width={c.s * k} height={c.s * k} fill={NEUTRAL} stroke={moving ? VIO : SLATE} strokeWidth={moving ? 6 : 3} />
            {allTiles(i)}
          </g>
        );
      })}
      {/* tiles of squares not cut yet or of the leftover, drawn over the region */}
      {cuts.map((c, i) => (p[i] <= 0.01 ? <g key={`u${i}`}>{allTiles(i)}</g> : null))}
      {wl && (
        <text x={ox + (w * k) / 2} y={oy + h * k + 58} textAnchor="middle" dominantBaseline="central" fontFamily={ZH_FONT} fontWeight={900} fontSize={labSize} fill={wl.color} opacity={(1 - 0.65 * ease(f, cutAt[0], 10) * (1 - rst(0))) * 1}>
          {wl.text}
        </text>
      )}
      {hl && (
        <text x={ox - 24} y={oy + (h * k) / 2} textAnchor="end" dominantBaseline="central" fontFamily={ZH_FONT} fontWeight={900} fontSize={labSize} fill={hl.color} opacity={1 - (hlFade === undefined ? 0 : 0.65 * ease(f, hlFade, 10))}>
          {hl.text}
        </text>
      )}
      {lefts?.map((lb, i) => {
        const c = cuts[i];
        const a = ease(f, labAt?.[i] ?? cutAt[i] + 16, 8) * (1 - (i < n - 1 ? ease(f, cutAt[i + 1], 8) : 0)) * (1 - rst(i));
        if (a <= 0.01) return null;
        return (
          <text key={i} x={ox + (c.rem[0] + c.rem[2] / 2) * k} y={oy + (c.rem[1] + c.rem[3]) * k + 58} textAnchor="middle" dominantBaseline="central" fontFamily={ZH_FONT} fontWeight={900} fontSize={labSize} fill={i === n - 1 && glow !== undefined ? mix(VIO, GRN, gl) : lb.color} opacity={a}>
            {lb.text}
          </text>
        );
      })}
    </g>
  );
};

export const R_LEFTS: Lab[] = [
  { text: '15', color: VIO },
  { text: '9', color: VIO },
  { text: '3', color: VIO },
  { text: '3', color: VIO },
];
export const R_W: Lab = { text: '21', color: BLU };
export const R_H: Lab = { text: '6', color: AMB };
