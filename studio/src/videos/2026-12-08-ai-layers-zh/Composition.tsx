import { AbsoluteFill, Audio, getInputProps, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import type { Scene, Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ZH_FONT as NUNITO, ZH_FONT } from '../../lib/fonts';
import { AI, AIPanel, AIThumbFrame, Glow } from '../../lib/AIView';
import { BrandMark, SignOff } from '../../lib/Brand';

export const SLUG = '2026-12-08-ai-layers-zh';
const EN = '2026-12-08-ai-layers-zh'; // this episode's own assets
const PENCIL = staticFile(`${EN}/pencil.png`);
const CHIME = staticFile(`${EN}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${EN}/sfx/fs-668355.mp3`);
const INF = 1e9;
const ERR = '#ef4343';
const OK = '#21c45d';
const SOFT = '#c9d2ff';
const AMB = AI.amber;
const RED_C = '#ff6b6b';
const BLUE_C = '#4da3ff';

const hf = (x: React.ReactNode) => <span style={{ fontFamily: NUNITO }}>{x}</span>;
// ---------- all on-screen words (the zh twin replaces only this block) ----------
// T-BEGIN
const t = {
  series: 'AI里的数学',
  across: '横', up: '竖', acrossUp: '横，竖', hint13: '横，竖', yes: '是', no: '不是', layers: '一层一层',
  by: '亲手解', decider: '判断器', multiply: '乘', add: '加', bigEnough: '够大吗？', layerN: (k: number) => `第${k}层`, why: '为什么？',
  d1: '判断器1', d2: '判断器2', fin: '最终判断器', dotAt: '横，竖', one13: '横1，竖3', score: '得分 = 横 + 竖',
  rule1: '≥ 3 → 是（1）', rule0: '< 3 → 不是（0）', oneLine: '一条直线', weights: '权重', target: '门槛', greenYes: '是', darkNo: '不是',
  mixed: '蓝点和红点混在一起', alone: '单独一个', anyLine: '换一条线呢？', middle: '中间点', cross1: '只穿过一次', blueSide: '蓝色一边', redSide: '红色一边',
  impossible: '不可能！', noLine: ['没有任何一条线行得通。', '一个判断器做不到。'], d1Label: '判断器1：横 + 竖 ≥ 3', d2Label: '判断器2：横 + 竖 ≥ 5',
  lines: ['横 ≥ 1', '竖 ≥ 1', '横 + 竖 ≤ 4'], stripe: '带子', below: '下方', above: '上方', yesNo: '1 = 是 / 0 = 不是', pulls: '往下拉', ruleRed: '≥ 1 → 红', ruleBlue: '< 1 → 蓝', lines2: '两条线 + 1个判断器',
  netTitle: '神经网络', ins: ['横', '竖'],
  redOrBlue: '红还是蓝？', finalColor: '最终得分？颜色？', sum: '和', redWord: '红色', blueWord: '蓝色', trap: ['1 + 1 = 2 → 红 ✗', '（负号丢了）'],
  allThree: '3个都说“是”（和 ≥ 3）', roughly: '大致如此', edgesStage: ['边缘', '形状', '部位'],
  cnt0: '两层 · 3个判断器', credit: 'ResNet（He 等，2015）', layersN: (n: number) => `${n}层`, thousand: '≈ 1000层', smallerSet: '一组小一些的图片', timesPlus: '先乘 再加',
  learned: '从例子里学出来', dial: '0.8', moreLayers: ['更多层', '更多数', '更多例子'],
  chips: ['坐标', '加法', '比大小 ≥ 3', '直线和区域', '负权重 −1'], grade: '5–7年级数学',
  summary: <>一个判断器：一条线。<br />叠起来：<Glow>形状</Glow>。</>, signoff: '继续叠吧！', next: '下一期：20个问题 · 100万选1', ep: (n: number) => `第${n}期`,
  hook: [hf('一条线'), hf(<><Glow color={AI.amber}>不够</Glow>用</>)], hookSize: 140, hookC: [hf('能分开'), hf(<Glow>吗？</Glow>)], hookCSize: 170,
  CW: 50, countdown: <>暂停，试一试<span style={{ color: C.primary }}>！</span></>, tilt: '',
};
// T-END

// ---------- grid geometry (exported: the short reuses these) ----------
export type G = { gx: number; gy: number; u: number }; // top-left of the 5u × 5u square, u = pixels per grid step
export const gX = (g: G, x: number) => g.gx + (x + 0.5) * g.u;
export const gY = (g: G, y: number) => g.gy + (4.5 - y) * g.u; // screen y is flipped: y = 4 is at the top
type Pt = [number, number];
const BOX: Pt[] = [[-0.5, -0.5], [4.5, -0.5], [4.5, 4.5], [-0.5, 4.5]];
export const BLUES: Pt[] = [[1, 1], [3, 3]];
export const REDS: Pt[] = [[1, 3], [3, 1]];
const G1: G = { gx: 110, gy: 176, u: 110 }; // main grid: panel ≈ 650 px square at the left
const GS: G = { gx: 74, gy: 176, u: 92 }; // small grid next to the network diagram
const GC: G = { gx: 585, gy: 60, u: 150 }; // centred, the intro
const px = (g: G, p: Pt): Pt => [gX(g, p[0]), gY(g, p[1])];

/** The part of a x + b y ≥ c inside the grid square (Sutherland–Hodgman against one edge). */
export const clipPoly = (poly: Pt[], a: number, b: number, c: number): Pt[] => {
  const out: Pt[] = [];
  poly.forEach((P, i) => {
    const Q = poly[(i + 1) % poly.length];
    const fp = a * P[0] + b * P[1] - c, fq = a * Q[0] + b * Q[1] - c;
    if (fp >= 0) out.push(P);
    if (fp >= 0 !== fq >= 0) { const k = fp / (fp - fq); out.push([P[0] + (Q[0] - P[0]) * k, P[1] + (Q[1] - P[1]) * k]); }
  });
  return out;
};
/** The two ends of the line a x + b y = c inside the grid square (first = upper left / top). */
export const lineEnds = (a: number, b: number, c: number): [Pt, Pt] => {
  const pts: Pt[] = [];
  const add = (x: number, y: number) => { if (x >= -0.5 - 1e-9 && x <= 4.5 + 1e-9 && y >= -0.5 - 1e-9 && y <= 4.5 + 1e-9 && !pts.some((q) => Math.hypot(q[0] - x, q[1] - y) < 1e-6)) pts.push([x, y]); };
  if (b !== 0) { add(-0.5, (c + 0.5 * a) / b); add(4.5, (c - 4.5 * a) / b); }
  if (a !== 0) { add((c + 0.5 * b) / a, -0.5); add((c - 4.5 * b) / a, 4.5); }
  pts.sort((p, q) => (Math.abs(p[1] - q[1]) > 1e-6 ? q[1] - p[1] : p[0] - q[0]));
  return [pts[0], pts[pts.length - 1]];
};
const polyPts = (g: G, poly: Pt[]) => poly.map((p) => px(g, p).join(',')).join(' ');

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
      textShadow: glow ? `0 0 24px ${color}99` : undefined, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), textAlign: center ? 'center' : 'left' }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; fg?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, fg, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: fg ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Dark: React.FC<{ scene: { frames: number }; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn = false, out = false, children }) => {
  const f = useCurrentFrame();
  const o = (inn ? ease(f, 0, 10) : 1) * (out ? 1 - ease(f, scene.frames - 10, 10) : 1);
  return <AbsoluteFill style={{ opacity: o }}><AIPanel style={{ fontFamily: NUNITO }}>{children}</AIPanel></AbsoluteFill>;
};

const DarkCard: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; children?: React.ReactNode }> = ({ x, y, w, h, start = 0, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)',
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const Arrow: React.FC<{ w: number; color?: string }> = ({ w, color = AI.glow }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 100 60"><path d="M4 30 H78 M62 10 L90 30 L62 50" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} /></svg>
);

const Svg: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op, pointerEvents: 'none' }} width={1920} height={1080}>{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

// ---------- the plane: every grid in the episode ----------
type PanelMode = 'solid' | 'bare' | 'none';
export const Plane: React.FC<{ g: G; panel?: PanelMode; ticks?: boolean; titles?: boolean; start?: number; end?: number; gridOp?: number }> = ({ g, panel = 'solid', ticks = true, titles = true, start = 0, end = INF, gridOp = 0.3 }) => {
  const f = useCurrentFrame();
  const o = fade(f, start, end);
  const S = 5 * g.u;
  const fs = 40;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {panel !== 'none' && (
        <div style={{ position: 'absolute', left: g.gx - 66, top: g.gy - 58, width: S + 100, height: S + 170, borderRadius: 36, overflow: 'hidden',
          background: panel === 'solid' ? `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)` : 'rgba(255,255,255,0.04)',
          border: panel === 'solid' ? undefined : '2px solid rgba(170,180,255,0.25)', boxShadow: panel === 'solid' ? '0 14px 44px rgba(20,20,70,0.35)' : undefined }} />
      )}
      <Svg>
        <rect x={g.gx} y={g.gy} width={S} height={S} rx={14} fill="rgba(255,255,255,0.035)" />
        {range(5).map((k) => (
          <g key={k} stroke={`rgba(150,170,255,${gridOp})`} strokeWidth={2}>
            <line x1={gX(g, k)} y1={g.gy} x2={gX(g, k)} y2={g.gy + S} />
            <line x1={g.gx} y1={gY(g, k)} x2={g.gx + S} y2={gY(g, k)} />
          </g>
        ))}
      </Svg>
      {ticks && range(5).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: gX(g, k) - 30, width: 60, textAlign: 'center', top: g.gy + S + 8, fontSize: fs, lineHeight: 1, fontWeight: 900, color: SOFT }}>{k}</div>
          <div style={{ position: 'absolute', left: g.gx - 62, width: 54, textAlign: 'center', top: gY(g, k) - fs / 2, fontSize: fs, lineHeight: 1, fontWeight: 900, color: SOFT }}>{k}</div>
        </div>
      ))}
      {titles && (
        <>
          <div style={{ position: 'absolute', left: g.gx, width: S, textAlign: 'center', top: g.gy + S + 58, fontSize: 40, lineHeight: 1, fontWeight: 900, color: AI.glow }}>{t.across} →</div>
          <div style={{ position: 'absolute', left: g.gx, width: S, textAlign: 'right', top: g.gy - 52, fontSize: 40, lineHeight: 1, fontWeight: 900, color: AI.glow }}>{t.up} ↑</div>
        </>
      )}
    </div>
  );
};

