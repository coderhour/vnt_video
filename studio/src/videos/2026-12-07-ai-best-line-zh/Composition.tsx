import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ZH_FONT as NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

export const SLUG = '2026-12-07-ai-best-line-zh';
const BEAN = staticFile(`${SLUG}/bean.jpg`);
const BEAN_WIDE = staticFile(`${SLUG}/bean-wide.jpg`);

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const T = String.raw;
void T;
const RED = '#ff5a5a', GREEN = '#3dff7a', BLUE = '#4d7dff';
const PINK = '#ff6b9d';

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; glow?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 64, color = '#fff', weight = 900, center = true, glow = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: weight, color,
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

/** A glowing outline (the AI view) or a plain one, pulsing a little. Coordinates are absolute. */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; radius?: number; width?: number }> = ({ x, y, w, h, start, end = INF, color = AI.amber, radius = 16, width = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 4, top: y - 4, width: w + 8, height: h + 8, boxSizing: 'border-box', border: `${width}px solid ${color}`, borderRadius: radius, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      transform: `scale(${1 + (1 - p) * 0.25 + 0.015 * Math.sin((f - start) / 5)})`, boxShadow: `0 0 22px ${color}, inset 0 0 14px ${color}55` }} />
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Dark full-screen scene. Fades in / out over the light background unless the neighbour is dark too. */
const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: ZH_FONT }}>{children}</AIPanel></AbsoluteFill>;
};

/** The AI's view on a light scene: a dark rounded card. */
const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const CheckSvg: React.FC<{ size: number; color?: string }> = ({ size, color = AI.glow }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}>
    <circle cx={50} cy={50} r={44} fill="none" stroke={color} strokeWidth={9} />
    <path d="M28 52 L44 68 L74 32" stroke={color} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ---------- data (verify.py) ----------
const DATA: [number, number][] = [[1, 3], [2, 4], [3, 7], [4, 10]];
const fA = (d: number) => 2 * d + 1; // rule A
const fB = (d: number) => 3 * d;     // rule B
const ERR = '#ef4343';
const ERR_L = '#ff7a7a';
const SOFT = '#c9d2ff';

// ---------- the chart: ONE component for the whole episode (AI's view: glowing dots, rule lines, red error bars) ----------
type Rect = { l: number; t: number; r: number; b: number };
type PT = { X: (d: number) => number; Y: (v: number) => number; xMax: number; yMax: number };
const PCtx = createContext<PT>({ X: (d) => d, Y: (v) => v, xMax: 5, yMax: 13 });
type Tick = { v: number; label: string; op?: number };
const DAY_TICKS: Tick[] = [1, 2, 3, 4, 5].map((v) => ({ v, label: `第${v}天` }));
const CM_TICKS: Tick[] = range(7).map((i) => ({ v: i * 2, label: String(i * 2) }));
const RECT: Rect = { l: 200, t: 150, r: 1100, b: 750 };
const mk = (rect: Rect, xMax = 5, yMax = 13): PT => ({ X: (d) => rect.l + (d / xMax) * (rect.r - rect.l), Y: (v) => rect.b - (v / yMax) * (rect.b - rect.t), xMax, yMax });
const P0 = mk(RECT);

const Chart: React.FC<{ rect?: Rect; xMax?: number; yMax?: number; fs?: number; start?: number; W?: number; H?: number; xTicks?: Tick[]; yTicks?: Tick[]; xTitle?: string; yTitle?: string; opacity?: number; children?: React.ReactNode }> = ({
  rect = RECT, xMax = 5, yMax = 13, fs = 30, start = 0, W = 1920, H = 1080, xTicks = DAY_TICKS, yTicks = CM_TICKS, xTitle, yTitle = '厘米', opacity = 1, children,
}) => {
  const f = useCurrentFrame();
  const P = mk(rect, xMax, yMax);
  const p = ease(f, start, 26);
  if (f < start) return null;
  const { l, t, r, b } = rect;
  const ax = { stroke: '#aab4d8', strokeWidth: Math.max(3, fs / 8), strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p };
  return (
    <PCtx.Provider value={P}>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={W} height={H} fontFamily={NUNITO}>
        <g opacity={p}>
          {xTicks.map((k) => <line key={`gx${k.v}`} x1={P.X(k.v)} x2={P.X(k.v)} y1={t} y2={b} stroke="rgba(170,180,255,0.14)" strokeWidth={2} opacity={k.op ?? 1} />)}
          {yTicks.map((k) => <line key={`gy${k.v}`} x1={l} x2={r} y1={P.Y(k.v)} y2={P.Y(k.v)} stroke="rgba(170,180,255,0.14)" strokeWidth={2} opacity={k.op ?? 1} />)}
          {xTicks.map((k) => <text key={`tx${k.v}`} x={P.X(k.v)} y={b + fs * 1.35} textAnchor="middle" fontSize={fs} fontWeight={800} fill={SOFT} opacity={k.op ?? 1}>{k.label}</text>)}
          {yTicks.map((k) => <text key={`ty${k.v}`} x={l - fs * 0.55} y={P.Y(k.v) + fs * 0.35} textAnchor="end" fontSize={fs} fontWeight={800} fill={SOFT} opacity={k.op ?? 1}>{k.label}</text>)}
          {yTitle && <text x={l + fs * 6.5} y={t - fs * 0.25} textAnchor="start" fontSize={fs * 1.1} fontWeight={900} fill={AI.glow}>{yTitle}</text>}
        </g>
        <path d={`M${l} ${t} V${b} H${r}`} fill="none" {...ax} />
        {children}
      </svg>
    </PCtx.Provider>
  );
};

/** A real data point (glowing green), or a hollow guess ring. `from` = a start position (px) it flies in from. */
const Dot: React.FC<{ d: number; h: number; start?: number; color?: string; r?: number; hollow?: boolean; pulseAt?: number; from?: [number, number]; fly?: number; opacity?: number }> = ({
  d, h, start = 0, color = AI.glow, r = 18, hollow = false, pulseAt, from, fly = 26, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const { X, Y } = useContext(PCtx);
  if (f < start) return null;
  const k = from ? ease(f, start, fly) : 1;
  const x = from ? from[0] + (X(d) - from[0]) * k : X(d), y = from ? from[1] + (Y(h) - from[1]) * k : Y(h);
  const s = (from ? 1 : pop(f, start)) * (1 + (pulseAt !== undefined && f >= pulseAt && f < pulseAt + 22 ? 0.55 * Math.sin(((f - pulseAt) / 22) * Math.PI) : 0));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      {hollow
        ? <circle r={r} fill="rgba(11,16,48,0.55)" stroke={color} strokeWidth={Math.max(4, r / 3)} style={{ filter: `drop-shadow(0 0 7px ${color})` }} />
        : <circle r={r} fill={color} stroke="#fff" strokeWidth={Math.max(2, r / 7)} style={{ filter: `drop-shadow(0 0 ${r * 0.7}px ${color})` }} />}
    </g>
  );
};

/** y = times × day + plus, drawn from day 0.5 to the right edge (or until it leaves the top). */
const Ln: React.FC<{ times: number; plus: number; color: string; start?: number; dur?: number; dashed?: boolean; width?: number; opacity?: number; from?: number }> = ({ times, plus, color, start = 0, dur = 24, dashed = false, width = 8, opacity = 1, from = 0.5 }) => {
  const f = useCurrentFrame();
  const { X, Y, xMax, yMax } = useContext(PCtx);
  if (f < start) return null;
  const dEnd = Math.min(xMax, (yMax - plus) / times);
  const d1 = from + (dEnd - from) * ease(f, start, dur);
  return <line x1={X(from)} y1={Y(times * from + plus)} x2={X(d1)} y2={Y(times * d1 + plus)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? `${width * 2.2} ${width * 1.8}` : undefined} opacity={opacity} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />;
};

