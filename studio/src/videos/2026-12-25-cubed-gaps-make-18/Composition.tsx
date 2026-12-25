import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-cubed-gaps-make-18';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet; // x
const GRN = C.primary; // y
const BLU = C.blue; // z
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const AMB = '#f59e0b'; // the long step
const PC = '#14b8a6'; // short step p
const QC = '#ec4899'; // short step q

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number; both?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6, both = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const head = (px: number, py: number, a: number) => `${px - 22 * Math.cos(a + 0.5)},${py - 22 * Math.sin(a + 0.5)} ${px},${py} ${px - 22 * Math.cos(a - 0.5)},${py - 22 * Math.sin(a - 0.5)}`;
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={head(ex, ey, ang)} />}
        {both && p > 0.9 && <polyline points={head(x1, y1, ang + Math.PI)} />}
      </g>
    </Ov>
  );
};

/** ✓ / ✗ disc, centred on (x, y). */
const MarkDisc: React.FC<{ x: number; y: number; ok: boolean; start: number; r?: number }> = ({ x, y, ok, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, transform: `scale(${s})` }}>
      <svg width={2 * r} height={2 * r} viewBox="-30 -30 60 60">
        <circle r={29} fill={ok ? OK : RED} />
        {ok ? <path d="M-14 1 L-5 10 L14 -10" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
      </svg>
    </div>
  );
};

/** A red strike through a block (drawn left to right). */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: color, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const popAt = (f: number, st: number) => (f >= st ? pop(f, st) : 0);
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Big green answer badge with chime at `start` (the end of its line). */
const Badge: React.FC<{ x: number; y: number; r: number; start: number; size: number; children: React.ReactNode }> = ({ x, y, r, start, size, children }) => {
  const f = useCurrentFrame();
  const s = popAt(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {children}
        </div>
      )}
    </>
  );
};

const headPts = (px: number, py: number, a: number, L = 24) => `${px - L * Math.cos(a + 0.5)},${py - L * Math.sin(a + 0.5)} ${px},${py} ${px - L * Math.cos(a - 0.5)},${py - L * Math.sin(a - 0.5)}`;
const Card: React.FC<{ w?: number }> = ({ w = 1800 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 60, top: 120, width: w, height: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }} />;
};

// ---------- shared pieces ----------
const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const X = col(VIO, 'x');
const Y = col(GRN, 'y');
const Z = col(BLU, 'z');
const LCOL: Record<string, string> = { x: VIO, y: GRN, z: BLU };
const D3 = [T`(${X}-${Y})^3`, T`(${Y}-${Z})^3`, T`(${Z}-${X})^3`];
const RULE2 = (n: string) => T`${X}+${Y}+${Z}=${n}`;
const PQ = col(AMB, 'p+q');
const P_ = col(PC, 'p');
const Q_ = col(QC, 'q');
const INK2 = '#6b7280';

/** Soft flash around its children at frame `at`. */
const Hl: React.FC<{ at: number; color?: string; hold?: boolean; children: React.ReactNode }> = ({ at: a, color = AMB, hold = false, children }) => {
  const f = useCurrentFrame();
  const h = hold ? ease(f, a, 10) : ease(f, a, 10) * (1 - ease(f, a + 44, 10));
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 14px', verticalAlign: 'middle' }}>
      <span style={{ position: 'absolute', inset: 0, borderRadius: 18, background: color, opacity: 0.16 * h }} />
      <span style={{ position: 'absolute', inset: 0, borderRadius: 18, border: `4px solid ${color}`, opacity: h }} />
      {children}
    </span>
  );
};

/** (x-y)^3 + (y-z)^3 + (z-x)^3 = 18, each piece can flash at hl[i]. */
const Rule1: React.FC<{ y: number; size?: number; hl?: number[]; cx?: number; rhs?: string }> = ({ y, size = 76, hl = [INF, INF, INF, INF], cx = 960, rhs = '18' }) => (
  <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: size * 0.2, whiteSpace: 'nowrap' }}>
    {D3.map((t, i) => (
      <React.Fragment key={i}>
        {i > 0 && <Tex tex="+" size={size} />}
        <Hl at={hl[i]}><Tex tex={t} size={size} /></Hl>
      </React.Fragment>
    ))}
    <Tex tex="=" size={size} />
    <Hl at={hl[3]}><Tex tex={rhs} size={size} /></Hl>
  </div>
);

const Dot: React.FC<{ x: number; y: number; letter?: string; color?: string; start: number; end?: number; r?: number; size?: number }> = ({ x, y, letter, color, start, end = INF, r = 34, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  const c = color ?? (letter ? LCOL[letter] ?? INK2 : INK2);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, border: '5px solid #fff', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.25)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, fontStyle: 'italic', transform: `scale(${s})`, opacity: end < INF ? fade(f, start, end) : 1 }}>
      {letter}
    </div>
  );
};

const AxisLine: React.FC<{ y: number; x1: number; x2: number; start?: number }> = ({ y, x1, x2, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <Ov>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke="#b9bfcc" strokeWidth={8} strokeLinecap="round" opacity={ease(f, start, 10)} />
    </Ov>
  );
};

/** Arc from a to b (above or below the axis at y) with an arrow head at b. Hidden when the step is ~0. */
const Arc: React.FC<{ a: number; b: number; y: number; up: boolean; start: number; end?: number; color: string; h?: number; w?: number }> = ({ a, b, y, up, start, end = INF, color, h = 100, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end || Math.abs(b - a) < 70) return null;
  const p = ease(f, start, 22);
  if (p <= 0) return null;
  const sg = up ? -1 : 1, y0 = y + sg * 42, m = (a + b) / 2, cy = y0 + sg * 2 * h;
  const ang = Math.atan2(y0 - cy, b - m);
  return (
    <Ov>
      <g stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.max(0.15, fade(f, start, end))}>
        <path d={`M${a} ${y0} Q${m} ${cy} ${b} ${y0}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {p > 0.93 && <polyline points={headPts(b, y0, ang, 28)} />}
      </g>
    </Ov>
  );
};
/** Label position (top) above / below an arc's apex. */
const arcLabelY = (y: number, up: boolean, h: number, size: number) => (up ? y - 42 - h - size * 1.3 - 18 : y + 42 + h + 6);

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string }> = ({ x1, x2, y, start, color = AMB }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 18);
  if (p <= 0) return null;
  return (
    <Ov>
      <path d={`M${x1} ${y + 28} V${y} H${x2} V${y + 28}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </Ov>
  );
};