const dotR = (g: G) => Math.max(28, g.u * 0.25);
export const GDot: React.FC<{ g: G; x: number; y: number; color: string; start?: number; end?: number; r?: number; pulse?: number; op?: number; stroke?: string }> = ({ g, x, y, color, start = 0, end = INF, r, pulse, op = 1, stroke = 'rgba(255,255,255,0.85)' }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const R = r ?? dotR(g);
  const pl = pulse !== undefined && f >= pulse ? 1 + 0.16 * Math.abs(Math.sin((f - pulse) / 6)) * (1 - ease(f, pulse + 40, 20)) : 1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: op * fade(f, start, end), pointerEvents: 'none' }} width={1920} height={1080}>
      <circle cx={gX(g, x)} cy={gY(g, y)} r={R * pop(f, start) * pl} fill={color} stroke={stroke} strokeWidth={3} style={{ filter: `drop-shadow(0 0 ${R * 0.55}px ${color})` }} />
    </svg>
  );
};
export const Dots4: React.FC<{ g: G; start?: number; pulseReds?: number; blueAs?: string; redAs?: string }> = ({ g, start = 0, pulseReds, blueAs = BLUE_C, redAs = RED_C }) => (
  <>
    {BLUES.map((p, i) => <GDot key={`b${i}`} g={g} x={p[0]} y={p[1]} color={blueAs} start={start + i * 3} />)}
    {REDS.map((p, i) => <GDot key={`r${i}`} g={g} x={p[0]} y={p[1]} color={redAs} start={start + 6 + i * 3} pulse={pulseReds} />)}
  </>
);

export const GBadge: React.FC<{ g: G; x: number; y: number; ok?: boolean; start: number; end?: number; size?: number; dx?: number; dy?: number }> = ({ g, x, y, ok = false, start, end = INF, size = 22, dx, dy }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const R = dotR(g);
  const cx = gX(g, x) + (dx ?? R * 0.95), cy = gY(g, y) + (dy ?? -R * 0.95);
  const col = ok ? OK : ERR;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end), pointerEvents: 'none' }} width={1920} height={1080}>
      <g transform={`translate(${cx} ${cy}) scale(${pop(f, start)})`}>
        <circle r={size} fill={col} stroke="#fff" strokeWidth={3} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
        <path d={ok ? `M${-size * 0.45} ${size * 0.02} L${-size * 0.1} ${size * 0.38} L${size * 0.5} ${-size * 0.38}` : `M${-size * 0.4} ${-size * 0.4} L${size * 0.4} ${size * 0.4} M${size * 0.4} ${-size * 0.4} L${-size * 0.4} ${size * 0.4}`} stroke="#fff" strokeWidth={size * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

export const GRing: React.FC<{ g: G; x: number; y: number; start: number; end?: number; color?: string; r?: number; width?: number; dashed?: boolean }> = ({ g, x, y, start, end = INF, color = '#fff', r, width = 6, dashed }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const R = r ?? dotR(g) * 1.65;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end), pointerEvents: 'none' }} width={1920} height={1080}>
      <circle cx={gX(g, x)} cy={gY(g, y)} r={R * (1 + (1 - pop(f, start)) * 0.25 + 0.012 * Math.sin((f - start) / 5))} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? '12 10' : undefined} style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
    </svg>
  );
};

/** A line a x + b y = c, drawn from its first end. `dimAt`: fades to `dim` from that frame. */
export const GLine: React.FC<{ g: G; a: number; b: number; c: number; color?: string; start: number; end?: number; dur?: number; width?: number; op?: number; dim?: number; dimAt?: number; dash?: boolean; glow?: boolean }> = ({
  g, a, b, c, color = AI.glow, start, end = INF, dur = 14, width = 9, op = 1, dim = 0.3, dimAt, dash = false, glow = true,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [A, B] = lineEnds(a, b, c);
  const p = ease(f, start, dur);
  const [x1, y1] = px(g, A), [x2, y2] = px(g, B);
  const o = op * fade(f, start, end) * (dimAt !== undefined ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash ? '4 16' : undefined} style={{ filter: glow ? `drop-shadow(0 0 9px ${color})` : undefined }} />
    </svg>
  );
};

/** A straight path between two grid points (dashed), drawn from the first. */
export const GPath: React.FC<{ g: G; from: Pt; to: Pt; color: string; start: number; end?: number; dur?: number; width?: number }> = ({ g, from, to, color, start, end = INF, dur = 16, width = 8 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = px(g, from), [x2, y2] = px(g, to);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end), pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray="6 18" style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
    </svg>
  );
};

/** A tinted region: the half plane a x + b y ≥ c (and every further clip) inside the grid square. */
export const GRegion: React.FC<{ g: G; clips: [number, number, number][]; color: string; alpha?: number; start: number; end?: number; dur?: number }> = ({ g, clips, color, alpha = 0.2, start, end = INF, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  let poly = BOX;
  clips.forEach(([a, b, c]) => { poly = clipPoly(poly, a, b, c); });
  if (poly.length < 3) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end) * ease(f, start, dur), pointerEvents: 'none' }} width={1920} height={1080}>
      <polygon points={polyPts(g, poly)} fill={color} fillOpacity={alpha} stroke="none" />
    </svg>
  );
};

/** Colours every spot of the grid by a rule, spot by spot along a diagonal wipe. */
const YesCells: React.FC<{ g: G; start: number; yes: (x: number, y: number) => boolean; end?: number; n?: number; step?: number }> = ({ g, start, yes, end = INF, n = 25, step = 1.2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cs = (5 * g.u) / n;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8), pointerEvents: 'none' }} width={1920} height={1080}>
      {range(n * n).map((k) => {
        const i = k % n, j = Math.floor(k / n);
        const x = -0.5 + ((i + 0.5) * 5) / n, y = 4.5 - ((j + 0.5) * 5) / n;
        const s = start + (x + 0.5 + (4.5 - y)) * step * 2.2;
        const o = ease(f, s, 6);
        if (o <= 0) return null;
        const Y = yes(x, y);
        return <rect key={k} x={g.gx + i * cs} y={g.gy + j * cs} width={cs} height={cs} fill={Y ? OK : '#000'} fillOpacity={(Y ? 0.28 : 0.3) * o} />;
      })}
    </svg>
  );
};

/** The pencil: its tip is at (x, y) and its body trails back along the stroke (angle = stroke direction in degrees). */
export const Pencil: React.FC<{ x: number; y: number; angle: number; size?: number; op?: number }> = ({ x, y, angle, size = 340, op = 1 }) => {
  const body = angle + 180 + 28; // body direction on screen
  const rot = body - 45.3; // the image's body points down-right (45°)
  return (
    <div style={{ position: 'absolute', left: x - 0.197 * size, top: y - 0.176 * size, width: size, height: size, opacity: op, transformOrigin: '19.7% 17.6%', transform: `rotate(${rot}deg)`, pointerEvents: 'none' }}>
      <Img src={PENCIL} style={{ width: size, height: size }} />
    </div>
  );
};

/** One failed try: the pencil draws the red line, a red ✗ lands at its end, the line fades to 30 %. */
const TryLine: React.FC<{ g: G; a: number; b: number; c: number; start: number; dur?: number; dimAt: number }> = ({ g, a, b, c, start, dur = 22, dimAt }) => {
  const f = useCurrentFrame();
  const [A, B] = lineEnds(a, b, c);
  const [x1, y1] = px(g, A), [x2, y2] = px(g, B);
  const p = ease(f, start, dur);
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <>
      <GLine g={g} a={a} b={b} c={c} color={RED_C} start={start} dur={dur} width={10} dimAt={dimAt} />
      {f >= start && f < start + dur + 14 && <Pencil x={x1 + (x2 - x1) * p} y={y1 + (y2 - y1) * p} angle={ang} op={ease(f, start, 5) * (1 - ease(f, start + dur + 4, 10))} />}
      <GBadge g={g} x={B[0]} y={B[1]} start={start + dur} end={dimAt + 40} size={26} dx={0} dy={0} />
    </>
  );
};

// ---------- the network diagram (light scenes): input pills, deciders, final decider ----------
const NA: Pt = [930, 270], NB: Pt = [930, 590], ND1: Pt = [1330, 270], ND2: Pt = [1330, 590], NF: Pt = [1700, 430];
const R_D = 84, R_F = 92;
const Node: React.FC<{ p: Pt; r: number; color: string; text: string; name?: string; start: number; end?: number; fs?: number; nameDy?: number; nameDx?: number; below?: boolean; fill?: string }> = ({ p, r, color, text, name, start, end = INF, fs = 60, nameDy, nameDx = 0, below = false, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: fade(f, start, end) }}>
      <div style={{ position: 'absolute', left: p[0] - r, top: p[1] - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: fill, border: `8px solid ${color}`, boxShadow: `0 8px 26px ${color}55`, transform: `scale(${pop(f, start)})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{text}</div>
      {name && <div style={{ position: 'absolute', left: p[0] - 200 + nameDx, width: 400, textAlign: 'center', top: below ? p[1] + r + 8 : p[1] - r - (nameDy ?? 66), fontSize: 44, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{name}</div>}
    </div>
  );
};
const InPill: React.FC<{ p: Pt; text: string; start: number; end?: number }> = ({ p, text, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: p[0] - 110, top: p[1] - 42, width: 220, height: 84, borderRadius: 999, background: C.blue, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: fade(f, start, end), transform: `scale(${pop(f, start)})`, boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{text}</div>;
};
/** An arrow with a head from p to q (absolute px), growing; `curve` = optional cubic control points. */
const Edge: React.FC<{ from: Pt; to: Pt; start: number; end?: number; color?: string; width?: number; dur?: number; ctrl?: [Pt, Pt]; dim?: boolean }> = ({ from, to, start, end = INF, color = C.muted, width = 8, dur = 14, ctrl, dim = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const d = ctrl ? `M${from[0]} ${from[1]} C${ctrl[0][0]} ${ctrl[0][1]} ${ctrl[1][0]} ${ctrl[1][1]} ${to[0]} ${to[1]}` : `M${from[0]} ${from[1]} L${to[0]} ${to[1]}`;
  const ang = Math.atan2(to[1] - (ctrl ? ctrl[1][1] : from[1]), to[0] - (ctrl ? ctrl[1][0] : from[0]));
  const hx = to[0], hy = to[1];
  const head = `M${hx - 26 * Math.cos(ang - 0.5)} ${hy - 26 * Math.sin(ang - 0.5)} L${hx} ${hy} L${hx - 26 * Math.cos(ang + 0.5)} ${hy - 26 * Math.sin(ang + 0.5)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: fade(f, start, end) * (dim ? 0.55 : 1), pointerEvents: 'none' }} width={1920} height={1080}>
      {dim ? <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray="16 14" opacity={p} />
        : <path d={d} pathLength={1} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" style={{ strokeDasharray: 1, strokeDashoffset: 1 - p }} />}
      {p > 0.9 && !dim && <path d={head} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start + dur * 0.9, 4)} />}
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string }> = ({ x, y, start, end = INF, size = 64, color = ERR }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: fade(f, start, end), transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 100 100"><path d="M18 18 L82 82 M82 18 L18 82" stroke={color} strokeWidth={16} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${color})` }} /></svg>
  );
};
const mid = (p: Pt, q: Pt, k = 0.5): Pt => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const RA: Pt = [NA[0] + 112, NA[1]], RB: Pt = [NB[0] + 112, NB[1]];
const toD1: Pt = [ND1[0] - R_D - 10, ND1[1]], toD1b: Pt = [ND1[0] - R_D * 0.8, ND1[1] + R_D * 0.6];
const toD2: Pt = [ND2[0] - R_D - 10, ND2[1]], toD2a: Pt = [ND2[0] - R_D * 0.8, ND2[1] - R_D * 0.6];
const fromD1: Pt = [ND1[0] + R_D + 4, ND1[1] + 6], fromD2: Pt = [ND2[0] + R_D + 4, ND2[1] - 6];
const toF1: Pt = [NF[0] - R_F * 0.9, NF[1] - R_F * 0.45], toF2: Pt = [NF[0] - R_F * 0.9, NF[1] + R_F * 0.45];

