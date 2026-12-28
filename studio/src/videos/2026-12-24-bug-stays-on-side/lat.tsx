import { useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { NUNITO, GREY, GRN, MUTED, OK, RED, SLATE, VIO, bump, type Pt } from './bits';
import { C } from '../../lib/theme';
import { interpolate } from 'remotion';

/** Lattice placement: maths point (x, y), y UP, to pixels. */
export type Lt = { X0: number; Y0: number; u: number };
export const px = (L: Lt, x: number, y: number): Pt => [L.X0 + L.u * x, L.Y0 - L.u * y];

export const wordPts = (w: string, from: Pt = [0, 0]): Pt[] => {
  const out: Pt[] = [from];
  let [x, y] = from;
  for (const ch of w) {
    if (ch === 'R') x++;
    else y++;
    out.push([x, y]);
  }
  return out;
};
/** Mirror in the line y = x (swap) and in y = x + 1. */
export const mirDiag = (p: Pt): Pt => [p[1], p[0]];
export const mirDash = (p: Pt): Pt => [p[1] - 1, p[0] + 1];

// the sol2 example: R U U R R U R U R U
export const BAD = wordPts('RUURRURURU');
export const TAIL = BAD.slice(3); // from the first touch (1, 2) to (5, 5)
export const TWIN_TAIL = TAIL.map(mirDash); // (1, 2) ... (4, 6)
export const TWIN = wordPts('RUUURURURU'); // fresh path to (4, 6)

type LatP = {
  L: Lt;
  w: number; // columns 0..w
  h: number; // rows 0..h
  n?: number; // the diagonal runs (0,0)..(n,n); default min(w, h)
  shade?: number; // opacity of the off-limits shading (0..1)
  dim?: number; // 0..1: dim points above the diagonal
  diag?: number; // 0..1 diagonal draw progress
  diagW?: number; // diagonal stroke width
  extra?: { xMax: number; yMax: number; o: number };
  ticks?: number; // opacity of axis tick numbers
  off?: { text: string; o: number; p?: Pt };
  yx?: number; // opacity of the line's label
  grid?: number;
};
/** The lattice: grid lines, off-limits shading, diagonal, dots, optional faint extra rows, axis numbers. */
export const Lattice: React.FC<LatP> = ({ L, w, h, n, shade = 1, dim = 1, diag = 1, diagW = 6, extra, ticks = 0, off, yx = 0, grid = 1 }) => {
  const N = n ?? Math.min(w, h);
  const els: React.ReactNode[] = [];
  const A = px(L, 0, 0);
  const B = px(L, N, N);
  const T = px(L, 0, N);
  if (shade > 0) els.push(<polygon key="sh" points={`${A[0]},${A[1]} ${T[0]},${T[1]} ${B[0]},${B[1]}`} fill="#8a91a0" opacity={0.16 * shade} />);
  const line = (x1: number, y1: number, x2: number, y2: number, o: number, k: string) => {
    const p = px(L, x1, y1);
    const q = px(L, x2, y2);
    els.push(<line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#d3d8e3" strokeWidth={3} opacity={o * grid} />);
  };
  for (let y = 0; y <= h; y++) line(0, y, w, y, 1, `h${y}`);
  for (let x = 0; x <= w; x++) line(x, 0, x, h, 1, `v${x}`);
  const dot = (x: number, y: number, o: number, k: string) => {
    const p = px(L, x, y);
    const above = y > x && x <= N && y <= N;
    els.push(<circle key={k} cx={p[0]} cy={p[1]} r={8} fill={SLATE} opacity={o * (above ? 1 - 0.65 * dim : 1)} />);
  };
  for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) dot(x, y, 1, `d${x},${y}`);
  if (extra && extra.o > 0) {
    for (let y = h + 1; y <= extra.yMax; y++) line(0, y, extra.xMax, y, extra.o, `eh${y}`);
    for (let x = 0; x <= extra.xMax; x++) line(x, h, x, extra.yMax, extra.o, `ev${x}`);
    for (let y = h + 1; y <= extra.yMax; y++) for (let x = 0; x <= extra.xMax; x++) dot(x, y, extra.o, `ed${x},${y}`);
  }
  if (diag > 0) {
    const E: Pt = [A[0] + (B[0] - A[0]) * diag, A[1] + (B[1] - A[1]) * diag];
    els.push(<line key="dg" x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={GRN} strokeWidth={diagW} strokeLinecap="round" />);
  }
  if (ticks > 0) {
    for (let x = 0; x <= w; x++) {
      const p = px(L, x, 0);
      els.push(<text key={`tx${x}`} x={p[0]} y={p[1] + 72} fill={MUTED} opacity={ticks} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{x}</text>);
    }
    for (let y = 0; y <= h; y++) {
      const p = px(L, 0, y);
      els.push(<text key={`ty${y}`} x={p[0] - 74} y={p[1]} fill={MUTED} opacity={ticks} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle" dominantBaseline="central">{y}</text>);
    }
  }
  if (off && off.o > 0) {
    const c = px(L, off.p?.[0] ?? N * 0.3, off.p?.[1] ?? N * 0.78);
    els.push(
      <g key="off" opacity={off.o}>
        <rect x={c[0] - 135} y={c[1] - 34} width={270} height={68} rx={34} fill="#fff" stroke={C.line} strokeWidth={3} />
        <text x={c[0]} y={c[1] + 2} fill={MUTED} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{off.text}</text>
      </g>,
    );
  }
  if (yx > 0) els.push(<PLbl key="yx" L={L} p={[N, N]} text="y = x" dx={46} color={GRN} o={yx} />);
  return <g>{els}</g>;
};

/** A dashed line y = x + 1 from (0, 1) to (xEnd, xEnd + 1), drawn by `prog`. */
export const Dashed: React.FC<{ L: Lt; prog: number; xEnd?: number; o?: number }> = ({ L, prog, xEnd = 4.6, o = 1 }) => {
  if (prog <= 0 || o <= 0) return null;
  const p = px(L, 0, 1);
  const q = px(L, xEnd * prog, xEnd * prog + 1);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={VIO} strokeWidth={6} strokeDasharray="18 12" strokeLinecap="round" opacity={o} />;
};

/** A path through lattice points, drawn step by step (`prog` 0..1). Straight axis steps only. */
export const PathL: React.FC<{ L: Lt; pts: Pt[]; prog?: number; color?: string; w?: number; o?: number; hi?: number }> = ({ L, pts, prog = 1, color = GRN, w = 11, o = 1, hi = 0 }) => {
  if (o <= 0 || prog <= 0) return null;
  const n = pts.length - 1;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const fr = Math.max(0, Math.min(1, prog * n - i));
        if (fr <= 0) return null;
        const p = px(L, pts[i][0], pts[i][1]);
        const q = px(L, pts[i + 1][0], pts[i + 1][1]);
        return <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * fr} y2={p[1] + (q[1] - p[1]) * fr} stroke={color} strokeWidth={w} strokeLinecap="round" />;
      })}
      {hi > 0 && (() => {
        const p = px(L, BAD[2][0], BAD[2][1]);
        const q = px(L, BAD[3][0], BAD[3][1]);
        return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#ffd43b" strokeWidth={w + 12 * hi} strokeLinecap="round" opacity={hi * 0.55} />;
      })()}
    </g>
  );
};

