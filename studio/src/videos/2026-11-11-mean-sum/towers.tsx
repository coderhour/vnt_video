import { useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Lbl, kOf, type Map } from './parts';

export const NEUTRAL = '#e8edf5';
export const SLATE = '#64748b';

/** A block moves from its slot (tower, level) to another slot. Pure translation in three legs: lift, slide above the tops, drop. */
export type Mv = { from: [number, number]; to: [number, number]; t: number; d?: number; tint?: 'amber' | 'blue' | 'green' };
export type BStyle = { fill?: string; stroke?: string; sw?: number; o?: number };

const TINT = {
  amber: { fill: 'rgba(245,159,10,0.38)', stroke: C.amber },
  blue: { fill: 'rgba(60,131,246,0.30)', stroke: C.blue },
  green: { fill: 'rgba(12,194,129,0.32)', stroke: C.primary },
};

const leg = (f: number, a: number, b: number) => ease(f, a, Math.max(1, b - a));

/**
 * Towers of unit blocks (maths coords, y up; tower i has its left edge at xs[i], blocks at levels 0..h-1).
 * `moves` relocate single blocks; blocks keep their origin identity, so `style(i, j)` / `appear(i, j)` refer to the origin slot.
 */
export const Towers: React.FC<{
  m: Map;
  heights: number[];
  xs?: number[];
  bw?: number;
  moves?: Mv[];
  appear?: (i: number, j: number) => number;
  style?: (i: number, j: number) => BStyle | undefined;
  opacity?: number;
}> = ({ m, heights, xs, bw = 1, moves = [], appear, style, opacity = 1 }) => {
  const f = useCurrentFrame();
  const k = kOf(m);
  const X = xs ?? heights.map((_, i) => i * 2);
  const out: React.ReactNode[] = [];
  const upper: React.ReactNode[] = [];
  heights.forEach((h, i) => {
    for (let j = 0; j < h; j++) {
      const mv = moves.find((q) => q.from[0] === i && q.from[1] === j);
      let x = X[i];
      let y = j;
      let tint: keyof typeof TINT | undefined;
      let moving = false;
      if (mv) {
        const d = mv.d ?? 35;
        const tx = X[mv.to[0]];
        const ty = mv.to[1];
        if (f >= mv.t + d) {
          x = tx;
          y = ty;
        } else if (f > mv.t) {
          const between = X.map((xx, q) => ({ xx, q })).filter(({ xx }) => xx > Math.min(X[i], tx) && xx < Math.max(X[i], tx));
          const top = Math.max(0, ...between.map(({ q }) => Math.max(heights[q], finalH(heights, moves, q))));
          const slideY = Math.max(j + 0.5, ty + 0.5, top);
          const a = leg(f, mv.t, mv.t + d * 0.22);
          const b = leg(f, mv.t + d * 0.22, mv.t + d * 0.72);
          const c = leg(f, mv.t + d * 0.72, mv.t + d);
          x = X[i] + (tx - X[i]) * b;
          y = c > 0 ? slideY + (ty - slideY) * c : j + (slideY - j) * a;
          moving = true;
          tint = mv.tint ?? 'blue';
        }
      }
      const ap = appear ? appear(i, j) : -1;
      const s = appear ? ease(f, ap, 8) : 1;
      if (s <= 0) continue;
      const st = style?.(i, j) ?? {};
      const tt = moving && tint ? TINT[tint] : undefined;
      const [px, py] = m([x, y + 1]);
      (moving ? upper : out).push(
        <rect
          key={`${i}-${j}`}
          x={px + 1.5}
          y={py + 1.5}
          width={k * bw - 3}
          height={k - 3}
          rx={5}
          fill={tt?.fill ?? st.fill ?? NEUTRAL}
          stroke={tt?.stroke ?? st.stroke ?? SLATE}
          strokeWidth={tt ? 4 : st.sw ?? 2}
          opacity={(st.o ?? 1) * opacity}
          transform={s < 1 ? `translate(${px + (k * bw) / 2} ${py + k / 2}) scale(${s}) translate(${-(px + (k * bw) / 2)} ${-(py + k / 2)})` : undefined}
        />,
      );
    }
  });
  // moving blocks last so they draw on top
  return <g>{out}{upper}</g>;
};

