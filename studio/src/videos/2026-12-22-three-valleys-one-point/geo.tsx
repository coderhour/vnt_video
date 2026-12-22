import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { GREEN, PURPLE, RED, U, X0, win } from './parts';

type Map = { ox?: number; u?: number };

/** Axis with a tick at every whole number 0..max and labels at `labels` (SVG group). */
export const Axis: React.FC<Map & { y: number; max?: number; labels?: number[]; fs?: number; op?: number; extra?: number[] }> = ({ y, ox = X0, u = U, max = 21, labels = [0, 5, 10, 15, 20], fs = 40, op = 1, extra = [] }) => (
  <g opacity={op}>
    <line x1={ox} x2={ox + max * u} y1={y} y2={y} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
    {range(max + 1).map((v) => (
      <line key={v} x1={ox + v * u} x2={ox + v * u} y1={y} y2={y + (labels.includes(v) ? 18 : 11)} stroke={C.ink} strokeWidth={3} />
    ))}
    {[...labels, ...extra].map((v) => (
      <text key={v} x={ox + v * u} y={y + 18 + fs * 0.95} textAnchor="middle" fontSize={fs} fontWeight={800} fill={C.ink}>{v}</text>
    ))}
  </g>
);

/** Houses = dots at 1..K on the line, popping in from `start` with `gap` frames between them. */
export const Houses: React.FC<Map & { y: number; K?: number; r?: number; start?: number; gap?: number; color?: string; op?: number; mark?: number[]; markColor?: string }> = ({ y, ox = X0, u = U, K = 20, r = 15, start = 0, gap = 2, color = GREEN, op = 1, mark = [], markColor = '#f59e0b' }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      {range(K).map((i) => {
        const v = i + 1;
        const p = pop(f, start + i * gap, 30);
        const m = mark.includes(v);
        return <circle key={v} cx={ox + v * u} cy={y} r={r * Math.max(0, p) * (m ? 1.5 : 1)} fill={m ? markColor : color} stroke={m ? C.ink : '#fff'} strokeWidth={m ? 4 : 3} />;
      })}
    </g>
  );
};

export type PinKind = 'x' | 'y' | 'xy';
const PIN: Record<PinKind, { label: string }> = { x: { label: 'x' }, y: { label: 'y' }, xy: { label: 'x+y' } };

/** A walker pin whose tip sits at (cx, ty); head `h` px above the tip. x = green, y = green outline, x+y = purple. `tint` recolours them red (trap spots). */
export const Pin: React.FC<{ cx: number; ty: number; kind: PinKind; h?: number; op?: number; tint?: string; scale?: number }> = ({ cx, ty, kind, h = 84, op = 1, tint, scale = 1 }) => {
  const col = tint ?? (kind === 'xy' ? PURPLE : GREEN);
  const solid = kind !== 'y';
  const hy = ty - h;
  const wide = kind === 'xy';
  const hw = wide ? 74 : 38;
  return (
    <g opacity={op} transform={`translate(${cx} ${ty}) scale(${scale}) translate(${-cx} ${-ty})`}>
      <line x1={cx} x2={cx} y1={ty} y2={hy} stroke={col} strokeWidth={7} strokeLinecap="round" />
      <circle cx={cx} cy={ty} r={9} fill={col} />
      {wide ? (
        <rect x={cx - hw} y={hy - 36} width={hw * 2} height={72} rx={36} fill={col} stroke="#fff" strokeWidth={4} />
      ) : (
        <circle cx={cx} cy={hy} r={hw - 2} fill={solid ? col : '#fff'} stroke={solid ? '#fff' : col} strokeWidth={solid ? 4 : 8} />
      )}
      <text x={cx} y={hy + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={solid ? '#fff' : col}>{PIN[kind].label}</text>
    </g>
  );
};

/** Square bracket under the line from x1 to x2 at y, opening upward. */
export const Bracket: React.FC<{ x1: number; x2: number; y: number; color?: string; start: number; end?: number; w?: number }> = ({ x1, x2, y, color = C.ink, start, end, w = 6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = win(f, start, end);
  if (o <= 0) return null;
  const xe = x1 + (x2 - x1) * p;
  return <path d={`M ${x1} ${y - 16} V ${y} H ${xe} ${p > 0.98 ? `V ${y - 16}` : ''}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** The gold "middle" marker. */
export const GoldMark: React.FC<{ cx: number; y1: number; y2: number; op?: number; w?: number }> = ({ cx, y1, y2, op = 1, w = 8 }) => (
  <g opacity={op}>
    <line x1={cx} x2={cx} y1={y1} y2={y2} stroke="#f5b800" strokeWidth={w} strokeLinecap="round" />
    <polygon points={`${cx},${y1 - 22} ${cx + 18},${y1} ${cx},${y1 + 22} ${cx - 18},${y1}`} fill="#f5b800" stroke="#fff" strokeWidth={3} />
  </g>
);