/** The bug: a small dark body with legs and feelers, walking `pts` dot by dot (`prog` 0..1, axis steps only). */
export const Bug: React.FC<{ L: Lt; pts: Pt[]; prog?: number; o?: number; k?: number }> = ({ L, pts, prog = 1, o = 1, k = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const n = pts.length - 1;
  const d = Math.max(0, Math.min(n, prog * n));
  const i = Math.min(n - 1, Math.floor(d));
  const [a, b] = n > 0 ? [pts[i], pts[i + 1]] : [pts[0], pts[0]];
  const fr = n > 0 ? d - i : 0;
  const c = px(L, a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr);
  const wig = 4 * Math.sin(f / 4);
  return (
    <g transform={`translate(${c[0]} ${c[1]}) scale(${k})`} opacity={o} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
      {[-11, 0, 11].map((y, j) => (
        <path key={y} d={`M -14 ${y} L -31 ${y + (j - 1) * 6 + (j % 2 ? wig : -wig) * 0.6} M 14 ${y} L 31 ${y + (j - 1) * 6 + (j % 2 ? -wig : wig) * 0.6}`} />
      ))}
      <path d={`M -7 -18 Q -10 -30 ${-17 + wig} -37 M 7 -18 Q 10 -30 ${17 + wig} -37`} />
      <circle r={20} fill={C.ink} stroke="#fff" strokeWidth={3} />
      <path d="M 0 -8 V 14" stroke="#fff" strokeWidth={3} opacity={0.6} />
    </g>
  );
};

export const Ring: React.FC<{ L: Lt; p: Pt; color?: string; r?: number; o?: number; w?: number }> = ({ L, p, color = GRN, r = 40, o = 1, w = 8 }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

/** Number badge on a lattice point (pops at frame `at`). */
export const Badge: React.FC<{ L: Lt; p: Pt; v: string | number; at: number; color?: string; bg?: string; o?: number; size?: number; ring?: string; grow?: number; dx?: number }> = ({ L, p, v, at: a, color = GRN, bg = '#fff', o = 1, size = 48, ring, grow = 0, dx = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, a, fps) * (1 + 0.28 * grow);
  const oo = o * Math.min(1, s * 2);
  if (s <= 0.01 || oo <= 0) return null;
  const c = px(L, p[0], p[1]);
  const t = String(v);
  const wd = t.length * size * 0.6 + 28;
  const ht = size * 1.2;
  return (
    <g transform={`translate(${c[0] + dx} ${c[1]}) scale(${s})`} opacity={oo}>
      <rect x={-wd / 2} y={-ht / 2} width={wd} height={ht} rx={ht * 0.4} fill={bg} stroke={ring ?? C.line} strokeWidth={ring ? 6 : 3} />
      <text y={3} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {t}
      </text>
    </g>
  );
};

/** Straight arrow in pixels, shortened by `gap` at both ends. */
export const Arr: React.FC<{ p: Pt; q: Pt; color: string; w?: number; o?: number; gap?: number; head?: number; dash?: string; prog?: number }> = ({ p, q, color, w = 8, o = 1, gap = 30, head = 22, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const Ln = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / Ln;
  const uy = (q[1] - p[1]) / Ln;
  const a: Pt = [p[0] + ux * gap, p[1] + uy * gap];
  const b0: Pt = [q[0] - ux * gap, q[1] - uy * gap];
  const b: Pt = [a[0] + (b0[0] - a[0]) * prog, a[1] + (b0[1] - a[1]) * prog];
  const ang = Math.atan2(uy, ux);
  const h = (d: number) => `${b[0] - head * Math.cos(ang + d)} ${b[1] - head * Math.sin(ang + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeDasharray={dash} />
      {prog > 0.7 && <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

/** Text label drawn in the SVG, with a white backing. */
export const PLbl: React.FC<{ L: Lt; p: Pt; text: string; dx?: number; dy?: number; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' }> = ({ L, p, text, dx = 0, dy = 0, color = C.ink, size = 48, o = 1, anchor = 'start' }) => {
  if (o <= 0) return null;
  const c = px(L, p[0], p[1]);
  return (
    <text x={c[0] + dx} y={c[1] + dy} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** The counting table for the square lattice (x, y in 0..6; blocked above the diagonal = 0). */
export const TABLE: number[][] = (() => {
  const t: number[][] = [];
  for (let x = 0; x <= 6; x++) {
    t[x] = [];
    for (let y = 0; y <= 6; y++) {
      if (y > x) t[x][y] = 0;
      else if (x === 0 && y === 0) t[x][y] = 1;
      else t[x][y] = (x > 0 ? t[x - 1][y] : 0) + (y > 0 ? t[x][y - 1] : 0);
    }
  }
  return t;
})();

export { clamp, ease, interpolate, bump, OK, RED, GREY, VIO };
