import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-half-turn-parabola-kiss';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const T = String.raw;
export const INF = 1e9;
export const GR = '#0cc281'; // bowl
export const PU = '#7b61ff'; // hill
export const OR = '#f59e0b';
export const RED = C.red;
export const OK = C.green;
export const NAVY = '#2f3a56';
export const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;

// ---------- the figure: equal scale, y up, the half-turn is a true rotation ----------
export type Cfg = { S: number; ox: number; oy: number; clip: [number, number, number, number]; bowl: (x: number) => number; b: number; xr: [number, number] };
const mainBowl = (x: number) => (x - 1) ** 2 - 9;
export const MAIN: Cfg = { S: 40, ox: 436, oy: 480, clip: [60, 104, 892, 856], bowl: mainBowl, b: 0, xr: [-9.4, 11.4] };
export const SMALL: Cfg = { S: 24, ox: 1575, oy: 468, clip: [1290, 230, 1860, 700], bowl: mainBowl, b: 0, xr: [-11.9, 11.9] };
export const VAR: Cfg = { S: 80, ox: 300, oy: 800, clip: [100, 128, 820, 840], bowl: (x) => (x - 2) ** 2 + 3, b: 4, xr: [-2.5, 6.5] };

type Dot = [number, number, number, string?];
export type FigP = {
  id: string; cfg?: Cfg; a: number; hill?: number; bowl?: number; rot?: number; spin?: number; pin?: boolean; label?: string | false;
  wig?: number; pulse?: number; dots?: Dot[]; kids?: (X: (x: number) => number, Y: (y: number) => number, f: number) => React.ReactNode; start?: number; axisLine?: boolean;
};
const rotP = (x: number, y: number, a: number, b: number, th: number): [number, number] => [a + (x - a) * Math.cos(th) - (y - b) * Math.sin(th), b + (x - a) * Math.sin(th) + (y - b) * Math.cos(th)];

export const Fig: React.FC<FigP> = ({ id, cfg = MAIN, a, hill = 1, bowl = 1, rot, spin, pin = true, label = '(a, 0)', wig = INF, pulse = INF, dots = [], kids, start = 0, axisLine = true }) => {
  const f = useCurrentFrame();
  const { S, ox, oy, clip, b, xr } = cfg;
  const [x0, y0, x1, y1] = clip;
  const X = (x: number) => ox + S * x;
  const Y = (y: number) => oy - S * y;
  const hillFn = (x: number) => 2 * b - cfg.bowl(2 * a - x);
  const build = (fn: (x: number) => number, th: number) => {
    const lo = th === 0 ? xr[0] : a - 30, hi = th === 0 ? xr[1] : a + 30;
    let d = '';
    for (let x = lo; x <= hi + 1e-9; x += 0.05) {
      const [px, py] = th === 0 ? [x, fn(x)] : rotP(x, fn(x), a, b, th);
      d += `${d ? 'L' : 'M'}${X(px).toFixed(1)} ${Y(py).toFixed(1)}`;
    }
    return d;
  };
  const sw = 5;
  const o = ease(f, start, 10);
  const wg = f >= wig ? 14 * Math.sin((f - wig) / 2.5) * Math.max(0, 1 - (f - wig) / 60) : 0;
  const pl = f >= pulse && f < pulse + 40 ? 1 + 0.28 * Math.sin((f - pulse) / 6.4) ** 2 : 1;
  const pinG = (
    <g transform={`translate(${X(a)} ${Y(b)}) rotate(${wg}) scale(${pl})`}>
      <line x1={0} y1={0} x2={0} y2={-30} stroke="#4b5563" strokeWidth={6} strokeLinecap="round" />
      <path d="M-20 -30 H20 L12 -52 H-12 Z" fill="#d93b3b" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={0} cy={-68} r={22} fill={RED} stroke="#fff" strokeWidth={4} />
      <circle cx={-7} cy={-75} r={6} fill="#fff" opacity={0.7} />
    </g>
  );
  const ticksX: number[] = [], ticksY: number[] = [];
  for (let v = Math.ceil((x0 - ox) / S); X(v) <= x1; v++) ticksX.push(v);
  for (let v = Math.ceil((oy - y1) / S); Y(v) >= y0; v++) ticksY.push(v);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <defs><clipPath id={`${id}c`}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath></defs>
      <rect x={x0 - 20} y={y0 - 14} width={x1 - x0 + 40} height={y1 - y0 + 28} rx={26} fill="#fff" stroke={C.line} strokeWidth={4} />
      <g clipPath={`url(#${id}c)`}>
        {axisLine && <line x1={x0} x2={x1} y1={Y(0)} y2={Y(0)} stroke="#5b6478" strokeWidth={4} />}
        <line x1={X(0)} x2={X(0)} y1={y0} y2={y1} stroke="#5b6478" strokeWidth={4} />
        {ticksX.map((v) => <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={Y(0) - 8} y2={Y(0) + 8} stroke="#5b6478" strokeWidth={3} />)}
        {ticksY.map((v) => <line key={`y${v}`} y1={Y(v)} y2={Y(v)} x1={X(0) - 8} x2={X(0) + 8} stroke="#5b6478" strokeWidth={3} />)}
        {spin === undefined ? (
          <>
            {bowl > 0 && <path d={build(cfg.bowl, 0)} fill="none" stroke={GR} strokeWidth={sw} strokeLinejoin="round" opacity={bowl} />}
            {hill > 0 && <path d={build(hillFn, 0)} fill="none" stroke={PU} strokeWidth={sw} strokeLinejoin="round" opacity={hill} />}
          </>
        ) : (
          <>
            <path d={build(cfg.bowl, 0)} fill="none" stroke={GR} strokeWidth={sw} opacity={0.22} />
            <path d={build(hillFn, 0)} fill="none" stroke={PU} strokeWidth={sw} opacity={0.22} />
            <path d={build(cfg.bowl, spin * Math.PI || 1e-6)} fill="none" stroke={GR} strokeWidth={sw + 1} />
            <path d={build(hillFn, spin * Math.PI || 1e-6)} fill="none" stroke={PU} strokeWidth={sw + 1} />
          </>
        )}
        {rot !== undefined && <path d={build(cfg.bowl, rot * Math.PI || 1e-6)} fill="none" stroke={GR} strokeWidth={sw} strokeDasharray="14 10" opacity={0.55} />}
      </g>
      {kids ? kids(X, Y, f) : null}
      {dots.map(([dx, dy, ds, col], i) => (f >= ds ? (
        <g key={i} transform={`translate(${X(dx)} ${Y(dy)}) scale(${pop(f, ds)})`}>
          <circle r={16} fill={col ?? OR} stroke="#fff" strokeWidth={4} />
        </g>
      ) : null))}
      {pin && pinG}
      {pin && label && <text x={X(a)} y={Y(b) + 66} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" stroke="#fff" strokeWidth={9} paintOrder="stroke">{label}</text>}
    </svg>
  );
};

