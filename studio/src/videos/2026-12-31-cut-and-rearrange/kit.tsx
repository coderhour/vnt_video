import { interpolateColors } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

// Colours: amber = a piece we moved or copied, green = easy shape found, blue = what we want.
export const AMB = '#f59e0b';
export const AMB_T = '#fce1b5';
export const GRN = '#0cc281';
export const GRN_T = '#d0f2e5';
export const BLU = '#3b82f6';
export const BLU_T = '#dbe7fd';
export const PUR = '#7b61ff';
export const GRASS = '#7ba05b';
export const GRASS_T = '#e4f1d3';
export const PATH_T = '#d5d8e0';

export type P = [number, number];
/** Maths coordinates (y up) to screen. */
export const map = (ox: number, oy: number, k: number) => (p: P): P => [ox + k * p[0], oy - k * p[1]];
const xy = (p: P) => `${p[0].toFixed(3)} ${p[1].toFixed(3)}`;
export const line = (pts: P[]) => `M ${pts.map(xy).join(' L ')}`;
export const poly = (pts: P[]) => `${line(pts)} Z`;
export const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mean = (pts: P[]): P => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
export const mix = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
/** 1 from frame a to frame b, with short fades. */
export const span = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
/** 0 → 1 → 0 bump of `d` frames from t (a pulse). */
export const pulse = (f: number, t: number, d = 24) => (f <= t || f >= t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));

export const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stage>
    <defs>
      {([['hatch', '#8a91a0'], ['hatchR', C.red]] as const).map(([id, c]) => (
        <pattern key={id} id={id} width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={6} height={18} fill={c} fillOpacity={0.6} />
        </pattern>
      ))}
    </defs>
    {children}
  </Stage>
);

export const T: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number; w?: number; halo?: string; up?: boolean; children: React.ReactNode }> = ({ x, y, s = 50, c = C.ink, o = 1, w = 900, halo = C.bg, up, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} opacity={o} textAnchor="middle" dominantBaseline="central" stroke={halo} strokeWidth={8} strokeLinejoin="round" transform={up ? `rotate(-90 ${x} ${y})` : undefined} style={{ paintOrder: 'stroke' }}>{children}</text>
  );

