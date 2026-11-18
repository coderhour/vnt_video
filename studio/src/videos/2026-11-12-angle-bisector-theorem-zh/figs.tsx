import { ease } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, GREY, Lbl, Seg, SLT, VIO, view, type Map } from './parts';

export type V = [number, number];

// ---------- maths helpers (y up) ----------
export const footOf = (p: V, a: V, b: V): V => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
export const reflectOver = (p: V, a: V, b: V): V => {
  const f = footOf(p, a, b);
  return [2 * f[0] - p[0], 2 * f[1] - p[1]];
};
export const apexOf = (ab: number, ac: number, bc: number): V => {
  const x = (ab * ab - ac * ac + bc * bc) / (2 * bc);
  return [x, Math.sqrt(ab * ab - x * x)];
};
export const lerpV = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- Figure F: AB = 6, AC = 8, BC = 7, BD = 3, DC = 4 ----------
export const FB: V = [0, 0];
export const FC: V = [7, 0];
export const FA: V = apexOf(6, 8, 7);
export const FD: V = [3, 0];
export const FM: V = [3.5, 0];
export const FH: V = [FA[0], 0];
export const FP: V = footOf(FD, FA, FB);
export const FQ: V = footOf(FD, FA, FC);
export const FBp: V = reflectOver(FB, FA, FD);
export const MF = view(170, 745, 95);

/** Pixel point flipped across the (pixel) line a-b by fraction t (0 = in place, 1 = reflected): a rigid flip. */
export const flipPx = (p: Pt, a: Pt, b: Pt, t: number): Pt => {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const l = Math.hypot(ux, uy);
  const nx = ux / l;
  const ny = uy / l;
  const rx = p[0] - a[0];
  const ry = p[1] - a[1];
  const par = rx * nx + ry * ny;
  const px = rx - par * nx;
  const py = ry - par * ny; // perpendicular part
  const s = Math.cos(Math.PI * t);
  return [a[0] + par * nx + px * s, a[1] + par * ny + py * s];
};

const polyPts = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ');

// ---------- primitives ----------
/** Angle mark at maths vertex v between rays to p and q, radius r px, optional tick across the arc. */
export const AngMark: React.FC<{ m: Map; v: V; p: V; q: V; r?: number; color?: string; o?: number; w?: number; tick?: boolean }> = ({ m, v, p, q, r = 70, color = GRN, o = 1, w = 7, tick = true }) => {
  if (o <= 0) return null;
  const c = m(v);
  const a0 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  const a1 = Math.atan2(q[1] - v[1], q[0] - v[0]);
  let d = a1 - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const P = (a: number, rr: number): Pt => [c[0] + rr * Math.cos(a), c[1] - rr * Math.sin(a)];
  const pts = Array.from({ length: 17 }, (_, i) => P(a0 + (d * i) / 16, r));
  const am = a0 + d / 2;
  const t0 = P(am, r - 14);
  const t1 = P(am, r + 14);
  return (
    <g opacity={o} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={polyPts(pts)} />
      {tick && <line x1={t0[0]} y1={t0[1]} x2={t1[0]} y2={t1[1]} />}
    </g>
  );
};