/** Inputs, the two first-layer deciders and the arrows between them (shared by layer2 / check). */
const NetBase: React.FC<{ start: number }> = ({ start }) => (
  <>
    <InPill p={NA} text={t.across} start={start} />
    <InPill p={NB} text={t.up} start={start + 3} />
    <Node p={ND1} r={R_D} color={C.primary} text="≥ 3" name={t.d1} start={start + 6} />
    <Node p={ND2} r={R_D} color={C.primary} text="≥ 5" name={t.d2} start={start + 9} below />
    <Edge from={RA} to={toD1} start={start + 12} color={C.blue} />
    <Edge from={RB} to={toD2} start={start + 14} color={C.blue} />
    <Edge from={RA} to={toD2a} start={start + 16} color={C.blue} />
    <Edge from={RB} to={toD1b} start={start + 18} color={C.blue} />
  </>
);

// ---------- icons ----------
const PencilIcon: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w} viewBox="0 0 100 100"><g transform="rotate(40 50 50)"><rect x={40} y={6} width={20} height={64} rx={4} fill="#ffc247" /><path d="M40 70 H60 L50 92 Z" fill="#f1d3a1" /><path d="M46 84 H54 L50 92 Z" fill="#333" /><rect x={40} y={6} width={20} height={12} rx={4} fill="#ff7a8a" /></g></svg>
);
const MiniNet: React.FC<{ w: number; color?: string }> = ({ w, color = AI.glow }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 100 70" style={{ filter: `drop-shadow(0 0 6px ${color})` }}>
    <g stroke={color} strokeWidth={3} opacity={0.8}><line x1={18} y1={20} x2={52} y2={20} /><line x1={18} y1={20} x2={52} y2={50} /><line x1={18} y1={50} x2={52} y2={20} /><line x1={18} y1={50} x2={52} y2={50} /><line x1={52} y1={20} x2={84} y2={35} /><line x1={52} y1={50} x2={84} y2={35} /></g>
    <g fill="#0b1030" stroke={color} strokeWidth={4}><circle cx={18} cy={20} r={9} /><circle cx={18} cy={50} r={9} /><circle cx={52} cy={20} r={9} /><circle cx={52} cy={50} r={9} /><circle cx={84} cy={35} r={10} /></g>
  </svg>
);
const LinesIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><g stroke={AI.glow} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }}><line x1={12} y1={55} x2={55} y2={12} /><line x1={30} y1={88} x2={88} y2={30} /></g></svg>
);
const StripeIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><polygon points="8,56 56,8 92,44 44,92" fill={RED_C} fillOpacity={0.4} /><g stroke={AI.glow} strokeWidth={6} strokeLinecap="round"><line x1={8} y1={56} x2={56} y2={8} /><line x1={44} y1={92} x2={92} y2={44} /></g></svg>
);
const EarSvg: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M18 88 L30 12 L84 60 Z" fill="none" stroke={AI.glow} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }} /><path d="M34 70 L38 36 L64 60 Z" fill="none" stroke={AI.glow} strokeWidth={5} strokeLinejoin="round" opacity={0.7} /></svg>
);
const TriIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M14 84 L50 14 L88 84 Z" fill="none" stroke={AI.glow} strokeWidth={6} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 6px ${AI.glow})` }} /></svg>
);
const CloudIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100"><path d="M26 56 A18 18 0 0 1 30 22 A22 22 0 0 1 72 26 A16 16 0 0 1 76 56 Z" fill={C.violet} /><g stroke={C.blue} strokeWidth={6} strokeLinecap="round"><line x1={32} y1={66} x2={28} y2={82} /><line x1={50} y1={66} x2={46} y2={86} /><line x1={68} y1={66} x2={64} y2={82} /></g></svg>
);
const DialSvg: React.FC<{ size: number; angle?: number }> = ({ size, angle = -40 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 6px ${C.violet}99)` }}>
    <circle cx={50} cy={50} r={44} fill="#fff" stroke={C.violet} strokeWidth={7} />
    {range(9).map((i) => { const a = ((-120 + i * 30) * Math.PI) / 180; return <line key={i} x1={50 + 36 * Math.sin(a)} y1={50 - 36 * Math.cos(a)} x2={50 + 42 * Math.sin(a)} y2={50 - 42 * Math.cos(a)} stroke={C.violet} strokeWidth={4} opacity={0.6} />; })}
    <g transform={`rotate(${angle} 50 50)`}><line x1={50} y1={50} x2={50} y2={20} stroke={C.violet} strokeWidth={9} strokeLinecap="round" /><circle cx={50} cy={50} r={8} fill={C.violet} /></g>
  </svg>
);
const FiltTile: React.FC<{ x: number; y: number; cell: number; start: number; end?: number }> = ({ x, y, cell, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const F = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]];
  const col = (v: number) => (v < 0 ? AMB : v > 0 ? AI.glow : 'rgba(255,255,255,0.6)');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: cell * 3, height: cell * 3, boxSizing: 'border-box', border: `5px solid ${AI.glow}`, borderRadius: cell * 0.14, background: 'rgba(14,20,64,0.88)', boxShadow: '0 0 24px rgba(125,249,198,0.6)', opacity: fade(f, start, end), transform: `scale(${0.7 + 0.3 * pop(f, start)})` }}>
      {range(9).map((k) => <div key={k} style={{ position: 'absolute', left: (k % 3) * cell - 1, top: Math.floor(k / 3) * cell - 1, width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell * 0.5, fontWeight: 900, color: col(F[Math.floor(k / 3)][k % 3]) }}>{F[Math.floor(k / 3)][k % 3] < 0 ? '−1' : F[Math.floor(k / 3)][k % 3]}</div>)}
    </div>
  );
};

// ---------- the right-hand card of the light scenes ----------
const SideCard: React.FC<{ x?: number; y?: number; w?: number; h?: number; start?: number; children?: React.ReactNode }> = ({ x = 830, y = 70, w = 1050, h = 760, start = 0, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 40, background: '#fff', boxShadow: '0 10px 40px rgba(30,40,80,0.10)', ...fadeUp(f, start) }}>{children}</div>;
};
/** One line of sums: a dot swatch, then the text. */
const SumRow: React.FC<{ y: number; start: number; end?: number; dot?: string; size?: number; x?: number; children: React.ReactNode }> = ({ y, start, end = INF, dot, size = 64, x = 880, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: C.ink, opacity: fade(f, start, end), transform: `translateX(${(1 - ease(f, start, 12)) * 24}px)` }}>
      {dot && <div style={{ width: 56, height: 56, borderRadius: '50%', background: dot, boxShadow: `0 0 16px ${dot}` }} />}
      <div>{children}</div>
    </div>
  );
};
const G_ = (x: React.ReactNode) => <span style={{ color: '#12a368' }}>{x}</span>;
const R_ = (x: React.ReactNode) => <span style={{ color: '#e04545' }}>{x}</span>;
const B_ = (x: React.ReactNode) => <span style={{ color: '#2f7fe0' }}>{x}</span>;
const M_ = (x: React.ReactNode) => <span style={{ color: C.muted }}>{x}</span>;

// =============== scenes ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = range(3).map((i) => at(scene, i));
  const T1 = L1 + 4, T2 = at(scene, 1, 0.3), T3 = at(scene, 1, 0.62);
  const g = GC;
  const push = 1 + 0.04 * ease(f, 0, 60);
  return (
    <Dark scene={scene} out>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 50%' }}>
        <Plane g={g} panel="bare" ticks={false} titles={false} gridOp={0.25} start={-30} />
        <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={AI.glow} alpha={0.22} start={L2 + 30} />
        <Dots4 g={g} start={-30} pulseReds={L2 + 40} />
        <TryLine g={g} a={1} b={0} c={2} start={T1} dimAt={T1 + 38} />
        <TryLine g={g} a={0} b={1} c={2} start={T2} dimAt={T2 + 38} />
        <TryLine g={g} a={1} b={1} c={3} start={T3} dimAt={L2 - 4} />
        <GLine g={g} a={1} b={1} c={3} color={AI.glow} start={L2 + 2} dur={16} width={11} />
        <GLine g={g} a={1} b={1} c={5} color={AI.glow} start={L2 + 14} dur={16} width={11} />
        <GBadge g={g} x={4.15} y={4.15} ok start={L2 + 46} size={34} dx={0} dy={0} />
      </div>
      <Label x={1560} y={440} start={at(scene, 2, 0.8)} size={120} color={AMB} glow>{t.layers}</Label>
      {f < 0 && L0}
    </Dark>
  );
};

const Hello: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const up = ease(f, at(scene, 1), 16);
  const L1 = at(scene, 1);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 380 - up * 270, textAlign: 'center', transform: `scale(${1 - 0.4 * up})`, transformOrigin: '50% 0', ...fadeUp(f, 2) }}><BrandMark size={150} /></div>
      <DarkCard x={420} y={370} w={500} h={340} start={L1 + 4}><div style={{ position: 'absolute', left: 80, top: 70 }}><MiniNet w={340} /></div></DarkCard>
      <div style={{ position: 'absolute', left: 940, top: 490, fontSize: 90, fontWeight: 900, color: C.ink, opacity: ease(f, L1 + 14, 10) }}>+</div>
      <DarkCard x={1040} y={370} w={460} h={340} start={L1 + 18}><div style={{ position: 'absolute', left: 130, top: 60 }}><PencilIcon w={230} /></div></DarkCard>
      <Label x={1270} y={735} start={L1 + 30} size={70} color={C.ink}>{t.by}</Label>
    </>
  );
};

/** A small "Ep N" tag in the top bar when the narration mentions an earlier episode. */
const EpTag: React.FC<{ n: number; start: number; end?: number }> = ({ n, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: 1380, top: 18, padding: '4px 22px', borderRadius: 999, background: 'rgba(255,196,60,0.95)', color: '#3a2700', fontSize: 38, fontWeight: 900, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{t.ep(n)}</div>;
};

const FILT_X = [430, 780, 1130];
const Recall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0] = [0].map((i) => at(scene, i));
  const q = at(scene, 0, 0.58);
  return (
    <>
      <DarkCard x={330} y={90} w={1260} h={440} start={L0 + 2}>
        {FILT_X.map((x, i) => (
          <div key={i}>
            <FiltTile x={x - 330 + 28} y={44} cell={78} start={L0 + 8 + i * 10} />
            <div style={{ position: 'absolute', left: x - 330 + 10, top: 300, width: 290, textAlign: 'center', fontSize: 52, fontWeight: 900, color: '#fff', opacity: ease(f, L0 + 16 + i * 10, 8) }}>{t.layerN(i + 1)}</div>
          </div>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: FILT_X[i] - 330 + 310, top: 130, opacity: ease(f, L0 + 24 + i * 10, 8) }}><Arrow w={90} /></div>)}
      </DarkCard>
      <Label x={960} y={540} start={q} size={140} color={AMB} glow>?</Label>
      <Label x={960} y={700} start={q + 6} size={90} color={C.violet}>{t.why}</Label>
    </>
  );
};

const DC: Pt = [1420, 330];
const Decider: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4] = range(5).map((i) => at(scene, i));
  const mv = ease(f, L1, 22); // the decider circle moves right and shrinks
  const cx = 960 + (DC[0] - 960) * mv, cy = 360 + (DC[1] - 360) * mv, r = 150 - 50 * mv;
  const g = G1;
  return (
    <>
      <Plane g={g} start={L1 + 2} />
      <Dots4 g={g} start={L1 + 10} />
      <GRing g={g} x={1} y={3} start={L2 + 4} end={L3} color={AMB} />
      <GPath g={g} from={[0, 0]} to={[1, 0]} color={AMB} start={L2 + 8} end={L3 + 20} dur={10} />
      <GPath g={g} from={[1, 0]} to={[1, 3]} color={AMB} start={L2 + 20} end={L3 + 20} dur={18} />
      <div style={{ position: 'absolute', left: cx - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: C.primarySoft, border: `10px solid ${C.primary}`, boxShadow: `0 10px 30px ${C.primary}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56 - 16 * mv, fontWeight: 900, color: C.primary, opacity: ease(f, 2, 12) }}>{t.decider}</div>
      {/* L0: multiply -> add -> big enough? */}
      <Win to={L1 + 4}>
        {[t.multiply, t.add, t.bigEnough].map((w, i) => (
          <Pill key={i} x={400 + i * 400} y={640} start={L0 + 14 + i * 20} color={[C.violet, C.blue, C.amber][i]} size={56}>{w}</Pill>
        ))}
        {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: 660 + i * 400, top: 650, opacity: ease(f, L0 + 24 + i * 20, 8) }}><Arrow w={90} color={C.muted} /></div>)}
      </Win>
      {/* L1+: the inputs */}
      <EpTag n={4} start={L0 + 24} end={L1} />
      <InPill p={[1000, 190]} text={t.across} start={L1 + 12} />
      <InPill p={[1000, 470]} text={t.up} start={L1 + 18} />
      <Edge from={[1112, 190]} to={[DC[0] - r + 8, DC[1] - 38]} start={L1 + 24} color={C.blue} />
      <Edge from={[1112, 470]} to={[DC[0] - r + 8, DC[1] + 38]} start={L1 + 28} color={C.blue} />
      <Label x={1250} y={172} start={L3 + 4} size={58} color={C.violet}>× 1</Label>
      <Label x={1250} y={440} start={at(scene, 3, 0.15)} size={58} color={C.violet}>× 1</Label>
      <Label x={820} y={560} start={L2 + 14} end={L3 + 10} size={52} color={C.ink} center={false}>(1, 3) = {t.one13}</Label>
      <Label x={1420} y={540} start={L3 + 12} size={64} color={C.primary}>{t.score}</Label>
      <Pill x={1100} y={620} start={L4 + 4} color="#12a368" size={58}>{t.rule1}</Pill>
      <Pill x={1100} y={730} start={at(scene, 4, 0.5)} color={C.muted} size={58}>{t.rule0}</Pill>
      {f < 0 && L0}
    </>
  );
};

