import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-ten-points-above-the-rest';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const GOLD = '#f5b50a';

/** Fade in at a, out at b (b optional). */
export const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

export type TS = 'n' | 'star' | 'chk' | 'no' | 'amb' | 'red' | 'lit' | 'ghost';
const FILL: Record<TS, string> = { n: '#cfd4e2', star: C.green, chk: C.violet, no: '#aeb4c4', amb: C.amber, red: C.red, lit: '#b9adff', ghost: 'none' };
export type TokP = { labDown?: boolean; st: TS; star?: boolean; ring?: boolean; ringC?: string; q?: string; lab?: string; o?: number; s?: number };

const starPts = (cx: number, cy: number, R: number) =>
  Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? R * 0.45 : R; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(' ');
export const GoldStar: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 24 }) => (
  <polygon points={starPts(x, y, r)} fill={GOLD} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
);

/** A student token centred at (x, y): head + shoulders. */
export const Tok: React.FC<{ x: number; y: number } & TokP> = ({ x, y, st, star, ring, ringC = C.violet, q, lab, labDown, o = 1, s = 1 }) => {
  const ghost = st === 'ghost';
  const p = { fill: FILL[st], stroke: ghost ? '#c3c8d6' : 'none', strokeWidth: 4, strokeDasharray: ghost ? '8 8' : undefined };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle cx={0} cy={-26} r={22} {...p} />
      <path d="M-40 40 Q-40 -2 0 -2 Q40 -2 40 40 Z" {...p} />
      {q && <text y={q === '?' ? 32 : 34} textAnchor="middle" fontSize={q === '?' ? 34 : 40} fontWeight={900} fill="#fff">{q}</text>}
      {ring && <circle cx={0} cy={-4} r={68} fill="none" stroke={ringC} strokeWidth={7} />}
      {star && <GoldStar x={38} y={-40} r={22} />}
      {lab && <text x={labDown ? 0 : 76} y={labDown ? 112 : 26} textAnchor={labDown ? 'middle' : 'start'} fontSize={56} fontWeight={900} fill={ringC}>{lab}</text>}
    </g>
  );
};

export const GP = (i: number): [number, number] => [180 + 140 * (i % 5), 200 + 130 * Math.floor(i / 5)];
export const VP = (i: number): [number, number] => [150 + 105 * (i % 7), 270 + 135 * Math.floor(i / 7)];
export const Grid: React.FC<{ n?: number; at?: (i: number) => TokP }> = ({ n = 25, at = () => ({ st: 'n', q: '?' }) }) => (
  <Svg>{Array.from({ length: n }, (_, i) => { const [x, y] = n === 25 ? GP(i) : VP(i); return <Tok key={i} x={x} y={y} s={n === 25 ? 1 : 0.85} {...at(i)} />; })}</Svg>
);

export const Lbl: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start?: number; end?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({
  x, y, w = 800, size = 48, color = C.ink, start = 0, end, align = 'left', weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

/** A maths row; `mark` appends a big ✓ / ✕. */
export const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number; mark?: '✓' | '✕'; boxed?: boolean }> = ({
  x, y, tex, size = 56, color = C.ink, start = 0, end, mark, boxed,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', width: 'max-content', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, ...(boxed && { border: `6px solid ${C.green}`, borderRadius: 24, padding: '8px 28px', background: '#fff' }) }}>
      <Tex tex={tex} size={size} color={color} />
      {mark && <span style={{ fontSize: size, fontWeight: 900, color: mark === '✓' ? C.green : C.red }}>{mark}</span>}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; color?: string; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, color = C.line, start = 0, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', opacity: o }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; color: string; size?: number; solid?: boolean; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, color, size = 52, solid, start = 0, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** Persistent target box of solution 1. */
export const TargetBox: React.FC<{ start?: number }> = ({ start = 0 }) => (
  <Card x={900} y={96} w={960} color={C.violet} start={start}>
    <div style={{ padding: '12px 30px', display: 'flex', justifyContent: 'center' }}><Tex tex={'\\text{sum of the 24 gaps} > 240'} size={56} /></div>
  </Card>
);

const NEVER = 1e7;
type M = number[];
export const QCard: React.FC<{ marks?: M; size?: number; y?: number }> = ({ marks = [], size = 40, y = 90 }) => {
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 960, boxSizing: 'border-box', padding: '22px 30px', background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', fontSize: size, lineHeight: 1.35, fontWeight: 600 }}>
      In a class of <Mark on={m(0)}>25 students</Mark>, each test score is a <Mark on={m(1)}>whole number from 0 to 100</Mark>. A student earns a star if their score is <Mark on={m(2)}>more than 10 points above the mean score of the other 24 students</Mark>. What is <Mark on={m(3)}>the largest possible number</Mark> of students who earn a star?
    </div>
  );
};
export const VCard: React.FC<{ marks?: M; size?: number; y?: number }> = ({ marks = [], size = 40, y = 90 }) => {
  const m = (i: number) => marks[i] ?? NEVER;
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 960, boxSizing: 'border-box', padding: '22px 30px', background: C.card, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', fontSize: size, lineHeight: 1.35, fontWeight: 600 }}>
      Now <Mark on={m(0)}>21 students</Mark> take a test, with whole-number scores from 0 to 100. A student gets extra help if their score is <Mark on={m(1)}>more than 20 points BELOW the mean score of the other 20 students</Mark>. What is <Mark on={m(2)}>the largest possible number</Mark> of students who get extra help?
    </div>
  );
};
