import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext, useId } from 'react';
import { clamp, ease, fadeUp, pop, range, mulberry32 } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ZH_FONT as NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

export const SLUG = '2026-12-08-ai-downhill-zh';
const ZH = SLUG.endsWith('-zh');
const tr = (en: string, zh: string): string => (ZH ? zh : en);
export const HIKER = staticFile(`${SLUG}/hiker.jpg`);
const HIKER_WIDE = staticFile(`${SLUG}/hiker-wide.jpg`);

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const INF = 1e9;
const ERR = '#ef4343';
const ERR_L = '#ff7a7a';
const SOFT = '#c9d2ff';
const GOLD = AI.amber;

// ---------- data (verify.py) ----------
export const E5 = (w: number) => 5 * (w - 3) ** 2; // 45, 20, 5, 0, 5, 20, 45, 80, 125
export const VALLEY = range(9).map(E5);
const TWO = [16, 9, 7, 10, 4, 1, 5];

// ---------- small helpers ----------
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = true, out = true, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: ZH_FONT }}>{children}</AIPanel></AbsoluteFill>;
};

const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const LightCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; children?: React.ReactNode }> = ({ x, y, w, h, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>;
};

// ---------- icons ----------
const Dial: React.FC<{ size: number; angle?: number; color?: string; bg?: string }> = ({ size, angle = -40, color = AI.glow, bg = 'rgba(11,16,48,0.85)' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${color}99)` }}>
    <circle cx={50} cy={50} r={44} fill={bg} stroke={color} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={color} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={color} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={color} /></g>
  </svg>
);
const Sprout: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100"><path d="M50 92 V46" stroke="#7bd36b" strokeWidth={8} strokeLinecap="round" /><path d="M50 52 C30 52 16 40 14 22 C34 22 48 32 50 52 Z" fill="#5fc455" /><path d="M50 40 C50 22 62 10 84 8 C84 28 70 40 50 40 Z" fill="#7bd36b" /><path d="M30 92 H70 L64 100 H36 Z" fill="#c8693a" /></svg>
);
const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = C.primary }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Eye: React.FC<{ size: number; color?: string; x?: boolean }> = ({ size, color = AI.glow, x = false }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 100 62" style={{ overflow: 'visible', filter: `drop-shadow(0 0 6px ${color}99)` }}>
    <path d="M4 31 C24 4 76 4 96 31 C76 58 24 58 4 31 Z" fill="rgba(11,16,48,0.7)" stroke={color} strokeWidth={6} /><circle cx={50} cy={31} r={13} fill={color} />
    {x && <path d="M18 56 L82 6" stroke={ERR_L} strokeWidth={10} strokeLinecap="round" />}
  </svg>
);
export const Flag: React.FC<{ size: number; color?: string }> = ({ size, color = GOLD }) => (
  <svg width={size * 0.7} height={size} viewBox="0 0 70 100" style={{ filter: `drop-shadow(0 0 8px ${color})` }}><path d="M12 96 V6" stroke="#fff" strokeWidth={8} strokeLinecap="round" /><path d="M12 8 H62 L44 28 L62 48 H12 Z" fill={color} /></svg>
);
export const Cross: React.FC<{ x: number; y: number; start: number; size?: number; end?: number }> = ({ x, y, start, size = 64, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, fontSize: size, fontWeight: 900, color: ERR_L, textShadow: '0 0 18px rgba(239,67,67,0.8)', lineHeight: 1 }}>✗</div>;
};

// ---------- the valley chart: ONE component for the whole episode (AI's view, dark) ----------
type Rect = { l: number; t: number; r: number; b: number };
type PT = { X: (w: number) => number; Y: (e: number) => number; xMax: number; yMax: number; rect: Rect };
const mkP = (rect: Rect, xMax = 8, yMax = 50): PT => ({ X: (w) => rect.l + (w / xMax) * (rect.r - rect.l), Y: (e) => rect.b - (e / yMax) * (rect.b - rect.t), xMax, yMax, rect });
const RECT: Rect = { l: 210, t: 170, r: 1350, b: 690 };
const P0 = mkP(RECT);
const PCtx = createContext<PT>(P0);

export const VChart: React.FC<{ rect?: Rect; xMax?: number; yMax?: number; start?: number; W?: number; H?: number; yTicks?: number[]; xTitle?: string; yTitle?: string; axes?: boolean; opacity?: number; fs?: number; under?: React.ReactNode; children?: React.ReactNode }> = ({
  rect = RECT, xMax = 8, yMax = 50, start = 0, W = 1920, H = 1080, yTicks = [0, 10, 20, 30, 40, 50], xTitle = 'w', yTitle = tr('error', '误差'), axes = true, opacity = 1, fs = 36, under, children,
}) => {
  const f = useCurrentFrame();
  const P = mkP(rect, xMax, yMax);
  const p = ease(f, start, 26);
  if (f < start) return null;
  const { l, t, r, b } = rect;
  const ax = { stroke: '#aab4d8', strokeWidth: 5, strokeLinecap: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p };
  const xt = range(Math.floor(xMax) + 1);
  return (
    <PCtx.Provider value={P}>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={W} height={H} fontFamily={ZH ? undefined : NUNITO}>
        {under}
        {axes && (
          <>
            <g opacity={p}>
              {xt.map((v) => <line key={`gx${v}`} x1={P.X(v)} x2={P.X(v)} y1={t} y2={b} stroke="rgba(170,180,255,0.12)" strokeWidth={2} />)}
              {yTicks.map((v) => <line key={`gy${v}`} x1={l} x2={r} y1={P.Y(v)} y2={P.Y(v)} stroke="rgba(170,180,255,0.12)" strokeWidth={2} />)}
              {xt.map((v) => <text key={`tx${v}`} x={P.X(v)} y={b + fs * 1.55} textAnchor="middle" fontSize={fs} fontWeight={800} fill={SOFT}>{v}</text>)}
              {yTicks.map((v) => <text key={`ty${v}`} x={l - fs * 0.5} y={P.Y(v) + fs * 0.35} textAnchor="end" fontSize={fs} fontWeight={800} fill={SOFT}>{v}</text>)}
              <text transform={`translate(${l - fs * 2.6} ${(t + b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={fs * 1.2} fontWeight={900} fill={AI.glow}>{yTitle}</text>
              <text x={r - 6} y={b - 18} textAnchor="end" fontSize={fs * 1.3} fontWeight={900} fill={AI.glow}>{xTitle}</text>
            </g>
            <path d={`M${l} ${t - 10} V${b} H${r + 10}`} fill="none" {...ax} />
          </>
        )}
        {children}
      </svg>
    </PCtx.Provider>
  );
};

/** Smooth curve through integer points (Catmull-Rom) or a function. */
const splineFn = (pts: number[]) => (w: number) => {
  const n = pts.length;
  const i = Math.max(0, Math.min(n - 2, Math.floor(w)));
  const t = w - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
};

export const Curve: React.FC<{ fn?: (w: number) => number; wEnd?: number; w0?: number; color?: string; width?: number; dashed?: boolean; opacity?: number; glow?: boolean }> = ({ fn = E5, wEnd, w0 = 0, color = AI.glow, width = 9, dashed = false, opacity = 1, glow = true }) => {
  const P = useContext(PCtx);
  const id = useId().replace(/:/g, '');
  const end = Math.min(wEnd ?? P.xMax, P.xMax);
  if (end <= w0) return null;
  const n = 90;
  const pts = range(n + 1).map((i) => { const w = w0 + ((end - w0) * i) / n; return `${i ? 'L' : 'M'}${P.X(w).toFixed(1)} ${P.Y(fn(w)).toFixed(1)}`; }).join(' ');
  const { l, t, r, b } = P.rect;
  return (
    <>
      <clipPath id={id}><rect x={l - 8} y={t - 4} width={r - l + 30} height={b - t + 12} /></clipPath>
      <path d={pts} clipPath={`url(#${id})`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? `${width * 1.6} ${width * 1.6}` : undefined} opacity={opacity} style={glow ? { filter: `drop-shadow(0 0 10px ${color})` } : undefined} />
    </>
  );
};

/** A tried spot: a glowing green dot with its error above (>= 44 px). `e` above yMax is pinned at the top edge with an up-arrow. */
export const VDot: React.FC<{ w: number; e: number; start?: number; label?: string | null; labelAt?: number; color?: string; r?: number; pulseAt?: number; ls?: number; flashAt?: number[]; ring?: number; labelDy?: number; labelDx?: number; labelColor?: string }> = ({
  w, e, start = -100, label, labelAt, color = AI.glow, r = 17, pulseAt, ls = 50, flashAt, ring, labelDy, labelDx, labelColor,
}) => {
  const f = useCurrentFrame();
  const P = useContext(PCtx);
  if (f < start) return null;
  const pinned = e > P.yMax;
  const x = P.X(w), y = pinned ? P.rect.t : P.Y(e);
  const s = pop(f, start) * (1 + (pulseAt !== undefined && f >= pulseAt && f < pulseAt + 24 ? 0.7 * Math.sin(((f - pulseAt) / 24) * Math.PI) : 0));
  const txt = label === undefined ? (pinned ? `${e}↑` : String(e)) : label;
  const la = labelAt ?? start + 6;
  const flash = flashAt ? Math.max(0, ...flashAt.map((a) => (f >= a && f < a + 26 ? Math.sin(((f - a) / 26) * Math.PI) : 0))) : 0;
  return (
    <g>
      {ring !== undefined && f >= ring && <circle cx={x} cy={y} r={r + 22 + 4 * Math.sin((f - ring) / 5)} fill="none" stroke={GOLD} strokeWidth={6} opacity={ease(f, ring, 8)} style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />}
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle r={r} fill={color} stroke="#fff" strokeWidth={Math.max(2, r / 7)} style={{ filter: `drop-shadow(0 0 ${r * 0.8}px ${color})` }} />
      </g>
      {txt !== null && f >= la && <text x={x + (labelDx ?? (w === 0 ? 66 : 0))} y={y - r - 24 - (labelDy ?? (w === 0 ? -62 : 0))} textAnchor="middle" fontSize={ls * (1 + 0.25 * flash)} fontWeight={900} fill={flash > 0.05 ? GOLD : labelColor ?? color} opacity={ease(f, la, 8)} style={{ filter: `drop-shadow(0 0 8px ${color})` }}>{txt}</text>}
    </g>
  );
};

/** The ball (amber, glowing) hopping from dot to dot in arcs. `blind`: a red scarf over its eyes until `blindEnd`, then it flies off. */
export type Hop = { a: number; b: number; start: number; dur?: number; arc?: number };
export const Ball: React.FC<{ w0: number; hops?: Hop[]; yOf?: (w: number) => number; start?: number; r?: number; blind?: boolean; blindEnd?: number; opacity?: number }> = ({ w0, hops = [], yOf = E5, start = -100, r = 26, blind = false, blindEnd = INF, opacity = 1 }) => {
  const f = useCurrentFrame();
  const P = useContext(PCtx);
  if (f < start) return null;
  let cur = w0, x = P.X(w0), y = P.Y(yOf(w0));
  for (const h of hops) {
    if (f < h.start) break;
    const dur = h.dur ?? 20;
    const k = Math.min(1, (f - h.start) / dur);
    const e = k < 1 ? ease(f, h.start, dur) : 1;
    const xa = P.X(h.a), ya = P.Y(yOf(h.a)), xb = P.X(h.b), yb = P.Y(yOf(h.b));
    x = xa + (xb - xa) * e; y = ya + (yb - ya) * e - Math.sin(Math.PI * k) * (h.arc ?? 90);
    cur = h.b;
    if (k >= 1) { x = xb; y = yb; }
  }
  void cur;
  const sc = pop(f, start);
  const scarfOn = blind && f < blindEnd + 24;
  const fly = Math.max(0, f - blindEnd);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={opacity}>
      <circle r={r} fill={GOLD} stroke="#fff" strokeWidth={4} style={{ filter: `drop-shadow(0 0 16px ${GOLD})` }} />
      <circle cx={-r * 0.32} cy={-r * 0.12} r={r * 0.12} fill="#2a1a66" /><circle cx={r * 0.32} cy={-r * 0.12} r={r * 0.12} fill="#2a1a66" />
      {scarfOn && <g transform={`translate(0 ${-fly * 4}) rotate(${fly * 3})`} opacity={1 - Math.min(1, fly / 24)}><rect x={-r * 1.05} y={-r * 0.42} width={r * 2.1} height={r * 0.6} rx={r * 0.2} fill="#d62f4a" stroke="#fff" strokeWidth={2} /><path d={`M${r * 0.9} ${-r * 0.1} l${r * 0.5} ${r * 0.5} l${-r * 0.3} 0 Z`} fill="#d62f4a" /></g>}
    </g>
  );
};