/** The red error bar at `d`, from value `from` (the guess) to `to` (the real height); the number sits beside it. */
const Bar: React.FC<{ d: number; from: number; to: number; start?: number; dur?: number; label?: string; lf?: number; side?: 1 | -1; labelColor?: string; w?: number; opacity?: number; labelOp?: number; labelStart?: number; color?: string; dx?: number }> = ({
  d, from, to, start = 0, dur = 16, label, lf = 52, side = 1, labelColor = '#ff8a8a', w = 14, opacity = 1, labelOp, labelStart, color = ERR, dx = 0,
}) => {
  const f = useCurrentFrame();
  const { X, Y } = useContext(PCtx);
  if (f < start) return null;
  const e = from + (to - from) * ease(f, start, dur);
  const y1 = Math.min(Y(from), Y(e)), hh = Math.abs(Y(from) - Y(e));
  const lo = (labelOp ?? 1) * ease(f, labelStart ?? start + dur - 4, 8);
  return (
    <g opacity={opacity}>
      <rect x={X(d) - w / 2} y={y1} width={w} height={hh} rx={w / 2} fill={color} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
      {label !== undefined && <text x={X(d) + side * (w / 2 + 18 + dx)} y={(Y(from) + Y(to)) / 2 + lf * 0.36} textAnchor={side > 0 ? 'start' : 'end'} fontSize={lf} fontWeight={900} fill={labelColor} opacity={lo} style={{ filter: `drop-shadow(0 0 8px ${color})` }}>{label}</text>}
    </g>
  );
};

// ---------- score table (Day | Real | Guess | Error ...) ----------
type Col = { h: string; w: number; color?: string };
const Table: React.FC<{ x: number; y: number; cols: Col[]; rows: string[][]; show: (r: number, c: number) => number | null; start?: number; rowH?: number; fs?: number; opacity?: number; hiCol?: number; hiAt?: number; total?: { text: string; start: number; color?: string } }> = ({
  x, y, cols, rows, show, start = 0, rowH = 76, fs = 46, opacity = 1, hiCol, hiAt = 0, total,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const hh = 70, W = cols.reduce((a, c) => a + c.w, 0);
  const xs = cols.reduce<number[]>((a, c, i) => [...a, a[i] + c.w], [0]);
  const nR = rows.length;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, opacity: opacity * ease(f, start, 10), fontFamily: NUNITO }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: hh + nR * rowH + (total ? rowH : 0), borderRadius: 24, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(170,180,255,0.3)' }} />
      {hiCol !== undefined && f >= hiAt && <div style={{ position: 'absolute', left: xs[hiCol], top: 0, width: cols[hiCol].w, height: hh + nR * rowH, background: 'rgba(125,249,198,0.13)', borderRadius: 18, opacity: ease(f, hiAt, 10) }} />}
      {cols.map((c, i) => <div key={i} style={{ position: 'absolute', left: xs[i], top: 0, width: c.w, height: hh, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs * 0.78, fontWeight: 800, color: SOFT }}>{c.h}</div>)}
      <div style={{ position: 'absolute', left: 14, right: 14, top: hh - 2, height: 2, background: 'rgba(170,180,255,0.35)' }} />
      {rows.map((row, r) => row.map((t, c) => {
        const s = show(r, c);
        if (s === null || f < s) return null;
        return <div key={`${r}-${c}`} style={{ position: 'absolute', left: xs[c], top: hh + r * rowH, width: cols[c].w, height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: cols[c].color ?? '#fff', transform: `scale(${0.7 + 0.3 * pop(f, s)})`, opacity: ease(f, s, 6),
          textShadow: cols[c].color ? `0 0 14px ${cols[c].color}88` : undefined }}>{t}</div>;
      }))}
      {total && f >= total.start && (
        <div style={{ position: 'absolute', left: 0, top: hh + nR * rowH, height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: fs, fontWeight: 900, color: total.color ?? ERR_L, opacity: ease(f, total.start, 8), borderTop: '2px solid rgba(170,180,255,0.35)', margin: '0 14px', width: W - 28 }}>{total.text}</div>
      )}
    </div>
  );
};
const cellC = (x: number, y: number, cols: Col[], r: number, c: number, rowH = 76): [number, number] => [x + cols.slice(0, c).reduce((a, k) => a + k.w, 0) + cols[c].w / 2, y + 70 + r * rowH + rowH / 2];

// ---------- icons ----------
const Dial: React.FC<{ size: number; angle?: number; color?: string; bg?: string }> = ({ size, angle = -40, color = AI.glow, bg = 'rgba(11,16,48,0.85)' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}>
    <circle cx={50} cy={50} r={44} fill={bg} stroke={color} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={color} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={color} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={color} /></g>
  </svg>
);
const Sprout: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 92 V46" stroke="#7bd36b" strokeWidth={8} strokeLinecap="round" /><path d="M50 52 C30 52 16 40 14 22 C34 22 48 32 50 52 Z" fill="#5fc455" /><path d="M50 40 C50 22 62 10 84 8 C84 28 70 40 50 40 Z" fill="#7bd36b" /></svg>
);
const Crown: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size * 0.75} viewBox="0 0 100 75" style={{ filter: `drop-shadow(0 0 10px ${AI.amber})` }}><path d="M8 66 L4 20 L28 40 L50 8 L72 40 L96 20 L92 66 Z" fill={AI.amber} stroke="#fff" strokeWidth={3} strokeLinejoin="round" /></svg>
);
const RulerIcon: React.FC<{ w: number; color?: string }> = ({ w, color = '#e8c48a' }) => (
  <svg width={w} height={w * 0.28} viewBox="0 0 200 56"><rect x={2} y={2} width={196} height={52} rx={8} fill={color} stroke="#b88a4a" strokeWidth={3} />{range(13).map((i) => <line key={i} x1={14 + i * 14.5} x2={14 + i * 14.5} y1={2} y2={i % 2 ? 20 : 32} stroke="#6b4a1e" strokeWidth={3} />)}</svg>
);
const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = C.primary }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const ZeroTag: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, fontSize: size, fontWeight: 900, color: AI.glow, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', textShadow: `0 0 16px ${AI.glow}` }}><CheckSvg size={size * 0.9} />0</div>;
};

// =============== scenes ===============
const TX = 1230;
const tcols = (guess = AI.glow): Col[] => [{ h: '天数', w: 110 }, { h: '真实', w: 130 }, { h: '猜测', w: 140, color: guess }, { h: '误差', w: 140, color: ERR_L }];
const DAYROWS = [['1', '3', '3', '0'], ['2', '4', '5', '1'], ['3', '7', '7', '0'], ['4', '10', '9', '1']];
const B_ROWS = [['1', '3', '3', '0'], ['2', '4', '6', '2'], ['3', '7', '9', '2'], ['4', '10', '12', '2']];
const A_ROWS = DAYROWS;

