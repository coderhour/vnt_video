import type { Pt } from '../../lib/grid';
import { BOTT, DISC, GRN, SLATE, TOPT, VIO } from './parts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- basic circle pieces ----------

/** Filled circle with an outline. */
export const Disc: React.FC<{ c: Pt; r: number; fill?: string; stroke?: string; sw?: number; o?: number; dash?: string }> = ({ c, r, fill = 'none', stroke = SLATE, sw = 2, o = 1, dash }) =>
  o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={stroke} strokeWidth={sw} opacity={o} strokeDasharray={dash} />;

/** A circle outline that draws itself on (starting at the top, clockwise) as p goes 0 -> 1. */
export const Rim: React.FC<{ c: Pt; r: number; color?: string; w?: number; p?: number; o?: number }> = ({ c, r, color = GRN, w = 6, p = 1, o = 1 }) =>
  p <= 0 || o <= 0 ? null : (
    <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} opacity={o} />
  );

/** Ring = big disc minus little disc (even-odd). */
export const RingShape: React.FC<{ c: Pt; R: number; r: number; fill?: string; o?: number }> = ({ c, R, r, fill = DISC, o = 1 }) =>
  o <= 0 ? null : (
    <path
      fillRule="evenodd"
      fill={fill}
      opacity={o}
      d={`M ${c[0] - R} ${c[1]} a ${R} ${R} 0 1 0 ${2 * R} 0 a ${R} ${R} 0 1 0 ${-2 * R} 0 Z M ${c[0] - r} ${c[1]} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`}
    />
  );

/** Straight line with round caps; p draws it on from a to b. */
export const Ln: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 5, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

