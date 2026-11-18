import { useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { ZH_FONT } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN } from './parts';
import { interpolate } from 'remotion';

export const SL = '#64748b';
export const GREY = '#9aa5b1';
export const CRIM = '#c92a2a';
export const INK2 = '#1f2933';

/** A lattice grid in maths coords (corner (x, y), y up). `tilt` 0..1 rotates it 135° clockwise about its centre. */
export type G = { a: number; b: number; s: number; X0: number; Y0: number; tilt?: number; lift?: number };

export const P = (g: G, x: number, y: number): Pt => {
  const t = g.tilt ?? 0;
  const px = g.X0 + g.s * x;
  const py = g.Y0 - g.s * y;
  if (t <= 0) return [px, py];
  const cx = g.X0 + (g.s * g.a) / 2;
  const cy = g.Y0 - (g.s * g.b) / 2;
  const th = (135 * t * Math.PI) / 180;
  const dx = px - cx;
  const dy = py - cy;
  return [cx + dx * Math.cos(th) - dy * Math.sin(th), cy + dx * Math.sin(th) + dy * Math.cos(th) - (g.lift ?? 0) * t];
};

export const gp = (g: G) => (x: number, y: number) => P(g, x, y);

type SegO = (x1: number, y1: number, x2: number, y2: number) => number;