const ScoreDots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5, L6, L7] = range(8).map((i) => at(scene, i));
  const g = G1;
  // L7: the line slides and tilts, then returns to across + up = 3
  const e7 = scene.frames;
  const q = Math.min(1, Math.max(0, (f - L7) / Math.max(1, e7 - L7)));
  const par = f < L7 ? { a: 1, b: 1, c: 3 } : { a: 1, b: interpolate(q, [0, 0.5, 0.67, 0.83, 1], [1, 1, 2, 0.6, 1]), c: interpolate(q, [0, 0.17, 0.34, 0.5, 1], [3, 4.8, 1.8, 3, 3]) };
  const wob = f >= L7 && q < 0.95;
  const rows = [
    { y: 110, s: L0 + 8, e: L4, dot: BLUE_C, txt: <>{B_('(1, 1)')} 1 + 1 = 2 {M_('< 3 →')} {M_(t.no)}</> },
    { y: 250, s: L1 + 8, e: L4, dot: RED_C, txt: <>{R_('(1, 3)')} 1 + 3 = 4 {G_('≥ 3 →')} {G_(t.yes)}</> },
    { y: 390, s: L2 + 8, e: L4, dot: RED_C, txt: <>{R_('(3, 1)')} 3 + 1 = 4 {G_('≥ 3 →')} {G_(t.yes)}</> },
    { y: 530, s: L3 + 8, e: L4, dot: BLUE_C, txt: <>{B_('(3, 3)')} 3 + 3 = 6 {G_('≥ 3 →')} {G_(t.yes)}</> },
  ];
  return (
    <>
      <Plane g={g} />
      <SideCard start={2} />
      <YesCells g={g} start={L4 + 2} yes={(x, y) => x + y >= 3} end={L7} />
      <GRegion g={g} clips={[[par.a, par.b, par.c]]} color={OK} alpha={0.28} start={L7 - 6} />
      <Dots4 g={g} start={4} />
      {[[1, 1], [1, 3], [3, 1], [3, 3]].map(([x, y], i) => <GRing key={i} g={g} x={x} y={y} start={[L0, L1, L2, L3][i]} end={i < 3 ? [L1, L2, L3][i] : L4} color={AMB} />)}
      <Label x={gX(g, 1) + 56} y={gY(g, 1) + 20} start={L0 + 10} end={L5} size={44} color={SOFT} center={false}>{t.no}</Label>
      {rows.map((r, i) => <SumRow key={i} y={r.y} start={r.s} end={r.e} dot={r.dot} size={60}>{r.txt}</SumRow>)}
      <Win from={L4} to={L6 + 20}>
        <Pill x={1000} y={150} start={L4 + 8} color="#12a368" size={60}>{t.greenYes}</Pill>
        <Pill x={1000} y={270} start={L4 + 14} color="#0b1030" size={60}><span style={{ color: SOFT }}>{t.darkNo}</span></Pill>
      </Win>
      <GLine g={g} a={par.a} b={par.b} c={par.c} start={L5} dur={14} width={11} />
      <Label x={1355} y={420} start={L5 + 8} end={L6 + 20} size={78} color="#12a368">{t.oneLine}</Label>
      <GRing g={g} x={1} y={1} start={L6} end={L7} color={AMB} />
      <GRing g={g} x={3} y={3} start={L6 + 8} end={L7} color={ERR} />
      <GBadge g={g} x={3} y={3} start={L6 + 14} end={L7} />
      <Label x={1355} y={520} start={L6 + 10} end={L7} size={58} color={ERR}>{t.mixed} ✗</Label>
      <Label x={1355} y={620} start={L6 + 20} end={L7} size={52} color={C.muted}>(1, 1): {t.alone}</Label>
      <Win from={L7}>
        <Pill x={1000} y={180} start={L7 + 6} color={C.violet} size={66}><span style={{ display: 'inline-block', transform: wob ? `rotate(${3 * Math.sin(f / 3)}deg)` : undefined }}>{t.weights}</span></Pill>
        <Pill x={1000} y={330} start={L7 + 12} color={C.amber} size={66}><span style={{ display: 'inline-block', transform: wob ? `rotate(${-3 * Math.sin(f / 3.5)}deg)` : undefined }}>{t.target}</span></Pill>
        <Label x={1355} y={520} start={L7 + 20} size={70} color="#12a368">{t.oneLine}</Label>
      </Win>
    </>
  );
};