const finalH = (heights: number[], moves: Mv[], q: number) => heights[q] - moves.filter((v) => v.from[0] === q).length + moves.filter((v) => v.to[0] === q).length;

/** Height of tower i as a label value: `base`, or later values once a move lands. */
export const labelAt = (f: number, seq: [number, number][]) => {
  let v = seq[0][1];
  for (const [t, val] of seq) if (f >= t) v = val;
  return v;
};

/** Dashed horizontal level line from x0 to x1 (maths x) at maths y. */
export const Level: React.FC<{ m: Map; y: number; x0: number; x1: number; color?: string; o?: number; w?: number; dash?: string; solid?: boolean }> = ({ m, y, x0, x1, color = C.primary, o = 1, w = 4, dash = '16 10', solid = false }) => {
  if (o <= 0) return null;
  const a = m([x0, y]);
  const b = m([x1, y]);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray={solid ? undefined : dash} strokeLinecap="round" opacity={o} />;
};

/** Brace under (or over) a horizontal span in pixels. dir = +1 opens upward (brace below the span), -1 above. */
export const Brace: React.FC<{ x0: number; x1: number; y: number; color: string; o?: number; dir?: 1 | -1; w?: number }> = ({ x0, x1, y, color, o = 1, dir = 1, w = 6 }) => {
  if (o <= 0) return null;
  const mid = (x0 + x1) / 2;
  const h = 18 * dir;
  return (
    <path
      d={`M ${x0} ${y} Q ${x0} ${y + h} ${x0 + 24} ${y + h} L ${mid - 24} ${y + h} Q ${mid} ${y + h} ${mid} ${y + h * 1.7} Q ${mid} ${y + h} ${mid + 24} ${y + h} L ${x1 - 24} ${y + h} Q ${x1} ${y + h} ${x1} ${y}`}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      opacity={o}
    />
  );
};

/** Small padlock (for the "total never changes" counter). */
export const Lock: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = '#fff' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round">
    <rect x={-14} y={-2} width={28} height={22} rx={4} fill={color} />
    <path d="M -9 -2 L -9 -10 A 9 9 0 0 1 9 -10 L 9 -2" />
  </g>
);

// ---------------------------------------------------------------------------------------------
// Figure H: the four hidden test scores + the new bar (bars in px = k per point, level line at 75)
// ---------------------------------------------------------------------------------------------
export const H_BARS = [72, 81, 64, 83];

