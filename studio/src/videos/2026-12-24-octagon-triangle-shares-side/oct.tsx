import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';

export const ROPE = '#b07a3c';
export const KID = C.violet;
export const GOLD = C.amber;
export const GREY = '#b9bec9';
export const RED = C.red;
export const GRN = C.primary;
export const DK = '#333333';
export const CX = 600;
export const CY = 470;
const R = 290;
const KR = 36;

/** Kid 1 at the top, numbering clockwise on screen. */
export const pts = (n: number, cx = CX, cy = CY, r = R): Pt[] => range(n).map((i) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)] as Pt);

export type KS = { ring?: string; ringO?: number; glow?: number; cross?: boolean; s?: number };

/** One kid token (svg). A crossed kid is out: grey, dark cross, its number still readable on top. */
export const Tok: React.FC<{ x: number; y: number; r?: number; num?: number; numO?: number; o?: number } & KS> = ({ x, y, r = KR, num, numO = 1, o = 1, ring, ringO = 1, glow = 0, cross, s = 1 }) => {
  if (o < 0.01 || s < 0.01) return null;
  return (
    <g opacity={o}>
      {glow > 0.01 && <circle cx={x} cy={y} r={r * 1.75} fill={GRN} opacity={0.35 * glow} />}
      <circle cx={x} cy={y} r={r * s} fill={cross ? GREY : KID} />
      {ring && <circle cx={x} cy={y} r={r * 1.42} fill="none" stroke={ring} strokeWidth={8} opacity={ringO} />}
      {cross && <path d={`M ${x - r * 1.05} ${y - r * 1.05} L ${x + r * 1.05} ${y + r * 1.05} M ${x + r * 1.05} ${y - r * 1.05} L ${x - r * 1.05} ${y + r * 1.05}`} stroke={DK} strokeWidth={7} strokeLinecap="round" opacity={0.75} />}
      {num !== undefined && numO > 0.01 && (
        <text x={x} y={y + 3} fontSize={50} fontWeight={800} fill={cross ? DK : '#fff'} textAnchor="middle" dominantBaseline="central" opacity={numO} stroke={cross ? GREY : 'none'} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">{num}</text>
      )}
    </g>
  );
};

/** The polygon with its kids. `under` is drawn before the kids, `over` after. */
export const Oct: React.FC<{ n?: number; kids?: (i: number) => KS; under?: React.ReactNode; over?: React.ReactNode; popAt?: number; numAt?: number }> = ({ n = 8, kids, under, over, popAt, numAt }) => {
  const f = useCurrentFrame();
  const P = pts(n);
  return (
    <Stage>
      <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={DK} strokeWidth={4} strokeLinejoin="round" opacity={popAt === undefined ? 1 : ease(f, popAt, 14)} />
      {under}
      {P.map((p, i) => (
        <Tok key={i} x={p[0]} y={p[1]} num={numAt === undefined ? undefined : i + 1} numO={numAt === undefined ? 0 : ease(f, numAt + i * 3, 8)} s={popAt === undefined ? 1 : pop(f, popAt + 4 + i * 2)} {...kids?.(i)} />
      ))}
      {over}
    </Stage>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; p: number; stroke: string; w: number; dash?: boolean }> = ({ a, b, p, stroke, w, dash }) =>
  p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 20' : undefined} />;

/** Green bar with a check: a polygon side the triangle uses. */
export const Side: React.FC<{ a: Pt; b: Pt; p: number; o?: number; w?: number; check?: boolean }> = ({ a, b, p, o = 1, w = 14, check = true }) => {
  if (p <= 0 || o <= 0) return null;
  const x = (a[0] + b[0]) / 2;
  const y = (a[1] + b[1]) / 2;
  return (
    <g opacity={o}>
      <Seg a={a} b={b} p={p} stroke={GRN} w={w} />
      {check && p > 0.6 && (
        <>
          <circle cx={x} cy={y} r={22} fill="#fff" stroke={GRN} strokeWidth={5} />
          <path d={`M ${x - 10} ${y + 1} L ${x - 3} ${y + 8} L ${x + 10} ${y - 8}`} stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </g>
  );
};

/** A rope triangle through kids `tri`, drawn on as `p` goes 0→1. `used` = edges (0: a-b, 1: b-c, 2: c-a) that lie on a side of the shape; `grey` = a triangle with no such side. */
export const Rope: React.FC<{ P: Pt[]; tri: number[]; p: number; o?: number; used?: { e: number; p: number; w?: number }[]; grey?: boolean; dash?: boolean }> = ({ P, tri, p, o = 1, used = [], grey, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const V = tri.map((k) => P[k]);
  return (
    <g opacity={o}>
      <path d={`M ${V.map((v) => v.join(' ')).join(' L ')} Z`} fill={grey ? '#8d95a5' : GRN} fillOpacity={0.16 * Math.min(1, p * 1.4)} />
      {range(3).map((e) => <Seg key={e} a={V[e]} b={V[(e + 1) % 3]} p={Math.max(0, Math.min(1, p * 3 - e))} stroke={grey ? '#8d95a5' : ROPE} w={9} dash={dash} />)}
      {used.map((u) => <Side key={u.e} a={V[u.e]} b={V[(u.e + 1) % 3]} p={u.p} w={u.w} />)}
    </g>
  );
};

/** 0→1→0 flash. */
export const pulse = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 14, 16));
