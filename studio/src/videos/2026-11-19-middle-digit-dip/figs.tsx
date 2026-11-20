import { ease } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GRN, VIO } from './parts';

/** Progress 0..1 between frames a and b. */
export const prog = (f: number, a: number, b: number) => ease(f, a, Math.max(2, b - a));
/** 0 -> 1 -> 0 bump between a and b. */
export const bump = (f: number, a: number, b: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));

const U = 34; // px per digit unit (local)
const PITCH = 190;
const BW = 130;
const DS = 118; // digit font size (local)

type Lab = number | '?' | null;

/**
 * The "dip" figure: three digit bars standing on a baseline (bar height = digit x 34 px, a 0 is a thin stub).
 * Middle bar purple, ends green. `h` = heights in digit units (digit unknown -> any off-scale height), `d` = labels.
 * Drawn inside <Stage> (screen px): (cx, base) is the baseline centre, k scales the whole figure.
 */
export const Dip: React.FC<{
  cx: number;
  base: number;
  k?: number;
  h: [number, number, number];
  d?: [Lab, Lab, Lab];
  o?: number;
  /** per-label opacity (0..1) */
  lo?: [number, number, number];
  /** per-bar opacity */
  bo?: [number, number, number];
  /** 0..1 growth of the bars */
  grow?: number;
  /** dashed "both ends above this" line: opacity, and which bar it starts from (0 = first, 1 = middle) */
  line?: number;
  lineFrom?: 0 | 1;
  /** which bar glows (0..2) and how much */
  hi?: number;
  hiAmt?: number;
  /** colour override per bar */
  col?: [string?, string?, string?];
  labels?: boolean;
}> = ({ cx, base, k = 1, h, d = [null, null, null], o = 1, lo = [1, 1, 1], bo = [1, 1, 1], grow = 1, line = 0, lineFrom = 0, hi = -1, hiAmt = 0, col = [], labels = true }) => {
  if (o <= 0.01) return null;
  const colors = [col[0] ?? GRN, col[1] ?? VIO, col[2] ?? GRN];
  const hp = h.map((v) => (v === 0 ? 6 : v * U * grow));
  const hm = hp[1];
  return (
    <g opacity={o} transform={`translate(${cx} ${base}) scale(${k})`}>
      <line x1={-PITCH - BW / 2 - 24} x2={PITCH + BW / 2 + 24} y1={4} y2={4} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      {[0, 1, 2].map((i) => {
        const x = (i - 1) * PITCH;
        const lab = d[i];
        return (
          <g key={i}>
            {hi === i && hiAmt > 0.01 && <rect x={x - BW / 2 - 10} y={-hp[i] - 10} width={BW + 20} height={hp[i] + 20} rx={22} fill="none" stroke={C.amber} strokeWidth={8} opacity={hiAmt} />}
            <rect x={x - BW / 2} y={-hp[i]} width={BW} height={hp[i]} rx={14} fill={colors[i]} opacity={bo[i]} />
            {labels && lab !== null && (
              <text x={x} y={-hp[i] - 22} fontSize={DS} fontWeight={900} fill={lab === '?' ? C.muted : colors[i]} textAnchor="middle" opacity={lo[i]} stroke={C.bg} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round">
                {lab}
              </text>
            )}
          </g>
        );
      })}
      {line > 0.01 && <line x1={(lineFrom - 1) * PITCH - BW / 2 - 14} x2={PITCH + BW / 2 + 14} y1={-hm} y2={-hm} stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" opacity={0.55 * line} />}
    </g>
  );
};

/** Little "0 never beats the middle" demo: a "0" chip slides toward the middle bar, bounces off and greys out. */
export const ZeroBounce: React.FC<{ f: number; cx: number; base: number; a: number; b: number; k?: number }> = ({ f, cx, base, a, b, k = 1 }) => {
  const enter = prog(f, a, a + (b - a) * 0.45);
  const bounce = prog(f, a + (b - a) * 0.55, b);
  const x = 330 - 190 * enter + 90 * bounce;
  const grey = ease(f, a + (b - a) * 0.6, 10);
  const o = ease(f, a - 6, 10);
  if (o < 0.01) return null;
  const hm = 130;
  return (
    <g opacity={o} transform={`translate(${cx} ${base}) scale(${k})`}>
      <line x1={-200} x2={400} y1={4} y2={4} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      <rect x={-65} y={-hm} width={130} height={hm} rx={14} fill={VIO} />
      <line x1={-110} x2={400} y1={-hm} y2={-hm} stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" opacity={0.5} />
      <g transform={`translate(${x} ${-hm - 52})`} opacity={1 - 0.55 * grey}>
        <circle r={52} fill={grey > 0.5 ? C.muted : GRN} />
        <text y={20} fontSize={64} fontWeight={900} fill="#fff" textAnchor="middle">0</text>
      </g>
      <g opacity={grey}>
        <circle cx={x + 66} cy={-hm - 92} r={26} fill={C.red} />
        <path d={`M${x + 56} ${-hm - 102} l20 20 M${x + 76} ${-hm - 102} l-20 20`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
    </g>
  );
};