/** The blindfold: a dark noisy band over the plot area, with clear windows at the tried spots. `lift` sweeps it away left to right. */
export const Fog: React.FC<{ windows: { w: number; start: number }[]; appear?: number; lift?: number; liftDur?: number; seed?: number; half?: number }> = ({ windows, appear = -100, lift, liftDur = 44, seed = 3, half = 0.44 }) => {
  const f = useCurrentFrame();
  const P = useContext(PCtx);
  const id = useId().replace(/:/g, '');
  const { l, t, r, b } = P.rect;
  const unit = P.X(1) - P.X(0);
  const x0 = l + 3, x1 = r + 12;
  const p = lift !== undefined ? ease(f, lift, liftDur) : 0;
  const left = x0 + p * (x1 - x0);
  const o = ease(f, appear, 18);
  if (f < appear || p >= 1) return null;
  const rnd = mulberry32(seed);
  const blobs = range(46).map(() => ({ x: x0 + rnd() * (x1 - x0), y: t - 20 + rnd() * (b - t + 30), r: 40 + rnd() * 70, d: rnd() * 6 }));
  return (
    <g opacity={o} clipPath={`url(#${id}k)`}>
      <defs>
        <clipPath id={`${id}k`}><rect x={x0} y={t - 40} width={x1 - x0} height={b - t + 40} /></clipPath>
        <filter id={`${id}b`}><feGaussianBlur stdDeviation={16} /></filter>
        <filter id={`${id}s`}><feGaussianBlur stdDeviation={9} /></filter>
        <mask id={id} maskUnits="userSpaceOnUse" x={x0 - 40} y={t - 60} width={x1 - x0 + 80} height={b - t + 140}>
          <rect x={x0 - 40} y={t - 60} width={x1 - x0 + 80} height={b - t + 140} fill="#fff" />
          {windows.map((wd, i) => { const k = ease(f, wd.start, 16); return <rect key={i} x={P.X(wd.w) - unit * half * k} y={t - 50} width={unit * half * 2 * k} height={b - t + 100} rx={30} fill="#000" filter={`url(#${id}s)`} />; })}
        </mask>
        <clipPath id={`${id}c`}><rect x={left} y={t - 60} width={x1 - left} height={b - t + 140} /></clipPath>
      </defs>
      <g mask={`url(#${id})`}>
        <g clipPath={`url(#${id}c)`}>
          <rect x={x0} y={t - 50} width={x1 - x0} height={b - t + 90} rx={28} fill="rgba(16,18,52,0.97)" />
          <g filter={`url(#${id}b)`}>
            {blobs.map((bl, i) => <circle key={i} cx={bl.x + 14 * Math.sin(f / 40 + bl.d)} cy={bl.y + 8 * Math.cos(f / 50 + bl.d)} r={bl.r} fill={i % 3 ? 'rgba(130,140,210,0.16)' : 'rgba(70,60,150,0.30)'} />)}
          </g>
        </g>
      </g>
    </g>
  );
};

