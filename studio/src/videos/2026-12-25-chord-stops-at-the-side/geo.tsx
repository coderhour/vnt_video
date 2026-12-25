import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, At, Chip, Circ, Dt, GREEN, Ln, NEVER, P2, PURPLE, Pg, Svg, win, type Map2, type XY } from './parts';

export const TEAL = '#14b8a6';
export const ORANGE = '#f97316';
export const BLUE = C.blue;
export const O: XY = [0, 0];

// ---------------------------------------------------------------- numbers (maths coords, y up; same construction as verify.py)
export type G = { R: number; A: XY; B: XY; C: XY; D: XY; E: XY; F: XY };
/** Equilateral ABC on a circle, D on arc BC (away from A) with BD = bd and CD = cd; F on DA with DF = bd; E = AD meets BC. */
const mk = (bd: number, cd: number): G => {
  const u = (t: number): XY => [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
  const d1 = (p: XY, q: XY) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  let lo = 210, hi = 330;
  for (let i = 0; i < 80; i++) {
    const mid_ = (lo + hi) / 2;
    if (d1(u(mid_), u(210)) / d1(u(mid_), u(330)) < bd / cd) lo = mid_; else hi = mid_;
  }
  const R = bd / d1(u(lo), u(210));
  const s = (p: XY): XY => [p[0] * R, p[1] * R];
  const A = s(u(90)), B = s(u(210)), C = s(u(330)), D = s(u(lo));
  const t = (B[1] - A[1]) / (D[1] - A[1]);
  const E: XY = [A[0] + t * (D[0] - A[0]), B[1]];
  const k = bd / d1(A, D);
  const F: XY = [D[0] + k * (A[0] - D[0]), D[1] + k * (A[1] - D[1])];
  return { R, A, B, C, D, E, F };
};
export const M = mk(3, 6);
export const V = mk(4, 12);
export const unit = (a: XY, b: XY): XY => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
export const G1: XY = [M.D[0] + unit(M.D, M.B)[0], M.D[1] + unit(M.D, M.B)[1]]; // foot from E on DB (x/2 = 1)
export const G2: XY = [M.D[0] + unit(M.D, M.C)[0], M.D[1] + unit(M.D, M.C)[1]]; // foot from E on DC
export const H: XY = [M.D[0] + 3 * unit(M.B, M.D)[0], M.D[1] + 3 * unit(M.B, M.D)[1]]; // foot from C on line BD past D
export const lerpP = (a: XY, b: XY, t: number): XY => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const deg = (r: number) => (r * 180) / Math.PI;
export const dir = (a: XY, b: XY) => deg(Math.atan2(b[1] - a[1], b[0] - a[0]));
export const rot = (p: XY, c: XY, d: number): XY => {
  const t = (d * Math.PI) / 180;
  const x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(t) - y * Math.sin(t), c[1] + x * Math.sin(t) + y * Math.cos(t)];
};
export const mid = (a: XY, b: XY): XY => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const cen = (a: XY, b: XY, c: XY): XY => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];

export const VB: Map2 = { ox: 440, oy: 470, s: 74 };
export const VL: Map2 = { ox: 490, oy: 80, s: 94 };
export const VV: Map2 = { ox: 440, oy: 470, s: 41 };
// inset around B, D, E, F of the variant, 82 px/unit in a 440 x 440 box
export const IBOX = { x: 1030, y: 430, w: 470, h: 410 };
const ib = [V.B, V.D, V.E, V.F];
const ix = (Math.min(...ib.map((p) => p[0])) + Math.max(...ib.map((p) => p[0]))) / 2;
const iy = (Math.min(...ib.map((p) => p[1])) + Math.max(...ib.map((p) => p[1]))) / 2;
export const VI: Map2 = { ox: IBOX.x + IBOX.w / 2 - 78 * ix - 35, oy: IBOX.y + IBOX.h / 2 + 78 * iy, s: 78 };

export const mapLerp = (a: Map2, b: Map2, t: number): Map2 => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, s: a.s + (b.s - a.s) * t });
export const smooth = (f: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return t * t * (3 - 2 * t);
};


// ---------------------------------------------------------------- marks
/** Angle wedge arc at vertex v from direction a0 to a1 (maths degrees, counter-clockwise), radius rp px. */
export const Ang: React.FC<{ m: Map2; v: XY; a0: number; a1: number; rp?: number; color: string; w?: number; start: number; end?: number; label?: string; lsize?: number; ld?: number; fill?: boolean; op?: number; lo?: XY }> = ({ m, v, a0, a1: a1r, rp = 52, color, w = 8, start, end, label, lsize = 44, ld, fill, op = 1, lo }) => {
  const a1 = a1r < a0 ? a1r + 360 : a1r;
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x, y] = P2(m, v);
  const pt = (a: number, r: number): XY => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0, rp), p1 = pt(a1, rp);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  const am = (a0 + a1) / 2;
  const l = ld ?? rp + 44;
  return (
    <>
      <Svg o={o}>
        {fill ? <path d={`M${x} ${y} L${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={w} strokeLinejoin="round" /> : <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${large} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />}
      </Svg>
      {label && <At m={m} p={v} dx={lo ? lo[0] : l * Math.cos((am * Math.PI) / 180)} dy={lo ? lo[1] : -l * Math.sin((am * Math.PI) / 180)} o={o} color={color} size={lsize}>{label}</At>}
    </>
  );
};

/** Arc of the circle (centre O, radius r) from a0 to a1 (maths degrees, ccw). */
export const ArcOn: React.FC<{ m: Map2; c?: XY; r: number; a0: number; a1: number; color: string; w?: number; start: number; end?: number; op?: number }> = ({ m, c = O, r, a0, a1, color, w = 16, start, end, op = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  const [x, y] = P2(m, c);
  const rp = r * m.s;
  const pt = (a: number): XY => [x + rp * Math.cos((a * Math.PI) / 180), y - rp * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0), p1 = pt(a1);
  return (
    <Svg o={o}>
      <path d={`M${p0[0]} ${p0[1]} A${rp} ${rp} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
    </Svg>
  );
};

export const Pulse: React.FC<{ m: Map2; p: XY; color: string; start: number; r?: number }> = ({ m, p, color, start, r = 30 }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - start) / 36));
  if (t <= 0 || t >= 1) return null;
  const [x, y] = P2(m, p);
  return <Svg><circle cx={x} cy={y} r={r + 28 * t} fill="none" stroke={color} strokeWidth={9} opacity={1 - t} /></Svg>;
};


// ---------------------------------------------------------------- the spin
/** Rigid rotation of triangle (a, b, p) about a by `d` degrees between frames s0 and s1; a faint ghost stays. */
export const Spin: React.FC<{ m: Map2; a: XY; b: XY; p: XY; d: number; s0: number; s1: number; color?: string }> = ({ m, a, b, p, d, s0, s1, color = AMBER }) => {
  const f = useCurrentFrame();
  const t = smooth(f, s0, s1);
  const o = win(f, s0 - 10);
  if (o <= 0) return null;
  const pts = [a, rot(b, a, d * t), rot(p, a, d * t)];
  const px = (q: XY) => P2(m, q).join(',');
  return (
    <Svg>
      <polygon points={[a, b, p].map(px).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeDasharray="12 10" opacity={0.55 * o} strokeLinejoin="round" />
      <polygon points={pts.map(px).join(' ')} fill={color} fillOpacity={0.3 * o} stroke={color} strokeWidth={9} strokeLinejoin="round" opacity={o} />
    </Svg>
  );
};

