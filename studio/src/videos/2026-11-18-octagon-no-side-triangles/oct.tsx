import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';

export const ROPE = '#b07a3c';
export const KID = C.violet;
export const GOLD = C.amber;
export const GREY = '#b9bec9';
export const RED = C.red;
export const DK = '#333333';

export type Geo = { cx: number; cy: number; R: number };
export const G0: Geo = { cx: 600, cy: 450, R: 300 };

/** Kid 1 at the top, numbering clockwise on screen. */
export const pts = (n: number, g: Geo = G0): Pt[] => range(n).map((i) => [g.cx + g.R * Math.sin((2 * Math.PI * i) / n), g.cy - g.R * Math.cos((2 * Math.PI * i) / n)] as Pt);
export const P8 = pts(8);
export const P10 = pts(10);
export const kr = (n: number, g: Geo = G0) => (n === 8 ? 34 : 31) * (g.R / 300);

export type KS = { fill?: string; o?: number; ring?: string; ringO?: number; glow?: number; cross?: boolean; s?: number };

/** One kid token (svg). `num` is the kid's number; `numO` its opacity. */
export const Tok: React.FC<{ x: number; y: number; r: number; num?: number; numO?: number } & KS> = ({ x, y, r, num, numO = 1, fill = KID, o = 1, ring, ringO = 1, glow = 0, cross, s = 1 }) => {
  if (o < 0.01 || s < 0.01) return null;
  const nf = num !== undefined && num >= 10 ? r * 1.12 : r * 1.4;
  return (
    <g opacity={o}>
      {glow > 0.01 && <circle cx={x} cy={y} r={r * 2.2} fill={C.primary} opacity={0.25 * glow} />}
      <circle cx={x} cy={y} r={r * s} fill={cross ? GREY : fill} />
      {num !== undefined && numO > 0.01 && (
        <text x={x} y={y + nf * 0.05} fontSize={nf} fontWeight={800} fill="#fff" textAnchor="middle" dominantBaseline="central" opacity={numO * (cross ? 0.5 : 1)} style={{ fontFamily: 'inherit' }}>
          {num}
        </text>
      )}
      {ring && <circle cx={x} cy={y} r={r * 1.55 * s} fill="none" stroke={ring} strokeWidth={Math.max(5, r * 0.22)} opacity={ringO} />}
      {cross && (
        <path d={`M ${x - r * 0.8} ${y - r * 0.8} L ${x + r * 0.8} ${y + r * 0.8} M ${x + r * 0.8} ${y - r * 0.8} L ${x - r * 0.8} ${y + r * 0.8}`} stroke={RED} strokeWidth={Math.max(6, r * 0.28)} strokeLinecap="round" />
      )}
    </g>
  );
};

/** The polygon with its kids. `under` is drawn before the kids, `over` after. */
export const Oct: React.FC<{ n?: 8 | 10; g?: Geo; kids?: (i: number) => KS; under?: React.ReactNode; over?: React.ReactNode; popAt?: number; numAt?: number }> = ({ n = 8, g = G0, kids, under, over, popAt, numAt }) => {
  const f = useCurrentFrame();
  const P = pts(n, g);
  const r = kr(n, g);
  const d = `M ${P.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <Stage>
      <path d={d} fill="none" stroke={DK} strokeWidth={4} strokeLinejoin="round" opacity={popAt === undefined ? 1 : ease(f, popAt, 14)} />
      {under}
      {P.map((p, i) => {
        const ks = kids?.(i) ?? {};
        const s = (ks.s ?? 1) * (popAt === undefined ? 1 : pop(f, popAt + 4 + i * 2));
        return <Tok key={i} x={p[0]} y={p[1]} r={r} num={numAt === undefined ? undefined : i + 1} numO={numAt === undefined ? 0 : ease(f, numAt + i * 3, 8)} {...ks} s={s} />;
      })}
      {over}
    </Stage>
  );
};

/** Red bars along octagon sides: `sides` = list of [i, progress]. */
export const Links: React.FC<{ n?: number; g?: Geo; sides: [number, number][]; o?: number; w?: number }> = ({ n = 8, g = G0, sides, o = 1, w = 12 }) => {
  const P = pts(n, g);
  return (
    <>
      {sides.map(([i, p]) => {
        if (p <= 0 || o <= 0) return null;
        const a = P[i];
        const b = P[(i + 1) % n];
        return <line key={i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={RED} strokeWidth={w} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

export const XMark: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 20, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="#fff" stroke={RED} strokeWidth={4} />
    <path d={`M ${x - r * 0.5} ${y - r * 0.5} L ${x + r * 0.5} ${y + r * 0.5} M ${x + r * 0.5} ${y - r * 0.5} L ${x - r * 0.5} ${y + r * 0.5}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** A rope triangle through kids `tri`, drawn on as `p` goes 0→1. `bad` = edges (0: a-b, 1: b-c, 2: c-a) that turn red with a small cross. */
export const Rope: React.FC<{ P: Pt[]; tri: [number, number, number]; p?: number; o?: number; bad?: { e: number; p: number; w?: number }[]; fill?: boolean }> = ({ P, tri, p = 1, o = 1, bad = [], fill = true }) => {
  if (p <= 0 || o <= 0) return null;
  const V = tri.map((k) => P[k]);
  return (
    <g opacity={o}>
      {fill && <path d={`M ${V.map((v) => v.join(' ')).join(' L ')} Z`} fill={C.primary} fillOpacity={0.15 * Math.min(1, p * 1.4)} />}
      {range(3).map((e) => {
        const a = V[e];
        const b = V[(e + 1) % 3];
        const q = Math.max(0, Math.min(1, p * 3 - e));
        if (q <= 0) return null;
        return <line key={e} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * q} y2={a[1] + (b[1] - a[1]) * q} stroke={ROPE} strokeWidth={8} strokeLinecap="round" />;
      })}
      {bad.map(({ e, p: bp, w = 12 }) => {
        if (bp <= 0) return null;
        const a = V[e];
        const b = V[(e + 1) % 3];
        return (
          <g key={e}>
            <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * bp} y2={a[1] + (b[1] - a[1]) * bp} stroke={RED} strokeWidth={w} strokeLinecap="round" />
            {bp > 0.6 && <XMark x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} />}
          </g>
        );
      })}
    </g>
  );
};

export const pulse = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 8, 16));