const CHS = ['674', '675', '676', '677', '678'];
/** The choice row; `lit(i, f)` 0..1 flashes a choice, `goodAt` turns D green. */
const ChoiceRow: React.FC<{ cx: number; y: number; show?: (i: number) => number; lit?: (i: number, f: number) => number; goodAt?: number; size?: number; gap?: number; pad?: number; litColor?: string }> = ({ cx, y, show = () => -30, lit = () => 0, goodAt = INF, size = 64, gap = 22, pad = 26, litColor = VIO }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap }}>
      {CHS.map((c, i) => {
        const h = lit(i, f);
        const g = i === 3 ? ease(f, goodAt, 12) : 0;
        const bc = g > 0 ? OK : litColor;
        const a = Math.max(h, g);
        return (
          <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: g > 0 ? `rgba(33,196,93,${0.16 * g})` : h > 0 ? `rgba(123,97,255,${0.12 * h})` : C.card, border: `4px solid ${a > 0 ? bc : 'transparent'}`, borderRadius: 18, padding: `6px ${pad}px`, fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? OK : MUT, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Pause: React.FC<{ scene: Scene; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <Card w={1180} />
    {children}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

/** Row of tex centred / left at x, with optional mark disc at the end. */
const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => <MarkDisc x={x} y={y} ok={ok} start={start} r={32} />;

// ---------- cube figure ----------
const U = 68, CX = 400, CY = 562;
const prj = (a: number, b: number, c: number): [number, number] => [CX + 0.866 * U * (a - b), CY + U * ((a + b) / 2 - c)];
const poly = (ps: number[][], o: number[]) => ps.map(([a, b, c]) => prj(a + o[0], b + o[1], c + o[2]).map((v) => v.toFixed(1)).join(',')).join(' ');
const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round(((n >> 16) & 255) * k)},${Math.round(((n >> 8) & 255) * k)},${Math.round((n & 255) * k)})`;
};
type Box = [number, number, number, number, number, number];
const EDGE = '#334155';
const faces = ([a0, a1, b0, b1, c0, c1]: Box): number[][][] => [
  [[a0, b0, c1], [a1, b0, c1], [a1, b1, c1], [a0, b1, c1]], // top
  [[a1, b0, c0], [a1, b1, c0], [a1, b1, c1], [a1, b0, c1]], // right
  [[a0, b1, c0], [a1, b1, c0], [a1, b1, c1], [a0, b1, c1]], // left
];
const KS = [1, 0.86, 0.72];
const Brick: React.FC<{ b: Box; o?: number[]; color: string; op?: number; edge?: string; sw?: number }> = ({ b, o = [0, 0, 0], color, op = 1, edge = EDGE, sw = 3 }) => (
  <g opacity={op}>
    {faces(b).map((p, i) => <polygon key={i} points={poly(p, o)} fill={shade(color, KS[i])} stroke={edge} strokeWidth={sw} strokeLinejoin="round" />)}
  </g>
);
const Outline: React.FC<{ b: Box; o?: number[]; idx: number[]; color?: string; sw?: number; dash?: string; op?: number }> = ({ b, o = [0, 0, 0], idx, color = EDGE, sw = 3, dash, op = 1 }) => (
  <g opacity={op} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash}>
    {idx.map((i) => <polygon key={i} points={poly(faces(b)[i], o)} />)}
  </g>
);
const BP: Box = [0, 1, 0, 1, 0, 1];
const BQ: Box = [1, 3, 1, 3, 1, 3];
const BAL: Box = [0, 1, 0, 1, 1, 3];
const BAH: Box = [0, 1, 1, 3, 1, 3];
const BA: Box = [0, 1, 0, 3, 1, 3];
const BB: Box = [1, 3, 0, 1, 0, 3];
const BC: Box = [0, 3, 1, 3, 0, 1];
const BW: Box = [0, 3, 0, 3, 0, 3];
const CA = '#fcd34d', CB = '#f59e0b', CC = '#f97316';

/** The p+q cube cut in five pieces. show 0..1; up/across move the q cube; slide pulls the three boxes apart. */
const CubeFig: React.FC<{ show: number; up?: number; across?: number; slide?: number; fadeC?: number; flash?: number; pulseP?: number; pulseQ?: number; dashOp?: number; whole?: boolean }> = ({ show, up = 0, across = 0, slide = 0, fadeC = 0, flash = 0, pulseP = 0, pulseQ = 0, dashOp = 1, whole = false }) => {
  if (show <= 0) return null;
  const s = slide;
  const oA = [-0.6 * s, 0, 0.6 * s], oB = [0.6 * s, -0.6 * s, 0], oC = [0, 0.6 * s, -0.6 * s];
  const oQ = [0, -3 * across, 3 * up];
  const ew = 3 + 5 * flash, ec = flash > 0 ? '#111827' : EDGE;
  const cubesOp = 1 - fadeC;
  return (
    <Ov>
      <g opacity={show}>
        {whole ? (
          <>
            <Brick b={BW} color={CB} />
            <Brick b={BQ} color={QC} sw={3 + 8 * pulseQ} />
          </>
        ) : (
          <>
            <Brick b={BP} color={PC} op={cubesOp} />
            <Brick b={BAL} o={oA} color={CA} edge="none" />
            <Brick b={BB} o={oB} color={CB} edge={ec} sw={ew} />
            <Brick b={BC} o={oC} color={CC} edge={ec} sw={ew} />
            <Brick b={BAH} o={oA} color={CA} edge="none" />
            <Outline b={BA} o={oA} idx={[0, 2]} color={ec} sw={ew} />
            <Outline b={BA} o={oA} idx={[1]} color={ec} sw={ew} op={ease01(s, 0.5, 1)} />
            <Brick b={BQ} o={oQ} color={QC} op={cubesOp} sw={3 + 8 * pulseQ} />
          </>
        )}
        <Outline b={BP} idx={[0, 1, 2]} color={PC} sw={7 + 9 * pulseP} dash="14 10" op={dashOp} />
      </g>
    </Ov>
  );
};
const ease01 = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));

// ---------- intro ----------
const WY = 500, PY = 500, PZ = 1040, PX = 1420; // walk line: axis y, stops y / z / x
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const AY = 640;
  const k = [0, S(1, 0.05), S(1, 0.35), S(1, 0.6), S(1, 0.95)];
  const pos = (a: number[]) => interpolate(f, k, a, clamp);
  const dx = { y: pos([880, 880, 380, 380, 880]), z: pos([960, 960, 960, 960, 960]), x: pos([1040, 1040, 1540, 1540, 1040]) };
  return (
    <>
      <Rule1 y={150} size={88} hl={[S(0, 0.1), S(0, 0.28), S(0, 0.46), S(0, 0.7)]} />
      <AxisLine y={AY} x1={260} x2={1660} />
      <Dot x={dx.y} y={AY} letter="y" start={-20} />
      <Dot x={dx.z} y={AY} letter="z" start={-20} />
      <Dot x={dx.x} y={AY} letter="x" start={-20} />
      <Chip x={700} y={400} start={S(1, 0.08)} end={S(1, 0.6)} color={VIO} soft size={64} center>close?</Chip>
      <Chip x={1220} y={400} start={S(1, 0.4)} color={AMB} soft size={64} center>far?</Chip>
      <div style={{ position: 'absolute', left: 560, top: 680, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('2026')} size={64} /></div>
      <Chip x={1360} y={715} start={S(1, 0.05)} color={VIO} size={56} center>largest <Tex tex="x" size={60} color="#fff" /> = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const u = ease(f, S(3, 0.35), 18);
  return (
    <>
      <Card />
      <Label x={960} y={140} start={-20} size={54} center>
        <Hl at={S(0, 0.3)} color={VIO}>Integers</Hl> <Tex tex={`${X},\\ ${Y}\\ \\text{and}\\ ${Z}`} size={56} /> satisfy
      </Label>
      <Rule1 y={235} size={76} hl={[S(1, 0.12), S(1, 0.36), S(1, 0.6), S(1, 0.82)]} />
      <Label x={960} y={365} start={-20} size={48} color={MUT} center>and</Label>
      <div style={{ position: 'absolute', left: 960, top: 420, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
        <Hl at={S(2, 0.25)}><Tex tex={RULE2('2026')} size={76} /></Hl>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800 }}>
        What is the <span style={{ borderBottom: `7px solid rgba(123,97,255,${u})`, color: u > 0.5 ? VIO : C.ink }}>largest possible value of <Tex tex={X} size={58} /></span>?
      </div>
      <ChoiceRow cx={960} y={660} lit={(i, ff) => ease(ff, S(4, 0.08 + i * 0.16), 8) * (1 - ease(ff, S(4, 0.08 + i * 0.16) + 14, 8))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const AY = 600;
  const b = f < S(1, 0) ? 640 + 230 * Math.sin(Math.max(0, f - S(0, 0.1)) / 20) : 760;
  return (
    <>
      <AxisLine y={AY} x1={260} x2={1660} />
      <Dot x={b} y={AY} letter="y" start={-20} />
      <Dot x={b + 240} y={AY} letter="z" start={-20} />
      <Dot x={b + 400} y={AY} letter="x" start={-20} />
      <Win from={0} to={S(1, 0)}>
        <Rule1 y={150} size={80} hl={[INF, INF, INF, INF]} />
        <Label x={960} y={285} start={S(0, 0.2)} size={60} color={AMB} center>how far apart</Label>
      </Win>
      <Win from={S(1, 0)} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 150, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('2026')} size={88} /></div>
        <Label x={960} y={285} start={S(1, 0.15)} size={60} color={AMB} center>where they sit</Label>
        <Chip x={960} y={690} start={S(1, 0.55)} color={VIO} size={64} center>largest <Tex tex="x" size={68} color="#fff" /> = ?</Chip>
      </Win>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Rule1 y={150} size={54} cx={650} />
    <div style={{ position: 'absolute', left: 650, top: 260, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('2026')} size={60} /></div>
    <Label x={650} y={370} start={-30} size={48} center>largest possible value of <Tex tex={X} size={52} /> ?</Label>
    <ChoiceRow cx={650} y={500} size={48} gap={10} pad={14} />
  </Pause>
);

// ---------- solution 1: the walk ----------
const GREY = INK2;
const Sol1Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const zx = interpolate(f, [S(3, 0.08), S(3, 0.3), S(3, 0.66), S(3, 0.9)], [PZ, PY, PY, PZ], clamp);
  const dl = f >= S(3, 0.3) && f < S(3, 0.66);
  const show3 = f >= S(3, 0) && f < S(4, 0);
  const lab = (a: number, b: number, up: boolean, h: number, tex: string, start: number, color: string) => (
    <E x={(a + b) / 2} y={arcLabelY(WY, up, h, 60)} start={start} end={S(4, 0)} tex={tex} size={60} color={color} center />
  );
  const eq = (sz: boolean, sx: boolean, sy: boolean) => {
    const L = (c: string, l: string, s: boolean) => (s ? T`\textcolor{${RED}}{\cancel{\textcolor{${c}}{${l}}}}` : col(c, l));
    return T`(${L(BLU, 'z', sz)}-${L(VIO, 'x', sx)})+(${L(GRN, 'y', sy)}-${L(BLU, 'z', sz)})+(${L(VIO, 'x', sx)}-${L(GRN, 'y', sy)})=0`;
  };
  const pxz = (zv: number) => (PX + zv) / 2;
  return (
    <>
      <AxisLine y={WY} x1={260} x2={1660} />
      <Dot x={PY} y={WY} letter="y" start={S(0, 0.3)} />
      <Dot x={zx} y={WY} letter="z" start={S(0, 0.55)} />
      <Dot x={PX} y={WY} letter="x" start={S(0, 0.8)} />
      <Arc a={PX} b={zx} y={WY} up start={S(1, 0.12)} end={S(4, 0)} color={GREY} h={100} />
      <Arc a={zx} b={PY} y={WY} up start={S(1, 0.38)} end={S(4, 0)} color={GREY} h={130} />
      <Arc a={PY} b={PX} y={WY} up={false} start={S(1, 0.62)} end={S(4, 0)} color={AMB} h={150} />
      {/* arc labels: z-x, y-z, x-y; in the inset d, 0, d */}
      <E x={pxz(zx)} y={arcLabelY(WY, true, 100, 60)} start={S(1, 0.3)} end={S(3, 0.3)} tex={T`${Z}-${X}`} size={60} center />
      <E x={pxz(zx)} y={arcLabelY(WY, true, 100, 60)} start={S(3, 0.3)} end={S(3, 0.66)} tex={T`-d`} size={60} color={GREY} center />
      <E x={pxz(zx)} y={arcLabelY(WY, true, 100, 60)} start={S(3, 0.66)} end={S(4, 0)} tex={T`${Z}-${X}`} size={60} center />
      <E x={(zx + PY) / 2} y={arcLabelY(WY, true, 130, 60)} start={S(1, 0.55)} end={S(3, 0.1)} tex={T`${Y}-${Z}`} size={60} center />
      <E x={(zx + PY) / 2} y={arcLabelY(WY, true, 130, 60)} start={S(3, 0.66)} end={S(4, 0)} tex={T`${Y}-${Z}`} size={60} center />
      <E x={PY} y={WY - 190} start={S(3, 0.3)} end={S(3, 0.66)} tex="0" size={60} color={GREY} center />
      <E x={(PY + PX) / 2} y={arcLabelY(WY, false, 150, 60)} start={S(1, 0.8)} end={S(3, 0.3)} tex={T`${X}-${Y}`} size={60} color={AMB} center />
      <E x={(PY + PX) / 2} y={arcLabelY(WY, false, 150, 60)} start={S(3, 0.3)} end={S(3, 0.66)} tex="d" size={60} color={AMB} center />
      <E x={(PY + PX) / 2} y={arcLabelY(WY, false, 150, 60)} start={S(3, 0.66)} end={S(4, 0)} tex={T`${X}-${Y}`} size={60} color={AMB} center />
      <Label x={960} y={795} start={S(1, 0.9)} end={S(4, 0)} size={46} color={MUT} center>just an example, not to scale</Label>
      {/* line 2: the sum is zero */}
      <E x={960} y={140} stages={[[S(2, 0.05), eq(false, false, false)], [S(2, 0.3), eq(true, false, false)], [S(2, 0.5), eq(true, true, false)], [S(2, 0.7), eq(true, true, true)]]} end={S(3, 0)} size={68} center />
      {/* line 3: z slides onto y */}
      <E x={960} y={140} start={S(3, 0.35)} end={S(4, 0)} tex={T`d^3+(-d)^3+0^3=0\ne18`} size={68} center />
      <Win from={S(3, 0.5)} to={S(4, 0)}><MarkDisc x={1560} y={175} ok={false} start={S(3, 0.5)} /></Win>
      {/* line 4: long = short + short */}
      <Win from={S(4, 0)} to={INF}>
        <Arrow x1={PY} y1={600} x2={PX} y2={600} start={S(4, 0.1)} color={AMB} w={12} />
        <Label x={PY - 100} y={572} start={S(4, 0.1)} size={52} color={AMB} center>long</Label>
        <Arrow x1={PX} y1={690} x2={PZ + 6} y2={690} start={S(4, 0.3)} color={GREY} w={12} />
        <Arrow x1={PZ - 6} y1={690} x2={PY} y2={690} start={S(4, 0.45)} color={GREY} w={12} />
        <Label x={960} y={735} start={S(4, 0.7)} size={56} center>long = short + short</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: list ----------
const ROWS: { s: string; l: string; tot: string; ok: boolean }[] = [
  { s: '1,\\;1', l: '2', tot: T`2^3-1^3-1^3=8-1-1=6`, ok: false },
  { s: '1,\\;2', l: '3', tot: T`3^3-1^3-2^3=27-1-8=18`, ok: true },
  { s: '1,\\;3', l: '4', tot: T`4^3-1^3-3^3=64-1-27=36`, ok: false },
  { s: '2,\\;2', l: '4', tot: T`4^3-2^3-2^3=64-8-8=48`, ok: false },
];
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const AY = 380;
  const rowY = (i: number) => 230 + 108 * i;
  const TXC = 720;
  // when each row's cells / total appear
  const cellAt = [S(2, 0.45), S(4, 0.05), S(5, 0.1), S(5, 0.5)];
  const totAt = [S(3, 0.35), S(4, 0.3), S(5, 0.3), S(5, 0.7)];
  const dim = f >= S(6, 0.1) ? 0.4 : 1;
  const glow = ease(f, S(4, 0.85), 14);
  const fig = f < S(1, 0);
  void fig;
  return (
    <>
      {/* line 0: the cube with the q cube in the near top corner and p's place far at the bottom */}
      <Win from={0} to={S(1, 0)}>
        <CubeFig show={1} whole pulseQ={0} />
        <E x={830} y={250} start={S(0, 0.3)} tex={T`${col(AMB, '\\text{long}')}^3>${col(PC, '\\text{short}')}^3+${col(QC, '\\text{short}')}^3`} size={64} />
        <Label x={830} y={380} start={S(0, 0.55)} size={52} color={MUT}>both small cubes fit inside the big one</Label>
      </Win>
      {/* line 1: walk line, signs */}
      <Win from={S(1, 0)} to={S(2, 0)}>
        <AxisLine y={AY} x1={260} x2={1660} />
        <Dot x={PY} y={AY} letter="y" start={-20} />
        <Dot x={PZ} y={AY} letter="z" start={-20} />
        <Dot x={PX} y={AY} letter="x" start={-20} />
        <Arc a={PY} b={PX} y={AY} up={false} start={S(1, 0.1)} color={AMB} h={150} />
        <Arc a={PX} b={PZ} y={AY} up start={S(1, 0.35)} color={GREY} h={100} />
        <Arc a={PZ} b={PY} y={AY} up start={S(1, 0.45)} color={GREY} h={130} />
        <Label x={(PY + PX) / 2} y={arcLabelY(AY, false, 150, 64) - 20} start={S(1, 0.2)} size={110} color={AMB} weight={900} center>+</Label>
        <Label x={(PX + PZ) / 2} y={arcLabelY(AY, true, 100, 84) - 10} start={S(1, 0.45)} size={110} color={GREY} weight={900} center>−</Label>
        <Label x={(PZ + PY) / 2} y={arcLabelY(AY, true, 130, 84) - 10} start={S(1, 0.55)} size={110} color={GREY} weight={900} center>−</Label>
        <E x={960} y={730} start={S(1, 0.7)} tex={T`${col(AMB, '\\text{long}')}^3-${col(INK2, '\\text{short}')}^3-${col(INK2, '\\text{short}')}^3=18`} size={64} center />
      </Win>
      {/* lines 2-6: the table */}
      <Win from={S(2, 0)} to={INF}>
        <Label x={230} y={140} start={S(2, 0.05)} size={52} color={MUT} center>short steps</Label>
        <Label x={580} y={140} start={S(2, 0.05)} size={52} color={MUT} center>long step</Label>
        <Label x={1180} y={140} start={S(2, 0.05)} size={52} color={MUT} center>total</Label>
        <div style={{ position: 'absolute', left: 100, top: rowY(1) - 14, width: 1740, height: 104, borderRadius: 26, background: 'rgba(33,196,93,0.12)', border: `5px solid ${OK}`, opacity: glow }} />
        {ROWS.map((r, i) => {
          const o = i === 1 ? 1 : dim;
          return (
            <div key={i} style={{ opacity: o }}>
              <E x={230} y={rowY(i)} start={cellAt[i]} tex={r.s} size={60} center />
              <E x={580} y={rowY(i)} start={cellAt[i] + 8} tex={r.l} size={60} color={AMB} center />
              <E x={TXC} y={rowY(i) + 4} start={totAt[i]} tex={r.tot} size={52} />
              <MarkDisc x={1760} y={rowY(i) + 40} ok={r.ok} start={totAt[i] + 14} r={32} />
            </div>
          );
        })}
        <Label x={200} y={rowY(4) + 6} start={S(6, 0.15)} size={52} color={MUT}>longer steps … bigger</Label>
        <MarkDisc x={790} y={rowY(4) + 40} ok={false} start={S(6, 0.3)} r={32} />
        <Chip x={900} y={rowY(4) + 6} start={S(6, 0.55)} color={VIO} soft size={52}>why? Solution 2</Chip>
        <Confetti x={1760} y={rowY(1) + 40} start={S(4, 0.85)} seed={5} />
      </Win>
    </>
  );
};

// ---------- solution 1: place ----------
const TX = [520, 780, 1040, 1300];
const AYP = 470;
const Sol1Place: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const qx = interpolate(f, [S(1, 0.1), S(1, 0.3), S(1, 0.5), S(1, 0.7), S(1, 0.9), S(4, 0), S(4, 0.1), S(5, 0.05), S(5, 0.3)], [780, 780, 1040, 1040, 780, 780, 1040, 1040, 780], clamp);
  const tickLbl = [T`m`, T`m+1`, T`m+2`, T`m+3`];
  const numLbl = ['674', '675', '', '677'];
  const nums = f >= S(5, 0.15);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 130, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('2026')} size={72} /></div>
      <AxisLine y={AYP} x1={300} x2={1560} />
      <Ov>
        {TX.map((x) => <line key={x} x1={x} x2={x} y1={AYP - 14} y2={AYP + 14} stroke="#333" strokeWidth={5} />)}
      </Ov>
      {TX.map((x, i) => (
        <React.Fragment key={x}>
          <E x={x} y={AYP + 40} start={-20} end={S(5, 0.15)} tex={tickLbl[i]} size={52} center />
          {numLbl[i] !== '' && <E x={x} y={AYP + 40} start={S(5, 0.15)} tex={numLbl[i]} size={52} center />}
        </React.Fragment>
      ))}
      <Dot x={TX[0]} y={AYP} start={S(0, 0.25)} />
      <Dot x={TX[3]} y={AYP} start={S(0, 0.45)} />
      <Win from={0} to={S(6, 0.05)}>
        <Bracket x1={TX[0]} x2={TX[3]} y={AYP - 110} start={S(0, 0.55)} />
        <E x={910} y={AYP - 215} start={S(0, 0.7)} tex="3" size={72} color={AMB} center />
      </Win>
      <Dot x={qx} y={AYP} letter={nums ? undefined : '?'} start={S(1, 0.1)} />
      {/* lines 2-3 */}
      <Win from={S(2, 0)} to={S(4, 0)}>
        <E x={480} y={610} start={S(2, 0.25)} tex={T`m+(m+1)+(m+3)=3m+4`} size={64} />
        <E x={480} y={705} stages={[[S(3, 0.1), T`3m+4=2026`], [S(3, 0.42), T`3m+4=2026\Rightarrow 3m=2022`], [S(3, 0.82), T`3m+4=2026\Rightarrow 3m=2022\Rightarrow m=674`]]} size={58} />
      </Win>
      {/* line 4 */}
      <Win from={S(4, 0)} to={S(5, 0)}>
        <E x={480} y={610} start={S(4, 0.15)} tex={T`m+(m+2)+(m+3)=3m+5`} size={64} />
        <E x={480} y={705} start={S(4, 0.4)} tex={T`3m+5=2026\Rightarrow 3m=2021`} size={64} />
        <MarkDisc x={1550} y={745} ok={false} start={S(4, 0.78)} />
        <Label x={480} y={788} start={S(4, 0.6)} size={46} color={MUT}>2021 ÷ 3 leaves a remainder of 2</Label>
      </Win>
      {/* line 6: letters land */}
      <Arc a={TX[0]} b={TX[3]} y={AYP} up start={S(6, 0.1)} end={S(7, 0)} color={AMB} h={80} />
      <E x={910} y={arcLabelY(AYP, true, 80, 60)} start={S(6, 0.3)} end={S(7, 0)} tex={T`${X}-${Y}=3`} size={60} color={AMB} center />
      <Dot x={TX[0]} y={AYP} letter="y" start={S(6, 0.4)} />
      <Dot x={TX[1]} y={AYP} letter="z" start={S(6, 0.55)} />
      <Dot x={TX[3]} y={AYP} letter="x" start={S(6, 0.7)} />
      {/* line 7 */}
      <Win from={S(7, 0)} to={INF}>
        <E x={330} y={590} start={S(7, 0.1)} tex={T`3^3+(-2)^3+(-1)^3=27-8-1=18`} size={60} />
        <MarkDisc x={1640} y={630} ok start={S(7, 0.35)} />
        <E x={330} y={700} start={S(7, 0.45)} tex={T`674+675+677=2026`} size={60} />
        <MarkDisc x={1150} y={737} ok start={S(7, 0.62)} />
        <Chip x={1500} y={690} start={S(7, 0.82)} color={OK} size={76} center>677 · D</Chip>
        <Chime start={S(7, 1)} />
        <Confetti x={1500} y={740} start={S(7, 0.82)} seed={9} />
      </Win>
    </>
  );
};

// ---------- solution 2: boxes ----------
const SolBoxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const t0 = S(2, 0.04);
  const up = ease(f, t0, 22), across = ease(f, t0 + 26, 22), slide = ease(f, t0 + 62, 32), fadeC = ease(f, t0 + 108, 18);
  const fs = S(2, 0.74);
  const flash = f > fs && f < fs + 44 ? Math.abs(Math.sin(((f - fs) / 44) * Math.PI * 2)) : 0;
  const pulse = (a: number) => (f > a && f < a + 36 ? Math.sin(((f - a) / 36) * Math.PI) : 0);
  const show = ease(f, S(1, 0), 14);
  const dashOp = (1 - ease(f, t0 + 62, 14)) ;
  // walk line, small, top right
  const WYS = 300, wy = 960, wz = 1160, wx = 1560;
  const bo = [0.6 * slide, -0.6 * slide, 0];
  const lab = (a: number, b: number, c: number, txt: string, dx: number, dy: number, color: string, start: number) => {
    const [px, py] = prj(a + bo[0], b + bo[1], c + bo[2]);
    return <Label x={px + dx} y={py + dy} start={start} size={54} color={color} weight={900} center>{txt}</Label>;
  };
  void lab;
  const halo: React.CSSProperties = { WebkitTextStroke: '10px #fff', paintOrder: 'stroke' };
  const edgeLab = (a: number, b: number, c: number, node: React.ReactNode, dx: number, dy: number, start: number) => {
    const [px, py] = prj(a + bo[0], b + bo[1], c + bo[2]);
    const o = ease(f, start, 12);
    return <div style={{ position: 'absolute', left: px + dx, top: py + dy, transform: 'translate(-50%,-50%)', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, ...halo }}>{node}</div>;
  };
  return (
    <>
      {/* walk line (lines 0-2) */}
      <Win from={0} to={S(3, 0)}>
        <AxisLine y={WYS} x1={840} x2={1800} />
        <Dot x={wy} y={WYS} letter="y" start={-20} r={30} size={44} />
        <Dot x={wz} y={WYS} letter="z" start={-20} r={30} size={44} />
        <Dot x={wx} y={WYS} letter="x" start={-20} r={30} size={44} />
        <Arc a={wx} b={wz} y={WYS} up start={S(0, 0.2)} color={QC} h={90} />
        <Arc a={wz} b={wy} y={WYS} up start={S(0, 0.4)} color={PC} h={60} />
        <Arc a={wy} b={wx} y={WYS} up={false} start={S(0, 0.6)} color={AMB} h={110} />
        <E x={(wx + wz) / 2} y={arcLabelY(WYS, true, 90, 60)} start={S(0, 0.3)} tex={T`-${Q_}`} size={60} center />
        <E x={(wz + wy) / 2} y={arcLabelY(WYS, true, 60, 60)} start={S(0, 0.5)} tex={T`-${P_}`} size={60} center />
        <E x={(wy + wx) / 2} y={arcLabelY(WYS, false, 110, 60)} start={S(0, 0.7)} tex={T`+(${PQ})`} size={60} center />
      </Win>
      <Win from={0} to={S(1, 0)}>
        <Chip x={300} y={330} start={S(0, 0.35)} color={PC} size={64} center>p</Chip>
        <Chip x={300} y={470} start={S(0, 0.5)} color={QC} size={64} center>q</Chip>
        <Chip x={300} y={610} start={S(0, 0.7)} color={AMB} size={64} center>p + q</Chip>
      </Win>
      {/* the cube */}
      <CubeFig show={show} up={up} across={across} slide={slide} fadeC={fadeC} flash={flash} pulseP={pulse(S(1, 0.5))} pulseQ={pulse(S(1, 0.72))} dashOp={dashOp} />
      {/* whole-cube edge split into p and q */}
      <Win from={S(1, 0.02)} to={t0 + 40}>
        <Ov>
          <line x1={CX} y1={prj(3, 3, 0)[1]} x2={CX} y2={prj(3, 3, 1)[1]} stroke={PC} strokeWidth={14} strokeLinecap="round" />
          <line x1={CX} y1={prj(3, 3, 1)[1]} x2={CX} y2={prj(3, 3, 3)[1]} stroke={QC} strokeWidth={14} strokeLinecap="round" />
        </Ov>
        <div style={{ position: 'absolute', left: CX - 62, top: prj(3, 3, 0.5)[1] - 36, fontSize: 56, fontWeight: 900, color: PC, ...halo }}>p</div>
        <div style={{ position: 'absolute', left: CX - 62, top: prj(3, 3, 2)[1] - 36, fontSize: 56, fontWeight: 900, color: QC, ...halo }}>q</div>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        <Label x={830} y={600} start={S(1, 0.1)} size={56}>big cube, side <Tex tex={PQ} size={58} /></Label>
        <Chip x={830} y={700} start={S(1, 0.55)} color={PC} soft size={54}>p cube</Chip>
        <Chip x={1140} y={700} start={S(1, 0.78)} color={QC} soft size={54}>q cube</Chip>
      </Win>
      {/* box B edge labels */}
      {edgeLab(2, 1, 3, <span style={{ color: QC }}>q</span>, -30, -50, S(2, 0.62))}
      {edgeLab(3, 0.5, 3, <span style={{ color: PC }}>p</span>, 40, -44, S(2, 0.66))}
      {edgeLab(3, 1, 1.5, <span style={{ color: AMB }}>p+q</span>, 0, 0, S(2, 0.7))}
      {/* line 3 */}
      <Win from={S(3, 0)} to={S(5, 0)}>
        <E x={840} y={170} start={S(3, 0.1)} tex={T`(${PQ})^3-${P_}^3-${Q_}^3=3\,${P_}\,${Q_}\,(${PQ})`} size={60} />
        <Label x={840} y={290} start={S(3, 0.55)} size={52} color={MUT}>longer steps → bigger boxes</Label>
      </Win>
      <Win from={S(4, 0)} to={S(5, 0)}>
        <E x={840} y={430} start={S(4, 0.1)} tex={T`(${PQ})(-${P_})(-${Q_})=${P_}${Q_}(${PQ})`} size={60} />
        <E x={840} y={590} start={S(4, 0.5)} tex={T`-(${PQ})^3+${P_}^3+${Q_}^3=-3${P_}${Q_}(${PQ})`} size={52} />
        <Label x={840} y={525} start={S(4, 0.5)} size={46} color={MUT}>all signs flipped</Label>
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <Box x={830} y={330} w={1000} h={300} start={S(5, 0.1)} color={OK} width={7}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center' }}><Tex tex="a+b+c=0" size={68} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 112, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MUT }}>then</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center' }}><Tex tex="a^3+b^3+c^3=3abc" size={68} /></div>
        </Box>
        <Label x={830} y={690} start={S(5, 0.7)} size={48} color={MUT}>a zero is fine too: <Tex tex="0=0" size={48} /></Label>
      </Win>
    </>
  );
};

// ---------- solution 2: solve ----------
const AnswerLine: React.FC<{ y: number; start: number; labels: [string, string, string]; chip?: string; chipAt?: number; bracketAt?: number }> = ({ y, start, labels, bracketAt }) => (
  <>
    <AxisLine y={y} x1={300} x2={1560} start={start} />
    <Ov>{TX.map((x) => <line key={x} x1={x} x2={x} y1={y - 14} y2={y + 14} stroke="#333" strokeWidth={5} />)}</Ov>
    {[0, 1, 3].map((k, i) => (
      <React.Fragment key={k}>
        <Dot x={TX[k]} y={y} letter={['y', 'z', 'x'][i]} start={start + 4 + i * 6} />
        <E x={TX[k]} y={y + 40} start={start + 10 + i * 6} tex={labels[i]} size={52} center />
      </React.Fragment>
    ))}
    {bracketAt !== undefined && (
      <>
        <Bracket x1={TX[0]} x2={TX[3]} y={y - 110} start={bracketAt} />
        <Label x={910} y={y - 200} start={bracketAt + 10} size={56} color={AMB} center>3 apart</Label>
      </>
    )}
  </>
);

const SolSolve: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const prod = [T`1\cdot1\cdot6`, T`1\cdot2\cdot3`];
  return (
    <>
      <Win from={0} to={S(4, 0)}>
        <E x={960} y={120} start={S(0, 0.1)} tex={T`a=${X}-${Y},\quad b=${Y}-${Z},\quad c=${Z}-${X}`} size={60} center />
        <E x={960} y={205} start={S(0, 0.4)} tex={T`a+b+c=0`} size={60} center />
        <E x={960} y={290} start={S(0, 0.65)} tex={T`3abc=18\;\Rightarrow\;abc=6`} size={60} center />
        <E x={300} y={385} start={S(1, 0.1)} tex={T`(+)(-)(-)`} size={72} color={AMB} />
        <Label x={820} y={400} start={S(1, 0.5)} size={48} color={MUT}>all plus: the sum isn't 0</Label>
        <MarkDisc x={1420} y={430} ok={false} start={S(1, 0.7)} />
        <E x={300} y={500} start={S(2, 0.1)} tex={prod[0]} size={60} />
        <E x={300} y={590} start={S(2, 0.5)} tex={prod[1]} size={60} />
        <E x={760} y={500} start={S(3, 0.1)} tex={T`1+1\ne6`} size={60} color={RED} />
        <MarkDisc x={1160} y={533} ok={false} start={S(3, 0.2)} />
        <E x={760} y={590} start={S(3, 0.35)} tex={T`1+2=3`} size={60} color={OK} />
        <MarkDisc x={1160} y={623} ok start={S(3, 0.45)} />
        <E x={960} y={700} start={S(3, 0.75)} tex={T`3,\;-1,\;-2`} size={64} color={AMB} center />
      </Win>
      <Win from={S(4, 0)} to={S(5, 0)}>
        <AnswerLine y={430} start={S(4, 0.02)} labels={['674', '675', '677']} />
        <Chip x={960} y={640} start={S(4, 0.82)} color={OK} size={76} center>677 · D</Chip>
        <Chime start={S(4, 1)} />
        <Confetti x={960} y={640} start={S(4, 0.82)} seed={4} />
      </Win>
      <Win from={S(5, 0)} to={INF}>
        <Box x={260} y={230} w={1400} h={380} start={S(5, 0.05)} color={VIO} width={7}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MUT }}>sum of cubes?</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center' }}><Tex tex={T`a^3+b^3+c^3`} size={80} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', fontSize: 62, fontWeight: 900, color: OK }}>first check: <Tex tex="a+b+c=0" size={66} color={OK} /> ?</div>
        </Box>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const idx = [0, 1, 2, 4];
  const lit = (i: number, f: number) => {
    const k = idx.indexOf(i);
    return k < 0 ? 0 : ease(f, S(k, 0.05), 10) * (1 - ease(f, S(k + 1, 0), 10));
  };
  const card = (k: number, children: React.ReactNode) => (
    <Win from={S(k, 0)} to={S(k + 1, 0)}>
      <Box x={160} y={290} w={1600} h={500} start={S(k, 0.02)} color={RED} width={6}>{null}</Box>
      {children}
    </Win>
  );
  return (
    <>
      <ChoiceRow cx={960} y={140} lit={lit} goodAt={0} litColor={RED} />
      {card(0, <>
        <E x={240} y={330} start={S(0, 0.25)} tex={T`${X}=674,\;${Y}=675,\;${Z}=677`} size={64} />
        <E x={240} y={450} start={S(0, 0.5)} tex={T`(-1)^3+(-2)^3+3^3=-1-8+27=18`} size={64} />
        <MarkDisc x={1690} y={488} ok start={S(0, 0.62)} />
        <Chip x={240} y={600} start={S(0, 0.78)} color={RED} size={60}>but 677 &gt; 674</Chip>
      </>)}
      {card(1, <>
        <E x={240} y={330} start={S(1, 0.25)} tex={T`${X}=675,\;${Y}=677,\;${Z}=674`} size={64} />
        <E x={240} y={450} start={S(1, 0.5)} tex={T`(-2)^3+3^3+(-1)^3=-8+27-1=18`} size={64} />
        <MarkDisc x={1690} y={488} ok start={S(1, 0.62)} />
        <Chip x={240} y={600} start={S(1, 0.78)} color={RED} size={60}>but 677 &gt; 675</Chip>
      </>)}
      {card(2, <>
        <E x={240} y={340} start={S(2, 0.25)} tex={T`674+2=676`} size={76} />
        <Strike x={230} y={395} w={580} start={S(2, 0.4)} />
        <MarkDisc x={900} y={380} ok={false} start={S(2, 0.45)} />
        <E x={240} y={470} start={S(2, 0.6)} tex={T`674+3=677`} size={76} color={OK} />
        <MarkDisc x={900} y={510} ok start={S(2, 0.7)} />
        <Chip x={240} y={630} start={S(2, 0.8)} color={AMB} size={56}>the long step is 3</Chip>
      </>)}
      {card(3, <>
        <E x={240} y={340} start={S(3, 0.25)} tex={T`675+3=678`} size={76} />
        <Strike x={230} y={395} w={580} start={S(3, 0.4)} />
        <MarkDisc x={900} y={380} ok={false} start={S(3, 0.45)} />
        <E x={240} y={470} start={S(3, 0.6)} tex={T`674+3=677`} size={76} color={OK} />
        <MarkDisc x={900} y={510} ok start={S(3, 0.7)} />
        <Chip x={240} y={630} start={S(3, 0.8)} color={AMB} size={56}>start at the lowest</Chip>
      </>)}
      <Win from={S(4, 0)} to={INF}>
        <Box x={160} y={290} w={1600} h={500} start={S(4, 0.02)} color={RED} width={6}>{null}</Box>
        <E x={240} y={330} start={S(4, 0.2)} tex={T`${X}=677,\;${Y}=675,\;${Z}=674`} size={64} />
        <E x={240} y={450} start={S(4, 0.45)} tex={T`2^3+1^3+(-3)^3=8+1-27=-18`} size={64} />
        <MarkDisc x={1540} y={488} ok={false} start={S(4, 0.62)} />
        <Chip x={240} y={600} start={S(4, 0.78)} color={RED} size={60}>order matters: <Tex tex={T`-18\ne18`} size={60} color="#fff" /></Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VROWS = [[T`1\cdot1\cdot42`, false], [T`1\cdot2\cdot21`, false], [T`1\cdot3\cdot14`, false], [T`2\cdot3\cdot7`, false], [T`1\cdot6\cdot7`, true]] as const;
const VariantQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card />
      <Rule1 y={170} size={76} rhs="126" hl={[INF, INF, INF, INF]} />
      <div style={{ position: 'absolute', left: 960, top: 310, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('100')} size={80} /></div>
      <Chip x={960} y={460} start={S(0, 0.7)} color={VIO} soft size={60} center>integers</Chip>
      <Chip x={960} y={620} start={S(1, 0.2)} color={VIO} size={68} center>largest <Tex tex="x" size={72} color="#fff" /> = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <Rule1 y={170} size={54} cx={650} rhs="126" />
    <div style={{ position: 'absolute', left: 650, top: 290, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={RULE2('100')} size={64} /></div>
    <Label x={650} y={420} start={-30} size={48} color={MUT} center>integers</Label>
    <Chip x={650} y={530} start={-30} color={VIO} size={60} center>largest <Tex tex="x" size={64} color="#fff" /> = ?</Chip>
  </Pause>
);

const VariantA: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const NL = (v: number) => 460 + 130 * (v - 29);
  const AY = 330;
  return (
    <>
      <Win from={0} to={S(4, 0)}>
        <E x={120} y={140} start={S(0, 0.1)} tex={T`3abc=126\;\Rightarrow\;abc=42`} size={60} />
        {VROWS.map(([t, ok], i) => (
          <React.Fragment key={i}>
            <E x={120} y={240 + 90 * i} start={S(1, 0.05 + i * 0.15)} tex={t} size={56} />
            {ok && <E x={400} y={240 + 90 * i} start={S(1, 0.05 + i * 0.15 + 0.07)} tex={T`1+6=7`} size={56} color={OK} />}
            <MarkDisc x={ok ? 740 : 480} y={278 + 90 * i} ok={ok} start={S(1, 0.05 + i * 0.15 + 0.08)} r={30} />
          </React.Fragment>
        ))}
        <E x={120} y={720} start={S(1, 0.85)} tex={T`7,\;-1,\;-6`} size={64} color={AMB} />
        <E x={840} y={240} start={S(2, 0.15)} tex={T`m+(m+1)+(m+7)=3m+8`} size={52} />
        <E x={840} y={330} start={S(2, 0.5)} tex={T`3m+8=100\Rightarrow 3m=92`} size={52} />
        <MarkDisc x={1610} y={368} ok={false} start={S(2, 0.8)} r={30} />
        <E x={840} y={470} start={S(3, 0.15)} tex={T`m+(m+6)+(m+7)=3m+13`} size={52} />
        <E x={840} y={560} start={S(3, 0.45)} tex={T`3m+13=100\Rightarrow 3m=87`} size={52} />
        <Chip x={840} y={650} start={S(3, 0.78)} color={AMB} size={64}>m = 29</Chip>
      </Win>
      <Win from={S(4, 0)} to={INF}>
        <AxisLine y={AY} x1={260} x2={1660} start={S(4, 0)} />
        <Dot x={NL(29)} y={AY} letter="y" start={S(4, 0.1)} />
        <Dot x={NL(35)} y={AY} letter="z" start={S(4, 0.25)} />
        <Dot x={NL(36)} y={AY} letter="x" start={S(4, 0.4)} />
        <E x={NL(29)} y={AY + 45} start={S(4, 0.12)} tex="29" size={52} center />
        <E x={NL(35) - 20} y={AY + 45} start={S(4, 0.27)} tex="35" size={52} center />
        <E x={NL(36) + 40} y={AY + 45} start={S(4, 0.42)} tex="36" size={52} center />
        <E x={330} y={520} start={S(4, 0.55)} tex={T`7^3+(-1)^3+(-6)^3=343-1-216=126`} size={60} />
        <MarkDisc x={1745} y={558} ok start={S(4, 0.7)} />
        <Chip x={960} y={680} start={S(4, 0.88)} color={OK} size={80} center>x = 36</Chip>
        <Chime start={S(4, 1)} />
        <Confetti x={960} y={680} start={S(4, 0.88)} seed={6} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={S(1, 0)}>
        <Box x={380} y={250} w={1160} h={400} start={-20} color={OK} width={7}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 40, textAlign: 'center' }}><Tex tex="a+b+c=0" size={76} /></div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MUT }}>then</div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 235, textAlign: 'center' }}><Tex tex="a^3+b^3+c^3=3abc" size={76} /></div>
        </Box>
      </Win>
      <Win from={S(1, 0)} to={S(2, 0)}>
        <AnswerLine y={430} start={S(1, 0.02)} labels={['674', '675', '677']} bracketAt={S(1, 0.4)} />
        <Chip x={960} y={680} start={S(1, 0.7)} color={VIO} size={72} center>close!</Chip>
      </Win>
      <SignOff start={S(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-walk': Sol1Walk,
  'sol1-list': Sol1List,
  'sol1-place': Sol1Place,
  'sol2-boxes': SolBoxes,
  'sol2-solve': SolSolve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three fat dots on an axis with a "?" over each gap, over ( )^3 + ( )^3 + ( )^3 = 18.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Close or', <span key="a" style={{ color: AMB }}>Far?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <svg width={620} height={260} viewBox="0 0 620 260">
        <line x1={20} y1={190} x2={600} y2={190} stroke="#b9bfcc" strokeWidth={10} strokeLinecap="round" />
        {[['y', 110, GRN], ['z', 310, BLU], ['x', 510, VIO]].map(([l, x, c]) => (
          <g key={l as string}>
            <circle cx={x as number} cy={190} r={50} fill={c as string} stroke="#fff" strokeWidth={7} />
            <text x={x as number} y={208} fontSize={64} fontWeight={900} fontStyle="italic" fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">{l as string}</text>
          </g>
        ))}
        {[210, 410].map((x) => <text key={x} x={x} y={95} fontSize={110} fontWeight={900} fill={AMB} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>)}
      </svg>
      <Tex tex={T`(\ )^3+(\ )^3+(\ )^3`} size={60} />
      <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1, marginTop: -20 }}>= <span style={{ color: AMB }}>18</span></div>
    </div>
  </ThumbFrame>
);
void Sequence;
void Audio;