/** Text on a figure with a white halo. */
export const Halo: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, anchor = 'middle', children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} stroke="#fff" strokeWidth={9} paintOrder="stroke">{children}</text>
);

// ---------- right-panel building blocks ----------
type Stage = [string, number];
export const EqSeq: React.FC<{ x: number; y: number; stages: Stage[]; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, stages, size = 56, color = C.ink, center = false, end = INF }) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: ease(f, first, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
export const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, strike = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: strike ? 'line-through' : 'none', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
export const Box: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; color?: string; fill?: string; size?: number; weight?: number; fg?: string; pulse?: number; dashed?: boolean; children: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, color = '#cfd4e2', fill = '#fff', size = 54, weight = 900, fg = C.ink, pulse = INF, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, color: fg, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: size, fontWeight: weight, lineHeight: 1.15, padding: '4px 10px', whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px) scale(${1 + 0.12 * p})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Number line with labelled ticks and optional hop arcs (a hop = [from, to, label, startFrame, color]). */
export const NumLine: React.FC<{ x: number; y: number; w: number; min: number; max: number; ticks: [number, string, string?][]; start: number; end?: number; hops?: [number, number, string, number, string][] }> = ({ x, y, w, min, max, ticks, start, end = INF, hops = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const P = (v: number) => ((v - min) / (max - min)) * w;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={w} height={150}>
      <line x1={0} x2={w} y1={90} y2={90} stroke="#5b6478" strokeWidth={6} strokeLinecap="round" />
      {ticks.map(([v, t, col], i) => (
        <g key={i}>
          <circle cx={P(v)} cy={90} r={12} fill={col ?? NAVY} />
          <text x={P(v)} y={158} fontSize={52} fontWeight={900} fill={col ?? C.ink} textAnchor="middle">{t}</text>
        </g>
      ))}
      {hops.map(([a, bb, t, s, col], i) => f >= s && (
        <g key={i} opacity={ease(f, s, 10)}>
          <path d={`M${P(a)} 74 Q ${(P(a) + P(bb)) / 2} -10 ${P(bb)} 74`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" />
          <text x={(P(a) + P(bb)) / 2} y={20} fontSize={50} fontWeight={900} fill={col} textAnchor="middle" stroke="#fff" strokeWidth={8} paintOrder="stroke">{t}</text>
        </g>
      ))}
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
export const QCard: React.FC<{ x?: number; y?: number; w: number; size?: number; mEq?: number; mRot?: number; mOne?: number; mSum?: number }> = ({ x = 60, y = 125, w, size = 52, mEq = INF, mRot = INF, mOne = INF, mSum = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <div style={{ whiteSpace: 'nowrap' }}>A parabola has equation {mk(mEq, <Tex tex={T`y=x^2-2x-8`} size={size} />)}.</div>
      <div>It is rotated {mk(mRot, <>180° about the point <Tex tex={T`(a,0)`} size={size + 4} /></>)}.</div>
      <div>The new parabola and the original parabola meet at {mk(mOne, 'exactly one point')}.</div>
      <div>What is the {mk(mSum, 'sum of all possible values of a')}?</div>
    </div>
  );
};
const CH = ['−2', '0', '1', '2', '4'];
export const ChoiceRow: React.FC<{ x: number; y: number; size?: number; lit?: [number, number][]; pulse?: number; green?: number; start?: number }> = ({ x, y, size = 52, lit = [], pulse = INF, green = INF, start = 0 }) => {
  const f = useCurrentFrame();
  let cur = -1;
  for (const [i, s] of lit) if (f >= s) cur = i;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 30)));
  const g = f >= green;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = i === cur, win = g && i === 3;
        return (
          <div key={i} style={{ background: win ? OK : on ? '#fff' : C.card, color: win ? '#fff' : C.ink, border: `5px solid ${on ? PU : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(on ? 1.08 : 1) + 0.08 * p + (win ? 0.1 * pop(f, green) : 0)})` }}>
            <span style={{ color: win ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
