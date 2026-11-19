import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';

export const DK = '#333333';
export const RED = C.red;

export type Geo = { cx: number; cy: number; R: number };
export const G0: Geo = { cx: 600, cy: 450, R: 300 };

/** 13 points: 0-5 corners A..F (counter-clockwise from the right), 6-11 midpoints of sides AB, BC, CD, DE, EF, FA, 12 = center. */
export const pts = (g: Geo = G0): Pt[] => {
  const cor: Pt[] = range(6).map((i) => [g.cx + g.R * Math.cos((i * Math.PI) / 3), g.cy - g.R * Math.sin((i * Math.PI) / 3)]);
  const mid: Pt[] = range(6).map((i) => [(cor[i][0] + cor[(i + 1) % 6][0]) / 2, (cor[i][1] + cor[(i + 1) % 6][1]) / 2]);
  return [...cor, ...mid, [g.cx, g.cy]];
};
/** The three dots of side i: its two corners and its midpoint. */
export const sideDots = (i: number) => [i, (i + 1) % 6, 6 + i];

export type DS = { color?: string; s?: number; ring?: string; glow?: number; o?: number };

/** Hexagon outline + dots in an svg layer. `under` is drawn before the dots, `over` after. */
export const Hex: React.FC<{
  g?: Geo; n?: 12 | 13; dots?: (i: number) => DS; under?: React.ReactNode; over?: React.ReactNode; popAt?: number;
  r?: number; outline?: string; outlineW?: number; outlineO?: number;
}> = ({ g = G0, n = 12, dots, under, over, popAt, r, outline = DK, outlineW, outlineO = 1 }) => {
  const f = useCurrentFrame();
  const P = pts(g);
  const rr = r ?? (14 * g.R) / 300 + (g.R < 200 ? 3 : 0);
  const ow = outlineW ?? Math.max(3, (4 * g.R) / 300);
  const d = `M ${range(6).map((i) => P[i].join(' ')).join(' L ')} Z`;
  return (
    <Stage>
      <path d={d} fill="none" stroke={outline} strokeWidth={ow} strokeLinejoin="round" opacity={outlineO * (popAt === undefined ? 1 : ease(f, popAt, 14))} />
      {under}
      {range(n).map((i) => {
        const ds = dots?.(i) ?? {};
        const s = (ds.s ?? 1) * (popAt === undefined ? 1 : pop(f, popAt + 4 + i * 2));
        if (s <= 0.01) return null;
        const [x, y] = P[i];
        return (
          <g key={i} opacity={ds.o ?? 1}>
            {ds.glow ? <circle cx={x} cy={y} r={rr * 2.7} fill={C.primary} opacity={0.22 * ds.glow} /> : null}
            <circle cx={x} cy={y} r={rr * s} fill={ds.color ?? DK} />
            {ds.ring ? <circle cx={x} cy={y} r={rr * 1.9 * s} fill="none" stroke={ds.ring} strokeWidth={Math.max(4, rr * 0.45)} /> : null}
          </g>
        );
      })}
      {over}
    </Stage>
  );
};

/** Straight segment a→b drawn on as p goes 0→1. */
export const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; p?: number; o?: number; dash?: boolean }> = ({ a, b, color = RED, w = 12, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash ? '4 18' : undefined} />
  );

/** The line through a and b, extended by `ea` beyond a and `eb` beyond b (fractions of |ab|). */
export const ext = (a: Pt, b: Pt, ea: number, eb: number): [Pt, Pt] => [
  [a[0] - (b[0] - a[0]) * ea, a[1] - (b[1] - a[1]) * ea],
  [b[0] + (b[0] - a[0]) * eb, b[1] + (b[1] - a[1]) * eb],
];

export const Ring: React.FC<{ at: Pt; r?: number; color?: string; w?: number; p?: number }> = ({ at, r = 30, color = C.amber, w = 8, p = 1 }) =>
  p <= 0.01 ? null : <circle cx={at[0]} cy={at[1]} r={r * (0.6 + 0.4 * p)} fill="none" stroke={color} strokeWidth={w} opacity={p} />;

export const Tri: React.FC<{ p: [Pt, Pt, Pt]; progress?: number; color?: string; o?: number; w?: number }> = ({ p, progress = 1, color = C.primary, o = 1, w = 8 }) => {
  if (progress <= 0 || o <= 0) return null;
  const d = `M ${p.map((q) => q.join(' ')).join(' L ')} Z`;
  return (
    <g opacity={o}>
      <path d={d} fill={color} opacity={0.18 * Math.min(1, progress * 1.4)} />
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
    </g>
  );
};

/** Transient halo envelope: 0 → 1 → 0 starting at s. */
export const pulse = (f: number, s: number, len = 34) => ease(f, s, 6) * (1 - ease(f, s + 8, len - 8));
