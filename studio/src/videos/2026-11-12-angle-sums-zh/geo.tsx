import { useCurrentFrame } from 'remotion';
import { ZH_FONT as NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { F, Lbl, type Map } from './parts';

// ---------- colours (one per quantity, the whole video) ----------
export const VIO = C.violet; // inside angles, corner A
export const BLU = C.blue; // corner C
export const PINK = '#e8559a'; // corner B
export const AMB = C.amber; // outside angles / turns
export const GRN = C.primary; // 180, 360 and every total
export const RED = C.red;
export const TINT = [
  { f: '#dbe8fd', s: '#3c83f6' }, // T1 blue
  { f: '#e9e4ff', s: '#7b61ff' }, // T2 violet
  { f: '#fde2ef', s: '#e8559a' }, // T3 pink
  { f: '#d9f5ea', s: '#0cc281' }, // T4 green
];

// ---------- maths helpers (angles in degrees, counter-clockwise, y up) ----------
export const rad = (a: number) => (a * Math.PI) / 180;
export const hd = (p: Pt, q: Pt) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
export const pol = (c: Pt, r: number, a: number): Pt => [c[0] + r * Math.cos(rad(a)), c[1] - r * Math.sin(rad(a))];
export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mod360 = (a: number) => ((a % 360) + 360) % 360;
/** Point at maths distance d from p in maths direction a. */
export const mp = (p: Pt, d: number, a: number): Pt => [p[0] + d * Math.cos(rad(a)), p[1] + d * Math.sin(rad(a))];

export const A_: Pt = [0, 0];
export const B_: Pt = [9, 0];
export const C_: Pt = [3, 6];
export const TRI: Pt[] = [A_, B_, C_];
export const HEX: Pt[] = [[0, 0], [5, -1], [8, 2], [7, 6], [3, 7], [-1, 4]];
export const HEXM: Pt = [3.667, 3];
export const HEX_CENTRE = HEXM;
export const N9: Pt[] = Array.from({ length: 9 }, (_, k): Pt => [3.2 * Math.cos(rad(90 + 40 * k)), 3.2 * Math.sin(rad(90 + 40 * k))]);
export const HEP: Pt[] = [[0, 0], [3, 0], [4.5, 2.598], [4.5, 5.598], [2.598, 6.696], [0, 5.196], [-1.5, 2.598]];
export const HEP_REG: Pt[] = Array.from({ length: 7 }, (_, i): Pt => mp([1.5, 3.2], 3.4, -90 - 180 / 7 + (360 / 7) * i));

/** Interior angle sweep at corner i of a ccw polygon: [a0, a1] with a1 > a0. */
export const inside = (P: Pt[], i: number): [number, number] => {
  const n = P.length;
  const a0 = hd(P[i], P[(i + 1) % n]);
  let a1 = hd(P[i], P[(i - 1 + n) % n]);
  while (a1 <= a0) a1 += 360;
  return [a0, a1];
};
/** Outside angle (turn) at corner i: [heading in, heading in + turn]. */
export const outside = (P: Pt[], i: number): [number, number] => {
  const n = P.length;
  const h0 = hd(P[(i - 1 + n) % n], P[i]);
  let h1 = hd(P[i], P[(i + 1) % n]);
  while (h1 < h0) h1 += 360;
  return [h0, h1];
};

// ---------- SVG pieces (all in pixel space; pass maths points through the map `m`) ----------
const px = (m: Map, p: Pt) => m(p);

/** Filled wedge at pixel centre c, radius r px, maths angles a0 → a1 (ccw). */
export const Sec: React.FC<{ c: Pt; r: number; a0: number; a1: number; fill: string; fo?: number; stroke?: string; w?: number; o?: number; tf?: string; dash?: string; sh?: number }> = ({ c, r, a0, a1, fill, fo = 0.35, stroke, w = 3, o = 1, tf, dash, sh = 0 }) => {
  if (o <= 0) return null;
  const s = pol(c, r, a0);
  const e = pol(c, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  const d = `M ${c[0]} ${c[1]} L ${s[0]} ${s[1]} A ${r} ${r} 0 ${large} 0 ${e[0]} ${e[1]} Z`;
  return (
    <g opacity={o} transform={tf} style={sh > 0 ? { filter: `drop-shadow(0 ${6 * sh}px ${8 * sh}px rgba(30,40,80,0.3))` } : undefined}>
      <path d={d} fill={fill} fillOpacity={fo} />
      <path d={d} fill="none" stroke={stroke ?? fill} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
    </g>
  );
};

/** Arc only (angle mark). */
export const Ac: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; w?: number; o?: number }> = ({ c, r, a0, a1, color, w = 7, o = 1 }) => {
  if (o <= 0) return null;
  const s = pol(c, r, a0);
  const e = pol(c, r, a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 ${large} 0 ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Line a → b (pixels) drawn up to progress p. */
export const Ln: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number; dash?: string; glow?: number }> = ({ a, b, p = 1, color = C.ink, w = 6, o = 1, dash, glow = 0 }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  return (
    <g opacity={o}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w + 22 * glow} strokeLinecap="round" opacity={0.25 * glow} />}
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
    </g>
  );
};