export const HFig: React.FC<{
  ox: number;
  oy: number;
  unit: number;
  k: number;
  grow?: number; // fifth bar progress 0..1 (to 85 points)
  lift?: number; // level line lift 0..1 (+2 points)
  q?: number; // pulse of the "?" labels 0..1
  label85?: number; // 0..1
  brace?: number; // violet brace opacity
  braceN?: 4 | 5;
  labelSize?: number;
  nameSize?: number;
  nameShort?: boolean;
  showMean?: boolean;
  chip?: boolean;
  fifthStroke?: string;
  fifthFill?: string;
  oneOfFive?: number;
  children?: React.ReactNode;
}> = ({ ox, oy, unit, k, grow = 0, lift = 0, q = 0, label85 = 0, brace = 0, braceN = 4, labelSize = 64, nameSize = 48, nameShort = false, showMean = true, chip = true, fifthStroke = C.amber, fifthFill = 'rgba(245,159,10,0.14)', oneOfFive = 0, children }) => {
  const bw = unit * 1.2;
  const base = oy;
  const lvl = base - 75 * k;
  const lvl2 = lvl - 2 * k * lift;
  const x5 = ox + 8 * unit;
  const h5 = 85 * k * grow;
  const right = x5 + bw;
  return (
    <g>
      <line x1={ox - unit * 0.5} y1={base} x2={x5 + bw + unit * 0.3} y2={base} stroke={SLATE} strokeWidth={3} />
      {H_BARS.map((p, i) => {
        const x = ox + 2 * i * unit;
        return (
          <g key={i}>
            <rect x={x} y={base - p * k} width={bw} height={p * k} rx={6} fill={NEUTRAL} stroke={SLATE} strokeWidth={2} />
            <text x={x + bw / 2} y={base - p * k + labelSize * 0.9} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} fill={C.muted} transform={q > 0 ? `translate(${x + bw / 2} ${base - p * k + labelSize * 0.6}) scale(${1 + 0.35 * q}) translate(${-(x + bw / 2)} ${-(base - p * k + labelSize * 0.6)})` : undefined}>
              ?
            </text>
            <text x={x + bw / 2} y={base + 46} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={nameSize} fill={C.ink}>
              {nameShort ? `${i + 1}` : `Test ${i + 1}`}
            </text>
          </g>
        );
      })}
      {h5 > 0 && (
        <g>
          <rect x={x5} y={base - h5} width={bw} height={h5} rx={6} fill={fifthFill} stroke={fifthStroke} strokeWidth={5} strokeDasharray="14 9" />
          {grow >= 1 && label85 <= 0 && (
            <text x={x5 + bw / 2} y={base - h5 + labelSize * 0.9} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} fill={C.amber}>
              ?
            </text>
          )}
          {label85 > 0 && (
            <text x={x5 + bw / 2} y={base - h5 - 20} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={labelSize * 1.15} fill={C.amber} opacity={label85}>
              85
            </text>
          )}
          <text x={x5 + bw / 2} y={base + 46} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={nameSize} fill={C.amber}>
            {nameShort ? '5' : 'Test 5'}
          </text>
        </g>
      )}
      {/* level line(s) */}
      {showMean && (
        <g>
          <line x1={ox - unit * 0.5} y1={lvl} x2={right + unit * 0.4} y2={lvl} stroke={C.primary} strokeWidth={4} strokeDasharray="16 10" opacity={lift > 0 ? 0.4 : 1} />
          {lift > 0 && <line x1={ox - unit * 0.5} y1={lvl2} x2={right + unit * 0.4} y2={lvl2} stroke={C.primary} strokeWidth={5} strokeDasharray="16 10" />}
          <text x={right + unit * 0.55} y={lvl + 18} fontFamily={NUNITO} fontWeight={900} fontSize={nameSize} fill={C.primary} dominantBaseline="central">
            mean 75
          </text>
          {chip && lift > 0 && (
            <g opacity={lift} transform={`translate(${right + unit * 0.55 + 14} ${lvl2 - 54})`}>
              <rect x={0} y={-30} width={110} height={60} rx={30} fill={C.violet} />
              <text x={55} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill="#fff">
                +2
              </text>
            </g>
          )}
        </g>
      )}
      {brace > 0 && <Brace x0={ox} x1={braceN === 4 ? ox + 6 * unit + bw : x5 + bw} y={base + 70} color={C.violet} o={brace} />}
      {brace > 0 && (
        <text x={braceN === 4 ? (ox + ox + 6 * unit + bw) / 2 : (ox + x5 + bw) / 2} y={base + 140} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={nameSize} fill={C.violet} opacity={brace}>
          {braceN === 4 ? 'count 4' : 'count 5'}
        </text>
      )}
      {oneOfFive > 0 && (
        <g opacity={oneOfFive}>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={ox + (i === 4 ? 8 : 2 * i) * unit} y={base + 70} width={bw} height={14} rx={7} fill={i === 4 ? C.amber : C.violet} opacity={i === 4 ? 1 : 0.45} />
          ))}
        </g>
      )}
      {children}
    </g>
  );
};

export const Pt0: Pt = [0, 0];
export { Lbl };