/** Flat bracket under a horizontal pixel span (x0..x1) at y. */
export const Under: React.FC<{ x0: number; x1: number; y: number; color: string; o?: number; w?: number }> = ({ x0, x1, y, color, o = 1, w = 6 }) =>
  o <= 0 ? null : <path d={`M ${x0 + 4} ${y - 14} Q ${x0 + 4} ${y} ${x0 + 18} ${y} L ${x1 - 18} ${y} Q ${x1 - 4} ${y} ${x1 - 4} ${y - 14}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

/** Soft round glow behind a label. */
export const Glow: React.FC<{ p: Pt; color: string; o?: number; r?: number }> = ({ p, color, o = 1, r = 44 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={0.22 * o} />;

export const Dot2: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

/** Short equal-length mark across segment pq (n strokes). */
export const EqTick: React.FC<{ p: Pt; q: Pt; n?: number; color?: string; o?: number; s?: number }> = ({ p, q, n = 1, color = SLT, o = 1, s = 17 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * s} y1={cy + ux * s} x2={cx + uy * s} y2={cy - ux * s} />;
      })}
    </g>
  );
};

export const RtMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number; color?: string }> = ({ at: t, toward, along, o = 1, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

/** Label that sits `d` px off pixel point p in direction (dx, dy) (unit-ish). */
export const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

// ---------- the formula triangle ----------
export type FigFProps = {
  m?: Map;
  o?: number;
  bis?: number; // bisector drawn 0..1 (A -> D)
  arcs?: number; // arcs + ticks opacity
  arcW?: number;
  letters?: number; // A B C
  dl?: number; // D label
  c?: { ab?: number; bd?: number; ac?: number; dc?: number }; // pair colour strength
  tint?: [number, number]; // ABD, ADC fills
  fold?: number; // bisector turns into a dashed fold line
  dim?: number; // dim whole figure
  sideW?: number;
  bisCol?: string;
  noBis?: boolean;
};

export const FigF: React.FC<FigFProps> = ({ m = MF, o = 1, bis = 1, arcs = 1, arcW = 7, letters = 1, dl = 1, c = {}, tint = [0, 0], fold = 0, dim = 0, sideW = 7, bisCol = GRN, noBis }) => {
  const A = m(FA);
  const B = m(FB);
  const Cc = m(FC);
  const D = m(FD);
  const base = '#6b7385';
  const tip = lerpP(A, D, bis);
  const k = m([1, 0])[0] - m([0, 0])[0];
  return (
    <g opacity={o * (1 - 0.7 * dim)}>
      {tint[0] > 0 && <polygon points={polyPts([A, B, D])} fill={VIO} fillOpacity={0.2 * tint[0]} />}
      {tint[1] > 0 && <polygon points={polyPts([A, D, Cc])} fill={AMB} fillOpacity={0.22 * tint[1]} />}
      <polygon points={polyPts([A, B, Cc])} fill="none" stroke={base} strokeWidth={sideW} strokeLinejoin="round" />
      <Seg a={A} b={B} color={VIO} w={sideW + 4} o={c.ab ?? 0} />
      <Seg a={B} b={D} color={VIO} w={sideW + 4} o={c.bd ?? 0} />
      <Seg a={A} b={Cc} color={AMB} w={sideW + 4} o={c.ac ?? 0} />
      <Seg a={D} b={Cc} color={AMB} w={sideW + 4} o={c.dc ?? 0} />
      {!noBis && bis > 0 && <Seg a={A} b={tip} color={bisCol} w={6} o={1 - fold} />}
      {!noBis && bis > 0 && fold > 0 && <Seg a={A} b={tip} color={bisCol} w={6} o={fold} dash="18 12" />}
      <AngMark m={m} v={FA} p={FB} q={FD} r={1.5 * k} color={GRN} o={arcs} w={arcW} />
      <AngMark m={m} v={FA} p={FD} q={FC} r={1.5 * k} color={GRN} o={arcs} w={arcW} />
      <Lbl p={[A[0], A[1] - 48]} text="A" o={letters} size={54} />
      <Lbl p={[B[0] - 48, B[1] + 34]} text="B" o={letters} size={54} />
      <Lbl p={[Cc[0] + 46, Cc[1] + 34]} text="C" o={letters} size={54} />
      <Lbl p={[D[0] + 10, D[1] - 68]} text="D" o={dl} size={54} />
    </g>
  );
};

/** Wrap an eased 0..1 value: pulse between a and b frames. */
export const pul = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const hx = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
/** Mix two #rrggbb colours, t = 0..1. */
export const mixc = (a: string, b: string, t: number) => {
  const p = hx(a);
  const q = hx(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

export const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