const TotalChip: React.FC<{ start: number; text: string; color?: string }> = ({ start, text, color = AI.glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 960, top: 36, transform: `translateX(-50%) scale(${pop(f, start)})`, background: 'rgba(11,16,48,0.9)', border: `3px solid ${color}`, color, borderRadius: 999, padding: '6px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 0 20px ${color}66` }}>{text}</div>;
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = at(scene, 1) - 10;
  const p = interpolate(f, [s0, s0 + 46], [0, 1], clamp);
  const push = 1 + 0.06 * ease(f, 0, scene.frames);
  const PL = 900, PW = 1020;
  const rect: Rect = { l: 1060, t: 200, r: 1790, b: 790 };
  const P = mk(rect);
  const xs = PL + PW * p;
  const barAt = at(scene, 1, 0.58);
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <Img src={BEAN_WIDE} style={{ position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', transform: `scale(${push})`, transformOrigin: '30% 70%' }} />
      </div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${PL}px 0, ${xs}px 0, ${xs}px 1080px, ${PL}px 1080px)`, background: `linear-gradient(90deg, rgba(11,16,48,0.94), rgba(30,22,80,0.94))` }}>
        <Chart rect={rect} fs={34} yTicks={[]} xTicks={DAY_TICKS.map((k) => ({ ...k, label: String(k.v) }))} yTitle="高度" start={0}>
          {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={Math.round(s0 + ((P.X(d) - PL) / PW) * 46)} r={22} />)}
          <Ln times={2} plus={1} color={AI.glow} start={s0 + 14} dur={34} width={9} />
          <Bar d={2} from={5} to={4} start={barAt} w={16} />
          <Bar d={4} from={9} to={10} start={barAt + 8} w={16} />
        </Chart>
      </div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: xs - 4, top: 0, width: 8, height: 1080, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />}
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const L1 = at(scene, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 220, top: 470, display: 'flex', alignItems: 'center', gap: 50, ...fadeUp(f, at(scene, 1, 0.15)) }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ position: 'relative', width: 330, height: 200 }}>
            <div style={{ position: 'absolute', left: 0, top: 70 }}><RulerIcon w={330} /></div>
            <div style={{ position: 'absolute', left: 150, top: 10, width: 30, height: 120, borderRadius: 15, background: ERR, boxShadow: `0 0 20px ${ERR}` }} />
          </div>
          <div style={{ fontSize: 64, fontWeight: 900, color: ERR }}>误差</div>
        </div>
        <Arrow w={170} />
        <div style={{ textAlign: 'center', opacity: ease(f, at(scene, 1, 0.55), 10), transform: `scale(${pop(f, at(scene, 1, 0.55))})` }}>
          <div style={{ width: 200, height: 200, borderRadius: 100, background: C.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CheckSvg size={150} color={C.primary} /></div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>更好的规则</div>
        </div>
      </div>
    </>
  );
};

const Decider: React.FC<{ x: number; y: number; start: number; scale?: number; weights?: string[]; dials?: number; q?: number; qAt?: number }> = ({ x, y, start, scale = 1, weights = ['×3', '×4', '×2'], dials = INF, q = INF, qAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const ys = [0, 150, 300];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 1100, height: 440, transform: `scale(${scale})`, transformOrigin: '0 0', opacity: ease(f, start, 10) }}>
      {ys.map((yy, i) => (
        <Fragment3 key={i}>
          <div style={{ position: 'absolute', left: 0, top: yy, width: 190, height: 110, borderRadius: 22, background: '#fff', border: `5px solid ${C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: C.blue }}>输入{i + 1}</div>
          <svg style={{ position: 'absolute', left: 200, top: yy + 30 }} width={50} height={60} viewBox="0 0 110 60" preserveAspectRatio="none"><path d="M4 30 H80 M64 10 L92 30 L64 50" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div style={{ position: 'absolute', left: 260, top: yy, width: 190, height: 110, borderRadius: 55, background: C.violet, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start + 6 + i * 6)})` }}>{f >= q && f < qAt ? '?' : weights[i]}</div>
          {f >= dials && <div style={{ position: 'absolute', left: 470, top: yy + 5, transform: `scale(${pop(f, dials + i * 6)})` }}><Dial size={100} angle={-50 + i * 45} color={C.violet} bg="#fff" /></div>}
          <svg style={{ position: 'absolute', left: f >= dials ? 580 : 470, top: yy + 30 }} width={f >= dials ? 220 : 330} height={60}><path d={f >= dials ? 'M4 30 H190 M174 10 L202 30 L174 50' : 'M4 30 H300 M284 10 L312 30 L284 50'} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Fragment3>
      ))}
      <div style={{ position: 'absolute', left: 800, top: 120, width: 250, height: 200, borderRadius: 36, background: C.primarySoft, border: `5px solid ${C.primary}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: C.primary }}>得分</div>
    </div>
  );
};
const Fragment3: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>;

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Decider x={420} y={170} start={4} q={L1 + 4} qAt={at(scene, 1, 0.3)} dials={at(scene, 1, 0.3)} />
      <Label x={960} y={650} start={L1 + 6} end={at(scene, 1, 0.3)} size={90} color={C.violet}>权重是谁定的？</Label>
      <Label x={960} y={650} start={at(scene, 1, 0.35)} size={84} color={C.ink}>从<span style={{ color: C.primary }}>例子</span>里学出来</Label>
      <Label x={960} y={770} start={at(scene, 1, 0.65)} size={64} color={C.muted} weight={800}>靠量自己的错误</Label>
      {f < 0 && null}
    </>
  );
};

const Data: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const sh = ease(f, at(scene, 0, 0.55), 26);
  const size = 560 + (230 - 560) * sh;
  const px = 640 + (TX - 640) * sh, py = 190 + (120 - 190) * sh;
  const cols: Col[] = [{ h: '天数', w: 150 }, { h: '高度', w: 250, color: AI.glow }];
  const rows = DATA.map(([d, h]) => [String(d), `${h} 厘米`]);
  const rowAt = [0, 0.32, 0.55, 0.8].map((t) => at(scene, 1, t));
  const TY = 380;
  const rect = RECT;
  const P = mk(rect);
  return (
    <Dark scene={scene} inn={false}>
      <Img src={BEAN} style={{ position: 'absolute', left: px, top: py, width: size, height: size, objectFit: 'cover', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
      <Table x={TX} y={TY} cols={cols} rows={rows} rowH={66} fs={42} start={L1 - 4} show={(r) => rowAt[r]} />
      <Chart rect={rect} start={L2} yTitle="高度（厘米）">
        {DATA.map(([d, h], i) => <Dot key={d} d={d} h={h} start={L2 + 46 + i * 24} from={cellC(TX, TY, cols, i, 1, 66)} fly={26} r={20} />)}
        <Ln times={7 / 3} plus={3 - 7 / 3} color="#ffffff" dashed start={at(scene, 3, 0.12)} dur={26} width={7} opacity={1 - ease(f, at(scene, 3, 0.65), 12)} />
      </Chart>
      <Label x={640} y={820} start={at(scene, 3, 0.35)} end={at(scene, 3, 0.7)} size={46} color="#fff">没有一条直线能碰到四个点</Label>
      <Label x={1530} y={722} start={at(scene, 3, 0.55)} size={90} color={AI.amber} glow>乱乱的</Label>
      {L1 < 0 && P.xMax}
    </Dark>
  );
};

const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const rect: Rect = { l: 890, t: 200, r: 1780, b: 720 };
  const P = mk(rect);
  const mach = (txt: React.ReactNode, color: string) => (
    <div style={{ position: 'absolute', left: 740, top: 230, width: 1100, height: 440 }}>
      <div style={{ position: 'absolute', left: 0, top: 120, width: 250, height: 200, borderRadius: 36, background: '#fff', border: `6px solid ${C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: C.blue }}>天数</div>
      <svg style={{ position: 'absolute', left: 265, top: 190 }} width={100} height={60}><path d="M4 30 H70 M54 10 L82 30 L54 50" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ position: 'absolute', left: 380, top: 60, width: 380, height: 320, borderRadius: 40, background: '#fff', border: `8px solid ${color}`, boxShadow: `0 10px 40px ${color}44`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
        <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>规则</div>
        <div style={{ fontSize: 58, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{txt}</div>
      </div>
      <svg style={{ position: 'absolute', left: 775, top: 190 }} width={100} height={60}><path d="M4 30 H70 M54 10 L82 30 L54 50" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ position: 'absolute', left: 890, top: 120, width: 210, height: 200, borderRadius: 36, background: '#fff', border: `6px solid ${C.green}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.green, lineHeight: 1.1 }}><span>高度<br />猜测</span></div>
    </div>
  );
  const card = (y: number, start: number, name: string, words: string, formula: string, color: string) => (
    <div style={{ position: 'absolute', left: 60, top: y, width: 640, height: 200, borderRadius: 32, background: '#fff', border: `6px solid ${color}`, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', padding: '12px 28px', boxSizing: 'border-box', opacity: ease(f, start, 10), transform: `translateX(${(1 - ease(f, start, 14)) * -40}px)` }}>
      <div style={{ fontSize: 38, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{name}：<span style={{ color: C.ink, fontWeight: 800 }}>{words}</span></div>
      <div style={{ fontSize: 80, fontWeight: 900, color, marginTop: 4 }}>{formula}</div>
    </div>
  );
  return (
    <>
      <Win to={L3}>
        {f < L1 ? mach('?', C.muted) : f < L2 ? mach('2 × 天数 + 1', C.primary) : mach('3 × 天数', C.amber)}
      </Win>
      {card(250, L1 + 4, '规则A', '天数乘2，再加1', '2 × 天数 + 1', C.primary)}
      {card(590, L2 + 4, '规则B', '天数乘3', '3 × 天数', C.amber)}
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 320, top: 468, width: 100, height: 100, borderRadius: 50, background: C.violet, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L4 + 6)})` }}>?</div>
      </Win>
      <DarkCard x={740} y={110} w={1130} h={720} start={L3 - 6}>{null}</DarkCard>
      <Chart rect={rect} fs={28} start={L3} opacity={ease(f, L3, 10)} yTitle="厘米">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={L3 + 4} r={18} pulseAt={d > 1 ? at(scene, 3, 0.85) : undefined} />)}
        <Ln times={2} plus={1} color={AI.glow} start={L3 + 10} dur={30} />
        <Ln times={3} plus={0} color={AI.amber} start={L3 + 30} dur={30} />
        {range(4).map((i) => <Dot key={`a${i}`} d={i + 1} h={fA(i + 1)} start={L3 + 40 + i * 6} hollow r={14} />)}
        {range(4).map((i) => <Dot key={`b${i}`} d={i + 1} h={fB(i + 1)} start={L3 + 60 + i * 6} hollow color={AI.amber} r={14} />)}
      </Chart>
      {P.xMax < 0 && null}
    </>
  );
};

const { X: PX, Y: PY } = P0;
const ScoreTable: React.FC<{ rows: string[][]; guess?: string; show: (r: number, c: number) => number | null; start?: number; opacity?: number; total?: { text: string; start: number }; hiCol?: number; hiAt?: number }> = ({ rows, guess, show, start = 0, opacity = 1, total, hiCol, hiAt }) => (
  <Table x={TX} y={170} cols={tcols(guess)} rows={rows} show={show} start={start} opacity={opacity} total={total} hiCol={hiCol} hiAt={hiAt} />
);

const ErrorScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const t1 = at(scene, 0, 0.55), t4 = at(scene, 1, 0.75), tr = L2 + 6;
  const show = (r: number, c: number): number | null => {
    if (c === 0) return 4;
    if (r === 0) return c === 3 ? t1 + 26 : t1;
    if (r === 3) return c === 1 ? tr : c === 2 ? t4 : c === 3 ? tr + 40 : null;
    return null;
  };
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        {DATA.map(([d, h], i) => <Dot key={d} d={d} h={h} start={2 + i * 3} r={20} />)}
        <Ln times={2} plus={1} color={AI.glow} start={12} dur={26} />
        <Dot d={1} h={3} hollow r={30} start={t1} />
        <Dot d={4} h={9} hollow r={26} start={at(scene, 1, 0.55)} />
        <Bar d={4} from={9} to={10} start={L2 + 14} label="1厘米" side={-1} dx={30} />
      </Chart>
      <Label x={PX(1) + 140} y={PY(3) - 240} start={at(scene, 0, 0.18)} end={L1} size={60} color="#fff" glow>2 × 1 + 1 = 3</Label>
      <ZeroTag x={PX(1) + 40} y={PY(3) + 30} start={t1 + 18} />
      <Label x={PX(4) - 390} y={PY(9) + 10} start={at(scene, 1, 0.2)} size={60} color="#fff" glow>2 × 4 + 1 = 9</Label>
      <Label x={PX(4) - 440} y={PY(10) - 90} start={at(scene, 2, 0.2)} size={52} color={AI.glow}>真实：10</Label>
      <ScoreTable rows={DAYROWS} show={show} />
      <Win from={L3}>
        <div style={{ position: 'absolute', left: TX, top: 640, width: 520, borderRadius: 30, background: '#fff', padding: '16px 24px', boxShadow: '0 8px 30px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${pop(f, L3 + 4)})`, transformOrigin: '0 50%' }}>
          <div style={{ width: 22, height: 120, borderRadius: 11, background: ERR, flex: 'none' }} />
          <div style={{ fontSize: 50, fontWeight: 900, color: C.ink, lineHeight: 1.1 }}><span style={{ color: ERR }}>误差</span> = 差了多远</div>
        </div>
      </Win>
    </Dark>
  );
};

