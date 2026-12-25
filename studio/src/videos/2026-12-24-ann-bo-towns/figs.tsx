import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ERR, GRN } from './parts';

export const ANN = GRN;
export const ANN_T = '#0a9d68';
export const BO = '#f59e0b';
export const BO_T = '#c97a00';
export const INK = '#333333';
export const ROAD = '#9aa3b2';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of the nth time `phrase` is spoken in line i (words.json); throws if not found. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const pulse = (f: number, a: number) => ease(f, a, 6) * (1 - ease(f, a + 10, 14));
export const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1) => interpolate(f, [a, b], [v0, v1], clamp);
const vis = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

/** Fade wrapper. */
export const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, b, children, style }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 12);
  if (o < 0.003) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, ...style }}>{children}</div>;
};

export const txt = (x: number, y: number, s: string, size = 48, fill = INK, anchor: 'start' | 'middle' | 'end' = 'start', o = 1, weight = 900) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={NUNITO} fontWeight={weight} fontSize={size} fill={fill} opacity={o}>{s}</text>
);

/** Little stopwatch icon centered at (cx, cy), radius r. */
export const Stopwatch: React.FC<{ cx: number; cy: number; r?: number; color: string }> = ({ cx, cy, r = 24, color }) => (
  <g>
    <rect x={cx - 6} y={cy - r - 14} width={12} height={10} rx={3} fill={color} />
    <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={color} strokeWidth={6} />
    <path d={`M${cx} ${cy} L${cx} ${cy - r * 0.62} M${cx} ${cy} L${cx + r * 0.42} ${cy + r * 0.2}`} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" />
  </g>
);

/** Stopwatch chip: icon + time, centered at (cx, cy). */
export const Chip: React.FC<{ cx: number; cy: number; text: string; color: string; start: number; end?: number; pulseAt?: number; w?: number; size?: number; textColor?: string }> = ({
  cx, cy, text, color, start, end, pulseAt = 1e9, w, size = 48, textColor = INK,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10);
  if (o < 0.003) return null;
  const W = w ?? 112 + text.length * 27;
  const p = pulse(f, pulseAt);
  const s = (0.85 + 0.15 * o) * (1 + 0.12 * p);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <rect x={cx - W / 2} y={cy - 38} width={W} height={76} rx={38} fill="#fff" stroke={color} strokeWidth={6} />
      <Stopwatch cx={cx - W / 2 + 46} cy={cy + 4} r={19} color={color} />
      {txt(cx - W / 2 + 84, cy + 17, text, size, textColor, 'start')}
    </g>
  );
};

/** Horizontal arrow from xa to xb (either direction) at y, drawn from `start`. */
export const Arr: React.FC<{ xa: number; xb: number; y: number; color: string; start: number; end?: number; w?: number }> = ({ xa, xb, y, color, start, end, w = 12 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o < 0.003) return null;
  const p = ease(f, start, 18);
  const dir = xb > xa ? 1 : -1;
  const xe = xa + (xb - xa) * p;
  return (
    <g opacity={o}>
      <line x1={xa} y1={y} x2={xe - dir * 20} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${xe},${y} ${xe - dir * 34},${y - 22} ${xe - dir * 34},${y + 22}`} fill={color} />
    </g>
  );
};

/** Curved swap arrow from (xa, ya) to (xb, ya) peaking `h` px above; ends with an arrowhead pointing down. */
export const Swap: React.FC<{ xa: number; xb: number; ya: number; h: number; color: string; start: number; end?: number }> = ({ xa, xb, ya, h, color, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8);
  if (o < 0.003) return null;
  const p = ease(f, start, 26);
  const cy = ya - 2 * h;
  const d = `M${xa} ${ya} Q${(xa + xb) / 2} ${cy} ${xb} ${ya}`;
  const tx = (xb - xa) / 2;
  const ty = ya - cy;
  const L = Math.hypot(tx, ty);
  const ux = tx / L;
  const uy = ty / L;
  const bx = xb - ux * 42;
  const by = ya - uy * 42;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.96 && <polygon points={`${xb},${ya} ${bx - uy * 24},${by + ux * 24} ${bx + uy * 24},${by - ux * 24}`} fill={color} />}
    </g>
  );
};

export type RoadProps = {
  x0?: number; x1?: number; y?: number;
  /** flag (meeting point) as a fraction of the road from P */
  pf?: number;
  flagA?: number;
  annX?: number; boX?: number;
  r?: number;
  annSegA?: number; boSegA?: number;
  partsA?: number; // "Ann's part" / "Bo's part" labels
  tint?: string;
  townPulse?: number;
  children?: React.ReactNode;
};

/** A walker: coloured disc with a little person, the name underneath. */
export const Walker: React.FC<{ x: number; y: number; r: number; color: string; name: string }> = ({ x, y, r, color, name }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={6} />
    <circle cx={x} cy={y - r * 0.3} r={r * 0.24} fill="#fff" />
    <path d={`M${x - r * 0.48} ${y + r * 0.58} Q${x - r * 0.48} ${y + r * 0.02} ${x} ${y + r * 0.02} Q${x + r * 0.48} ${y + r * 0.02} ${x + r * 0.48} ${y + r * 0.58} Z`} fill="#fff" />
    {txt(x, y + r + 46, name, 48, color === ANN ? ANN_T : BO_T, 'middle')}
  </g>
);

/** Town: a small house centred at (x, y) with its letter inside. */
export const House: React.FC<{ x: number; y: number; letter: string; pulseAt?: number }> = ({ x, y, letter, pulseAt = 1e9 }) => {
  const f = useCurrentFrame();
  const p = pulse(f, pulseAt);
  return (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.18 * p})`}>
      <polygon points="-56,-24 0,-70 56,-24" fill={INK} />
      <rect x={-44} y={-28} width={88} height={72} rx={8} fill="#fff" stroke={INK} strokeWidth={6} />
      {txt(0, 26, letter, 52, INK, 'middle')}
    </g>
  );
};