const MID = (g: G): Pt => [gX(g, 2), gY(g, 2)];
const WhyNot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5, L6, L7, L8] = range(9).map((i) => at(scene, i));
  const g = G1;
  // the rotating test line pivots on the middle point, so it always crosses the blue path exactly once
  const ang = 35 + 110 * ease(f, L3 + 14, 50);
  const rad = (ang * Math.PI) / 180;
  const ta = Math.sin(rad), tb = -Math.cos(rad), tc = ta * 2 + tb * 2;
  const testOn = f >= L3 && f < L4 + 6;
  return (
    <Dark scene={scene} inn out>
      <Plane g={g} panel="bare" />
      <GRegion g={g} clips={[[1, -1, -1.6]]} color={BLUE_C} alpha={0.18} start={L4} end={L6} />
      <GLine g={g} a={-1} b={1} c={1.6} color={RED_C} start={L4} end={L6} dur={12} width={9} />
      <GPath g={g} from={[1, 1]} to={[3, 3]} color={BLUE_C} start={L1 + 4} dur={20} />
      {testOn && <GLine g={g} a={ta} b={tb} c={tc} color={RED_C} start={L3} end={L4 + 6} dur={12} width={9} />}
      <GPath g={g} from={[1, 3]} to={[3, 1]} color={RED_C} start={L6 + 4} dur={20} />
      <Dots4 g={g} start={2} />
      <GRing g={g} x={2} y={2} start={L2 + 4} color="#fff" r={36} width={6} end={L5} />
      <GRing g={g} x={2} y={2} start={L5 + 4} color={BLUE_C} r={36} width={8} end={L7} />
      <GRing g={g} x={2} y={2} start={L7 + 4} color={RED_C} r={46} width={8} />
      <Label x={gX(g, 2) + 70} y={gY(g, 2) - 26} start={L2 + 8} size={44} color="#fff" center={false}>(2, 2)</Label>
      <Label x={1355} y={170} start={L0 + 6} end={L1 + 20} size={80} color={AMB} glow>{t.anyLine}</Label>
      <Label x={1355} y={300} start={L2 + 10} size={64} color="#fff">(2, 2) = {t.middle}</Label>
      <Label x={1355} y={430} start={L3 + 6} end={L4} size={60} color={RED_C}>{t.cross1}</Label>
      <Label x={1355} y={430} start={L5 + 6} end={L7} size={66} color={BLUE_C} glow>{t.blueSide}</Label>
      <Label x={1355} y={430} start={L7 + 6} size={66} color={RED_C} glow>{t.redSide}</Label>
      <Label x={1355} y={560} start={L7 + 14} end={L8} size={150} color={AMB} glow>{t.impossible}</Label>
      <Win from={L8}>
        <SideCard x={830} y={580} w={1000} h={200} start={L8 + 4}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.2 }}>
            <div style={{ color: ERR }}>{t.noLine[0]}</div><div>{t.noLine[1]}</div>
          </div>
        </SideCard>
      </Win>
      {f < 0 && MID(g)}
    </Dark>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  const g = G1;
  return (
    <Dark scene={scene} inn>
      <Plane g={g} panel="bare" />
      <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={OK} alpha={0.26} start={L4 + 4} />
      <GLine g={g} a={1} b={1} c={3} start={L0 + 4} dur={14} width={11} />
      <GLine g={g} a={1} b={1} c={5} start={L2 + 4} dur={16} width={11} />
      <Dots4 g={g} start={2} pulseReds={L5 + 10} />
      <GRing g={g} x={3} y={3} start={L3 + 4} end={L4} color={AMB} />
      <Label x={1355} y={140} start={L0 + 6} size={64} color={AI.glow} glow>{t.d1Label}</Label>
      <Label x={1355} y={260} start={L1 + 8} size={64} color={AMB} glow>{t.d2Label}</Label>
      <Label x={1355} y={420} start={L3 + 8} end={L4} size={96} color={AMB} glow>6 ≥ 5</Label>
      <Label x={1355} y={420} start={L4 + 8} size={130} color={AI.glow} glow>{t.stripe}</Label>
      <Label x={gX(g, 1) - 40} y={gY(g, 1) + 50} start={L5 + 10} size={44} color={BLUE_C} center={false}>{t.below}</Label>
      <Label x={gX(g, 3) - 40} y={gY(g, 3) - 100} start={L5 + 18} size={44} color={BLUE_C} center={false}>{t.above}</Label>
      <Chime start={at(scene, 4, 0.5)} />
    </Dark>
  );
};

const Layer2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5] = range(6).map((i) => at(scene, i));
  const g = GS;
  const top: [Pt, Pt] = [[1200, 10], [1560, 10]], bot: [Pt, Pt] = [[1200, 880], [1560, 880]];
  return (
    <>
      <Plane g={g} start={0} />
      <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={OK} alpha={0.22} start={2} />
      <GLine g={g} a={1} b={1} c={3} start={2} dur={8} width={8} />
      <GLine g={g} a={1} b={1} c={5} start={2} dur={8} width={8} />
      <Dots4 g={g} start={2} />
      <NetBase start={4} />
      <Node p={NF} r={R_F} color={C.violet} text="≥ 1" name={t.fin} start={L0 + 6} nameDx={70} />
      <Edge from={[960, NA[1] - 50]} to={[NF[0] - 80, NF[1] - 58]} ctrl={top} start={L1 + 4} end={at(scene, 2, 0.3)} dim color={C.muted} />
      <Edge from={[960, NB[1] + 50]} to={[NF[0] - 80, NF[1] + 58]} ctrl={bot} start={L1 + 10} end={at(scene, 2, 0.3)} dim color={C.muted} />
      <Cross x={1359} y={82} start={L1 + 22} end={at(scene, 2, 0.3)} />
      <Cross x={1359} y={790} start={L1 + 26} end={at(scene, 2, 0.3)} />
      <Edge from={fromD1} to={toF1} start={L2 + 4} color={C.primary} />
      <Edge from={fromD2} to={toF2} start={L2 + 10} color={C.primary} />
      <Label x={1590} y={205} start={at(scene, 2, 0.5)} end={L3} size={42} color={C.primary}>{t.yesNo}</Label>
      <Label x={1590} y={625} start={at(scene, 2, 0.5)} end={L3} size={42} color={C.primary}>{t.yesNo}</Label>
      <Label x={1500} y={228} start={L3 + 4} size={64} color={C.violet}>× 1</Label>
      <Label x={1560} y={560} start={at(scene, 3, 0.45)} size={64} color={C.violet}>× (−1)</Label>
      <div style={{ position: 'absolute', left: 1700, top: 540, opacity: ease(f, L4 + 4, 10), transform: `scale(${pop(f, L4 + 4)})` }}><CloudIcon s={110} /></div>
      <Label x={1730} y={670} start={L4 + 12} size={44} color={C.blue}>↓ {t.pulls}</Label>
      <EpTag n={4} start={L4 + 8} end={L5} />
      <Pill x={1130} y={765} start={L5 + 4} color="#e04545" size={40}>{t.ruleRed}</Pill>
      <Pill x={1460} y={765} start={at(scene, 5, 0.5)} color="#2f7fe0" size={40}>{t.ruleBlue}</Pill>
    </>
  );
};

const CHK = [
  { p: [1, 3] as Pt, s: 4, d1: 1, d2: 0, col: 'red' }, { p: [3, 1] as Pt, s: 4, d1: 1, d2: 0, col: 'red' },
  { p: [3, 3] as Pt, s: 6, d1: 1, d2: 1, col: 'blue' }, { p: [1, 1] as Pt, s: 2, d1: 0, d2: 0, col: 'blue' },
];
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5, L6] = range(7).map((i) => at(scene, i));
  const g = GS;
  const calc = (s: number, e: number, y: number, children: React.ReactNode, color = C.ink, size = 56) => <Label x={1180} y={y} start={s} end={e} size={size} color={color}>{children}</Label>;
  const done = f >= L6;
  return (
    <>
      <Plane g={g} />
      <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={RED_C} alpha={0.3} start={L6 + 6} />
      <GRegion g={g} clips={[[-1, -1, -3]]} color={BLUE_C} alpha={0.2} start={L6 + 6} />
      <GRegion g={g} clips={[[1, 1, 5]]} color={BLUE_C} alpha={0.2} start={L6 + 6} />
      <GLine g={g} a={1} b={1} c={3} start={2} dur={8} width={8} />
      <GLine g={g} a={1} b={1} c={5} start={2} dur={8} width={8} />
      <Dots4 g={g} start={2} />
      {CHK.map((c, i) => <GRing key={i} g={g} x={c.p[0]} y={c.p[1]} start={[L0, L3, L4, L5][i]} end={i < 3 ? [L3, L4, L5][i] : L6} color="#fff" />)}
      <GDot g={g} x={1} y={3} color={RED_C} start={L2 + 14} stroke={OK} />
      <GDot g={g} x={3} y={1} color={RED_C} start={L3 + 12} stroke={OK} />
      <GDot g={g} x={3} y={3} color={BLUE_C} start={L4 + 12} stroke={OK} />
      <GDot g={g} x={1} y={1} color={BLUE_C} start={L5 + 12} stroke={OK} />
      <NetBase start={0} />
      <Node p={NF} r={R_F} color={C.violet} text="≥ 1" name={t.fin} start={0} nameDx={70} />
      <Edge from={fromD1} to={toF1} start={2} color={C.primary} />
      <Edge from={fromD2} to={toF2} start={2} color={C.primary} />
      <Label x={1500} y={228} start={2} size={60} color={C.violet}>× 1</Label>
      <Label x={1560} y={560} start={2} size={60} color={C.violet}>× (−1)</Label>
      {/* values on the arrows */}
      {[[at(scene, 0, 0.7), L3, 1, 0], [L3 + 4, L4, 1, 0], [L4 + 6, L5, 1, 1], [L5 + 6, L6, 0, 0]].map(([s0, e0, v1, v2], i) => (
        <div key={i}>
          <Label x={1428} y={150} start={s0} end={e0} size={72} color={v1 ? C.primary : C.muted} glow={!!v1}>{v1}</Label>
          <Label x={1428} y={478} start={i === 0 ? L1 + 6 : s0} end={e0} size={72} color={v2 ? C.primary : C.muted} glow={!!v2}>{v2}</Label>
        </div>
      ))}
      {/* the sums, one dot at a time */}
      {calc(L0 + 6, L1, 770, <>1 + 3 = 4 {M_('→')} {G_('4 ≥ 3 → 1')}</>)}
      {calc(L1 + 6, L2, 770, <>{M_('4 < 5 → 0')}</>)}
      {calc(L2 + 6, L3, 770, <>1 × 1 + 0 × (−1) = 1 {M_('→')} <span style={{ color: '#e04545' }}>{t.redWord}</span></>, C.ink, 52)}
      {calc(L3 + 6, L4, 770, <>3 + 1 = 4 {M_('→ 1, 0 →')} <span style={{ color: '#e04545' }}>1 {M_('→')} {t.redWord}</span></>)}
      {calc(L4 + 6, L5, 770, <>1 − 1 = 0 {M_('→')} <span style={{ color: '#2f7fe0' }}>{t.blueWord}</span></>)}
      {calc(L5 + 6, L6, 770, <>0 + 0 = 0 {M_('→')} <span style={{ color: '#2f7fe0' }}>{t.blueWord}</span></>)}
      {done && <Label x={1180} y={770} start={L6 + 10} size={56} color={C.primary}>{t.lines2}</Label>}
      {CHK.map((c, i) => <GBadge key={i} g={g} x={c.p[0]} y={c.p[1]} ok start={L6 + 14 + i * 4} dx={22} dy={-22} size={18} />)}
      <Chime start={at(scene, 6, 0.1)} />
    </>
  );
};

