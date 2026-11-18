import { ease } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, Lbl, VIO } from './parts';

// Circle geometry helpers. Maths angles in degrees, counter-clockwise from +x; screen y points down.
export type G = { cx: number; cy: number; k: number; R: number }; // k px per unit, R radius in units
export const FIG: G = { cx: 560, cy: 470, k: 70, R: 5 };
export const FIGQ: G = { cx: 560, cy: 470, k: 26, R: 13 };
export const rad = (d: number) => (d * Math.PI) / 180;
export const pt = (g: G, deg: number, r = g.R): Pt => [g.cx + r * g.k * Math.cos(rad(deg)), g.cy - r * g.k * Math.sin(rad(deg))];
export const pu = (g: G, x: number, y: number): Pt => [g.cx + x * g.k, g.cy - y * g.k];
export const O = (g: G): Pt => [g.cx, g.cy];
/** Direction of b seen from a, maths degrees. */
export const dirOf = (a: Pt, b: Pt) => (Math.atan2(-(b[1] - a[1]), b[0] - a[0]) * 180) / Math.PI;
/** Angle a-v-b in degrees (0..180). */
export const angAt = (a: Pt, v: Pt, b: Pt) => {
  const d = Math.abs(dirOf(v, a) - dirOf(v, b)) % 360;
  return Math.min(d, 360 - d);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpP = (a: Pt, b: Pt, t: number): Pt => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const polar = (v: Pt, deg: number, d: number): Pt => [v[0] + d * Math.cos(rad(deg)), v[1] - d * Math.sin(rad(deg))];
export const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const W = (d: number) => ((d % 360) + 360) % 360;

export const INK = C.ink;
export const GREY = '#c9cdd8';

export const Circ: React.FC<{ g: G; o?: number; r?: number }> = ({ g, o = 1, r = g.R }) => <circle cx={g.cx} cy={g.cy} r={r * g.k} fill="none" stroke={GREY} strokeWidth={4} opacity={o} />;

/** Arc on the circle from maths angle a0 counter-clockwise to a1. */
export const ArcS: React.FC<{ g: G; a0: number; a1: number; color?: string; w?: number; o?: number; r?: number }> = ({ g, a0, a1, color = AMB, w = 10, o = 1, r = g.R }) => {
  if (o <= 0) return null;
  const span = W(a1 - a0) || (a1 !== a0 ? 360 : 0);
  if (span <= 0.01) return null;
  const s = pt(g, a0, r);
  const e = pt(g, a0 + (span >= 359.99 ? 359.9 : span), r);
  return <path d={`M ${s[0]} ${s[1]} A ${r * g.k} ${r * g.k} 0 ${span > 180 ? 1 : 0} 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** A line a->b that has drawn `p` (0..1) of its length. */
export const Ln: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; p?: number; dash?: string }> = ({ a, b, color = INK, w = 4, o = 1, p = 1, dash }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

export const Dt: React.FC<{ p: Pt; color?: string; r?: number; o?: number; ring?: number }> = ({ p, color = INK, r = 10, o = 1, ring = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {ring > 0 && <circle cx={p[0]} cy={p[1]} r={r + 12 + (1 - ring) * 14} fill="none" stroke={color} strokeWidth={5} opacity={ring} />}
      <circle cx={p[0]} cy={p[1]} r={r} fill={color} />
    </g>
  );

/** Angle wedge at v between the rays toward a and b (always the angle < 180). Filled 30 %, 3 px outline. */
export const Wedge: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number; fo?: number; w?: number }> = ({ v, a, b, r = 56, color, o = 1, fo = 0.3, w = 3 }) => {
  if (o <= 0) return null;
  const da = dirOf(v, a);
  let d = W(dirOf(v, b) - da);
  if (d > 180) d -= 360;
  const p0 = polar(v, da, r);
  const p1 = polar(v, da + d, r);
  return (
    <g opacity={o}>
      <path d={`M ${v[0]} ${v[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${d > 0 ? 0 : 1} ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={fo} stroke={color} strokeWidth={w} strokeLinejoin="round" />
    </g>
  );
};
/** Where to put a label for a wedge: along the bisector, `d` px from v. */
export const wedgeLbl = (v: Pt, a: Pt, b: Pt, d: number): Pt => {
  const da = dirOf(v, a);
  let x = W(dirOf(v, b) - da);
  if (x > 180) x -= 360;
  return polar(v, da + x / 2, d);
};

/** Filled polygon tint. */
export const Tint: React.FC<{ pts: Pt[]; color: string; o?: number; fo?: number }> = ({ pts, color, o = 1, fo = 0.14 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fo * o} />;

/** Outward point label for a point on the circle (angle deg), `d` px beyond the circle. */
export const OutLbl: React.FC<{ g: G; deg: number; text: string; d?: number; o?: number; color?: string; size?: number }> = ({ g, deg, text, d = 52, o = 1, color = INK, size = 52 }) => (
  <Lbl p={polar(O(g), deg, g.R * g.k + d)} text={text} o={o} color={color} size={size} />
);

/** Right-angle square at v between rays to a and b. */
export const Sq: React.FC<{ v: Pt; a: Pt; b: Pt; s?: number; color?: string; o?: number }> = ({ v, a, b, s = 26, color = GRN, o = 1 }) => {
  if (o <= 0) return null;
  const da = dirOf(v, a);
  const db = dirOf(v, b);
  const p0 = polar(v, da, s);
  const p1 = polar(p0, db, s);
  const p2 = polar(v, db, s);
  return <path d={`M ${p0[0]} ${p0[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" opacity={o} />;
};

/** A big pill label in HTML over the stage (x,y = top-left). */
export const Chip: React.FC<{ x: number; y: number; o: number; color: string; size?: number; children: React.ReactNode; center?: boolean }> = ({ x, y, o, color, size = 44, children, center }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: center ? x - 600 : x, width: center ? 1200 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : undefined, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, pointerEvents: 'none' }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );

export const fade = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

/** The standard Figure F: circle + A,B + points. Maths constants from verify.py. */
export const A_DEG = 220;
export const B_DEG = 330;
export const C_DEG = 110;
export const D_DEG = 290;

void VIO;