/** A dashed arc "peek" from w `a` to w `b` at pixel height `y` (the ball's), with an eye and an arrowhead. */
export const Peek: React.FC<{ a: number; b: number; e: number; start: number; end?: number; color?: string; rise?: number; eye?: boolean; yOf?: (w: number) => number }> = ({ a, b, e, start, end = INF, color = SOFT, rise = 55, eye = true }) => {
  const f = useCurrentFrame();
  const P = useContext(PCtx);
  if (f < start || f >= end) return null;
  const y0 = (e > P.yMax ? P.rect.t : P.Y(e)) - 48;
  const x0 = P.X(a), x1 = P.X(b);
  const dir = Math.sign(x1 - x0) || 1;
  const mid = (x0 + x1) / 2;
  const p = ease(f, start, 14);
  const o = p * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <path d={`M${x0} ${y0} Q${mid} ${y0 - rise * 2} ${x1 - dir * 14} ${y0 - 6}`} pathLength={1} strokeDasharray="0.035 0.03" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      <path d={`M${x1 - dir * 40} ${y0 - 32} L${x1 - dir * 10} ${y0 - 4} L${x1 - dir * 44} ${y0 + 8}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      {eye && <g transform={`translate(${mid - 28} ${y0 - rise - 18})`}><Eye size={56} color={color} /></g>}
    </g>
  );
};

const Mono: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; glow?: boolean; children: React.ReactNode }> = (p) => <Label {...p} />;

// ---------- the rule card (light, right column) ----------
const RuleCard: React.FC<{ x?: number; y?: number; w?: number; starts: number[]; start?: number; compact?: boolean }> = ({ x = 1400, y = 120, w = 480, starts, start, compact = false }) => {
  const f = useCurrentFrame();
  const s0 = start ?? starts[0];
  if (f < s0) return null;
  const items = [tr('Peek one step each way', '往两边各探一步'), tr('Lower? Step there.', '更低？走过去。'), tr('Neither lower? Stop.', '都不低？停下。')];
  const fs = compact ? 38 : 40;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '22px 26px', borderRadius: 32, background: '#fff', border: `5px solid ${C.primary}`, boxShadow: '0 10px 40px rgba(0,0,0,0.35)', opacity: ease(f, s0, 10), color: C.ink, fontSize: fs, fontWeight: 900, lineHeight: 1.12 }}>
      {items.map((t, i) => (
        <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginTop: i ? 14 : 0, opacity: ease(f, starts[i] ?? s0, 10), minHeight: compact ? 0 : 88 }}>
          <div style={{ flex: '0 0 auto', width: 50, height: 50, borderRadius: 25, background: C.primary, color: '#fff', textAlign: 'center', lineHeight: '50px' }}>{i + 1}</div>
          <div style={{ paddingTop: 2 }}>{t}</div>
        </div>
      ))}
    </div>
  );
};
const RuleStrip: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '12px 24px', borderRadius: 999, background: '#fff', border: `4px solid ${C.primary}`, display: 'flex', justifyContent: 'center', gap: 22, fontSize: 38, fontWeight: 900, color: C.ink, opacity: ease(f, start, 10), whiteSpace: 'nowrap' }}>
      <span>① {tr('peek', '探')}</span><span>② {tr('lower? step', '更低？走')}</span><span>③ {tr('neither? stop', '都不低？停')}</span>
    </div>
  );
};

/** Lines of working in the right column. */
const Work: React.FC<{ x?: number; y0?: number; step?: number; size?: number; items: { t: React.ReactNode; s: number; e?: number; color?: string; dy?: number }[] }> = ({ x = 1400, y0 = 500, step = 58, size = 46, items }) => (
  <>
    {items.map((it, i) => <Label key={i} x={x} y={y0 + (it.dy ?? i * step)} start={it.s} end={it.e} size={size} color={it.color ?? '#fff'} center={false} weight={900}>{it.t}</Label>)}
  </>
);

const WallOfDials: React.FC<{ x: number; y: number; cols: number; rows: number; gap: number; size: number; start: number; opacity?: number; seed?: number }> = ({ x, y, cols, rows, gap, size, start, opacity = 1, seed = 5 }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(seed);
  const ang = range(cols * rows).map(() => rnd());
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cols * gap, height: rows * gap, opacity }}>
      {range(cols * rows).map((i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const s = ease(f, start + ((c + r) * 1.4), 14);
        if (f < start) return null;
        const a = -70 + ang[i] * 140 + Math.sin(f / 18 + i) * 14;
        return <div key={i} style={{ position: 'absolute', left: c * gap, top: r * gap, transform: `scale(${s})`, opacity: s }}><Dial size={size} angle={a} /></div>;
      })}
    </div>
  );
};

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2] = [1, 2].map((i) => at(scene, i));
  const push = 1 + 0.03 * ease(f, 0, scene.frames);
  const s0 = L2 - 4;
  const p = interpolate(f, [s0, s0 + 50], [0, 1], clamp);
  const PL = 1000, PW = 920, xs = PL + PW * p;
  const rect: Rect = { l: 1060, t: 230, r: 1840, b: 800 };
  const P = mkP(rect, 6, 50);
  const hop = ease(f, at(scene, 1, 0.55), 16);
  const glowOp = ease(f, L1 + 6, 14) * (1 - ease(f, L2 - 6, 12));
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <Img src={HIKER_WIDE} style={{ position: 'absolute', width: 1920, height: 1080, objectFit: 'cover', filter: 'blur(26px) brightness(0.55)', transform: 'scale(1.1)' }} />
        <div style={{ position: 'absolute', left: 0, top: 50, width: 1498, height: 843, transform: `scale(${push})`, transformOrigin: '36% 90%', WebkitMaskImage: 'linear-gradient(to right, #000 82%, transparent), linear-gradient(to bottom, #000 90%, transparent)', WebkitMaskComposite: 'source-in', maskImage: 'linear-gradient(to right, #000 82%, transparent), linear-gradient(to bottom, #000 90%, transparent)', maskComposite: 'intersect' }}>
          <Img src={HIKER_WIDE} style={{ width: 1498, height: 843 }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 400, top: 776, width: 280, height: 62, borderRadius: 150, background: 'radial-gradient(closest-side, rgba(255,194,71,0.9), rgba(255,194,71,0))', opacity: glowOp * (0.7 + 0.3 * Math.sin(f / 5)) }} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: glowOp }} width={1920} height={1080}>
        <g transform={`translate(${hop * 80} ${-Math.sin(Math.PI * hop) * 36})`}>
          <path d="M640 720 L770 784" stroke="#fff" strokeWidth={14} strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 12px #fff)' }} /><path d="M728 794 L776 788 L756 746" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 12px #fff)' }} />
        </g>
      </svg>
      <div style={{ position: 'absolute', inset: 0, clipPath: `polygon(${PL}px 0, ${xs}px 0, ${xs}px 1080px, ${PL}px 1080px)`, background: 'linear-gradient(90deg, rgba(11,16,48,0.95), rgba(30,22,80,0.95))' }}>
        <VChart rect={rect} xMax={6} axes={false}>
          <Curve fn={E5} wEnd={6} width={10} />
          <Ball w0={0.35} start={s0 + 30} hops={[{ a: 0.35, b: 1.3, start: at(scene, 2, 0.3), dur: 18, arc: 80 }, { a: 1.3, b: 2.3, start: at(scene, 2, 0.55), dur: 18, arc: 80 }]} r={26} />
        </VChart>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{void P}</svg>
      </div>
      {p > 0 && p < 1 && <div style={{ position: 'absolute', left: xs - 4, top: 0, width: 8, height: 1080, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />}
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const t1 = at(scene, 1, 0.12), t2 = at(scene, 1, 0.55);
  const hopK = (f - t1) / 40;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 230, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <div style={{ position: 'absolute', left: 210, top: 470, textAlign: 'center', ...fadeUp(f, t1) }}>
        <svg width={560} height={300} viewBox="0 0 560 300">
          <path d="M20 40 Q280 420 540 40" fill="none" stroke={C.violet} strokeWidth={10} strokeLinecap="round" />
          {[[90, 112], [190, 192], [290, 210]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy - 24} r={i === 2 ? 26 : 16} fill={i === 2 ? C.amber : C.primary} opacity={ease(f, t1 + 4 + i * 8, 8)} />)}
          <path d="M100 70 Q135 20 170 90 M200 150 Q240 100 276 170" fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeDasharray="14 12" opacity={Math.min(1, Math.max(0, hopK))} />
        </svg>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, marginTop: -30 }}>{tr('walk downhill', '走下山')}</div>
      </div>
      <div style={{ position: 'absolute', left: 1040, top: 470, textAlign: 'left', ...fadeUp(f, t2) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 20 }}><Arrow w={120} color={C.primary} /><div style={{ fontSize: 50, fontWeight: 900, color: C.primary }}>{tr('short step', '小步')}</div></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 28 }}><Arrow w={340} color={C.violet} /><div style={{ fontSize: 50, fontWeight: 900, color: C.violet }}>{tr('long step', '大步')}</div></div>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.ink, marginTop: 34, textAlign: 'center', width: 520 }}>{tr('step size', '步子大小')}</div>
      </div>
    </>
  );
};

const LoopRow: React.FC<{ y: number; starts: number[] }> = ({ y, starts }) => {
  const f = useCurrentFrame();
  const items: [string, string, number][] = [[tr('measure', '量误差'), C.blue, 380], [tr('nudge', '调一调'), C.violet, 340], [tr('keep what helps', '留下有用的'), C.primary, 560]];
  let x = 190;
  return (
    <>
      {items.map(([t, col, w], i) => {
        const px = x; x += w + 130;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px, top: y, width: w, height: 120, borderRadius: 60, background: col, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, starts[i])})`, opacity: ease(f, starts[i], 8) }}>{t}</div>
            {i < 2 && <div style={{ position: 'absolute', left: px + w + 8, top: y + 22, opacity: ease(f, starts[i + 1], 8) }}><Arrow w={114} color={C.primary} /></div>}
          </div>
        );
      })}
    </>
  );
};

const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  void f;
  return (
    <>
      <LoopRow y={300} starts={[at(scene, 0, 0.3), at(scene, 0, 0.55), at(scene, 0, 0.8)]} />
      <Pill x={470} y={520} start={at(scene, 1, 0.3)} color={C.violet} size={58} center>{tr('which way?  ← →', '往哪边？ ← →')}</Pill>
      <Pill x={1130} y={520} start={at(scene, 1, 0.6)} color={C.amber} size={58} center>{tr('how far?  ↔', '走多远？ ↔')}</Pill>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: 0 }}>{L1}</div>
    </>
  );
};

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const kx = (v: number) => 330 + v * 96;
  return (
    <>
      <LightCard x={120} y={130} w={800} h={340} start={3}>
        <div style={{ position: 'absolute', left: 40, top: 70 }}><Sprout size={190} /></div>
        <Label x={330} y={50} start={at(scene, 0, 0.4)} size={ZH ? 62 : 76} color={C.ink} center={false}>{tr('Day 1: ', '第1天：')}<span style={{ color: C.primary }}>{tr('3 cm', '3厘米')}</span></Label>
        <Label x={330} y={170} start={at(scene, 0, 0.8)} size={ZH ? 62 : 76} color={C.ink} center={false}>{tr('Day 2: ', '第2天：')}<span style={{ color: C.primary }}>{tr('6 cm', '6厘米')}</span></Label>
      </LightCard>
      <LightCard x={1000} y={130} w={800} h={160} start={L1}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: C.violet }}>{tr('guess = w × day', '猜测 = w × 天数')}</div>
      </LightCard>
      <LightCard x={1000} y={320} w={800} h={190} start={L2}>
        <Label x={400} y={20} start={L2 + 4} size={74} color={C.ink}>w = {tr('weight', '权重')}</Label>
        <div style={{ position: 'absolute', left: 150, top: 108, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, L2 + 24, 10) }}>
          {['', ''].map((_, i) => <div key={i} style={{ width: 78, height: 66, borderRadius: 16, background: '#fff', border: `5px solid ${C.blue}` }} />)}
          <div style={{ fontSize: 46, fontWeight: 900, color: C.muted }}>×</div>
          <div style={{ minWidth: 100, height: 70, borderRadius: 35, background: C.violet, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>w</div>
          <Arrow w={90} color={C.muted} />
          <div style={{ width: 70, height: 70, borderRadius: 35, background: C.primarySoft, border: `5px solid ${C.primary}` }} />
        </div>
      </LightCard>
      <LightCard x={120} y={540} w={1680} h={270} start={L3}>
        <div style={{ position: 'absolute', left: 40, top: 40, transform: `rotate(${(1 - ease(f, L3 + 10, 30)) * 0}deg)` }}>
          <div style={{ position: 'relative', width: 200, height: 200 }}><Dial size={200} angle={-120 + ease(f, L3 + 16, 36) * 12} color={C.violet} bg="#fff" /><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 90, fontSize: 56, fontWeight: 900, color: C.violet }}>w</div></div>
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1680} height={290}>
          <line x1={kx(0) + 130} x2={kx(8) + 130} y1={110} y2={110} stroke={C.line} strokeWidth={14} strokeLinecap="round" />
          {range(9).map((v) => <g key={v}><line x1={kx(v) + 130} x2={kx(v) + 130} y1={92} y2={128} stroke={C.muted} strokeWidth={5} /><text x={kx(v) + 130} y={190} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.ink}>{v}</text></g>)}
          <circle cx={kx(0) + 130} cy={110} r={26} fill={C.violet} />
        </svg>
        <Pill x={1290} y={90} start={L3 + 40} color={C.primary} size={44}>{tr('smallest error', '误差最小')}</Pill>
      </LightCard>
    </>
  );
};

const Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const cols = [{ h: tr('Day', '天数'), w: 150 }, { h: tr('Real', '真实'), w: 170 }, { h: tr('Guess', '猜测'), w: 200, c: C.violet }, { h: tr('Error', '误差'), w: 200, c: ERR }, { h: tr('Squared', '平方'), w: 260, c: C.primary }];
  const xs = cols.reduce<number[]>((a, c, i) => [...a, a[i] + c.w], [0]);
  const X0 = 120, Y0 = 270, HH = 90, RH = 110;
  const cell = (r: number, c: number, t: string, s: number) => (f < s ? null : (
    <div key={`${r}${c}`} style={{ position: 'absolute', left: X0 + xs[c], top: Y0 + HH + r * RH, width: cols[c].w, height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: cols[c].c ?? C.ink, transform: `scale(${0.7 + 0.3 * pop(f, s)})`, opacity: ease(f, s, 6) }}>{t}</div>
  ));
  return (
    <>
      <Label x={X0} y={120} start={at(scene, 0, 0.1)} size={64} color={C.ink} center={false}>{tr('score = square each error, then add', '得分 = 每个误差先平方，再相加')}</Label>
      <div style={{ position: 'absolute', left: X0, top: Y0, width: xs[5], height: HH + 3 * RH, borderRadius: 28, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 6) }} />
      {cols.map((c, i) => <div key={i} style={{ position: 'absolute', left: X0 + xs[i], top: Y0, width: c.w, height: HH, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 800, color: C.muted, opacity: ease(f, 8, 8) }}>{c.h}</div>)}
      {cell(0, 0, '1', 8)}{cell(0, 1, '3', 10)}{cell(1, 0, '2', 10)}{cell(1, 1, '6', 12)}
      {cell(0, 2, '0', at(scene, 1, 0.45))}{cell(1, 2, '0', at(scene, 1, 0.75))}
      {cell(0, 3, '3', at(scene, 2, 0.15))}{cell(1, 3, '6', at(scene, 2, 0.35))}
      {cell(0, 4, '9', at(scene, 2, 0.6))}{cell(1, 4, '36', at(scene, 2, 0.85))}
      {f >= L3 && <div style={{ position: 'absolute', left: X0 + xs[4] - 6, top: Y0 + HH + 2 * RH + 8, width: cols[4].w + 12, height: RH - 10, borderRadius: 24, background: C.primarySoft, border: `5px solid ${C.primary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.primary, transform: `scale(${pop(f, at(scene, 3, 0.5))})`, opacity: ease(f, at(scene, 3, 0.5), 8) }}>45</div>}
      {f >= L3 && <div style={{ position: 'absolute', left: X0, top: Y0 + HH + 2 * RH + 8, width: xs[4], height: RH - 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: ease(f, L3 + 4, 8) }}>9 + 36 =</div>}
      <Pill x={1500} y={110} start={L1} color={C.violet} size={56}>w = 0</Pill>
      <Label x={X0 + 500} y={720} start={at(scene, 1, 0.3)} end={L2 + 80} size={64} color={C.violet}>0 × 1 = 0 · 0 × 2 = 0</Label>
      <Win from={L1 + 10}>
        <div style={{ position: 'absolute', left: 1310, top: 270, width: 520, height: 520, borderRadius: 36, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)' }}>
          <div style={{ position: 'absolute', left: 60, top: 150 }}><Sprout size={300} /></div>
          <div style={{ position: 'absolute', left: 60, top: 440, width: 140, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.ink, marginLeft: 80 }}>{tr('real', '真实')}</div>
          <svg style={{ position: 'absolute', left: 300, top: 380 }} width={180} height={80}><path d="M30 70 Q90 20 150 70 Z" fill="#c8693a" /></svg>
          <div style={{ position: 'absolute', left: 300, top: 440, width: 180, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.violet }}>{tr('guess 0', '猜0')}</div>
          <div style={{ position: 'absolute', left: 280, top: 30, width: 220, fontSize: 52, fontWeight: 900, color: ERR, textAlign: 'center', ...fadeUp(f, at(scene, 1, 0.8)) }}>{tr('way too short!', '太矮了！')}</div>
        </div>
      </Win>
      {f > 0 && null}
    </>
  );
};

const Valley: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const ghostA = at(scene, 2, 0.3), ghostB = Math.min(L3 - 4, ghostA + 34);
  const ghostOp = ease(f, ghostA, 10) * (1 - ease(f, ghostB, 10)) * 0.45;
  return (
    <Dark scene={scene} inn={false}>
      <VChart start={2} under={<Fog windows={[{ w: 0, start: -100 }]} appear={L3} />}>
        <Curve wEnd={f >= ghostA && f < ghostB ? 8 : 0} dashed opacity={ghostOp} color="#9aa7ff" width={7} glow={false} />
        <VDot w={0} e={45} start={at(scene, 1, 0.35)} labelAt={at(scene, 1, 0.4)} />
        <Ball w0={0} start={L3 + 12} blind />
      </VChart>
      {f >= at(scene, 2, 0.4) && f < ghostB + 12 && <div style={{ position: 'absolute', left: P0.X(3) - 8, top: P0.Y(0) - 120, opacity: ease(f, at(scene, 2, 0.4), 10) * (1 - ease(f, ghostB, 10)) }}><Flag size={120} /></div>}
      <DarkCard x={1410} y={190} w={470} h={570} start={L4}>
        <Label x={235} y={14} start={L4 + 4} size={44} color={AI.glow} glow>{tr('our toy: 1 dial', '小例子：1个旋钮')}</Label>
        <div style={{ position: 'absolute', left: 175, top: 70, opacity: ease(f, L4 + 8, 8) }}><Dial size={120} angle={-30} /></div>
        <Label x={235} y={210} start={L4 + 16} size={44} color={GOLD} glow>{tr('big AIs:', '大型AI：')}</Label>
        <Label x={235} y={258} start={L4 + 20} size={44} color={GOLD} glow>{tr('billions of dials', '几十亿个旋钮')}</Label>
        <WallOfDials x={26} y={330} cols={8} rows={4} gap={54} size={46} start={L4 + 26} />
      </DarkCard>
    </Dark>
  );
};

type Dt = { w: number; start: number; label?: string | null; labelAt?: number };
const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  void [L1, L2, L3, L4];
  const dots: Dt[] = [{ w: 1, start: t(4, 0.72), labelAt: t(4, 0.78) }, { w: 2, start: t(6, 0.6) }, { w: 3, start: t(7, 0.45) }];
  const wins = [{ w: 0, start: -100 }, { w: 1, start: t(3, 0.1) }, { w: 2, start: t(6, 0.55) }, { w: 3, start: t(7, 0.4) }];
  const hops: Hop[] = [{ a: 0, b: 1, start: t(5, 0.55) }, { a: 1, b: 2, start: t(6, 0.85) }, { a: 2, b: 3, start: t(7, 0.8) }];
  return (
    <Dark scene={scene} inn={false}>
      <VChart under={<Fog windows={wins} />}>
        <VDot w={0} e={45} />
        {dots.map((d) => <VDot key={d.w} w={d.w} e={E5(d.w)} start={d.start} labelAt={d.labelAt} />)}
        <Peek a={0} b={1} e={45} start={t(2, 0.6)} end={L5 + 20} />
        <Peek a={1} b={0} e={20} start={t(6, 0.05)} end={t(6, 0.55)} />
        <Peek a={1} b={2} e={20} start={t(6, 0.3)} end={t(6, 0.88)} />
        <Peek a={2} b={3} e={5} start={t(7, 0.1)} end={t(7, 0.85)} />
        <Ball w0={0} hops={hops} />
      </VChart>
      <Cross x={P0.X(0) - 78} y={P0.Y(45)} start={t(2, 0.4)} end={t(3, 0.1)} />
      <Label x={P0.X(0) + 30} y={P0.Y(45) + 100} start={t(2, 0.42)} end={t(3, 0.1)} size={40} color={ERR_L} center={false}>{tr('dial stops at 0', '旋钮最小到0')}</Label>
      <RuleCard starts={[t(0, 0.25), t(1, 0.1), t(1, 0.55)]} />
      <Label x={P0.X(2.6)} y={P0.Y(40)} start={t(5, 0.1)} end={L6} size={62} color={AI.glow} glow>20 &lt; 45 ✓</Label>
      <Label x={P0.X(3.4)} y={P0.Y(40)} start={t(6, 0.7)} end={L7} size={62} color={AI.glow} glow>5 &lt; 20 ✓</Label>
      <Label x={P0.X(4.6)} y={P0.Y(40)} start={t(7, 0.6)} size={62} color={AI.glow} glow>0 &lt; 5 ✓</Label>
      <Work y0={520} step={58} size={46} items={[
        { t: 'w = 1:', s: t(3, 0.1), e: L6, color: SOFT, dy: 0 },
        { t: '1 × 1 = 1', s: t(3, 0.45), e: L6, dy: 58 },
        { t: '1 × 2 = 2', s: t(3, 0.75), e: L6, dy: 116 },
        { t: `${tr('errors', '误差')} 2, 4`, s: t(4, 0.2), e: L6, color: ERR_L, dy: 174 },
        { t: '4 + 16 = 20', s: t(4, 0.55), e: L6, color: AI.glow, dy: 232 },
      ]} />
    </Dark>
  );
};

/** The pause cards: a dark mini valley on the left, a rule strip under it, the question and countdown on the right. */
const MiniValley: React.FC<{ full?: boolean; children?: React.ReactNode }> = ({ full = false, children }) => {
  const rect: Rect = { l: 210, t: 235, r: 1040, b: 580 };
  const P = mkP(rect, 8, 50);
  return (
    <>
      <DarkCard x={80} y={110} w={1030} h={540} />
      <VChart rect={rect} fs={36} yTicks={[0, 25, 50]} xTitle="w" yTitle={tr('error', '误差')} under={!full ? <Fog windows={[{ w: 0, start: -100 }, { w: 1, start: -100 }, { w: 2, start: -100 }, { w: 3, start: -100 }]} half={0.4} /> : undefined}>
        {full && <Curve fn={E5} wEnd={8} width={7} />}
        {(full ? VALLEY.map((e, w) => ({ e, w })) : [0, 1, 2, 3].map((w) => ({ e: E5(w), w }))).map(({ e, w }) => <VDot key={w} w={w} e={e} r={14} ls={full ? 40 : 46} />)}
        {children}
      </VChart>
      {void P}
    </>
  );
};

/** The "pause" ring without the lib's countdown digits (they read as answers). y = ring centre. */
const PauseRing: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 130, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - R - 100, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 60, fontWeight: 900, marginBottom: 18 }}>{tr('Pause & try it', '暂停，试一试')}<span style={{ color: C.primary }}>!</span></div>
      <svg width={460} height={290} viewBox="-230 -145 460 290">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={20} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={20} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <rect x={-44} y={-52} width={28} height={104} rx={7} fill={C.ink} opacity={0.85} />
        <rect x={16} y={-52} width={28} height={104} rx={7} fill={C.ink} opacity={0.85} />
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  return (
    <>
      <MiniValley>
        <Ball w0={3} r={24} />
      </MiniValley>
      <RuleStrip x={80} y={670} w={1030} start={3} />
      <Label x={80} y={768} start={at(scene, 1, 0.2)} size={40} color={C.ink} center={false} weight={800}>{tr('Day 1: 3 cm, day 2: 6 cm · guess = w × day', '第1天3厘米，第2天6厘米 · 猜测 = w × 天数')}</Label>
      <Label x={1190} y={120} start={4} size={56} color={C.ink} center={false}>{tr('At w = 3. Peek right:', '现在在w = 3。往右探：')}</Label>
      <Label x={1190} y={190} start={at(scene, 0, 0.5)} size={60} color={C.violet} center={false}>{tr('error at w = 4?', 'w = 4时误差是多少？')}</Label>
      <Label x={1190} y={265} start={at(scene, 1, 0.1)} size={40} color={C.muted} center={false} weight={800}>{tr('square each error, then add', '每个误差先平方，再相加')}</Label>
      <PauseRing scene={scene} seconds={5} x={1540} y={600} />
    </>
  );
};

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L2, L3, L4, L5, L6] = [2, 3, 4, 5, 6].map((i) => at(scene, i));
  return (
    <Dark scene={scene} inn={false}>
      <VChart under={<Fog windows={[{ w: 0, start: -100 }, { w: 1, start: -100 }, { w: 2, start: -100 }, { w: 3, start: -100 }, { w: 4, start: t(2, 0.6) }]} />}>
        {[0, 1, 2, 3].map((w) => <VDot key={w} w={w} e={E5(w)} ring={w === 2 ? t(3, 0.7) : undefined} />)}
        <VDot w={4} e={5} start={t(2, 0.62)} labelAt={t(2, 0.66)} />
        <Peek a={3} b={4} e={0} start={t(0, 0.05)} end={L5} color={GOLD} />
        <Peek a={3} b={2} e={0} start={t(3, 0.55)} end={L5} />
        <Ball w0={3} />
      </VChart>
      <Label x={P0.X(5.1)} y={P0.Y(0) - 175} start={t(3, 0.15)} end={L5} size={50} color={GOLD} glow>{tr('uphill ↑', '上坡 ↑')}</Label>
      <Cross x={P0.X(4)} y={P0.Y(0) - 235} start={L4 + 20} end={L5} size={60} />
      <Cross x={P0.X(2)} y={P0.Y(0) - 235} start={L4 + 30} end={L5} size={60} />
      <Win from={t(4, 0.5)}><div style={{ position: 'absolute', left: P0.X(3) - 50, top: P0.Y(0) - 175 }}><Flag size={100} /></div></Win>
      <Label x={P0.X(3)} y={P0.Y(0) - 240} start={t(4, 0.55)} end={INF} size={52} color={GOLD} glow>{tr('bottom', '谷底')}</Label>
      <RuleCard starts={[0, 0, 0]} start={0} />
      <Work y0={500} step={56} size={44} items={[
        { t: '4 × 1 = 4', s: t(0, 0.15), e: L5, dy: 0 },
        { t: '4 × 2 = 8', s: t(0, 0.6), e: L5, dy: 52 },
        { t: `${tr('real', '真实')}: 3, 6`, s: t(1, 0.1), e: L5, color: SOFT, dy: 104 },
        { t: `${tr('errors', '误差')}: 1, 2`, s: t(1, 0.6), e: L5, color: ERR_L, dy: 156 },
        { t: `${tr('squared', '平方')}: 1, 4`, s: t(2, 0.1), e: L5, color: AI.glow, dy: 208 },
        { t: '1 + 4 = 5', s: t(2, 0.5), e: L5, color: AI.glow, dy: 260 },
        { t: '3 × 1 = 3 ✓', s: t(5, 0.25), dy: 0 },
        { t: '3 × 2 = 6 ✓', s: t(5, 0.55), dy: 56 },
        { t: tr('perfect fit', '完美吻合'), s: t(5, 0.82), color: AI.glow, dy: 118 },
      ]} />
      <DarkCard x={1420} y={700} w={440} h={130} start={L6 + 20}>
        <svg width={440} height={130}>
          <path d="M30 20 Q220 120 410 20" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" />
          <line x1={30} x2={410} y1={112} y2={112} stroke={SOFT} strokeWidth={5} />
          <line x1={220} x2={220} y1={72} y2={112} stroke={GOLD} strokeWidth={6} strokeDasharray="10 8" />
          <text x={220} y={44} textAnchor="middle" fontSize={36} fontWeight={800} fill={GOLD}>{tr('above 0', '高于0')}</text>
        </svg>
      </DarkCard>
      {f > 0 && <Chime start={t(2, 0.55)} />}
    </Dark>
  );
};

const Slope: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L5, L6] = [5, 6].map((i) => at(scene, i));
  const rows = [
    { a: 45, b: 20, s: -25, st: t(1, 0.3) },
    { a: 20, b: 5, s: -15, st: t(2, 0.15) },
    { a: 5, b: 0, s: -5, st: t(2, 0.6) },
    { a: 0, b: 5, s: 5, st: t(4, 0.3) },
  ];
  const glowK = ease(f, t(3, 0.3), 12);
  const bracket = (w: number, i: number) => {
    const xa = P0.X(w), xb = P0.X(w + 1), ya = P0.Y(E5(w)), yb = P0.Y(E5(w + 1));
    const up = i === 3;
    const col = up ? GOLD : i < 3 ? `rgba(125,249,198,${0.55 + 0.45 * glowK})` : GOLD;
    const st = i === 0 ? t(0, 0.5) : i === 1 ? t(0, 0.6) : i === 2 ? t(0, 0.7) : t(0, 0.8);
    if (f < st) return null;
    const show = (i < 3 ? 1 : ease(f, t(4, 0.1), 12)) * ease(f, st, 10);
    return <g key={i} opacity={show}><path d={`M${xa} ${ya + (up ? 0 : 0)} H${xb} V${yb}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={up ? '10 10' : undefined} style={{ filter: `drop-shadow(0 0 8px ${col})` }} /></g>;
  };
  return (
    <Dark scene={scene} inn={false}>
      <VChart under={<Fog windows={[0, 1, 2, 3, 4].map((w) => ({ w, start: -100 }))} />}>
        {[0, 1, 2, 3, 4].map((w) => <VDot key={w} w={w} e={E5(w)} labelDx={w === 0 ? 66 : w < 4 ? 56 : undefined} labelDy={w === 0 ? 30 : undefined} />)}
        {[0, 1, 2, 3].map((w, i) => bracket(w, i))}
      </VChart>
      {rows.map((r, i) => {
        const col = r.s < 0 ? AI.glow : GOLD;
        const h = Math.abs(r.s) * 3 + 20;
        return (
          <Win key={i} from={r.st} to={i === 3 ? INF : INF}>
            <div style={{ position: 'absolute', left: 1400, top: 130 + i * 98, fontSize: 44, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{r.a} → {r.b}: {r.s > 0 ? '+' : '−'}{Math.abs(r.s)}</div>
            <svg style={{ position: 'absolute', left: 1800, top: 120 + i * 98 }} width={60} height={96}>
              {r.s < 0 ? <><line x1={30} x2={30} y1={6} y2={6 + h} stroke={col} strokeWidth={10} strokeLinecap="round" /><path d={`M12 ${h - 12} L30 ${h + 8} L48 ${h - 12}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></>
                : <><line x1={30} x2={30} y1={90} y2={90 - h} stroke={col} strokeWidth={10} strokeLinecap="round" /><path d={`M12 ${90 - h + 12} L30 ${90 - h - 8} L48 ${90 - h + 12}`} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></>}
            </svg>
          </Win>
        );
      })}
      <Label x={1400} y={560} start={t(3, 0.4)} end={t(4, 0.55)} size={64} color={AI.glow} glow center={false}>{tr('downhill', '下坡')}</Label>
      <Label x={1400} y={560} start={t(4, 0.6)} end={L5} size={64} color={GOLD} glow center={false}>{tr('uphill', '上坡')}</Label>
      <Win from={t(5, 0.1)}>
        <div style={{ position: 'absolute', left: 1400, top: 540, width: 480, boxSizing: 'border-box', padding: '16px 22px', borderRadius: 28, background: 'rgba(255,255,255,0.1)', border: `3px solid ${AI.glow}`, fontSize: 44, fontWeight: 900, lineHeight: 1.15, color: '#fff' }}>{tr('slope = the change for one step', '坡度 = 走一步，误差变化多少')}</div>
        <Label x={1400} y={720} start={t(5, 0.6)} size={46} color={SOFT} center={false}>{tr('steep … gentle', '陡 … 缓')}</Label>
      </Win>
      {f >= L6 && (
        <AbsoluteFill style={{ background: C.bg, opacity: ease(f, L6, 14), alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: ZH ? undefined : NUNITO }}>
          <div style={{ fontSize: 140, fontWeight: 900, color: C.ink, marginTop: -160, transform: `scale(${0.9 + 0.1 * pop(f, L6 + 4)})` }}>{tr('gradient descent', '梯度下降')}</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: C.violet, marginTop: 40, opacity: ease(f, t(6, 0.45), 10) }}>{tr('gradient = slope', '梯度 = 坡度')}</div>
          <div style={{ fontSize: 76, fontWeight: 900, color: C.primary, marginTop: 14, opacity: ease(f, t(6, 0.72), 10) }}>{tr('descent = going down', '下降 = 往下走')}</div>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, marginTop: 50, opacity: ease(f, t(7, 0.3), 10) }}>{tr('steep → big step · gentle → small step', '越陡 → 步子越大 · 越平 → 步子越小')}</div>
        </AbsoluteFill>
      )}
    </Dark>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L1, L2, L4] = [1, 2, 4].map((i) => at(scene, i));
  const len1 = scene.lines[1].frames, len2 = scene.lines[2].frames;
  const wEnd = interpolate(f, [L1 + 0.05 * len1, L1 + 0.95 * len1, L2 + 0.2 * len2, L2 + 0.75 * len2], [0, 6, 6, 8], clamp);
  const numAt = (w: number) => L1 + (0.08 + w * 0.125) * len1;
  const lx = (w: number) => (w < 3 ? (w === 0 ? 66 : 46) : w > 3 ? -46 : 0);
  const fogLift = t(0, 0.35);
  return (
    <Dark scene={scene} inn={false}>
      <VChart under={<Fog windows={[0, 1, 2, 3, 4].map((w) => ({ w, start: -100 }))} lift={fogLift} liftDur={50} />}>
        <Curve fn={E5} wEnd={f >= L1 ? wEnd : 0} width={10} />
        {[0, 1, 2, 3, 4].map((w) => <VDot key={w} w={w} e={E5(w)} flashAt={[numAt(w)]} pulseAt={t(3, 0.3)} labelDx={lx(w)} />)}
        {[5, 6].map((w) => <VDot key={w} w={w} e={E5(w)} start={numAt(w) - 4} labelAt={numAt(w)} labelDx={lx(w)} />)}
        <VDot w={7} e={80} start={t(2, 0.4)} labelDx={-10} />
        <VDot w={8} e={125} start={t(2, 0.75)} labelDx={-10} />
        <Ball w0={0} blind blindEnd={t(0, 0.12)} />
        <g opacity={ease(f, L4 + 4, 10)}>
          <path d={`M${P0.X(0)} ${P0.Y(0) + 64} V${P0.Y(0) + 76} H${P0.X(1)} V${P0.Y(0) + 64}`} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M${P0.X(1) + 20} ${P0.Y(0) + 70} H${P0.X(4)} M${P0.X(4)} ${P0.Y(0) + 62} V${P0.Y(0) + 78}`} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="12 12" opacity={ease(f, t(4, 0.6), 10)} />
        </g>
      </VChart>
      <Label x={(P0.X(0) + P0.X(1)) / 2 + 60} y={P0.Y(0) + 86} start={t(4, 0.15)} end={t(4, 0.58)} size={44} color={GOLD} glow>{tr('step = 1', '步子 = 1')}</Label>
      <Label x={P0.X(2.5)} y={P0.Y(0) + 86} start={t(4, 0.62)} size={44} color={GOLD} glow>{tr('step = 4?', '步子 = 4？')}</Label>
      <Label x={P0.X(3.3)} y={P0.Y(40) - 20} start={t(3, 0.3)} end={L4} size={52} color={AI.glow} glow>{tr('found without seeing', '没看见就找到了')}</Label>
      <Chime start={t(1, 0.9)} />
    </Dark>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  return (
    <>
      <MiniValley full>
        <Ball w0={0} r={22} />
      </MiniValley>
      <RuleStrip x={80} y={670} w={1030} start={3} />
      <Pill x={1190} y={120} start={4} color={C.amber} size={54}>{tr('step = 4', '步子 = 4')}</Pill>
      <Label x={1190} y={232} start={at(scene, 0, 0.3)} size={44} color={C.ink} center={false} weight={800}>{tr('Start at w = 0. Same rule.', '从w = 0出发，规则不变。')}</Label>
      <Label x={1190} y={292} start={at(scene, 0, 0.6)} size={56} color={C.violet} center={false}>{tr('Where does it stop?', '它会停在哪里？')}</Label>
      <PauseRing scene={scene} seconds={5} x={1540} y={600} />
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  void L1;
  return (
    <Dark scene={scene} inn={false}>
      <VChart>
        <Curve fn={E5} wEnd={8} width={8} opacity={0.7} />
        {VALLEY.map((e, w) => <VDot key={w} w={w} labelDx={w < 3 ? (w === 0 ? 66 : 46) : w > 3 && w < 7 ? -46 : w >= 7 ? -10 : 0} e={e} ring={(w === 0 && f >= t(1, 0.15)) || (w === 8 && f >= t(1, 0.55)) ? (w === 0 ? t(1, 0.15) : t(1, 0.55)) : undefined} ls={44} />)}
        <Peek a={0} b={4} e={45} start={t(0, 0.1)} end={t(0, 0.9)} rise={50} />
        <Peek a={4} b={0} e={5} start={t(1, 0.15)} end={L2 + 40} rise={50} />
        <Peek a={4} b={8} e={5} start={t(1, 0.55)} end={L2 + 40} rise={50} />
        <path d={`M${P0.X(0)} ${P0.Y(45) - 30} Q${P0.X(2)} ${P0.Y(45) - 200} ${P0.X(4)} ${P0.Y(5) - 30}`} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="12 12" opacity={ease(f, L3, 12)} />
        <Ball w0={0} hops={[{ a: 0, b: 4, start: t(0, 0.4), dur: 28, arc: 190 }]} />
      </VChart>
      <Cross x={P0.X(0) + 70} y={P0.Y(5) - 170} start={t(2, 0.2)} end={INF} size={60} />
      <Cross x={P0.X(8) - 60} y={P0.Y(5) - 170} start={t(2, 0.3)} end={INF} size={60} />
      <Win from={L3 + 4}><div style={{ position: 'absolute', left: P0.X(3) - 42, top: P0.Y(0) - 150 }}><Flag size={120} /></div></Win>
      <Label x={P0.X(2.2)} y={P0.Y(0) - 250} start={L3 + 10} size={52} color={ERR_L} glow>{tr('missed!', '错过了！')}</Label>
      <RuleCard starts={[0, 0, 0]} start={0} />
      <Work y0={510} items={[
        { t: '5 < 45 ✓', s: t(0, 0.6), color: AI.glow, dy: 0 },
        { t: `${tr('left', '左边')}: 45`, s: t(1, 0.25), dy: 58 },
        { t: `${tr('right', '右边')}: 125`, s: t(1, 0.62), dy: 116 },
        { t: tr('both higher than 5', '都比5高'), s: t(1, 0.82), color: ERR_L, dy: 178 },
      ]} />
      <Pill x={1400} y={750} start={t(2, 0.55)} color={C.amber} size={42}>{tr('stops at 4 · error 5', '停在4 · 误差5')}</Pill>
    </Dark>
  );
};

const Tiny: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L1, L2, L3] = [1, 2, 3].map((i) => at(scene, i));
  const z = ease(f, 4, 44);
  const xMax = 8 + (3.4 - 8) * z;
  const P = mkP(RECT, xMax, 50);
  const hs = t(1, 0.3), he = t(1, 0.9);
  const k = interpolate(f, [hs, he], [0, 1], clamp);
  const n = Math.floor(k * 30);
  const wNow = 3 * (k >= 1 ? 1 : Math.floor(k * 30) / 30 + ease(f, hs + ((he - hs) * n) / 30, Math.max(2, (he - hs) / 30)) / 30);
  const wc = Math.min(3, wNow);
  const bx = P.X(wc), by = P.Y(E5(wc)) - 8 * Math.abs(Math.sin(k * 30 * Math.PI));
  const chartOp = 1 - ease(f, L2, 10);
  return (
    <Dark scene={scene} inn={false}>
      <VChart xMax={xMax} opacity={chartOp}>
        {[0, 1, 2, 3].map((w) => <VDot key={w} w={w} e={E5(w)} />)}
        {f >= hs && <g transform={`translate(${bx} ${by})`} opacity={chartOp}><circle r={18} fill={GOLD} stroke="#fff" strokeWidth={3} style={{ filter: `drop-shadow(0 0 12px ${GOLD})` }} /></g>}
        {f < hs && <Ball w0={0} r={22} />}
      </VChart>
      <Pill x={1400} y={170} start={t(0, 0.3)} end={L2} color={C.amber} size={54}>{tr('step = 0.1', '步子 = 0.1')}</Pill>
      <Label x={P.X(0) + 30} y={P.Y(0) - 150} start={t(1, 0.08)} end={L2} size={52} color={SOFT} center={false}>0 · 0.1 · 0.2 …</Label>
      <Label x={1400} y={300} start={t(1, 0.3)} end={L2} size={120} color={GOLD} glow center={false}>{Math.max(1, n)}</Label>
      <Label x={1400} y={440} start={t(1, 0.3)} end={L2} size={52} color={SOFT} center={false}>{tr('steps', '步')}</Label>
      {[[tr('too big', '太大'), tr('jumps over', '跳过去了'), 0], [tr('too small', '太小'), tr('crawls', '爬得慢'), 1], [tr('just right', '刚刚好'), '', 2]].map(([a, b, i], idx) => {
        const x = 90 + (i as number) * 590;
        const st = t(2, 0.15 + idx * 0.25);
        return (
          <DarkCard key={idx} x={x} y={190} w={560} h={470} start={st} end={L3}>
            <svg width={560} height={300} viewBox="0 0 560 300">
              <path d="M30 40 Q280 420 530 40" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" />
              {idx === 0 && <><path d="M70 100 Q300 -60 500 100" fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" /><circle cx={70} cy={100} r={14} fill={GOLD} /><circle cx={500} cy={100} r={14} fill={GOLD} /></>}
              {idx === 1 && range(8).map((j) => <circle key={j} cx={90 + j * 12} cy={118 + j * 16} r={7} fill={GOLD} />)}
              {idx === 2 && <><path d="M110 170 Q180 100 250 205" fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" /><circle cx={110} cy={170} r={14} fill={GOLD} /><circle cx={280} cy={226} r={18} fill={AI.glow} /></>}
            </svg>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 316, textAlign: 'center', fontSize: 58, fontWeight: 900, color: idx === 2 ? AI.glow : '#fff' }}>{a}</div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 388, textAlign: 'center', fontSize: 46, fontWeight: 800, color: SOFT }}>{b}</div>
          </DarkCard>
        );
      })}
      <DarkCard x={160} y={170} w={1600} h={580} start={L3}>
        <svg width={1600} height={500} viewBox="0 0 1600 500">
          <path d="M60 60 Q800 760 1540 60" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" opacity={0.6} />
          {[[170, 128, 380, 290, 220], [380, 290, 520, 340, 120], [520, 340, 620, 360, 60], [620, 360, 690, 366, 36], [690, 366, 740, 370, 20]].map(([x0, y0, x1, y1, h], i) => (
            <g key={i} opacity={ease(f, L3 + 6 + i * 8, 8)}><path d={`M${x0} ${y0} Q${(x0 + x1) / 2} ${Math.min(y0, y1) - h} ${x1} ${y1}`} fill="none" stroke={GOLD} strokeWidth={7} strokeLinecap="round" strokeDasharray="12 9" /><circle cx={x1} cy={y1} r={13} fill={GOLD} /></g>
          ))}
        </svg>
        <Label x={800} y={470} start={L3 + 20} size={56} color={'#fff'} glow>{tr('steps often shrink as training goes on', '训练时，步子常常越走越小')}</Label>
      </DarkCard>
    </Dark>
  );
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const dim = 1 - 0.8 * ease(f, L2, 14);
  const dialOp = 1 - ease(f, L1 + 6, 10);
  const pathN = Math.floor(ease(f, L5 + 10, 70) * 22);
  return (
    <Dark scene={scene} inn={false}>
      <div style={{ position: 'absolute', left: 960 - 130, top: 330, opacity: dialOp * ease(f, 2, 10) }}><Dial size={260} angle={-60 + 40 * ease(f, 8, 40)} /></div>
      <Label x={960} y={620} start={4} end={L1 + 6} size={64} color={AI.glow} glow>{tr('1 dial', '1个旋钮')}</Label>
      <WallOfDials x={200} y={140} cols={17} rows={7} gap={84} size={72} start={L1 + 6} opacity={dim} />
      <Label x={960} y={745} start={L1 + 30} end={L2} size={64} color={GOLD} glow>{tr('billions of dials, all moving at once', '几十亿个旋钮，一起转')}</Label>
      <Win from={L2 + 4} to={L3}>
        <div style={{ position: 'absolute', left: 300, top: 300 }}><Eye size={300} color={AI.glow} x /></div>
        <Pill x={900} y={310} start={L2 + 16} color={C.violet} size={62}>{tr('calculus', '微积分')}</Pill>
        <Label x={900} y={430} start={L2 + 28} size={64} color="#fff" center={false}>{tr('slope = …', '坡度 = …')}</Label>
      </Win>
      <Win from={L3 + 4}>
        <div style={{ position: 'absolute', left: 360, top: 150, width: 1200, height: 300, boxSizing: 'border-box', borderRadius: 36, background: 'rgba(11,16,48,0.92)', border: `5px solid ${AI.glow}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, lineHeight: 1.1, boxShadow: `0 0 40px ${AI.glow}55` }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: '#fff' }}>{tr('AI (2020)', 'AI（2020年）')}</div>
          <div style={{ fontSize: 100, fontWeight: 900, color: AI.glow, textShadow: `0 0 20px ${AI.glow}` }}>{tr('175,000,000,000', '1750亿个')}</div>
          <div style={{ fontSize: 56, fontWeight: 800, color: '#fff' }}>{tr('adjustable numbers', '可以调的数')}</div>
        </div>
        <Label x={960} y={470} start={L3 + 20} size={38} color={SOFT} weight={800}>GPT-3 · Brown et al., 2020</Label>
      </Win>
      <Win from={L4}>
        <Label x={960} y={540} start={L4 + 4} size={62} color={GOLD} glow>{tr('step-size setting: 0.00006', '步子大小的设置：0.00006')}</Label>
        <svg style={{ position: 'absolute', left: 1500, top: 532 }} width={90} height={60}><path d="M8 42 Q22 22 36 42" fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="round" /><circle cx={38} cy={42} r={5} fill={GOLD} /></svg>
      </Win>
      <Win from={L5}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {range(22).map((i) => i < pathN && <g key={i}><path d={`M${150 + i * 72} ${630 + i * 3} Q${150 + i * 72 + 18} ${610 + i * 3} ${150 + i * 72 + 36} ${630 + i * 3 + 2}`} fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" /><circle cx={150 + i * 72 + 38} cy={632 + i * 3} r={6} fill={GOLD} /></g>)}
        </svg>
        <Label x={960} y={750} start={L5 + 50} size={58} color="#fff">{tr('a huge number of tiny steps', '要走非常非常多的小步')}</Label>
      </Win>
      {f > 0 && null}
      {t(0) < 0 && null}
    </Dark>
  );
};

const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [L2, L3, L4] = [2, 3, 4].map((i) => at(scene, i));
  const P = mkP(RECT, 6, 20);
  const fn = splineFn(TWO);
  const yOf = (w: number) => TWO[Math.round(w)];
  const wins = [{ w: 0, start: -100 }, { w: 1, start: t(1, 0.18) }, { w: 2, start: t(1, 0.42) }, { w: 3, start: t(1, 0.66) }];
  void P;
  return (
    <Dark scene={scene} inn={false}>
      <VChart xMax={6} yMax={20} yTicks={[0, 5, 10, 15, 20]} under={<><Curve fn={fn} wEnd={6} width={10} /><Fog windows={wins} lift={L2} liftDur={50} seed={9} half={0.42} /></>}>
        <VDot w={0} e={16} />
        <VDot w={1} e={9} start={t(1, 0.22)} />
        <VDot w={2} e={7} start={t(1, 0.46)} labelDy={-108} />
        <VDot w={3} e={10} start={t(1, 0.7)} labelAt={t(1, 0.74)} />
        <VDot w={4} e={4} start={L2 + 30} labelAt={L2 + 36} />
        <VDot w={5} e={1} start={L2 + 46} labelAt={L2 + 50} r={24} color="#fff" ls={64} labelColor={AI.glow} />
        <VDot w={6} e={5} start={L2 + 38} labelAt={L2 + 44} />
        <Peek a={2} b={1} e={7} start={t(1, 0.58)} end={L2} />
        <Peek a={2} b={3} e={7} start={t(1, 0.66)} end={L2} />
        <Ball w0={0} yOf={yOf} hops={[{ a: 0, b: 1, start: t(1, 0.3), dur: 16, arc: 70 }, { a: 1, b: 2, start: t(1, 0.52), dur: 16, arc: 70 }]} />
      </VChart>
      {f >= L2 + 48 && <div style={{ position: 'absolute', left: RECT.l + (RECT.r - RECT.l) * (5 / 6) - 80, top: RECT.b - (RECT.b - RECT.t) * (1 / 20) - 80, width: 160, height: 160, borderRadius: 80, boxShadow: `0 0 60px 20px ${AI.glow}88`, opacity: ease(f, L2 + 48, 12) * (0.6 + 0.4 * Math.sin(f / 6)) }} />}
      <Cross x={RECT.l + (RECT.r - RECT.l) / 6 * 1 - 60} y={RECT.b - (RECT.b - RECT.t) * 0.45 - 60} start={t(1, 0.78)} end={L2} size={60} />
      <Cross x={RECT.l + (RECT.r - RECT.l) / 6 * 3 + 85} y={RECT.b - (RECT.b - RECT.t) * 0.5 - 60} start={t(1, 0.82)} end={L2} size={60} />
      <Label x={RECT.l + (RECT.r - RECT.l) / 6 * 2} y={RECT.t + 90} start={t(1, 0.9)} end={L2} size={64} color={ERR_L} glow>{tr('stop!', '停！')}</Label>
      <Label x={RECT.l + (RECT.r - RECT.l) / 6 * 2} y={RECT.t + 20} start={L3 + 30} size={48} color={ERR_L} glow>{tr('stuck in the small dip', '卡在小坑里')}</Label>
      <Label x={RECT.l + (RECT.r - RECT.l) / 6 * 2} y={RECT.b - 345} start={L3 + 12} size={110} color={ERR_L} glow>?</Label>
      <RuleCard starts={[0, 0, 0]} start={t(0, 0.35)} compact />
      <DarkCard x={1400} y={500} w={480} h={330} start={L4}>
        <svg width={480} height={300} viewBox="0 0 480 300">
          <g transform="translate(70 20) rotate(-35)"><rect x={0} y={60} width={20} height={130} rx={8} fill={SOFT} /><circle cx={10} cy={40} r={42} fill="none" stroke={SOFT} strokeWidth={18} strokeDasharray="190 80" transform="rotate(-100 10 40)" /></g>
          <g transform="translate(300 10)"><circle cx={50} cy={50} r={44} fill="none" stroke={AI.glow} strokeWidth={12} /><line x1={84} y1={84} x2={130} y2={130} stroke={AI.glow} strokeWidth={16} strokeLinecap="round" /></g>
        </svg>
        <Label x={240} y={205} start={L4 + 10} size={46} color="#fff" glow>{tr('tricks help', '有办法')}</Label>
        <Label x={240} y={257} start={L4 + 16} size={46} color="#fff" glow>{tr('still studied', '还在研究')}</Label>
      </DarkCard>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const FS = 50;
  const wOf = (s: string) => Array.from(s).reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? 52 : 27), 80);
  const defs = [
    { t: tr('Multiplying & squaring: 3² + 6² = 45', '乘法和平方：3² + 6² = 45'), color: C.primary, start: at(scene, 0, 0.4) },
    { t: tr('Negative numbers: 20 − 45 = −25', '负数：20 − 45 = −25'), color: C.violet, start: at(scene, 1, 0.55) },
    { t: tr('Comparing: 5 < 20', '比大小：5 < 20'), color: C.blue, start: at(scene, 2, 0.1) },
    { t: tr('Step sizes: 1, 4, 0.1', '步子大小：1、4、0.1'), color: C.amber, start: at(scene, 2, 0.6) },
  ].map((c, i) => ({ ...c, w: wOf(c.t), gx: 250, gy: 140 + i * 118 }));
  const S = 0.47;
  const rowW = defs.reduce((a, c) => a + c.w * S, 0) + 3 * 20;
  let acc = (1920 - rowW) / 2;
  const g = ease(f, L3, 24);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 110, width: 1620, height: 730, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, 4) }} />
      {defs.map((c, i) => {
        const w = c.w * S;
        const rx = acc; acc += w + 20;
        const x = c.gx + (Math.round((1920 - c.w) / 2) - c.gx) * g, y = c.gy;
        const sc = 1;
        void rx; void S;
        if (f < c.start) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 104, borderRadius: 52, background: c.color, color: '#fff', fontSize: FS, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, c.start) * sc})`, transformOrigin: '0 0', opacity: ease(f, c.start, 6) }}>{c.t}</div>;
      })}
      <div style={{ position: 'absolute', left: 230, top: 690, right: 230, display: 'flex', justifyContent: 'space-between', alignItems: 'center', ...fadeUp(f, L3 + 14) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{tr('Grade 5–7 math', '小学5–7年级数学')}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const rect: Rect = { l: 1100, t: 400, r: 1800, b: 800 };
  return (
    <Dark scene={scene} out={false}>
      <Img src={HIKER} style={{ position: 'absolute', left: 90, top: 150, width: 640, height: 640, objectFit: 'cover', objectPosition: '38% 50%', borderRadius: 30, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', ...fadeUp(f, 4) }} />
      <VChart rect={rect} xMax={6} axes={false} start={8}>
        <Curve fn={E5} wEnd={6} width={9} />
        <Ball w0={3} start={20} r={28} />
      </VChart>
      <div style={{ position: 'absolute', left: 780, top: 150, width: 1060, fontSize: 64, fontWeight: 900, lineHeight: 1.14, ...fadeUp(f, 12) }}>
        {ZH ? <>AI靠<Glow>坡度</Glow>，一步步往下走</> : <>AI gets better by finding <Glow>the slope</Glow> and stepping downhill.</>}
      </div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={tr('Eyes open on real hills!', '真的山路要睁眼走！')} tagline={tr('The Math Inside AI', 'AI里的数学')} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 700, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{tr('Next: how a chatbot picks its next word', '下期：聊天机器人怎么选下一个词')}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): b = default ----------
const TH = 1280, TV = 720;
const ThumbHook: React.FC<{ l1: React.ReactNode; l2: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ l1, l2, size = 100, style }) => (
  <div style={{ position: 'absolute', fontSize: size, fontWeight: 900, lineHeight: 1.04, textShadow: '0 4px 24px rgba(0,0,0,0.75)', fontFamily: ZH ? `${NUNITO}, "Noto Sans CJK SC", sans-serif` : undefined, ...style }}><div>{l1}</div><div>{l2}</div></div>
);

const ThumbB: React.FC = () => {
  const rect: Rect = { l: 720, t: 150, r: 1250, b: 640 };
  const w0 = 0.9;
  const P = mkP(rect, 6, 50);
  const hop = (a: number, b: number) => `M${P.X(a)} ${P.Y(E5(a)) - 40} Q${(P.X(a) + P.X(b)) / 2} ${Math.min(P.Y(E5(a)), P.Y(E5(b))) - 150} ${P.X(b) - 6} ${P.Y(E5(b)) - 36}`;
  return (
    <AIPanel style={ZH ? { fontFamily: `${NUNITO}, "Noto Sans CJK SC", sans-serif` } : undefined}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 698, height: TV, overflow: 'hidden' }}>
        <Img src={HIKER} style={{ position: 'absolute', left: -30, top: 70, width: 800, height: 800, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: 698, height: 250, background: 'linear-gradient(rgba(11,16,48,0.9) 0%, rgba(11,16,48,0.6) 60%, rgba(11,16,48,0))' }} />
      </div>
            <div style={{ position: 'absolute', left: 698, top: 0, width: 6, height: TV, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
      {ZH
        ? <ThumbHook l1={<>看不见</>} l2={<><Glow color={AI.amber}>谷底</Glow>？</>} size={118} style={{ left: 44, top: 22 }} />
        : <ThumbHook l1={<>Can't <Glow color={AI.amber}>SEE</Glow></>} l2="the Bottom?" size={104} style={{ left: 44, top: 22 }} />}
      <VChart rect={rect} xMax={6} axes={false} start={-100} W={TH} H={TV}>
        <Curve fn={E5} w0={w0} wEnd={6} width={14} />
        <path d={hop(1.2, 2.0)} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
        <path d={hop(2.0, 2.7)} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
        <path d={`M${P.X(2.7) - 30} ${P.Y(E5(2.7)) - 66} L${P.X(2.7) - 4} ${P.Y(E5(2.7)) - 36} L${P.X(2.7) - 44} ${P.Y(E5(2.7)) - 30}`} fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <Ball w0={1.2} r={34} />
      </VChart>
    </AIPanel>
  );
};

const ThumbA: React.FC = () => {
  const rect: Rect = { l: 800, t: 220, r: 1220, b: 640 };
  const P = mkP(rect, 4.2, 50);
  const dots = [0, 1, 2, 3];
  return (
    <AIPanel style={ZH ? { fontFamily: `${NUNITO}, "Noto Sans CJK SC", sans-serif` } : undefined}>
      <div style={{ position: 'absolute', top: 18, left: 0, right: 0, textAlign: 'center', fontSize: ZH ? 118 : 108, fontWeight: 900, lineHeight: 1.05, fontFamily: ZH ? `${NUNITO}, "Noto Sans CJK SC", sans-serif` : undefined }}>
        {ZH ? <>摸一摸<Glow color={AI.glow}>坡度</Glow></> : <>Feel the <Glow color={AI.glow}>SLOPE</Glow></>}
      </div>
      <Img src={HIKER} style={{ position: 'absolute', left: 40, top: 160, width: 520, height: 520, objectFit: 'cover', objectPosition: '40% 50%', borderRadius: 28, boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }} />
      <div style={{ position: 'absolute', left: 580, top: 340 }}><Arrow w={120} color={AI.glow} /></div>
      <VChart rect={rect} xMax={4.2} axes={false} start={-100} W={TH} H={TV}>
        <Curve fn={E5} wEnd={4.2} width={9} opacity={0.5} />
        {dots.map((w) => <VDot key={w} w={w} e={E5(w)} r={20} ls={72} labelDx={-74} labelDy={-58} />)}
        {[0, 1, 2].map((w) => <path key={w} d={`M${P.X(w) + 22} ${P.Y(E5(w)) - 26} Q${P.X(w + 0.5)} ${P.Y(E5(w)) - 70} ${P.X(w + 1) - 14} ${P.Y(E5(w + 1)) - 34}`} fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeDasharray="1 0" />)}
      </VChart>
    </AIPanel>
  );
};

const ThumbC: React.FC = () => {
  const rect: Rect = { l: 560, t: 120, r: 1240, b: 600 };
  const P = mkP(rect, 6, 20);
  const fn = splineFn(TWO);
  return (
    <>
      <AIThumbFrame hook={ZH ? [<>卡在</>, <><Glow color={AI.amber}>小坑</Glow>里？</>] : [<><Glow color={AI.amber}>STUCK</Glow> in</>, 'a Dip?']} hookSize={ZH ? 110 : 114} leftWidth={ZH ? 620 : 540} chip={false}>{null}</AIThumbFrame>
      <VChart rect={rect} xMax={6} yMax={20} axes={false} start={-100} W={TH} H={TV}>
        <Curve fn={fn} wEnd={6} width={14} />
        <path d={`M${P.X(2) + 24} ${P.Y(7) - 30} Q${P.X(3.5)} ${P.Y(18)} ${P.X(5) - 30} ${P.Y(1) - 54}`} fill="none" stroke={SOFT} strokeWidth={7} strokeDasharray="14 12" strokeLinecap="round" opacity={0.55} />
        <Ball w0={2} yOf={(w) => fn(w)} r={36} />
      </VChart>
      <div style={{ position: 'absolute', left: P.X(2) - 36, top: P.Y(7) - 170, fontSize: 130, fontWeight: 900, color: ERR_L, textShadow: '0 0 24px rgba(239,67,67,0.8)' }}>?</div>
    </>
  );
};

export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'b';
  return v === 'a' ? <ThumbA /> : v === 'c' ? <ThumbC /> : <ThumbB />;
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, setup: Setup, score: Score, valley: Valley, walk: Walk, try1: Try1, 'try1-answer': Try1Answer,
  slope: Slope, reveal: Reveal, try2: Try2, 'try2-answer': Try2Answer, tiny: Tiny, scale: Scale, limit: Limit, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AI里的数学" font={ZH_FONT} /> : null;

/** WeChat Channels 3:4 / 4:3 cover (also the Xiaohongshu cover): the hiker + the valley with the ball stepping down, hook, series line. No answer, no link. */
const HalfHiker: React.FC<{ W: number; H: number; ox: number; oy: number; S: number }> = ({ W, H, ox, oy, S }) => {
  const rect: Rect = { l: ox + S * 0.56, t: oy + S * 0.14, r: ox + S * 0.97, b: oy + S * 0.84 };
  const P = mkP(rect, 6, 50);
  const hop = (a: number, b: number) => `M${P.X(a)} ${P.Y(E5(a)) - 30} Q${(P.X(a) + P.X(b)) / 2} ${Math.min(P.Y(E5(a)), P.Y(E5(b))) - S / 6} ${P.X(b) - 6} ${P.Y(E5(b)) - 28}`;
  return (
    <>
      <div style={{ position: 'absolute', left: ox, top: oy, width: S, height: S, borderRadius: S * 0.04, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)', background: AI.bg0 }}>
        <Img src={HIKER} style={{ position: 'absolute', left: -S * 0.08, top: 0, width: S, height: S, objectFit: 'cover' }} />
        <div style={{ position: 'absolute', left: S * 0.5, top: 0, width: S * 0.5, height: S, background: 'linear-gradient(90deg, rgba(11,16,48,0.3), rgba(11,16,48,0.92) 18%)' }} />
        <div style={{ position: 'absolute', left: S * 0.5 - 3, top: 0, width: 6, height: S, background: AI.glow, boxShadow: `0 0 24px 6px ${AI.glow}` }} />
      </div>
      <VChart rect={rect} xMax={6} axes={false} start={-100} W={W} H={H}>
        <Curve fn={E5} w0={0.9} wEnd={6} width={Math.max(8, S / 60)} />
        <path d={hop(1.2, 2.0)} fill="none" stroke={GOLD} strokeWidth={Math.max(7, S / 90)} strokeLinecap="round" />
        <path d={hop(2.0, 2.7)} fill="none" stroke={GOLD} strokeWidth={Math.max(7, S / 90)} strokeLinecap="round" />
        <Ball w0={1.2} r={S / 28} />
      </VChart>
    </>
  );
};

export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>看不见</div><div><Glow color={AI.amber}>谷底</Glow>？</div></> : <>看不见<Glow color={AI.amber}>谷底</Glow>？</>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学</div>;
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <HalfHiker W={1080} H={1440} ox={100} oy={90} S={880} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center' }}>{hook(140, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1250, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <HalfHiker W={1440} H={1080} ox={70} oy={160} S={760} />
      <div style={{ position: 'absolute', left: 870, top: 0, bottom: 0, width: 560, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(112, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};