const Name: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3] = range(4).map((i) => at(scene, i));
  const IN: Pt[] = [[480, 330], [480, 570]], H1: Pt[] = [[960, 330], [960, 570]], F: Pt = [1440, 450];
  const r = 64;
  const e = (from: Pt, to: Pt, s: number, col: string) => <Edge key={`${from}${to}`} from={[from[0] + r + 4, from[1]]} to={[to[0] - r - 6, to[1]]} start={s} color={col} width={7} />;
  const flash = (x0: number, x1: number, y0: number, y1: number, s: number) => f >= s && f < s + 26 && <div style={{ position: 'absolute', left: x0 + (x1 - x0) * ease(f, s, 24) - 14, top: y0 + (y1 - y0) * ease(f, s, 24) - 14, width: 28, height: 28, borderRadius: '50%', background: AMB, boxShadow: `0 0 20px ${AMB}` }} />;
  return (
    <>
      <Label x={960} y={16} start={L0 + 4} size={84} color={C.ink}>{t.netTitle}</Label>
      {IN.map((p, i) => <Node key={i} p={p} r={r} color={C.blue} text="" start={L0 + 8 + i * 4} />)}
      {H1.map((p, i) => <Node key={i} p={p} r={r} color={C.primary} text={['≥ 3', '≥ 5'][i]} fs={46} start={L0 + 14 + i * 4} />)}
      <Node p={F} r={r + 10} color={C.violet} text="≥ 1" fs={52} start={L0 + 22} />
      {IN.flatMap((a, i) => H1.map((b, j) => e(a, b, L0 + 30 + i * 3 + j * 3, C.blue)))}
      {H1.map((a, i) => <Edge key={i} from={[a[0] + r + 4, a[1]]} to={[F[0] - r - 16, F[1] + (i ? 20 : -20)]} start={L0 + 42 + i * 3} color={C.primary} width={7} />)}
      <Label x={IN[0][0]} y={IN[0][1] - r - 54} start={L0 + 12} size={42} color={C.blue}>{t.across}</Label>
      <Label x={IN[1][0]} y={IN[1][1] + r + 10} start={L0 + 14} size={42} color={C.blue}>{t.up}</Label>
      {/* layer brackets */}
      {[[H1[0][0], t.layerN(1), C.primary], [F[0], t.layerN(2), C.violet]].map(([x, w, col], i) => (
        <div key={i} style={{ position: 'absolute', left: (x as number) - 130, top: 215, width: 260, height: 470, borderRadius: 40, border: `6px dashed ${col as string}`, opacity: ease(f, L1 + 6 + i * 14, 10) }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: -78, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col as string, whiteSpace: 'nowrap' }}>{w as string}</div>
        </div>
      ))}
      {/* signals flow from layer to layer */}
      {[L2 + 4, L2 + 24].map((s, k) => <div key={k}>{flash(IN[0][0], H1[0][0], IN[0][1], H1[0][1] + 60 * k, s)}{flash(IN[1][0], H1[1][0], IN[1][1], H1[1][1] - 60 * k, s + 6)}{flash(H1[0][0], F[0], H1[0][1], F[1], s + 50)}{flash(H1[1][0], F[0], H1[1][1], F[1], s + 56)}</div>)}
      <DarkCard x={H1[0][0] - 130} y={715} w={260} h={110} start={L3 + 4}><div style={{ position: 'absolute', left: 80, top: 10 }}><LinesIcon s={100} /></div></DarkCard>
      <DarkCard x={F[0] - 130} y={715} w={260} h={110} start={L3 + 16}><div style={{ position: 'absolute', left: 80, top: 10 }}><StripeIcon s={100} /></div></DarkCard>
    </>
  );
};

// ---- try-its ----
const LinesLayer: React.FC<{ g: G; start?: number }> = ({ g, start = 2 }) => (
  <>
    <GLine g={g} a={1} b={1} c={3} start={start} dur={8} width={9} />
    <GLine g={g} a={1} b={1} c={5} start={start} dur={8} width={9} />
    <Dots4 g={g} start={start} />
  </>
);
/** The "pause" ring without the lib's countdown digits (they read as answers). */
const PauseRing: React.FC<{ scene: Scene; seconds: number; x: number; y: number }> = ({ scene, seconds, x, y }) => {
  const f = useCurrentFrame();
  const start = scene.frames - seconds * 30;
  const p = Math.max(0, Math.min(1, (f - start) / (seconds * 30)));
  const R = 170, circ = 2 * Math.PI * R;
  return (
    <div style={{ position: 'absolute', left: x - 230, top: y - 260, width: 460, textAlign: 'center', ...fadeUp(f, 0) }}>
      <div style={{ fontSize: 64, fontWeight: 900, marginBottom: 20 }}>{t.countdown ?? <>Pause &amp; try it<span style={{ color: C.primary }}>!</span></>}</div>
      <svg width={460} height={420} viewBox="-230 -210 460 420">
        <circle r={R} fill={C.card} stroke={C.line} strokeWidth={22} />
        <circle r={R} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={circ * p} transform="rotate(-90)" opacity={ease(f, start - 10, 10)} />
        <rect x={-52} y={-62} width={34} height={124} rx={8} fill={C.ink} opacity={0.85} />
        <rect x={18} y={-62} width={34} height={124} rx={8} fill={C.ink} opacity={0.85} />
      </svg>
      {range(seconds).map((i) => (
        <Sequence key={i} from={start + i * 30} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
    </div>
  );
};

const TryCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; p: Pt; q: string }> = ({ scene, p, q }) => {
  const f = useCurrentFrame();
  const g = G1;
  return (
    <>
      <Plane g={g} />
      <Dots4 g={g} start={2} />
      <GDot g={g} x={p[0]} y={p[1]} color="#ffffff" start={10} stroke={AMB} />
      <Label x={p[0] >= 4 ? gX(g, p[0]) - 190 : gX(g, p[0]) + 50} y={p[0] >= 4 ? gY(g, p[1]) - 92 : gY(g, p[1]) + 18} start={14} size={48} color="#fff" center={false}><span style={{ color: AMB }}>?</span> ({p[0]}, {p[1]})</Label>
      <SideCard start={4} />
      <Label x={1355} y={110} start={at(scene, 0, 0.7)} size={80} color={C.ink}>{q}</Label>
      <Pill x={1010} y={225} start={at(scene, 0, 0.8)} color="#12a368" size={50}>{'≥ 3'}</Pill>
      <Pill x={1250} y={225} start={at(scene, 0, 0.9)} color="#e08a00" size={50}>{'≥ 5'}</Pill>
      <PauseRing scene={scene} seconds={5} x={1355} y={575} />
      {f < 0 && null}
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <TryCard scene={scene} p={[2, 2]} q={t.redOrBlue} />;
const Try2: SceneComponent = ({ scene }) => <TryCard scene={scene} p={[4, 2]} q={t.finalColor} />;

const Try1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3] = range(4).map((i) => at(scene, i));
  const g = G1;
  const col = f >= L2 + 20 ? RED_C : '#ffffff';
  return (
    <>
      <Plane g={g} />
      <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={RED_C} alpha={0.3} start={L3 + 4} />
      <GLine g={g} a={1} b={1} c={3} start={L0 + 4} dur={10} width={9} />
      <GLine g={g} a={1} b={1} c={5} start={L1 + 4} dur={10} width={9} />
      <Dots4 g={g} start={0} />
      <GDot g={g} x={2} y={2} color={col} start={0} stroke={f >= L2 + 20 ? '#fff' : AMB} pulse={L2 + 20} />
      <SideCard start={0} />
      <SumRow y={110} start={L0 + 6} size={72}>2 + 2 = 4</SumRow>
      <SumRow y={230} start={at(scene, 0, 0.55)} size={72}>{G_('4 ≥ 3 → 1')}</SumRow>
      <SumRow y={350} start={L1 + 6} size={72}>{M_('4 < 5 → 0')}</SumRow>
      <SumRow y={500} start={L2 + 6} size={72}>1 − 0 = 1 ≥ 1 → <span style={{ color: '#e04545' }}>&nbsp;{t.redWord}</span></SumRow>
      <Chime start={at(scene, 2, 0.85)} />
    </>
  );
};

const Try2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2] = range(3).map((i) => at(scene, i));
  const g = G1;
  const col = f >= L1 + 24 ? BLUE_C : '#ffffff';
  return (
    <>
      <Plane g={g} />
      <GLine g={g} a={1} b={1} c={3} start={L0 + 4} dur={10} width={9} />
      <GLine g={g} a={1} b={1} c={5} start={at(scene, 0, 0.7)} dur={10} width={9} />
      <Dots4 g={g} start={0} />
      <GDot g={g} x={4} y={2} color={col} start={0} stroke={f >= L1 + 24 ? '#fff' : AMB} pulse={L1 + 24} />
      <SideCard start={0} />
      <SumRow y={100} start={L0 + 6} size={68}>4 + 2 = 6</SumRow>
      <SumRow y={210} start={at(scene, 0, 0.45)} size={68}>{G_('6 ≥ 3 → 1')}</SumRow>
      <SumRow y={320} start={at(scene, 0, 0.7)} size={68}>{G_('6 ≥ 5 → 1')}</SumRow>
      <SumRow y={450} start={L1 + 6} size={68}>1 − 1 = 0 {M_('< 1 →')} <span style={{ color: '#2f7fe0' }}>&nbsp;{t.blueWord}</span></SumRow>
      <Pill x={1000} y={620} start={L2 + 6} color={ERR} soft size={50}><div style={{ lineHeight: 1.15 }}><div>{t.trap[0]}</div><div style={{ fontSize: 44 }}>{t.trap[1]}</div></div></Pill>
      <Chime start={at(scene, 1, 0.85)} />
    </>
  );
};