const MiniChart: React.FC<{ x: number; y: number; w: number; h: number; start?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, children }) => (
  <>
    <DarkCard x={x} y={y} w={w} h={h} start={start}>{null}</DarkCard>
    <Chart rect={{ l: x + 120, t: y + 70, r: x + w - 40, b: y + h - 80 }} fs={26} opacity={1} yTitle="厘米">{children}</Chart>
  </>
);

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <MiniChart x={90} y={150} w={920} h={680}>
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={6} r={16} />)}
        </MiniChart>
      <Label x={1440} y={100} start={4} size={60} color={C.ink}>规则A，第2天：</Label>
      <Label x={1440} y={166} start={at(scene, 0, 0.45)} size={54} color={C.violet}>猜多少？误差是多少？</Label>
      <Label x={1440} y={228} start={at(scene, 0, 0.7)} size={60} color={C.primary}>2 × 天数 + 1</Label>
      <Label x={1440} y={292} start={at(scene, 0, 0.8)} size={48} color={C.muted} weight={800}>真实：4厘米</Label>
      <Countdown scene={scene} seconds={5} x={1440} y={625} tick={TICK} label={<>暂停，试一试<span style={{ color: C.primary }}>！</span></>} />
      {f < 0 && null}
    </>
  );
};

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const g2 = at(scene, 0, 0.55);
  const show = (r: number, c: number): number | null => {
    if (c === 0) return 0;
    if (r === 0 || r === 3) return 0;
    if (r === 1) return c === 3 ? at(scene, 1, 0.5) + 30 : g2;
    return null;
  };
  const nl = (v: number) => 1270 + (v - 3) * 150;
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={20} />)}
        <Ln times={2} plus={1} color={AI.glow} start={0} dur={1} />
        <Dot d={1} h={3} hollow r={30} start={0} /><Dot d={4} h={9} hollow r={26} start={0} />
        <Bar d={4} from={9} to={10} start={0} dur={1} label="1" side={-1} dx={30} />
        <Dot d={2} h={5} hollow r={26} start={g2} />
        <Bar d={2} from={5} to={4} start={L1 + 14} label="猜高了1" lf={46} dx={22} />
      </Chart>
      <Label x={PX(2) + 10} y={PY(5) - 200} start={at(scene, 0, 0.1)} end={L1} size={60} color="#fff" glow>2 × 2 + 1 = 5</Label>
      <ScoreTable rows={DAYROWS} show={show} />
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 1230, top: 640, width: 580, height: 190, borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(170,180,255,0.3)' }} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} fontFamily={NUNITO}>
          <line x1={nl(3) - 30} x2={nl(6) + 30} y1={750} y2={750} stroke="#aab4d8" strokeWidth={5} strokeLinecap="round" />
          {[3, 4, 5, 6].map((v) => <g key={v}><line x1={nl(v)} x2={nl(v)} y1={738} y2={762} stroke="#aab4d8" strokeWidth={5} /><text x={nl(v)} y={806} textAnchor="middle" fontSize={40} fontWeight={800} fill={SOFT}>{v}</text></g>)}
          <circle cx={nl(4)} cy={750} r={17} fill={AI.glow} /><circle cx={nl(5)} cy={750} r={15} fill="none" stroke={AI.glow} strokeWidth={6} />
          <path d={`M${nl(4)} 722 H${nl(5)}`} stroke={ERR} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${ERR})` }} />
        </svg>
        <Label x={nl(4.5)} y={655} start={L2 + 20} size={48} color={ERR_L}>差 = 1</Label>
        <Label x={1520} y={575} start={at(scene, 2, 0.5)} size={46} color="#fff" glow>误差 ≥ 0，不会是 <span style={{ textDecoration: 'line-through', textDecorationColor: ERR, textDecorationThickness: 6, color: ERR_L }}>−1</span></Label>
      </Win>
    </Dark>
  );
};

const Totals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const t3 = at(scene, 0, 0.5);
  const show = (r: number, c: number): number | null => (r === 2 ? (c === 0 ? 0 : t3 + (c - 1) * 6) : 0);
  const slide = ease(f, L2 + 26, 34);
  const bars = [{ d: 2, a: 5, b: 4 }, { d: 4, a: 9, b: 10 }];
  const UNIT = 130, SY = 735, SX = 1240;
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={20} />)}
        <Ln times={2} plus={1} color={AI.glow} start={0} dur={1} />
        {DATA.map(([d]) => <Dot key={`g${d}`} d={d} h={fA(d)} hollow r={d === 3 ? 28 : 26} start={0} />)}
        {bars.map((b) => <Bar key={b.d} d={b.d} from={b.a} to={b.b} start={0} dur={1} label="1" opacity={1 - ease(f, L2 + 24, 16)} />)}
      </Chart>
      <ZeroTag x={PX(1) + 40} y={PY(3) + 30} start={0} />
      <ZeroTag x={PX(3) + 40} y={PY(7) + 30} start={t3 + 14} />
      <Label x={PX(3) - 230} y={PY(7) - 140} start={0} end={L1} size={56} color="#fff" glow>3 × 2 = 6，6 + 1 = 7</Label>
      <ScoreTable rows={DAYROWS} show={show} total={{ text: '总误差', start: L2 + 6 }} />
      <Win from={L1}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><path d="M1768 258 H1784 V502 H1768" stroke={AI.amber} strokeWidth={8} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} /></svg>
        <Label x={1815} y={340} start={L1 + 8} size={96} color={AI.amber} glow>+</Label>
      </Win>
      <Label x={1500} y={640} start={L2 + 2} size={54} color="#fff" glow>0 + 1 + 0 + 1 = 2</Label>
      {f >= L2 + 24 && bars.map((b, i) => {
        const x0 = PX(b.d) - 7, y0 = Math.min(PY(b.a), PY(b.b)), w0 = 14, h0 = Math.abs(PY(b.a) - PY(b.b));
        const x1 = SX + i * UNIT, y1 = SY, w1 = UNIT - 6, h1 = 44;
        const m = (a: number, b2: number) => a + (b2 - a) * slide;
        return <div key={i} style={{ position: 'absolute', left: m(x0, x1), top: m(y0, y1), width: m(w0, w1), height: m(h0, h1), borderRadius: 10, background: ERR, boxShadow: `0 0 16px ${ERR}`, opacity: ease(f, L2 + 24, 6) }} />;
      })}
      <Label x={SX + 2 * UNIT + 30} y={SY - 6} start={L2 + 70} size={52} color={ERR_L} glow center={false}>总误差 2</Label>
      <TotalChip start={at(scene, 2, 0.8)} text="规则A：总误差2" />
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <MiniChart x={90} y={150} w={920} h={680}>
      {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={6} r={16} />)}
      <Ln times={3} plus={0} color={AI.amber} start={6} dur={20} width={7} />
    </MiniChart>
    <TotalChip start={2} text="规则A：总误差2" />
    <Label x={1440} y={100} start={4} size={60} color={C.ink}>规则B：<span style={{ color: C.amber }}>3 × 天数</span></Label>
    <Label x={1440} y={166} start={at(scene, 0, 0.5)} size={60} color={C.violet}>总误差是多少？</Label>
    <Label x={1440} y={232} start={at(scene, 0, 0.7)} size={44} color={C.muted} weight={800}>真实高度：</Label>
    {[3, 4, 7, 10].map((h, i) => <Pill key={h} x={1170 + i * 120} y={290} start={at(scene, 0, 0.72) + i * 5} color={C.blue} size={50}>{h}</Pill>)}
    <Countdown scene={scene} seconds={5} x={1440} y={625} tick={TICK} label={<>暂停，试一试<span style={{ color: C.primary }}>！</span></>} />
  </>
);

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const gAt = (i: number) => at(scene, 0, 0.35) + i * 8;
  const show = (r: number, c: number): number | null => {
    if (c === 0) return 0;
    if (c === 2) return gAt(r) + 4;
    if (c === 1) return L1 + 6 + r * 8;
    return L2 + 20 + r * 14;
  };
  const tab = 1 - ease(f, L3, 12);
  const UN = 88;
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        <Ln times={3} plus={0} color={AI.amber} start={0} dur={20} />
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={20} pulseAt={L1 + 4 + d * 4} />)}
        {DATA.map(([d]) => <Dot key={`g${d}`} d={d} h={fB(d)} hollow color={AI.amber} r={d === 1 ? 28 : 15} start={gAt(d - 1)} />)}
        {[2, 3, 4].map((d, i) => <Bar key={d} d={d} from={fB(d)} to={DATA[d - 1][1]} start={L2 + 10 + i * 14} label="2" opacity={tab} />)}
      </Chart>
      <ZeroTag x={PX(1) + 40} y={PY(3) + 30} start={L2 + 14} />
      <Label x={1480} y={690} start={at(scene, 2, 0.6)} end={L3} size={54} color="#fff" glow>0 + 2 + 2 + 2 = 6</Label>
      <ScoreTable rows={B_ROWS} guess={AI.amber} show={show} opacity={tab} hiCol={1} hiAt={L1} total={{ text: '总误差 6', start: at(scene, 2, 0.7) }} />
      <TotalChip start={0} text="规则A：总误差2" />
      <Win from={L3}>
        {[['规则A', 2, AI.glow], ['规则B', 6, AI.amber]].map(([name, v, col], i) => {
          const y = 250 + i * 190, grow = ease(f, L3 + 12 + i * 14, 22);
          return (
            <div key={name as string}>
              <div style={{ position: 'absolute', left: 1230, top: y - 80, fontSize: 52, fontWeight: 900, color: col as string }}>{name as string}</div>
              <div style={{ position: 'absolute', left: 1230, top: y, width: (v as number) * UN * grow, height: 60, borderRadius: 14, background: ERR, boxShadow: `0 0 18px ${ERR}`, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 16, fontSize: 52, fontWeight: 900, color: '#fff' }}>{grow > 0.9 ? v : ''}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1230 + 2 * UN + 30, top: 150, transform: `scale(${pop(f, at(scene, 3, 0.62))})`, opacity: ease(f, at(scene, 3, 0.62), 6) }}><Crown size={120} /></div>
        <Label x={1530} y={680} start={at(scene, 3, 0.62)} size={80} color={AI.glow} glow>规则A赢了！</Label>
      </Win>
    </Dark>
  );
};

const Average: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const spread = ease(f, at(scene, 0, 0.5), 20);
  const U = 150; // length of 1 cm of error
  const sq = ease(f, L3 + 24, 30);
  const a4 = at(scene, 4, 0.5), a5 = at(scene, 4, 0.72), a6 = at(scene, 4, 0.9);
  return (
    <>
      <Win to={L3 - 4}>
        <Label x={960} y={170} start={4} size={80} color={C.ink}>平均数 = <span style={{ color: C.red }}>总误差</span> ÷ 天数</Label>
        <div style={{ position: 'absolute', left: 660, top: 330, display: 'flex', gap: spread * 14, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          {range(4).map((i) => <div key={i} style={{ width: 150 - spread * 14, height: 70, borderRadius: 14, background: ERR }} />)}
        </div>
        <Label x={960} y={440} start={at(scene, 0, 0.55)} size={48} color={C.muted} weight={800}>总误差2，平均分给4天</Label>
        <Label x={960} y={540} start={L1 + 10} size={78} color={C.ink}>A：2 ÷ 4 = <span style={{ color: C.primary }}>1/2厘米</span> <span style={{ color: C.muted, fontSize: 56 }}>(0.5)</span></Label>
        <Label x={960} y={680} start={L2 + 10} size={78} color={C.ink}>B：6 ÷ 4 = <span style={{ color: C.amber }}>1又1/2厘米</span></Label>
      </Win>
      <Win from={L3 - 2}>
        <Label x={960} y={150} start={L3 + 4} size={72} color={C.ink}>大的错误算得更重</Label>
        <div style={{ position: 'absolute', left: 260, top: 640 - 70 - sq * (U - 70) - 0, width: U, height: 70 + sq * (U - 70), borderRadius: 14, background: ERR, opacity: 0.9 }} />
        <div style={{ position: 'absolute', left: 520, top: 640 - 70 - sq * (2 * U - 70), width: 2 * U, height: 70 + sq * (2 * U - 70), borderRadius: 14, background: ERR, opacity: 0.9 }} />
        <Label x={260 + U / 2} y={700} start={L4 + 2} size={72} color={ERR} glow>1² = 1</Label>
        <Label x={520 + U} y={700} start={at(scene, 4, 0.3)} size={72} color={ERR} glow>2² = 4</Label>
        <Label x={1400} y={300} start={a4} size={66} color={C.ink}><span style={{ color: C.primary }}>A：</span> 0 + 1 + 0 + 1 = 2</Label>
        <Label x={1400} y={420} start={a5} size={66} color={C.ink}><span style={{ color: C.amber }}>B：</span> 0 + 4 + 4 + 4 = 12</Label>
        <Pill x={1400} y={560} center start={a6} color={C.primary} size={60}>还是A赢！</Pill>
      </Win>
    </>
  );
};

const LoopPills: React.FC<{ items: string[]; start: number; active?: number; x?: number; y?: number }> = ({ items, start, active = -1, x = TX, y = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {items.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: x, top: y + i * 98, width: 560, height: 76, borderRadius: 38, background: active === i ? AI.glow : 'rgba(255,255,255,0.1)', border: `3px solid ${AI.glow}`, color: active === i ? AI.bg0 : '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + i * 6, 8), boxShadow: active === i ? `0 0 26px ${AI.glow}` : undefined }}>{t}</div>
      ))}
      <svg style={{ position: 'absolute', left: x + 560, top: y + 30 }} width={60} height={items.length * 98 - 40}>
        <path d={`M2 8 H34 V${items.length * 98 - 70} H8 M20 ${items.length * 98 - 90} L6 ${items.length * 98 - 70} L20 ${items.length * 98 - 52}`} stroke={AI.glow} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Learn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const t1 = at(scene, 2, 0.3), t2 = at(scene, 3, 0.3), t3 = at(scene, 3, 0.78);
  const b = interpolate(f, [t1, t1 + 24, t2, t2 + 24, t3, t3 + 14], [0, 1, 1, 2, 2, 1], clamp);
  const settled = 1 - Math.min(1, Math.abs(b - Math.round(b)) * 14);
  const total = DATA.reduce((a, [d, h]) => a + Math.abs(2 * d + b - h), 0);
  const worse = f >= t2 + 18 && f < t3;
  const mc = worse ? ERR_L : total <= 2.01 ? AI.glow : '#fff';
  const meterOn = f >= L1 + 30 && f < L5 - 4;
  const loopActive = f >= L4 + 20 ? Math.floor((f - L4 - 20) / 26) % 3 : -1;
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={20} />)}
        <Ln times={2} plus={b} color={AI.glow} dashed={b < 0.01 || worse} start={L1 + 2} dur={20} />
        {DATA.map(([d, h]) => {
          const e = Math.abs(2 * d + b - h);
          return e < 0.01
            ? <ZeroGroup key={d} d={d} h={h} start={L1 + 30} op={settled} />
            : <Bar key={d} d={d} from={2 * d + b} to={h} start={L1 + 30} dur={1} label={String(Math.round(e))} labelOp={settled} lf={48} />;
        })}
      </Chart>
      {f < L4 ? <LoopPills items={['试一个规则', '量总误差']} start={4} /> : <LoopPills items={['量一量', '调一个数', '有用的就留下']} start={L4 + 2} active={loopActive} />}
      <Win from={L1 + 4} to={INF}>
        <div style={{ position: 'absolute', left: TX, top: 470, width: 560, height: 120, borderRadius: 30, background: 'rgba(255,255,255,0.1)', border: `3px solid ${AI.glow}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, gap: 14 }}>
          <span style={{ position: 'relative' }}>2{f >= L5 && <div style={{ position: 'absolute', left: -12, top: -62, transform: `scale(${pop(f, L5 + 4)})` }}><Dial size={64} angle={30} /></div>}</span> × 天数 +
          <span style={{ position: 'relative', color: AI.glow, textShadow: `0 0 18px ${AI.glow}` }}>{Math.round(b)}{f >= L5 && <div style={{ position: 'absolute', left: -14, top: -66, transform: `scale(${pop(f, L5 + 10)})` }}><Dial size={64} angle={-30} /></div>}</span>
        </div>
      </Win>
      {meterOn && (
        <div style={{ position: 'absolute', left: TX, top: 690, width: 580, opacity: ease(f, L1 + 30, 10) }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: SOFT }}>总误差</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 8 }}>
            <div style={{ width: 400, height: 46, borderRadius: 23, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}><div style={{ width: `${Math.min(100, (total / 6) * 100)}%`, height: '100%', background: mc, boxShadow: `0 0 18px ${mc}` }} /></div>
            <div style={{ fontSize: 84, fontWeight: 900, color: mc, opacity: settled, textShadow: `0 0 20px ${mc}` }}>{Math.round(total)}</div>
          </div>
        </div>
      )}
      <Label x={1510} y={608} start={at(scene, 2, 0.8)} end={t2} size={60} color={AI.glow} glow>留下 ✓</Label>
      <Label x={1510} y={608} start={t2 + 20} end={t3} size={60} color={ERR_L} glow>变差 ✗</Label>
      <Label x={1510} y={608} start={t3} end={L4} size={60} color={AI.amber} glow>撤回</Label>
      <Win from={L5 - 2}>
        <div style={{ position: 'absolute', left: TX, top: 604, width: 580 }}>
          <div style={{ fontSize: 44, fontWeight: 800, color: SOFT, whiteSpace: 'nowrap', ...fadeUp(f, L5 + 14) }}>就像判断器的权重</div>
          <div style={{ display: 'flex', gap: 24, marginTop: 6 }}>
            {['×3', '×4', '×2'].map((w, i) => (
              <div key={w} style={{ width: 177, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, transform: `scale(${pop(f, L5 + 16 + i * 6)})` }}>
                <Dial size={80} angle={-50 + i * 45} />
                <div style={{ width: 177, height: 84, borderRadius: 42, background: C.violet, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{w}</div>
              </div>
            ))}
          </div>
        </div>
      </Win>
    </Dark>
  );
};
const ZeroGroup: React.FC<{ d: number; h: number; start: number; op: number }> = ({ d, h, start, op }) => {
  const f = useCurrentFrame();
  const { X, Y } = useContext(PCtx);
  if (f < start) return null;
  return <text x={X(d) + 32} y={Y(h) + 18} fontSize={48} fontWeight={900} fill={AI.glow} opacity={op} style={{ filter: `drop-shadow(0 0 8px ${AI.glow})` }}>0</text>;
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 3].map((i) => at(scene, i));
  const spin = f * 5;
  const loopOp = 1 - ease(f, L1 - 6, 10);
  const field = ease(f, L1 + 4, 40);
  const mn = ease(f, at(scene, 2, 0.05), 36);
  const rnd = mulberry32(7);
  const pts = range(1400).map(() => [rnd(), rnd(), rnd()]);
  const cols = 14, rows = 6;
  const turn = ease(f, L2 + 12, 30) * 70 + Math.sin(f / 9) * 3;
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', left: 960 - 200, top: 250, width: 400, height: 400, opacity: loopOp, transform: `rotate(${spin}deg)` }}>
        <svg width={400} height={400} viewBox="0 0 100 100"><path d="M50 12 A38 38 0 0 1 88 50" stroke={AI.glow} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M50 88 A38 38 0 0 1 12 50" stroke={AI.glow} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M78 40 L90 54 L100 36" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /><path d="M22 60 L10 46 L0 64" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Label x={960} y={700} start={4} end={L1 - 6} size={64} color="#fff">量 · 调 · 重复</Label>
      {/* examples: 4 dots -> a cloud */}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f >= L1 && pts.map(([a, b, c], i) => {
          const o = ease(f, L1 + 4 + c * 30, 12) * 0.55 * (1 - 0.8 * ease(f, L2 + 10, 14));
          return <circle key={i} cx={100 + a * 800} cy={110 + b * 500} r={4 + c * 3} fill={AI.glow} opacity={o} />;
        })}
        {f >= L1 - 6 && DATA.map(([d, h]) => {
          const x0 = 500 + (d - 2.5) * 130, y0 = 410 - (h - 6) * 36;
          const x = x0 + (100 + (d * 0.22) * 800 - x0) * field * 0, y = y0;
          const sc = 1 - 0.7 * field;
          return <circle key={d} cx={x} cy={y} r={22 * sc + 3} fill={AI.glow} stroke="#fff" strokeWidth={2} opacity={ease(f, L1 - 6, 8)} style={{ filter: `drop-shadow(0 0 12px ${AI.glow})` }} />;
        })}
      </svg>
      <Label x={500} y={650} start={L1 + 30} end={L2} size={54} color={AI.glow} glow>例子：4个 → 几百万个</Label>
      {/* adjustable numbers: 2 dials -> a wall */}
      <Win from={at(scene, 2, 0.02)}>
        {range(rows * cols).map((i) => {
          const r = Math.floor(i / cols), c = i % cols;
          const gx = 1000 + c * 63, gy = 130 + r * 90;
          const from = i === 0 ? [1180, 410] : i === 1 ? [1500, 410] : [1340, 410];
          const k = i < 2 ? 0 : mn;
          const sz = i < 2 ? 130 - 66 * mn : 60;
          const x = i < 2 ? from[0] + (gx - from[0]) * mn : from[0] + (gx - from[0]) * mn;
          const y = i < 2 ? from[1] + (gy - from[1]) * mn : from[1] + (gy - from[1]) * mn;
          const o = i < 2 ? 1 : ease(f, at(scene, 2, 0.08) + 8 + (i % 17) * 1.5, 14);
          return <div key={i} style={{ position: 'absolute', left: x - sz / 2, top: y - sz / 2, opacity: o }}><Dial size={sz} angle={f >= L2 + 8 ? -70 + turn : -40 + ((i * 53) % 90) * (1 - mn) * 0 + (i * 37) % 90} /></div>;
          void k;
        })}
      </Win>
      <Label x={1400} y={650} start={at(scene, 2, 0.3)} end={L2} size={54} color={AI.amber} glow>可调的数：2个 → 几十亿个</Label>
      <Win from={L2 + 20}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g transform={`translate(450 400) rotate(${turn - 40})`} opacity={ease(f, L2 + 20, 12)}><circle r={140} fill="rgba(11,16,48,0.88)" stroke={AI.amber} strokeWidth={8} /><path d="M0 -110 L26 -20 H-26 Z" fill={AI.amber} /><path d="M0 110 L26 20 H-26 Z" fill="rgba(255,255,255,0.4)" /></g>
        </svg>
        <Label x={450} y={590} start={L2 + 30} size={60} color={AI.amber} glow>往哪边调？</Label>
      </Win>
    </Dark>
  );
};

