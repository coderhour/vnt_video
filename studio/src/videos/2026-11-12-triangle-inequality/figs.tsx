import { useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { AMB, GRN, Lbl, Seg, VIO, away } from './parts';
import { interpolate } from 'remotion';

/** Figure T: the 3-7-8 triangle (A = (0,0), B = (8,0), C = (1.5, 2.598)), letters only. */
export const TriT: React.FC<{ A: Pt; k: number; o?: number; draw?: number; ga?: number; gb?: number; gc?: number; size?: number; dashed?: boolean }> = ({ A, k, o = 1, draw = 1, ga = 0, gb = 0, gc = 0, size = 50, dashed }) => {
  if (o <= 0 || draw <= 0) return null;
  const P = (x: number, y: number): Pt => [A[0] + k * x, A[1] - k * y];
  const pA = P(0, 0);
  const pB = P(8, 0);
  const pC = P(1.5, 2.598);
  const cen: Pt = [(pA[0] + pB[0] + pC[0]) / 3, (pA[1] + pB[1] + pC[1]) / 3];
  const L = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const t1 = interpolate(draw, [0, 0.34], [0, 1], clamp);
  const t2 = interpolate(draw, [0.34, 0.67], [0, 1], clamp);
  const t3 = interpolate(draw, [0.67, 1], [0, 1], clamp);
  const d = dashed ? '14 10' : undefined;
  return (
    <g opacity={o}>
      <Seg a={pA} b={L(pA, pC, t1)} color={VIO} w={8 + 8 * ga} dash={d} />
      <Seg a={pC} b={L(pC, pB, t2)} color={AMB} w={8 + 8 * gb} dash={d} />
      <Seg a={pA} b={L(pA, pB, t3)} color={GRN} w={8 + 8 * gc} dash={d} />
      <Lbl p={away(pA, pC, cen, 40)} text="a" color={VIO} size={size} o={ease(draw, 0.3, 0.2)} />
      <Lbl p={away(pC, pB, cen, 40)} text="b" color={AMB} size={size} o={ease(draw, 0.6, 0.2)} />
      <Lbl p={away(pA, pB, cen, 40)} text="c" color={GRN} size={size} o={ease(draw, 0.9, 0.1)} />
    </g>
  );
};

/** Horizontal bar made of colour segments (units × k px), thickness 22. */
export const Bar: React.FC<{ x: number; y: number; k: number; segs: [number, string][]; o?: number }> = ({ x, y, k, segs, o = 1 }) => {
  if (o <= 0) return null;
  let cx = x;
  return (
    <g opacity={o}>
      {segs.map(([len, color], i) => {
        const x0 = cx;
        cx += len * k;
        return <rect key={i} x={x0} y={y - 11} width={Math.max(0, len * k - 3)} height={22} rx={11} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={3} />;
      })}
    </g>
  );
};

/** Number line axis: x(v) = x0 + unit * v, ticks and labels at every integer 0..max. */
export const NumLine: React.FC<{ x0: number; y: number; unit: number; max: number; o?: number; size?: number }> = ({ x0, y, unit, max, o = 1, size = 38 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <line x1={x0 - 20} x2={x0 + unit * max + 20} y1={y} y2={y} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
      {Array.from({ length: max + 1 }, (_, v) => (
        <g key={v}>
          <line x1={x0 + unit * v} x2={x0 + unit * v} y1={y - 10} y2={y + 10} stroke={C.muted} strokeWidth={3} />
          <Lbl p={[x0 + unit * v, y + 36]} text={String(v)} size={size} color={C.muted} />
        </g>
      ))}
    </g>
  );
};

/** A dot (or hollow circle) that pops at `start`. */
export const NDot: React.FC<{ x: number; y: number; start: number; color: string; hollow?: boolean; r?: number; o?: number }> = ({ x, y, start, color, hollow, r = 17, o = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0 || o <= 0) return null;
  return hollow ? <circle cx={x} cy={y} r={r * s} fill={C.bg} stroke={color} strokeWidth={7} opacity={o} /> : <circle cx={x} cy={y} r={r * s} fill={color} opacity={o} />;
};