/** Dimension brace: a bracket from x0 to x1 at height y, opening toward `dir` (-1 up, 1 down). */
export const Bracket: React.FC<{ x0: number; x1: number; y: number; dir?: 1 | -1; color: string; o?: number; w?: number }> = ({ x0, x1, y, dir = -1, color, o = 1, w = 5 }) =>
  o <= 0 ? null : <path d={`M ${x0} ${y - dir * 14} L ${x0} ${y} L ${x1} ${y} L ${x1} ${y - dir * 14}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

// ---------- pizza: circle -> slices -> strip ----------

export type PzCfg = { r: number; cx: number; cy: number; x0: number; base: number; n?: number };
export const pzGeom = (g: PzCfg) => {
  const n = g.n ?? 16;
  const h = Math.PI / n;
  return { n, h, c: 2 * g.r * Math.sin(h), s: g.r * Math.sin(h), H: g.r * Math.cos(h), half: n / 2 };
};

/** Start (in the circle) and end (in the strip) pose of slice k: [x, y, rotationDeg]. */
export const pzPose = (g: PzCfg, k: number) => {
  const { n, c, H, half } = pzGeom(g);
  const beta = (360 / n) * (k + 0.5);
  const a: [number, number, number] = [g.cx, g.cy, 90 - beta];
  let b: [number, number, number];
  if (k < half) {
    const i = half - 1 - k;
    b = [g.x0 + c / 2 + i * c, g.base, 0];
  } else {
    const j = k - half;
    b = [g.x0 + (j + 1) * c, g.base - H, -180];
  }
  return { a, b };
};

/** The 16 (or n) slices. prog[k] 0..1 = how far slice k has travelled; hot[k] 0..1 = "moving" highlight.
 * top/bot = fill colours of the top-half / bottom-half slices; crust = 0..1 width of the green crust arcs
 * (crustTop / crustBot glow them 0..1 separately). */
export const Slices: React.FC<{ g: PzCfg; prog?: (k: number) => number; hot?: (k: number) => number; top?: string; bot?: string; crust?: number; glowTop?: number; glowBot?: number; o?: number }> = ({ g, prog = () => 0, hot = () => 0, top = TOPT, bot = BOTT, crust = 1, glowTop = 0, glowBot = 0, o = 1 }) => {
  const { n, s, H, half } = pzGeom(g);
  const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => hot(a) - hot(b) || a - b);
  return (
    <g opacity={o}>
      {order.map((k) => {
        const p = prog(k);
        const hv = hot(k);
        const { a, b } = pzPose(g, k);
        const x = lerp(a[0], b[0], p);
        const y = lerp(a[1], b[1], p) - 36 * Math.sin(Math.PI * p);
        const rot = lerp(a[2], b[2], p);
        const isTop = k < half;
        const gl = isTop ? glowTop : glowBot;
        return (
          <g key={k} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path d={`M 0 0 L ${-s} ${-H} A ${g.r} ${g.r} 0 0 1 ${s} ${-H} Z`} fill={isTop ? top : bot} stroke={hv > 0.05 ? '#1e293b' : SLATE} strokeWidth={2 + hv * 1.5} strokeLinejoin="round" />
            {hv > 0.05 && <path d={`M 0 0 L ${-s} ${-H} A ${g.r} ${g.r} 0 0 1 ${s} ${-H} Z`} fill="rgba(60,131,246,0.30)" opacity={hv} />}
            {crust > 0 && <path d={`M ${-s} ${-H} A ${g.r} ${g.r} 0 0 1 ${s} ${-H}`} fill="none" stroke={GRN} strokeWidth={(5 + 5 * gl) * crust} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

/** Cut lines from the centre (the first frame of the slicing): p 0..1 sweeps through all n lines. */
export const CutLines: React.FC<{ g: PzCfg; p: number }> = ({ g, p }) => {
  const n = g.n ?? 16;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const q = Math.max(0, Math.min(1, p * n - i));
        const ang = ((360 / n) * i * Math.PI) / 180;
        return q <= 0 ? null : <Ln key={i} a={[g.cx, g.cy]} b={[g.cx + g.r * Math.cos(ang), g.cy - g.r * Math.sin(ang)]} p={q} color={SLATE} w={2.5} />;
      })}
    </g>
  );
};

/** The n = 48 strip, morphing into the exact rectangle (m 0 -> 1). Pieces are tinted triangles (fade) over a uniform shape. */
export const Strip48: React.FC<{ r: number; x0: number; base: number; m: number; o?: number; tri?: number }> = ({ r, x0, base, m, o = 1, tri = 1 }) => {
  const g: PzCfg = { r, cx: 0, cy: 0, x0, base, n: 48 };
  const { c, H } = pzGeom(g);
  const top0 = base - H;
  const W = Math.PI * r;
  const sx = lerp(1, W / (24 * c), m);
  const X = (x: number) => x0 + (x - x0) * sx;
  const topY = lerp(top0, base - r, m);
  const off = (c / 2) * (1 - m);
  const pieces = Array.from({ length: 24 }, (_, i) => i);
  const fo = (1 - Math.min(1, m * 3)) * tri;
  return (
    <g opacity={o}>
      <polygon points={`${X(x0 + c / 2) - (c / 2) * m * sx},${base} ${X(x0)},${topY} ${X(x0 + 24 * c)},${topY} ${X(x0 + 24 * c + c / 2) - (c / 2) * m * sx},${base}`} fill="rgba(60,131,246,0.30)" stroke="none" />
      {fo > 0 &&
        pieces.map((i) => (
          <g key={i} opacity={fo}>
            <polygon points={`${X(x0 + c / 2 + i * c)},${base} ${X(x0 + i * c)},${topY} ${X(x0 + (i + 1) * c)},${topY}`} fill={TOPT} stroke={SLATE} strokeWidth={1.2} />
            <polygon points={`${X(x0 + (i + 1) * c)},${topY} ${X(x0 + c / 2 + i * c)},${base} ${X(x0 + c / 2 + (i + 1) * c)},${base}`} fill={BOTT} stroke={SLATE} strokeWidth={1.2} />
          </g>
        ))}
      {Array.from({ length: 23 }, (_, i) => {
        const tx = X(x0 + (i + 1) * c);
        return (
          <g key={i} stroke={SLATE} strokeWidth={1.4} opacity={0.6 * (1 - 0.6 * m) * (1 - fo)}>
            <line x1={tx} y1={topY} x2={tx - off * sx} y2={base} />
            <line x1={tx} y1={topY} x2={tx + off * sx} y2={base} />
          </g>
        );
      })}
      <line x1={X(x0)} y1={topY} x2={X(x0 + 24 * c)} y2={topY} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      <line x1={X(x0 + c / 2) - (c / 2) * m * sx} y1={base} x2={X(x0 + 24 * c + c / 2) - (c / 2) * m * sx} y2={base} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${X(x0 + c / 2) - (c / 2) * m * sx} ${base} L ${X(x0)} ${topY} L ${X(x0 + 24 * c)} ${topY} L ${X(x0 + 24 * c + c / 2) - (c / 2) * m * sx} ${base} Z`} fill="none" stroke={SLATE} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
};

/** Small violet radius from (x1,y1) to (x2,y2) used for r labels. */
export const Rad: React.FC<{ a: Pt; b: Pt; p?: number; o?: number; color?: string; w?: number }> = ({ a, b, p = 1, o = 1, color = VIO, w = 5 }) => <Ln a={a} b={b} p={p} o={o} color={color} w={w} />;