const Predict: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const band = ease(f, L2 + 6, 26);
  return (
    <Dark scene={scene} inn={false}>
      <Chart yTitle="高度（厘米）">
        <rect x={PX(0.5)} y={RECT.t + 18} width={(PX(5.4) - PX(0.5)) * band} height={RECT.b - RECT.t - 18} fill="rgba(125,249,198,0.13)" stroke={AI.glow} strokeWidth={3} strokeDasharray="12 10" opacity={band} />
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={20} />)}
        <Ln times={2} plus={1} color={AI.glow} start={0} dur={1} />
        <line x1={PX(5)} x2={PX(5)} y1={RECT.b} y2={RECT.t + 20} stroke={AI.amber} strokeWidth={5} strokeDasharray="10 10" opacity={ease(f, 8, 10)} />
        <Dot d={5} h={11} hollow r={24} start={L1 + 30} />
      </Chart>
      <Label x={PX(5) - 140} y={PY(11) - 180} start={4} end={L1} size={84} color={AI.amber} glow>第5天？</Label>
      <Label x={1480} y={300} start={L1 + 4} size={74} color="#fff" glow>2 × 5 + 1 = 11</Label>
      <Label x={PX(5) + 205} y={PY(11) - 30} start={L1 + 50} size={64} color={AI.glow} glow>11厘米</Label>
      <Label x={PX(2.7)} y={RECT.t + 42} start={L2 + 14} size={52} color={AI.glow}>离数据近</Label>
    </Dark>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const z = ease(f, 6, 50);
  const xm = Math.exp(Math.log(5) + (Math.log(1000) - Math.log(5)) * z);
  const ym = Math.exp(Math.log(13) + (Math.log(2100) - Math.log(13)) * z);
  const P = mk(RECT, xm, ym);
  const tOp = 1 - ease(f, 14, 16);
  const xT: Tick[] = [...DAY_TICKS.map((k) => ({ ...k, op: tOp })), { v: 1000, label: '第1000天', op: ease(f, 40, 16) }];
  const yT: Tick[] = [...CM_TICKS.map((k) => ({ ...k, op: tOp })), { v: 2001, label: '2001厘米', op: ease(f, L1 + 10, 14) }];
  const r = 20 - 12 * z;
  const bs = 1 - ease(f, L4, 10);
  const band = ease(f, L4 + 6, 20);
  const stalk = ease(f, L2 + 8, 60);
  return (
    <Dark scene={scene} inn={false}>
      <Chart xMax={xm} yMax={ym} xTicks={xT} yTicks={yT} yTitle="高度（厘米）">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={0} r={r} />)}
        <Ln times={2} plus={1} color={AI.glow} start={0} dur={1} />
        {f >= L1 + 20 && <Dot d={1000} h={2001} hollow r={20} start={L1 + 20} />}
        <rect x={P.X(0)} y={RECT.t - 10} width={Math.max(26, (P.X(5.5) - P.X(0))) * band} height={RECT.b - RECT.t + 10} fill="rgba(125,249,198,0.16)" stroke={AI.glow} strokeWidth={3} opacity={band * 0.9} />
        {f >= L3 && range(14).map((i) => <text key={i} x={P.X(80 + (i % 7) * 140)} y={P.Y(300 + Math.floor(i / 7) * 1000) + (i % 3) * 30} fontSize={90} fontWeight={900} fill="rgba(200,210,255,0.28)" opacity={ease(f, L3 + 30 + i * 3, 14) * 0.9}>?</text>)}
      </Chart>
      <Label x={640} y={RECT.t + 30} start={L1 + 4} end={L2 - 6} size={54} color="#fff" glow>2 × 1000 + 1 = 2001厘米</Label>
      <Label x={640} y={RECT.t + 30} start={L2 + 4} size={70} color={AI.amber} glow>2001厘米 ≈ 20米</Label>
      <Label x={680} y={PY(0) - 70} start={L3 + 10} end={L4} size={56} color={AI.glow} glow>只学了4天</Label>
      <Label x={680} y={PY(0) - 70} start={L4 + 14} size={52} color={AI.glow} glow>离例子近</Label>
      <Win from={L2 + 2}>
        <div style={{ position: 'absolute', left: 1330, top: 140, width: 480, height: 690, borderRadius: 36, overflow: 'hidden', background: 'linear-gradient(#8fd3ff, #d9f2ff)', boxShadow: '0 14px 44px rgba(0,0,0,0.4)' }}>
          <svg width={480} height={690} viewBox="0 0 480 690">
            {[[80, 130, 1], [330, 230, 1.2], [120, 400, 0.9]].map(([cx, cy, s], i) => <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} fill="#fff"><ellipse cx={0} cy={0} rx={70} ry={30} /><ellipse cx={-40} cy={10} rx={40} ry={24} /><ellipse cx={42} cy={8} rx={44} ry={26} /></g>)}
            <path d={`M240 650 C190 570 300 520 240 440 C190 360 300 310 240 ${650 - 480 * stalk}`} pathLength={1} strokeDasharray={1} strokeDashoffset={0} stroke="#3aa84a" strokeWidth={22} fill="none" strokeLinecap="round" style={{ clipPath: `inset(${(1 - stalk) * 100}% 0 0 0)` }} />
            {[[210, 560, -1], [270, 440, 1], [215, 360, -1], [265, 270, 1]].map(([lx, ly, sd], i) => <ellipse key={i} cx={lx + sd * 36} cy={ly} rx={42} ry={18} fill="#58c564" opacity={ease(f, L2 + 20 + i * 8, 10)} transform={`rotate(${sd * -20} ${lx} ${ly})`} />)}
            <path d="M205 650 H275 L262 684 H218 Z" fill="#c8693a" />
          </svg>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center', fontSize: 72, fontWeight: 900, color: '#1e3a7a' }}>20米？</div>
        </div>
        <Win from={at(scene, 2, 0.8)} to={L3}>
          <div style={{ position: 'absolute', left: 1570 - 100, top: 300, width: 200, height: 200, color: ERR, fontSize: 240, fontWeight: 900, lineHeight: '200px', textAlign: 'center', transform: `scale(${pop(f, at(scene, 2, 0.8))})`, textShadow: '0 0 30px rgba(239,67,67,0.6)' }}>✗</div>
        </Win>
      </Win>
      {bs < 0 && null}
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const FS = 50;
  const defs = [
    { t: '图上的点', color: C.primary, start: at(scene, 0, 0.1), gx: 200, gy: 190 },
    { t: '规则画出直线：2 × 天数 + 1', color: C.violet, start: at(scene, 0, 0.3), gx: 0, gy: 190 },
    { t: '减法：10 − 9 = 1', color: C.blue, start: at(scene, 0, 0.5), gx: 200, gy: 340 },
    { t: '加法：0 + 1 + 0 + 1 = 2', color: C.amber, start: at(scene, 0, 0.7), gx: 0, gy: 340 },
    { t: '平均数：2 ÷ 4 = 1/2', color: C.red, start: at(scene, 0, 0.9), gx: 200, gy: 490 },
  ].map((c) => ({ ...c, w: Math.round([...c.t].reduce((n, ch) => n + (ch.charCodeAt(0) > 0x2e80 ? 50 : 28), 0) + 70) }));
  defs[1].gx = 200 + defs[0].w + 30; defs[3].gx = 200 + defs[2].w + 30;
  const S = 0.47;
  const rowW = defs.reduce((a, c) => a + c.w * S, 0) + 4 * 20;
  let acc = (1920 - rowW) / 2;
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, height: 700, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {defs.map((c, i) => {
        const w = c.w * S;
        const rx = acc; acc += w + 20;
        const x = c.gx + (rx - c.gx) * g, y = c.gy + (340 - c.gy) * g;
        const sc = 1 - (1 - S) * g;
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 120, borderRadius: 60, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start) * sc})`, transformOrigin: '0 50%', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 640, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>小学5–6年级数学</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const rect: Rect = { l: 1110, t: 260, r: 1780, b: 760 };
  return (
    <Dark scene={scene} out={false}>
      <Img src={BEAN} style={{ position: 'absolute', left: 90, top: 150, width: 640, height: 640, objectFit: 'cover', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', ...fadeUp(f, 4) }} />
      <Chart rect={rect} fs={26} start={8} xTicks={DAY_TICKS.map((k) => ({ ...k, label: String(k.v) }))} yTicks={[]} yTitle="" xTitle="day">
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} start={14 + d * 3} r={16} />)}
        <Ln times={2} plus={1} color={AI.glow} start={18} dur={26} width={8} />
        <Bar d={2} from={5} to={4} start={48} w={14} />
        <Bar d={4} from={9} to={10} start={54} w={14} />
      </Chart>
      <div style={{ position: 'absolute', left: 760, top: 110, width: 1080, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, 12) }}>
        AI先<Glow>量出错误</Glow>，再把错误变小
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text="我们下期见！" tagline="AI里的数学" />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>下期：蒙着眼睛走下山</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): b = default ----------
const TR: Rect = { l: 800, t: 90, r: 1230, b: 640 };
const TP = mk(TR, 4.7, 11);
const NOTICKS = { xTicks: [] as Tick[], yTicks: [] as Tick[], yTitle: '' };
const ThumbChart: React.FC<{ rect?: Rect; bars?: 'A' | 'B' | 'both'; lines?: ('A' | 'B')[]; lf?: number; bw?: number; r?: number; lw?: number }> = ({ rect = TR, bars = 'A', lines = ['A'], lf = 76, bw = 22, r = 17, lw = 12 }) => (
  <Chart start={-100} rect={rect} xMax={4.7} yMax={11} W={1280} H={720} fs={26} {...NOTICKS}>
    {lines.includes('B') && <Ln times={3} plus={0} color={AI.amber} width={lw} start={-100} dur={1} />}
    {lines.includes('A') && <Ln times={2} plus={1} color={AI.glow} width={lw} start={-100} dur={1} />}
    {(bars === 'A' || bars === 'both') && <><Bar d={bars === 'both' ? 1.82 : 2} from={5} to={4} w={bw} start={-100} dur={1} label="1" lf={lf} side={bars === 'both' ? -1 : 1} labelColor={ERR_L} /><Bar d={bars === 'both' ? 3.82 : 4} from={9} to={10} w={bw} start={-100} dur={1} label="1" lf={lf} side={bars === 'both' ? -1 : 1} labelColor={ERR_L} /></>}
    {(bars === 'B' || bars === 'both') && [2, 3, 4].map((d) => <Bar key={d} d={bars === 'both' ? d + 0.18 : d} from={fB(d)} to={DATA[d - 1][1]} w={bw} start={-100} dur={1} label="2" lf={lf} labelColor="#ffd27a" />)}
    {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} r={r} start={-100} />)}
  </Chart>
);

const ZChip: React.FC<{ size?: number }> = ({ size = 34 }) => (
  <div style={{ background: 'rgba(125, 249, 198, 0.16)', border: `2px solid ${AI.glow}`, color: AI.glow, borderRadius: 999, padding: `${size * 0.22}px ${size * 0.8}px`, fontSize: size, fontWeight: 800, fontFamily: ZH_FONT, whiteSpace: 'nowrap' }}>AI里的数学</div>
);
const zh = (t: React.ReactNode, k: number | string = 0) => <span key={k} style={{ fontFamily: ZH_FONT }}>{t}</span>;

const ThumbB: React.FC = () => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 780, height: 720, overflow: 'hidden' }}>
      <Img src={BEAN} style={{ position: 'absolute', left: 0, top: 100, width: 780, height: 780, objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 780, height: 290, background: 'linear-gradient(rgba(11,16,48,0.97) 0%, rgba(11,16,48,0.9) 55%, rgba(11,16,48,0))' }} />
    </div>
    <div style={{ position: 'absolute', left: 740, top: 0, width: 540, height: 720, background: 'linear-gradient(90deg, rgba(11,16,48,0.2), rgba(11,16,48,0.85) 20%)' }} />
    <div style={{ position: 'absolute', left: 738, top: 0, width: 6, height: 720, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
    <div style={{ position: 'absolute', left: 44, top: 20, fontSize: 112, fontWeight: 900, lineHeight: 1.05, fontFamily: ZH_FONT, textShadow: '0 4px 24px rgba(0,0,0,0.7)' }}><Glow color={AI.amber}>错了</Glow>，<br />反而有用？</div>
    <ThumbChart />
  </AIPanel>
);

const ThumbA: React.FC = () => (
  <AIPanel style={{ fontFamily: ZH_FONT }}>
    <div style={{ position: 'absolute', top: 14, left: 0, right: 0, textAlign: 'center', fontSize: 124, fontWeight: 900, lineHeight: 1.1, fontFamily: ZH_FONT }}>错了<Glow color={AI.amber}>多少</Glow>？</div>
    <Img src={BEAN} style={{ position: 'absolute', left: 44, top: 160, width: 520, height: 520, objectFit: 'cover', borderRadius: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
    <div style={{ position: 'absolute', left: 580, top: 340 }}><Arrow w={110} color={AI.glow} /></div>
    <ThumbChart rect={{ l: 770, t: 190, r: 1230, b: 650 }} bars="B" lines={['B']} />
  </AIPanel>
);

const ThumbC: React.FC = () => (
  <>
    <AIThumbFrame hook={[zh('哪条线', 0), zh('会赢？', 1)]} hookSize={130} leftWidth={540} chip={false}>{null}</AIThumbFrame>
    <ThumbChart rect={{ l: 590, t: 60, r: 1230, b: 610 }} bars="both" lines={['A', 'B']} lf={60} bw={20} r={16} lw={11} />
    <div style={{ position: 'absolute', left: 570, top: 600 }}><Sprout size={96} /></div>
  </>
);

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'b';
  return v === 'a' ? <ThumbA /> : v === 'c' ? <ThumbC /> : <ThumbB />;
};

/** The bean photo (left half) and the chart (right half) in one square: the cover art. */
const HalfBean: React.FC<{ W: number; H: number; ox: number; oy: number; S: number }> = ({ W, H, ox, oy, S }) => {
  const rect: Rect = { l: ox + S * 0.6, t: oy + S * 0.12, r: ox + S * 0.96, b: oy + S * 0.86 };
  return (
    <>
      <div style={{ position: 'absolute', left: ox, top: oy, width: S, height: S, borderRadius: S * 0.04, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)', background: AI.bg0 }}>
        <Img src={BEAN} style={{ position: 'absolute', left: -S * 0.1, top: 0, width: S, height: S, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: S * 0.5, top: 0, width: S * 0.5, height: S, background: 'linear-gradient(90deg, rgba(11,16,48,0.35), rgba(11,16,48,0.92) 18%)' }} />
        <div style={{ position: 'absolute', left: S * 0.5 - 3, top: 0, width: 6, height: S, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
      </div>
      <Chart start={-100} rect={rect} xMax={4.7} yMax={11} W={W} H={H} fs={20} xTicks={[]} yTicks={[]} yTitle="">
        <Ln times={2} plus={1} color={AI.glow} width={Math.max(8, S / 70)} dur={1} start={-100} />
        <Bar d={2} from={5} to={4} w={S / 40} dur={1} start={-100} label="1" lf={S / 10} />
        <Bar d={4} from={9} to={10} w={S / 40} dur={1} start={-100} label="1" lf={S / 10} />
        {DATA.map(([d, h]) => <Dot key={d} d={d} h={h} r={S / 44} start={-100} />)}
      </Chart>
    </>
  );
};

/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): bean photo + its chart, hook, series line. No answer, no link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div><Glow color={AI.amber}>错了</Glow>，</div><div>反而有用？</div></> : <><Glow color={AI.amber}>错了</Glow>，反而有用？</>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第5期</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <HalfBean W={1080} H={1440} ox={100} oy={90} S={880} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center' }}>{hook(128, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <HalfBean W={1440} H={1080} ox={70} oy={160} S={760} />
      <div style={{ position: 'absolute', left: 870, top: 0, bottom: 0, width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(104, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, data: Data, rules: Rules, error: ErrorScene, try1: Try1, 'try1-answer': Try1Answer,
  totals: Totals, try2: Try2, 'try2-answer': Try2Answer, average: Average, learn: Learn, scale: Scale, predict: Predict, limit: Limit,
  'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AI里的数学" font={ZH_FONT} /> : null;