/** Street segments between neighbouring corners. */
export const Streets: React.FC<{ g: G; o?: SegO; w?: number; color?: string; col?: (x1: number, y1: number, x2: number, y2: number) => string | undefined }> = ({ g, o, w = 4, color = SL, col }) => {
  const segs: React.ReactElement[] = [];
  const add = (x1: number, y1: number, x2: number, y2: number) => {
    const op = o ? o(x1, y1, x2, y2) : 1;
    if (op <= 0) return;
    const p = P(g, x1, y1);
    const q = P(g, x2, y2);
    segs.push(<line key={`${x1},${y1},${x2},${y2}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={col?.(x1, y1, x2, y2) ?? color} strokeWidth={w} strokeLinecap="round" opacity={op} />);
  };
  for (let y = 0; y <= g.b; y++) for (let x = 0; x < g.a; x++) add(x, y, x + 1, y);
  for (let x = 0; x <= g.a; x++) for (let y = 0; y < g.b; y++) add(x, y, x, y + 1);
  return <g>{segs}</g>;
};

export const Dots: React.FC<{ g: G; r?: number; o?: (x: number, y: number) => number; color?: (x: number, y: number) => string }> = ({ g, r = 8, o, color }) => (
  <g>
    {Array.from({ length: (g.a + 1) * (g.b + 1) }, (_, i) => {
      const x = i % (g.a + 1);
      const y = Math.floor(i / (g.a + 1));
      const op = o ? o(x, y) : 1;
      if (op <= 0) return null;
      const p = P(g, x, y);
      return <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={color?.(x, y) ?? SL} opacity={op} />;
    })}
  </g>
);

export type Num = { x: number; y: number; v: string | number; at: number; color?: string; o?: number; bg?: string };
/** Corner numbers: green 48 px on a white pill, centred on the corner, upright whatever the tilt. */
export const Nums: React.FC<{ g: G; items: Num[]; size?: number }> = ({ g, items, size = 48 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <g>
      {items.map((n) => {
        const s = pop(f, n.at, fps);
        const o = (n.o ?? 1) * Math.min(1, s * 2);
        if (s <= 0.01 || o <= 0) return null;
        const p = P(g, n.x, n.y);
        const t = String(n.v);
        const w = t.length * size * 0.58 + 26;
        const h = size * 1.2;
        return (
          <g key={`${n.x},${n.y}`} transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.4} fill={n.bg ?? '#fff'} stroke={C.line} strokeWidth={3} />
            <text y={2} fill={n.color ?? GRN} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
              {t}
            </text>
          </g>
        );
      })}
    </g>
  );
};

/** A path through maths corners, each segment coloured by direction; `prog` 0..1 draws it step by step. */
export const PathL: React.FC<{ g: G; pts: Pt[]; prog?: number; w?: number; dash?: string; o?: number; rc?: string; uc?: string }> = ({ g, pts, prog = 1, w = 10, dash, o = 1, rc = BLU, uc = AMB }) => {
  if (o <= 0 || prog <= 0) return null;
  const n = pts.length - 1;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const fr = Math.max(0, Math.min(1, prog * n - i));
        if (fr <= 0) return null;
        const p = P(g, pts[i][0], pts[i][1]);
        const q = P(g, pts[i + 1][0], pts[i + 1][1]);
        const right = pts[i + 1][0] > pts[i][0];
        return <line key={i} x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * fr} y2={p[1] + (q[1] - p[1]) * fr} stroke={right ? rc : uc} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />;
      })}
    </g>
  );
};

/** Corners visited by an R/U word from (0, 0). */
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

/** Straight arrow in pixels, shortened by `gap` at both ends. */
export const Arr: React.FC<{ p: Pt; q: Pt; color: string; w?: number; o?: number; gap?: number; head?: number }> = ({ p, q, color, w = 8, o = 1, gap = 30, head = 22 }) => {
  if (o <= 0) return null;
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / L;
  const uy = (q[1] - p[1]) / L;
  const a: Pt = [p[0] + ux * gap, p[1] + uy * gap];
  const b: Pt = [q[0] - ux * gap, q[1] - uy * gap];
  const ang = Math.atan2(uy, ux);
  const h = (d: number) => `${b[0] - head * Math.cos(ang + d)} ${b[1] - head * Math.sin(ang + d)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

export const Ring: React.FC<{ p: Pt; color?: string; r?: number; o?: number; w?: number }> = ({ p, color = GRN, r = 44, o = 1, w = 8 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;

/** A tinted rectangle of the grid, maths corners (x0, y0) to (x1, y1). */
export const Rect: React.FC<{ g: G; x0: number; y0: number; x1: number; y1: number; fill: string; o?: number; stroke?: string }> = ({ g, x0, y0, x1, y1, fill, o = 1, stroke }) => {
  if (o <= 0) return null;
  const p = P(g, x0, y1);
  const q = P(g, x1, y0);
  return <rect x={p[0]} y={p[1]} width={q[0] - p[0]} height={q[1] - p[1]} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? 4 : 0} rx={4} />;
};

/** A word of R/U letters (HTML), `n` letters visible (fractional n fades the next one in). */
export const Word: React.FC<{ x: number; y: number; w: string; n?: number; size?: number; align?: 'left' | 'center'; hl?: number; o?: number; gap?: number }> = ({ x, y, w, n = 99, size = 64, align = 'left', hl, o = 1, gap = 0.3 }) => (
  <div style={{ position: 'absolute', left: align === 'center' ? x - 400 : x, width: align === 'center' ? 800 : undefined, top: y, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: size * gap, opacity: o, fontSize: size, fontWeight: 900, lineHeight: 1.1 }}>
    {w.split('').map((ch, i) => (
      <span key={i} style={{ color: ch === 'R' ? BLU : AMB, opacity: Math.max(0, Math.min(1, n - i)), borderRadius: 10, background: hl === i ? 'rgba(12,194,129,0.28)' : undefined, padding: hl === i ? '0 6px' : undefined, margin: hl === i ? '0 -6px' : undefined }}>{ch}</span>
    ))}
  </div>
);

export const A_B: React.FC<{ g: G; o?: number; size?: number; dA?: [number, number]; dB?: [number, number] }> = ({ g, o = 1, size = 56, dA = [-48, 28], dB = [48, -28] }) => {
  const tl = g.tilt ?? 0;
  const a = P(g, 0, 0);
  const b = P(g, g.a, g.b);
  const lerp = (u: [number, number], v: [number, number]): [number, number] => [u[0] + (v[0] - u[0]) * tl, u[1] + (v[1] - u[1]) * tl];
  const t = (p: Pt, d: [number, number], s: string, oo = o) => (
    <text x={p[0] + d[0]} y={p[1] + d[1]} fill={C.ink} fontFamily={ZH_FONT} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" opacity={oo} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {s}
    </text>
  );
  return (
    <>
      {t(a, lerp(dA, [0, -58]), 'A')}
      {t(b, lerp(dB, [66, 0]), 'B', o * Math.max(0, 1 - tl * 2.5))}
    </>
  );
};

/** Smooth 0..1 between frames a and b. */
export const sm = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const F = (f: number, a: number, d = 12) => ease(f, a, d);

export const binom = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
/** Number on corner (x, y) of a full grid. */
export const cnum = (x: number, y: number) => binom(x + y, x);

import { Easing } from 'remotion';
import { Audio, Sequence } from 'remotion';
import { TICK } from './parts';
/** Ease in-out 0..1. */
export const eio = (f: number, a: number, d = 30) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
export const Tick: React.FC<{ at: number; v?: number }> = ({ at, v = 0.15 }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={v} />
  </Sequence>
);
/** White -> light green, p 0..1. */
export const glowBg = (p: number) => `rgb(${Math.round(255 - 55 * p)},${Math.round(255 - 13 * p)},${Math.round(255 - 30 * p)})`;

import { Lbl } from './parts';
import { Stage } from '../../lib/grid';
/** A screen-space label drawn in its own full-stage svg (use outside <Stage>). */
export const L: React.FC<React.ComponentProps<typeof Lbl>> = (p) => (
  <Stage>
    <Lbl {...p} />
  </Stage>
);