/** Polygon outline drawing itself side by side (p 0 → 1). */
export const PolyLine: React.FC<{ P: Pt[]; m: Map; p?: number; color?: string; w?: number; o?: number; fill?: string; fo?: number }> = ({ P, m, p = 1, color = C.ink, w = 7, o = 1, fill, fo = 0.1 }) => {
  if (p <= 0 || o <= 0) return null;
  const n = P.length;
  const t = p * n;
  return (
    <g opacity={o}>
      {fill && <polygon points={P.map((q) => m(q).join(',')).join(' ')} fill={fill} fillOpacity={fo * Math.min(1, p)} />}
      {P.map((q, i) => {
        const k = Math.max(0, Math.min(1, t - i));
        return k > 0 ? <Ln key={i} a={m(q)} b={m(P[(i + 1) % n])} p={k} color={color} w={w} /> : null;
      })}
    </g>
  );
};

export const Dt: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

export const Txt: React.FC<{ p: Pt; text: string; size?: number; color?: string; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ p, text, size = 48, color = C.ink, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Parallel-line chevron ">" at pixel p, pointing along maths direction a. */
export const Chev: React.FC<{ p: Pt; a: number; color?: string; o?: number }> = ({ p, a, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const q1 = pol(p, 22, a + 180 - 35);
  const q2 = pol(p, 22, a + 180 + 35);
  const t = pol(p, 8, a);
  return <path d={`M ${q1[0]} ${q1[1]} L ${t[0]} ${t[1]} L ${q2[0]} ${q2[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** Small tick marks across the middle of pixel segment pq (n ticks). */
export const SideTicks: React.FC<{ p: Pt; q: Pt; color?: string; o?: number }> = ({ p, q, color = C.ink, o = 1 }) => {
  if (o <= 0) return null;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const nx = -(q[1] - p[1]) / l;
  const ny = (q[0] - p[0]) / l;
  return <line x1={mx - nx * 13} y1={my - ny * 13} x2={mx + nx * 13} y2={my + ny * 13} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

// ---------- Figure A: the triangle with its three corner pieces ----------
export const TEAR_P: Pt = [4.5, -3];
// sector rays at each corner, and the rigid rotation that lands the piece at P
export const PIECES = [
  { v: A_, a0: 0, a1: hd(A_, C_), rot: 180 - hd(A_, C_), color: VIO }, // violet (A)
  { v: C_, a0: 180 + hd(A_, C_), a1: 315, rot: 161.565051, color: BLU }, // blue (C)
  { v: B_, a0: 135, a1: 180, rot: -135, color: PINK }, // pink (B)
];
export const PIECE_R = 1.6;

/** Triangle with its three coloured corner sectors. t[i] = how far piece i (violet, blue, pink) has travelled to P (0..1);
 * lift[i] = lifted off the page; line = green straight line draw (0..1); glow = its glow; ghost = triangle outline opacity once torn. */
export const FigA: React.FC<{ rs?: number; m: Map; t?: number[]; lift?: number[]; line?: number; glow?: number; sectors?: number; ghostO?: number; outlineW?: number }> = ({ rs = 1, m, t = [0, 0, 0], lift = [0, 0, 0], line = 0, glow = 0, sectors = 1, ghostO = 1, outlineW = 7 }) => {
  const k = m([1, 0])[0] - m([0, 0])[0];
  const R = PIECE_R * k * rs;
  const pp = m(TEAR_P);
  return (
    <g>
      <Ln a={m([1.5, -3])} b={m([7.5, -3])} p={line} color={GRN} w={8} glow={glow} />
      <polygon points={TRI.map((q) => m(q).join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={outlineW} strokeLinejoin="round" opacity={ghostO} />
      {PIECES.map((pc, i) => {
        const v = m(pc.v);
        const dx = (pp[0] - v[0]) * t[i];
        const dy = (pp[1] - v[1]) * t[i];
        return (
          <Sec key={i} c={v} r={R} a0={pc.a0} a1={pc.a1} fill={pc.color} fo={0.35} w={3 + 2 * lift[i]} o={sectors} tf={`translate(${dx} ${dy}) rotate(${-pc.rot * t[i]} ${v[0]} ${v[1]})`} sh={lift[i]} />
        );
      })}
    </g>
  );
};

/** Fan of the hexagon: the four triangles tinted + diagonals. */
export const fanTri = (k: number): Pt[] => [HEX[0], HEX[k + 1], HEX[k + 2]];

/** Turn sectors gathered towards a common centre: one sector per corner of P, radius r px, apex at lerp(corner, centre, p[i]). */
export const Turns: React.FC<{ P: Pt[]; m: Map; centre: Pt; p: number[]; r: number; o?: number[] | number; label?: boolean }> = ({ P, m, centre, p, r, o = 1 }) => (
  <g>
    {P.map((q, i) => {
      const [h0, h1] = outside(P, i);
      const apex = lerp(m(q), m(centre), p[i] ?? 0);
      const oo = Array.isArray(o) ? o[i] : o;
      return <Sec key={i} c={apex} r={r} a0={h0} a1={h1} fill={AMB} fo={0.4} w={3} o={oo} />;
    })}
  </g>
);

/** Walker arrow-head at pixel p facing maths heading a. */
export const Walker: React.FC<{ p: Pt; a: number; o?: number }> = ({ p, a, o = 1 }) =>
  o <= 0 ? null : <polygon points="26,0 -16,-17 -16,17" transform={`translate(${p[0]} ${p[1]}) rotate(${-a})`} fill={C.ink} stroke="#fff" strokeWidth={3} strokeLinejoin="round" opacity={o} />;

/** Pill drawn in HTML space. */
export const Pillx: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode; tc?: string; border?: string }> = ({ x, y, color, start, out, size = 42, children, tc = '#fff', border }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - o) * 14, background: color, color: tc, borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, border }}>
      {children}
    </div>
  );
};

void px;
void Lbl;

export const cl2 = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const tA = (s = '\\angle A') => cl2(VIO, s);
export const tB = (s = '\\angle B') => cl2(PINK, s);
export const tCc = (s = '\\angle C') => cl2(BLU, s);
export const tG = (s: string) => cl2(GRN, s);
export const tAm = (s: string) => cl2(AMB, s);
export const tV = (s: string) => cl2(VIO, s);

import { Tex } from '../../lib/Tex';
/** A white formula card whose tokens appear one by one: toks[i].show = the frame token i appears. */
export const TCard: React.FC<{ x: number; y: number; toks: { tex: string; color?: string; show: number }[]; size?: number; start: number; out?: number }> = ({ x, y, toks, size = 72, start, out }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 8) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 30, padding: '10px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
      {toks.map((t, i) => {
        const s = F(f, t.show, 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 18}px)` }}>
            <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};