/** The road from town P to town Q: coloured parts, flag at the meeting point, walkers. */
export const Road: React.FC<RoadProps> = ({
  x0 = 260, x1 = 1660, y = 480, pf = 0.52, flagA = 1e9, annX, boX, r = 32, annSegA = 1e9, boSegA = 1e9,
  partsA = 1e9, tint = ROAD, townPulse, children,
}) => {
  const f = useCurrentFrame();
  const fx = x0 + (x1 - x0) * pf;
  const ax = annX ?? x0;
  const bx = boX ?? x1;
  const fo = ease(f, flagA, 10);
  const as = ease(f, annSegA, 18);
  const bs = ease(f, boSegA, 18);
  const po = vis(f, partsA, undefined, 12);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Stage>
        <line x1={x0} y1={y} x2={x1} y2={y} stroke={tint} strokeWidth={34} strokeLinecap="round" />
        {as > 0.001 && <line x1={x0} y1={y} x2={x0 + (fx - x0) * as} y2={y} stroke={ANN} strokeWidth={34} strokeLinecap="round" opacity={0.85} />}
        {bs > 0.001 && <line x1={x1} y1={y} x2={x1 - (x1 - fx) * bs} y2={y} stroke={BO} strokeWidth={34} strokeLinecap="round" opacity={0.85} />}
        <line x1={x0 + 8} y1={y} x2={x1 - 8} y2={y} stroke="#fff" strokeWidth={5} strokeDasharray="20 16" />
        <House x={x0 - 90} y={y} letter="P" pulseAt={townPulse} />
        <House x={x1 + 90} y={y} letter="Q" pulseAt={townPulse} />
        {fo > 0.01 && (
          <g opacity={fo} transform={`translate(0 ${(1 - fo) * -14})`}>
            <line x1={fx} y1={y - 16} x2={fx} y2={y - 84} stroke={INK} strokeWidth={7} strokeLinecap="round" />
            <polygon points={`${fx + 3},${y - 84} ${fx + 56},${y - 66} ${fx + 3},${y - 48}`} fill={ERR} />
          </g>
        )}
        {po > 0.01 && (
          <>
            {txt((x0 + fx) / 2, y - 56, "Ann's part", 48, ANN_T, 'middle', po)}
            {txt((fx + x1) / 2, y - 56, "Bo's part", 48, BO_T, 'middle', po)}
          </>
        )}
        <Walker x={ax} y={y} r={r} color={ANN} name="Ann" />
        <Walker x={bx} y={y} r={r} color={BO} name="Bo" />
        {children}
      </Stage>
    </div>
  );
};

export { pop };