/** A rigid piece: slide (dx, dy), turn `rot` degrees about `about`; `p` = its motion's progress (lifts mid-way, flat at 0 and 1). */
export const Piece: React.FC<{ d: string; c?: string; t?: string; w?: number; o?: number; dx?: number; dy?: number; rot?: number; about?: P; p?: number; at?: P }> = ({ d, c = AMB, t = AMB_T, w = 5, o = 1, dx = 0, dy = 0, rot = 0, about = [0, 0], p = 0, at = [0, 0] }) => {
  if (o <= 0) return null;
  const up = p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
  const s = 1 + 0.03 * up;
  return (
    <g opacity={o} transform={`translate(${dx} ${dy}) rotate(${rot} ${about[0]} ${about[1]}) translate(${at[0]} ${at[1]}) scale(${s}) translate(${-at[0]} ${-at[1]})`} style={up > 0 ? { filter: `drop-shadow(0 ${12 * up}px ${12 * up}px rgba(30,40,80,${0.35 * up}))` } : undefined}>
      <path d={d} fill={t} stroke={c} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};

/** The first part p of a polyline (by length). */
export const upto = (pts: P[], p: number): P[] => {
  const len = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i][0], b[1] - pts[i][1]));
  let left = len.reduce((a, b) => a + b, 0) * p;
  const out: P[] = [pts[0]];
  for (let i = 0; i < len.length && left > 0; i++) {
    out.push(lerp(pts[i], pts[i + 1], Math.min(1, left / len[i])));
    left -= len[i];
  }
  return out;
};
export const Draw: React.FC<{ pts: P[]; p: number; c?: string; w?: number; dash?: boolean; o?: number }> = ({ pts, p, c = C.ink, w = 6, dash, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <path d={line(upto(pts, p))} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '16 13' : undefined} opacity={o} />;

/** Right-angle mark at v between the directions to a and b. */
export const Corner: React.FC<{ v: P; a: P; b: P; s?: number; c?: string; o?: number; w?: number }> = ({ v, a, b, s = 26, c = C.ink, o = 1, w = 5 }) => {
  const u = (q: P): P => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]); return [((q[0] - v[0]) / l) * s, ((q[1] - v[1]) / l) * s]; };
  const [p, q] = [u(a), u(b)];
  return o <= 0 ? null : <path d={line([[v[0] + p[0], v[1] + p[1]], [v[0] + p[0] + q[0], v[1] + p[1] + q[1]], [v[0] + q[0], v[1] + q[1]]])} fill="none" stroke={c} strokeWidth={w} opacity={o} />;
};
/** Equal-length tick across the middle of ab. */
export const Tick: React.FC<{ a: P; b: P; o?: number; c?: string; n?: number }> = ({ a, b, o = 1, c = C.ink, n = 1 }) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  const m = mid(a, b);
  return o <= 0 ? null : (
    <g opacity={o}>
      {range(n).map((i) => {
        const k = (i - (n - 1) / 2) * 13;
        return <line key={i} x1={m[0] + u[0] * k - u[1] * 16} y1={m[1] + u[1] * k + u[0] * 16} x2={m[0] + u[0] * k + u[1] * 16} y2={m[1] + u[1] * k - u[0] * 16} stroke={c} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
/** Straight arrow a → b (`both` = double). */
export const Arrow: React.FC<{ a: P; b: P; c?: string; w?: number; o?: number; both?: boolean; h?: number }> = ({ a, b, c = C.ink, w = 6, o = 1, both, h = 18 }) => {
  if (o <= 0 || Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) return null;
  const an = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (q: P, dir: number): P[] => [[q[0] - h * Math.cos(dir + 0.6), q[1] - h * Math.sin(dir + 0.6)], q, [q[0] - h * Math.cos(dir - 0.6), q[1] - h * Math.sin(dir - 0.6)]];
  return (
    <g opacity={o} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      <path d={line([a, b])} />
      <path d={line(head(b, an))} />
      {both && <path d={line(head(a, an + Math.PI))} />}
    </g>
  );
};

// ---------- figure R: 10 × 6 with a half-circle bite (left) and the same half circle as a bump (right)
export const figR = (ox: number, oy: number, k: number) => {
  const [r, X, Y] = [3 * k, ox + 10 * k, oy - 6 * k];
  const bite = `A ${r} ${r} 0 0 0 ${ox} ${Y}`;
  const bump = `A ${r} ${r} 0 0 1 ${X} ${oy}`;
  return {
    full: `M ${ox} ${Y} H ${X} ${bump} H ${ox} ${bite} Z`,
    body: `M ${ox} ${Y} H ${X} V ${oy} H ${ox} ${bite} Z`,
    bump: `M ${X} ${Y} ${bump} Z`,
    bumpAt: [X + r / 2, oy - r] as P,
    rect: `M ${ox} ${Y} H ${X} V ${oy} H ${ox} Z`,
    edgeL: `M ${ox} ${oy} ${bite}`,
    edgeR: `M ${X} ${Y} ${bump}`,
    slide: -10 * k,
  };
};

// ---------- figure L: lawn 20 × 12, winding path from wave(y) to wave(y) + 2
export const wave = (y: number) => 9 + 2 * Math.sin((Math.PI * y) / 6);
const YS = range(121).map((i) => i / 10);
export const figL = (ox: number, oy: number, k: number) => {
  const m = map(ox, oy, k);
  const e1 = YS.map((y) => m([wave(y), y]));
  const e2 = YS.map((y) => m([wave(y) + 2, y]));
  return {
    m, e1, e2,
    left: poly([m([0, 0]), ...e1, m([0, 12])]),
    right: poly([m([20, 0]), ...e2, m([20, 12])]),
    path: poly([...e1, ...[...e2].reverse()]),
    /** the path from the top edge down to y0 */
    pathFrom: (y0: number) => {
      const ys = [y0, ...YS.filter((y) => y > y0)];
      return poly([...ys.map((y) => m([wave(y), y])), ...ys.reverse().map((y) => m([wave(y) + 2, y]))]);
    },
    rect: (w: number) => poly([m([0, 0]), m([w, 0]), m([w, 12]), m([0, 12])]),
    slide: -2 * k,
  };
};

// ---------- figure T: four right triangles, longest side 10, legs √46 ± 2
export const turn = (p: P): P => [10 - p[1], p[0]]; // quarter turn anticlockwise about (5, 5)
const V: P = [5 + 0.4 * Math.sqrt(46), 4.2];
export const TRIS: P[][] = [[[0, 0], [10, 0], V]];
for (let i = 0; i < 3; i++) TRIS.push(TRIS[i].map(turn));
export const HOLE: P[] = TRIS.map((t) => t[2]);
export const SQ10: P[] = [[0, 0], [10, 0], [10, 10], [0, 10]];

// ---------- figure S: square of side 10, corners joined to the middles of the sides
export const S = { A: [0, 0], B: [10, 0], C: [10, 10], D: [0, 10], M: [5, 0], N: [10, 5], P: [5, 10], Q: [0, 5], K: [4, 2], L: [8, 4], R: [6, 8], U: [2, 6] } as Record<string, P>;
export const S_LINES: [string, string][] = [['A', 'N'], ['B', 'P'], ['C', 'Q'], ['D', 'M']];
export const MIDSQ: P[] = [S.K, S.L, S.R, S.U];
const quarter = (pts: P[], n: number): P[] => (n === 0 ? pts : quarter(pts.map(turn), n - 1));
export const LITTLE = range(4).map((i) => quarter([S.A, S.M, S.K], i));
export const NEIGH = range(4).map((i) => quarter([S.M, S.B, S.L, S.K], i));
/** The four squares made by a neighbour + the half-turned little triangle. */
export const ARM = range(4).map((i) => quarter([S.K, S.L, S.B, [6, -2]], i));

// ---------- the title shape: a rectangle 6 × 3 whose half disc and triangle have slid 6 right / 3 down
export const lump = (ox: number, oy: number, k: number) => {
  const m = map(ox, oy, k);
  const q = (x: number, y: number) => xy(m([x, y]));
  return {
    body: `M ${q(0, 3)} L ${q(2.5, 3)} L ${q(3.5, 2)} L ${q(4.5, 3)} L ${q(6, 3)} L ${q(6, 0)} L ${q(0, 0)} L ${q(0, 0.5)} A ${k} ${k} 0 0 0 ${q(0, 2.5)} Z`,
    disc: `M ${q(0, 0.5)} A ${k} ${k} 0 0 0 ${q(0, 2.5)} Z`,
    tri: poly([m([2.5, 3]), m([3.5, 2]), m([4.5, 3])]),
    rect: poly([m([0, 0]), m([6, 0]), m([6, 3]), m([0, 3])]),
    m,
  };
};

export const Pill: React.FC<{ x: number; y: number; w?: number; t: React.ReactNode; color: string; o?: number; size?: number; solid?: boolean }> = ({ x, y, w, t, color, o = 1, size = 50, solid = true }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', opacity: o, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '0 28px', fontSize: size, fontWeight: 900, lineHeight: 1.3 }}>{t}</div>
  );