// ---- shapes ----
const TRI: Pt[] = [[1, 1], [3, 1], [1, 3]];
const Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4] = range(5).map((i) => at(scene, i));
  const g = G1;
  const seg = (k: number) => {
    const th = (k / 12) * Math.PI * 2;
    const R = 1.5, h = R * Math.tan(Math.PI / 12);
    const cx = 2 + R * Math.cos(th), cy = 2 + R * Math.sin(th);
    return [[cx - h * -Math.sin(th), cy - h * Math.cos(th)], [cx + h * -Math.sin(th), cy + h * Math.cos(th)]] as [Pt, Pt];
  };
  const m = ease(f, at(scene, 3, 0.3), 24); // two triangles move together into a diamond
  const tri = (dy: number, up: boolean): Pt[] => (up ? [[1, 2 + dy], [3, 2 + dy], [2, 3 + dy]] : [[1, 2 - dy], [3, 2 - dy], [2, 1 - dy]]);
  const blob = ease(f, at(scene, 3, 0.62), 22);
  return (
    <Dark scene={scene} inn>
      <Plane g={g} panel="bare" end={L4} />
      {/* L0: three lines */}
      <GLine g={g} a={1} b={0} c={1} start={L0 + 10} end={L2} dur={12} width={10} />
      <GLine g={g} a={0} b={1} c={1} start={at(scene, 0, 0.4)} end={L2} dur={12} width={10} color={AMB} />
      <GLine g={g} a={-1} b={-1} c={-4} start={at(scene, 0, 0.7)} end={L2} dur={12} width={10} color={BLUE_C} />
      <Label x={1000} y={130} start={L0 + 14} end={L2} size={58} color={AI.glow} glow center={false}>{t.lines[0]}</Label>
      <Label x={1000} y={230} start={at(scene, 0, 0.45)} end={L2} size={58} color={AMB} glow center={false}>{t.lines[1]}</Label>
      <Label x={1000} y={330} start={at(scene, 0, 0.75)} end={L2} size={58} color={BLUE_C} glow center={false}>{t.lines[2]}</Label>
      <GRegion g={g} clips={[[1, 0, 1], [0, 1, 1], [-1, -1, -4]]} color={OK} alpha={0.35} start={L1 + 6} end={L2} />
      <Pill x={1000} y={470} start={L1 + 10} end={L2} color="#12a368" size={54}>{t.allThree}</Pill>
      {/* L2: many short lines trace a round shape */}
      <Svg op={ease(f, L2 + 2, 8) * (1 - ease(f, L3 - 6, 8))}>
        {range(12).map((k) => {
          const [A, B] = seg(k);
          const [x1, y1] = px(g, A), [x2, y2] = px(g, B);
          const s = L2 + 6 + k * 4;
          const p = ease(f, s, 8);
          return <line key={k} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={AI.glow} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.glow})` }} />;
        })}
        <circle cx={gX(g, 2)} cy={gY(g, 2)} r={1.5 * g.u} fill={OK} fillOpacity={0.3 * ease(f, L2 + 6 + 12 * 4, 12)} />
      </Svg>
      {/* L3: small shapes merge into bigger ones */}
      <Svg op={ease(f, L3 + 2, 8) * (1 - ease(f, L4 - 4, 8))}>
        <polygon points={polyPts(g, tri(0.9 * (1 - m), true))} fill={AI.glow} fillOpacity={0.32} stroke={AI.glow} strokeWidth={7} strokeLinejoin="round" />
        <polygon points={polyPts(g, tri(0.9 * (1 - m), false))} fill={AMB} fillOpacity={0.32} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        {f >= at(scene, 3, 0.55) && [[2.3, 3.7, 0.5, 3.0, 3.5], [3.9, 3.0, 0.42, 3.4, 3.2], [3.0, 2.4, 0.46, 3.2, 3.0]].map(([cx, cy, R, tx, ty], i) => (
          <circle key={i} cx={gX(g, cx + (tx - cx) * blob)} cy={gY(g, cy + (ty - cy) * blob)} r={R * g.u * 0.9} fill={BLUE_C} fillOpacity={0.4} stroke={BLUE_C} strokeWidth={5} />
        ))}
      </Svg>
      <EpTag n={9} start={L4 + 4} />
      {/* L4: edges -> shapes -> parts */}
      <Win from={L4} to={INF}>
        <div style={{ position: 'absolute', left: 900, top: 180, width: 960, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {[<LinesIcon key={0} s={170} />, <TriIcon key={1} s={170} />, <EarSvg key={2} s={170} />].map((ic, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, L4 + 8 + i * 16, 8), transform: `scale(${0.8 + 0.2 * pop(f, L4 + 8 + i * 16)})` }}>
              <div style={{ textAlign: 'center' }}>{ic}<div style={{ fontSize: 48, fontWeight: 900, color: '#fff' }}>{t.edgesStage[i]}</div></div>
              {i < 2 && <Arrow w={80} />}
            </div>
          ))}
        </div>
        <Pill x={1240} y={480} start={L4 + 50} color={AMB} fg="#0b1030" size={56}>{t.roughly}</Pill>
      </Win>
    </Dark>
  );
};

// ---- scale ----
const STACK_N = 152;
const COLS = [AI.glow, AMB, '#ff9bd2'];
const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3, L4, L5, L6] = range(7).map((i) => at(scene, i));
  const z = ease(f, L1 + 4, Math.max(20, L2 - L1 - 40)); // the zoom-out
  const n = Math.round(2 + (STACK_N - 2) * z * z);
  const SP = 150;
  const sx = Math.min(1.5, 1500 / (n * SP + 100));
  const pitch = SP * sx;
  const sy = Math.min(1.5, Math.max(sx, 0.85));
  const small = pitch < 28;
  const H = 380 * sy;
  const stackOp = 1 - ease(f, L2 + 6, 14);
  const band = ease(f, L2 + 6, 20) * (1 - ease(f, L3 + 4, 10));
  const cy = 420;
  const d = Math.min(96 * sy, pitch * 0.55);
  const ys = (k: number, j: number) => (k === 0 ? [0.3, 0.7][j] : k === 1 ? 0.5 : 0.1 + 0.2 * j) * H;
  const cnt = (k: number) => (k === 0 ? 2 : k === 1 ? 1 : 5);
  const switchOn = f >= L5 + 40;
  const dial = ease(f, L5 + 36, 24);
  const valley = (u: number): Pt => [1000 + u * 800, 740 - 360 * (2 * u - 1) ** 2];
  const bu = 0.08 + 0.42 * Math.min(1, Math.max(0, (f - L6 - 10) / Math.max(1, scene.frames - L6 - 40)));
  const bp = valley(bu);
  return (
    <Dark scene={scene} inn out>
      <EpTag n={1} start={L1} end={L2} />
      <EpTag n={9} start={L3} end={L4} />
      <EpTag n={6} start={L6} />
      {/* L0..L2: the stack of layers */}
      <div style={{ position: 'absolute', left: 960 - (n * pitch) / 2, top: cy - H / 2, width: n * pitch, height: H, opacity: stackOp * (1 - ease(f, L3, 8)), pointerEvents: 'none' }}>
        {n <= 3 && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={n * pitch} height={H}>
            {n >= 2 && [0, 1].map((j) => <line key={j} x1={pitch / 2} y1={ys(0, j)} x2={pitch * 1.5} y2={ys(1, 0)} stroke={AI.glow} strokeWidth={5} opacity={0.7} />)}
          </svg>
        )}
        {range(n).map((k) => (
          <div key={k} style={{ position: 'absolute', left: k * pitch, top: 0, width: pitch, height: H, opacity: ease(f, L0 + 4 + Math.min(k, 3) * 6, 8) }}>
            {small
              ? <div style={{ position: 'absolute', left: pitch * 0.2, top: H * 0.05, width: pitch * 0.6, height: H * 0.9, borderRadius: pitch, background: COLS[k % 3], opacity: 0.8, boxShadow: `0 0 ${pitch}px ${COLS[k % 3]}` }} />
              : range(cnt(k)).map((j) => <div key={j} style={{ position: 'absolute', left: pitch / 2 - d / 2, top: ys(k, j) - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', border: `${Math.max(2, d * 0.1)}px solid ${COLS[k % 3]}`, background: 'rgba(125,249,198,0.12)', boxShadow: `0 0 ${d * 0.3}px ${COLS[k % 3]}88` }} />)}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 210, top: cy - 70, width: 1500, height: 140, borderRadius: 70, opacity: band, background: `linear-gradient(90deg, ${AI.glow}55, ${AMB}66, #ff9bd2aa, ${AI.glow}55)`, boxShadow: `0 0 70px ${AI.glow}99` }} />
      <Win from={L2 + 4} to={L3 + 6}>
        <div style={{ position: 'absolute', left: 210, top: cy - 70, width: 1500, height: 140, borderRadius: 70, backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 2px, transparent 2px 9px)' }} />
      </Win>
      <Label x={960} y={130} start={L0 + 4} end={L1} size={72} color="#fff" glow>{t.cnt0}</Label>
      <Label x={960} y={110} start={L1 + 6} end={L2} size={96} color="#fff" glow>{t.layersN(n)}</Label>
      <Label x={960} y={110} start={L2 + 6} end={L3} size={96} color={AMB} glow>{t.thousand}</Label>
      <Label x={960} y={690} start={L1 + 30} end={L3} size={52} color={SOFT}>{t.credit}</Label>
      <Label x={960} y={770} start={L2 + 10} end={L3} size={56} color={SOFT}>{t.smallerSet}</Label>
      {/* L3: each layer = a filter tile */}
      <Win from={L3} to={L4}>
        {range(5).map((i) => <FiltTile key={i} x={150 + i * 340} y={300} cell={78} start={L3 + 6 + i * 6} />)}
        <Label x={960} y={120} start={L3 + 8} size={90} color={AI.glow} glow>{t.timesPlus}</Label>
      </Win>
      {/* L4: learned, not drawn by hand */}
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: 480, top: 220, opacity: ease(f, L4 + 4, 10) }}><PencilIcon w={300} /></div>
        <svg style={{ position: 'absolute', left: 460, top: 200, opacity: ease(f, L4 + 14, 8) }} width={340} height={340}><path d="M40 40 L300 300 M300 40 L40 300" stroke={ERR} strokeWidth={24} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${ERR})` }} /></svg>
        <Label x={1280} y={320} start={L4 + 18} size={84} color={AMB} glow>{t.learned}</Label>
      </Win>
      {/* L5: yes/no switch -> dial */}
      <Win from={L5} to={L6}>
        <div style={{ position: 'absolute', left: 540, top: 300, width: 360, height: 150, borderRadius: 75, background: switchOn ? 'rgba(255,255,255,0.12)' : OK, opacity: 1 - dial, display: 'flex', alignItems: 'center', justifyContent: switchOn ? 'flex-start' : 'flex-end', padding: 14, boxSizing: 'border-box' }}>
          <div style={{ width: 120, height: 120, borderRadius: '50%', background: '#fff' }} />
        </div>
        <Label x={720} y={230} start={L5 + 6} end={L5 + 50} size={60} color={AI.glow}>{t.yes} / {t.no}</Label>
        <div style={{ position: 'absolute', left: 1020, top: 220, opacity: dial, transform: `scale(${0.6 + 0.4 * dial})` }}><DialSvg size={380} angle={-40 + 70 * dial} /></div>
        <Label x={1210} y={620} start={L5 + 50} size={110} color={AI.glow} glow>{t.dial}</Label>
      </Win>
      {/* L6: walking downhill */}
      <Win from={L6}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={range(41).map((i) => { const p = valley(i / 40); return `${i ? 'L' : 'M'}${p[0]} ${p[1]}`; }).join(' ')} stroke={AI.glow} strokeWidth={10} fill="none" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.glow})` }} />
          <circle cx={bp[0]} cy={bp[1] - 30} r={30} fill={AMB} stroke="#fff" strokeWidth={4} style={{ filter: `drop-shadow(0 0 12px ${AMB})` }} />
        </svg>
      </Win>
    </Dark>
  );
};

