import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Axis } from './geo';
import { GOLD, GREEN, PURPLE } from './parts';

type Pt = { v: number; row: 'g' | 'p' };

/** Houses 1..K (green row) and halves k/2 (purple row) at the SAME scale, plus the counting sweep. */
export const TwoRows: React.FC<{
  K: number; ox: number; u: number; gy: number; py: number; ay: number; T: number; start: number;
  sweep?: [number, number]; gold?: number; tMark?: number; op?: number; labels?: number[]; nums?: boolean; hideCount?: number;
}> = ({ K, ox, u, gy, py, ay, T, start, sweep, gold, tMark, op = 1, labels = [0, 5, 10, 15, 20], nums = true, hideCount }) => {
  const f = useCurrentFrame();
  const X = (v: number) => ox + v * u;
  const below: Pt[] = [
    ...range(K).map((i) => ({ v: (i + 1) / 2, row: 'p' as const })),
    ...range(K).map((i) => ({ v: i + 1, row: 'g' as const })),
  ]
    .filter((p) => p.v < T)
    .sort((a, b) => a.v - b.v || (a.row === 'p' ? -1 : 1));
  const N = below.length;
  const n = sweep ? Math.floor(ease(f, sweep[0], sweep[1] - sweep[0]) * N + 0.0001) : 0;
  const idxOf = (p: Pt) => below.findIndex((q) => q.v === p.v && q.row === p.row);
  const gl = gold === undefined ? 0 : ease(f, gold, 14);
  const hide = hideCount === undefined ? 1 : 1 - ease(f, hideCount, 8);
  const dot = (p: Pt, i: number) => {
    const y = p.row === 'g' ? gy : py;
    const s = Math.max(0, pop(f, start + i * 1, 30));
    const idx = idxOf(p);
    const counted = idx >= 0 && idx < n;
    const isMid = p.v === T;
    const col = p.row === 'g' ? GREEN : PURPLE;
    const g = isMid ? gl : 0;
    return (
      <g key={`${p.row}${p.v}`}>
        <circle cx={X(p.v)} cy={y} r={14 * s * (1 + 0.5 * g)} fill={g > 0.5 ? GOLD : col} stroke={counted || g > 0.5 ? C.ink : '#fff'} strokeWidth={counted || g > 0.5 ? 4 : 2} />
        {nums && counted && hide > 0 && (
          <text x={X(p.v)} y={p.row === 'g' ? y - 28 : y + (Math.round(p.v * 2) % 2 === 0 ? 44 : 82)} textAnchor="middle" fontSize={32} fontWeight={900} fill={C.ink} opacity={hide}>{idx + 1}</text>
        )}
        {nums && g > 0.5 && (
          <text x={X(p.v)} y={p.row === 'g' ? y - 40 : y + 62} textAnchor="middle" fontSize={44} fontWeight={900} fill="#b87d00" opacity={g}>{p.row === 'g' ? N + 1 : N + 2}</text>
        )}
      </g>
    );
  };
  const tm = tMark === undefined ? 0 : ease(f, tMark, 14);
  return (
    <g opacity={op}>
      <Axis y={ay} ox={ox} u={u} max={K + 1} labels={labels} />
      {range(K).map((i) => dot({ v: (i + 1) / 2, row: 'p' }, i))}
      {range(K).map((i) => dot({ v: i + 1, row: 'g' }, i))}
      {tm > 0 && <line x1={X(T)} x2={X(T)} y1={gy - 56 * tm} y2={ay} stroke={GOLD} strokeWidth={8} strokeLinecap="round" opacity={0.8} />}
    </g>
  );
};
export const TWO_N = (K: number, T: number) => range(K).filter((i) => (i + 1) / 2 < T).length + range(K).filter((i) => i + 1 < T).length;