// ---- limit ----
const SWIRL: { p: Pt; red: boolean }[] = range(36).map((k) => {
  const arm = k % 2, i = Math.floor(k / 2), a = 0.5 + i * 0.32 + arm * Math.PI, rr = 0.4 + i * 0.1;
  return { p: [2 + rr * Math.cos(a), 2 + rr * Math.sin(a)] as Pt, red: arm === 0 };
});
const Limit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L0, L1, L2, L3] = range(4).map((i) => at(scene, i));
  const g = G1;
  const BIG = [4, 6, 6, 4];
  return (
    <Dark scene={scene} inn out>
      <Plane g={g} panel="bare" ticks={false} titles={false} />
      {SWIRL.map((d, i) => <GDot key={i} g={g} x={d.p[0]} y={d.p[1]} color={d.red ? RED_C : BLUE_C} r={14} start={4 + i} />)}
      {[[1, -1, 0.1], [1, 1.4, 3.6], [-1, 0.7, -0.6], [0.3, 1, 2.6], [1, 0, 2.2], [1, 2, 4.6], [2, 1, 4.4], [0, 1, 1.4]].map(([a, b, c], i) => <GLine key={i} g={g} a={a} b={b} c={c} start={L0 + 10 + i * 6} dur={10} width={5} op={0.7} color={AI.glow} />)}
      {/* L1 chips */}
      <Win from={L1} to={L2}>
        {t.moreLayers.map((w, i) => (
          <div key={i}>
            <Pill x={900} y={150 + i * 170} start={L1 + 6 + i * 22} color={[C.violet, C.blue, C.amber][i]} size={64}>{w}</Pill>
            {i < 2 && <div style={{ position: 'absolute', left: 940, top: 175 + i * 170 + 100, opacity: ease(f, L1 + 20 + i * 22, 8), transform: 'rotate(90deg)' }}><Arrow w={70} /></div>}
          </div>
        ))}
      </Win>
      {/* L2: a big network, why? */}
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 920, top: 150, display: 'flex', gap: 80, opacity: ease(f, L2 + 4, 10) }}>
          {BIG.map((n, c) => (
            <div key={c} style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: (6 - n) * 36 }}>
              {range(n).map((j) => <div key={j} style={{ width: 56, height: 56, borderRadius: '50%', border: `5px solid ${[AI.glow, AMB, '#ff9bd2', AI.glow][c]}`, background: 'rgba(125,249,198,0.12)', boxShadow: `0 0 14px ${AI.glow}66` }} />)}
            </div>
          ))}
        </div>
        <Pill x={1500} y={90} start={L2 + 14} color="#fff" fg="#0b1030" size={70}>{t.why}</Pill>
      </Win>
      <Win from={L3}>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L3 + 4, 10) }} width={1920} height={1080}>
          <circle cx={1320} cy={420} r={110} fill="rgba(255,255,255,0.08)" stroke="#fff" strokeWidth={14} />
          <line x1={1398} y1={498} x2={1500} y2={600} stroke="#fff" strokeWidth={22} strokeLinecap="round" />
        </svg>
      </Win>
    </Dark>
  );
};

const MathUsed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const FS = 50;
  const rows = [[0, 1], [2, 3], [4]];
  const defs = t.chips.map((txt, i) => ({ t: txt, color: [C.primary, C.violet, C.blue, C.amber, '#e0529c'][i], w: Math.round(txt.length * t.CW + 70), start: [at(scene, 1, 0.1), at(scene, 1, 0.6), at(scene, 1, 0.8), at(scene, 2, 0.1), at(scene, 2, 0.65)][i], gx: 0, gy: 0 }));
  rows.forEach((r, ri) => { let x = 200; r.forEach((i) => { defs[i].gx = x; defs[i].gy = 190 + ri * 150; x += defs[i].w + 30; }); });
  const S = 0.72;
  const rowW = defs.reduce((a, c) => a + c.w * S, 0) + (defs.length - 1) * 20;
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
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{t.grade}</div>
        <BrandMark size={72} />
      </div>
    </>
  );
};

// ---------- the picture shared by the summary, the thumbnails and the cover ----------
/** The puzzle solved: dots, two glowing lines, red stripe. `fail`: the dimmed failed vertical line with its ✗ (thumbnail a / cover). */
export const Solved: React.FC<{ g: G; fail?: boolean; badge?: boolean; dotR?: number; lw?: number }> = ({ g, fail = false, badge = true, dotR: r, lw = 12 }) => (
  <>
    <Plane g={g} panel="none" ticks={false} titles={false} gridOp={0.32} start={-30} />
    <svg style={{ position: 'absolute', left: g.gx - 6, top: g.gy - 6, pointerEvents: 'none' }} width={5 * g.u + 12} height={5 * g.u + 12}><rect x={6} y={6} width={5 * g.u} height={5 * g.u} rx={16} fill="none" stroke="rgba(170,180,255,0.4)" strokeWidth={4} /></svg>
    <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={AI.glow} alpha={0.26} start={-30} dur={1} />
    {fail && <GLine g={g} a={1} b={0} c={2} color={RED_C} start={-30} dur={1} width={lw} op={0.5} glow={false} />}
    {fail && <GBadge g={g} x={2} y={-0.5} start={-30} size={g.u * 0.2} dx={0} dy={0} />}
    <GLine g={g} a={1} b={1} c={3} start={-30} dur={1} width={lw} />
    <GLine g={g} a={1} b={1} c={5} start={-30} dur={1} width={lw} />
    {BLUES.map((p, i) => <GDot key={`b${i}`} g={g} x={p[0]} y={p[1]} color={BLUE_C} r={r} start={-30} />)}
    {REDS.map((p, i) => <GDot key={`r${i}`} g={g} x={p[0]} y={p[1]} color={RED_C} r={r} start={-30} />)}
    {badge && <GBadge g={g} x={4.1} y={4.1} ok start={-30} size={g.u * 0.26} dx={0} dy={0} />}
  </>
);

const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const g: G = { gx: 130, gy: 176, u: 110 };
  return (
    <Dark scene={scene} inn>
      <Plane g={g} panel="bare" ticks={false} titles={false} />
      <GRegion g={g} clips={[[1, 1, 3], [-1, -1, -5]]} color={RED_C} alpha={0.3} start={6} />
      <GLine g={g} a={1} b={1} c={3} start={6} dur={10} width={10} />
      <GLine g={g} a={1} b={1} c={5} start={6} dur={10} width={10} />
      <Dots4 g={g} start={4} />
      <div style={{ position: 'absolute', left: 860, top: 240, width: 960, fontSize: 90, fontWeight: 900, lineHeight: 1.15, ...fadeUp(f, 12) }}>{t.summary}</div>
      <Win from={L1 - 4}>
        <SignOff start={L1 + 4} text={t.signoff} tagline={t.series} />
      </Win>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 730, display: 'flex', justifyContent: 'center', ...fadeUp(f, L1 + 40) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{t.next}</div>
      </div>
    </Dark>
  );
};

// ---------- thumbnails (packaging.md): a = default ----------
const TG: G = { gx: 590, gy: 30, u: 132 }; // thumbnail grid: 660 px square at the right
const ThumbA: React.FC<{ hook?: React.ReactNode[]; size?: number }> = ({ hook = t.hook, size = t.hookSize }) => (
  <>
    <AIThumbFrame hook={hook} hookSize={size} leftWidth={580} chip={false}>{null}</AIThumbFrame>
    <Solved g={TG} fail dotR={46} lw={14} />
  </>
);
const ThumbB: React.FC = () => (
  <>
    <AIThumbFrame hook={t.hook} hookSize={t.hookSize} leftWidth={580} chip={false}>{null}</AIThumbFrame>
    <Plane g={TG} panel="none" ticks={false} titles={false} gridOp={0.32} start={-30} />
    <svg style={{ position: 'absolute', left: TG.gx - 6, top: TG.gy - 6, pointerEvents: 'none' }} width={5 * TG.u + 12} height={5 * TG.u + 12}><rect x={6} y={6} width={5 * TG.u} height={5 * TG.u} rx={16} fill="none" stroke="rgba(170,180,255,0.4)" strokeWidth={4} /></svg>
    <GLine g={TG} a={0} b={1} c={2} color={RED_C} start={-30} dur={1} width={9} op={0.35} glow={false} />
    <GBadge g={TG} x={-0.35} y={2} start={-30} size={22} dx={0} dy={0} />
    <GLine g={TG} a={1} b={1} c={3} color={RED_C} start={-30} dur={1} width={9} op={0.35} glow={false} />
    <GBadge g={TG} x={3.35} y={-0.35} start={-30} size={22} dx={0} dy={0} />
    <GLine g={TG} a={1} b={0} c={2} color={RED_C} start={-30} dur={1} width={16} />
    <GBadge g={TG} x={2} y={-0.5} start={-30} size={36} dx={0} dy={0} />
    {BLUES.map((p, i) => <GDot key={`b${i}`} g={TG} x={p[0]} y={p[1]} color={BLUE_C} r={46} start={-30} />)}
    {REDS.map((p, i) => <GDot key={`r${i}`} g={TG} x={p[0]} y={p[1]} color={RED_C} r={46} start={-30} />)}
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}><Pencil x={gX(TG, 2) + 2} y={gY(TG, 4.5) + 14} angle={172} size={700} /></div>
  </>
);
export const Thumb: React.FC = () => {
  const v = (getInputProps() as { v?: string }).v ?? 'a';
  return v === 'b' ? <ThumbB /> : v === 'c' ? <ThumbA hook={t.hookC} size={t.hookCSize} /> : <ThumbA />;
};

/** WeChat Channels 3:4 / 4:3 cover (also Xiaohongshu): the two-line stripe splitting the four dots, hook, series line. No link. */
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => {
  const hook = (size: number, lines: boolean) => (
    <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.5)' }}>
      {lines ? <><div>一条线</div><div><Glow color={AI.amber}>不够</Glow>用</div></> : <>一条线<Glow color={AI.amber}>不够</Glow>用</>}
    </div>
  );
  const line = (size: number) => <div style={{ fontFamily: ZH_FONT, fontSize: size, fontWeight: 800, color: '#c9d2ff' }}>AI里的数学 · 第10期</div>;
  const CG: G = { gx: 115, gy: 100, u: 170 }, CGW: G = { gx: 110, gy: 200, u: 140 };
  if (!wide) {
    return (
      <AIPanel style={{ fontFamily: ZH_FONT }}>
        <Solved g={CG} fail dotR={52} lw={16} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center' }}>{hook(130, false)}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1230, display: 'flex', justifyContent: 'center' }}>{line(52)}</div>
      </AIPanel>
    );
  }
  return (
    <AIPanel style={{ fontFamily: ZH_FONT }}>
      <Solved g={CGW} fail dotR={44} lw={14} />
      <div style={{ position: 'absolute', left: 870, top: 0, bottom: 0, width: 540, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 50 }}>
        {hook(110, true)}
        {line(44)}
      </div>
    </AIPanel>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hello: Hello, recall: Recall, decider: Decider, 'score-dots': ScoreDots, 'why-not': WhyNot, two: Two, layer2: Layer2, check: Check, name: Name,
  try1: Try1, 'try1-answer': Try1Answer, try2: Try2, 'try2-answer': Try2Answer, shapes: Shapes, scale: Scale, limit: Limit, 'math-used': MathUsed, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge={t.series} font={ZH_FONT} /> : null;
