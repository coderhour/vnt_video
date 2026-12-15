import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-square-in-quarter-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.20)';
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const SHADE = '#cfeee0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const cw = (color: string, t: string) => <span style={{ color }}>{t}</span>;
const X = gc('x');
const Y = vc('y');

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: boolean }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, box = false,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const last = parts[parts.length - 1][1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `6px solid ${OK}`, borderRadius: 22, padding: '4px 22px', background: `rgba(33,196,93,${0.12 * ease(f, last, 10)})` } : {}) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; italic?: boolean; bg?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, italic = false, bg = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) scale(${0.85 + 0.15 * pop(f, start)})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color,
      opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), ...(bg ? { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 12px' } : {}) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number; src?: string; vol?: number }> = ({ start, src = CHIME, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);

const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- svg pieces (inside <Sv>) ----------
type P2 = [number, number];
const pts = (...p: P2[]) => p.map((a) => `${a[0]},${a[1]}`).join(' ');

/** A segment that draws itself from a to b, optional arrowhead at its tip. */
const Seg: React.FC<{ a: P2; b: P2; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; arrow?: boolean; op?: number }> = ({
  a, b, start, dur = 18, end = INF, color, w = 10, dash, arrow = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const t: P2 = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const d: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const n: P2 = [-d[1], d[0]];
  return (
    <g opacity={op * (1 - ease(f, end - 7, 7))}>
      <line x1={a[0]} y1={a[1]} x2={t[0]} y2={t[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
      {arrow && p > 0.05 && <polygon points={pts(t, [t[0] - d[0] * 26 + n[0] * 14, t[1] - d[1] * 26 + n[1] * 14], [t[0] - d[0] * 26 - n[0] * 14, t[1] - d[1] * 26 - n[1] * 14])} fill={color} />}
    </g>
  );
};

const Dot: React.FC<{ p: P2; start: number; end?: number; color: string; r?: number; ring?: boolean }> = ({ p, start, end = INF, color, r = 15, ring = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.15, pop(f, start));
  return <circle cx={p[0]} cy={p[1]} r={r * s} fill={ring ? '#fff' : color} stroke={ring ? color : '#fff'} strokeWidth={ring ? 6 : 4} />;
};

const Poly: React.FC<{ p: P2[]; start: number; end?: number; fill?: string; stroke?: string; sw?: number; dash?: string; op?: number }> = ({ p, start, end = INF, fill = 'none', stroke = 'none', sw = 5, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts(...p)} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" opacity={op * ease(f, start, 8) * (1 - ease(f, end - 7, 7))} />;
};

// ---------- figure P (off-scale: stretched 1.2 vertically, a quarter ellipse and a fat diamond) ----------
const SQP: P2[] = [[179, 0], [358, 215], [179, 429], [0, 215]];
const FigP: React.FC<{ ox: number; oy: number; s?: number; label?: string; labelAt?: number; pulseAt?: number; glowShade?: number; glowSq?: number; sqDy?: number; dotsA?: number; dotsB?: number; tagY?: number; qm?: boolean; sqFill?: string }> = ({
  ox, oy, s = 1, label = '10', labelAt = 0, pulseAt = INF, glowShade = 0, glowSq = 0, sqDy = 0, dotsA = INF, dotsB = INF, tagY = 130, qm = false, sqFill,
}) => {
  const f = useCurrentFrame();
  const pt = (x: number, y: number): P2 => [ox + x * s, oy - y * s];
  const sq = SQP.map(([x, y]) => pt(x, y));
  const lp = Math.max(0, Math.min(1, (f - pulseAt) / 24));
  const lscale = 1 + 0.35 * Math.sin(Math.PI * lp);
  const mid = pt(200, 0);
  return (
    <>
      <Sv>
        <path d={`M${ox},${oy} L${ox + 400 * s},${oy} A${400 * s},${480 * s} 0 0 0 ${ox},${oy - 480 * s} Z`} fill={SHADE} />
        {glowShade > 0 && <path d={`M${ox},${oy} L${ox + 400 * s},${oy} A${400 * s},${480 * s} 0 0 0 ${ox},${oy - 480 * s} Z`} fill={GRN} opacity={0.5 * glowShade} />}
        <g transform={`translate(0 ${-sqDy})`}>
          <polygon points={pts(...sq)} fill={sqFill ?? '#fff'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {glowSq > 0 && <polygon points={pts(...sq)} fill={VIO} opacity={0.35 * glowSq} stroke={VIO} strokeWidth={8 * glowSq} strokeLinejoin="round" />}
        </g>
        <path d={`M${ox + 400 * s},${oy} A${400 * s},${480 * s} 0 0 0 ${ox},${oy - 480 * s}`} fill="none" stroke={INK} strokeWidth={6} />
        <line x1={ox} y1={oy} x2={ox + 400 * s} y2={oy} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={ox} y1={oy} x2={ox} y2={oy - 480 * s} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {[pt(179, 0), pt(0, 215)].map((p, i) => <Dot key={`a${i}`} p={p} start={dotsA} color={VIO} r={17} />)}
        {[pt(358, 215), pt(179, 429)].map((p, i) => <Dot key={`b${i}`} p={p} start={dotsB} color={AMB} r={17} />)}
      </Sv>
      <div style={{ position: 'absolute', left: ox - 70, top: oy - 66, fontSize: 48, fontWeight: 800, fontStyle: 'italic', width: 50, textAlign: 'center' }}>O</div>
      <div style={{ position: 'absolute', left: mid[0], top: oy + 6, transform: `translateX(-50%) scale(${lscale})`, fontSize: 56, fontWeight: 900, opacity: ease(f, labelAt, 10), color: lp > 0 && lp < 1 ? VIO : INK }}>{label}</div>
      <div style={{ position: 'absolute', left: 50, top: tagY, fontSize: 48, fontWeight: 700, color: C.muted, opacity: ease(f, 0, 12) }}>not drawn to scale</div>
      {qm && (
        <>
          <div style={{ position: 'absolute', left: pt(179, 215)[0] - 24, top: pt(179, 215)[1] - 40, fontSize: 80, fontWeight: 900, color: VIO }}>?</div>
          <div style={{ position: 'absolute', left: pt(330, 80)[0] - 24, top: pt(330, 80)[1] - 50, fontSize: 80, fontWeight: 900, color: GRN }}>?</div>
        </>
      )}
    </>
  );
};

// ---------- figure S (true scale) ----------
const OX = 520, OY = 830, RS = 420;
const XT = RS / Math.sqrt(5); // 187.8
const geo = (xp: number, yp: number) => ({
  O: [OX, OY] as P2,
  P: [OX + xp, OY] as P2,
  Q: [OX, OY - yp] as P2,
  Rt: [OX + xp + yp, OY - xp] as P2,
  T: [OX + yp, OY - xp - yp] as P2,
  F: [OX + xp + yp, OY] as P2,
  G: [OX, OY - xp - yp] as P2,
  C: [OX + (xp + yp) / 2, OY - (xp + yp) / 2] as P2,
});
const ARC = `M${OX + RS},${OY} A${RS},${RS} 0 0 0 ${OX},${OY - RS}`;
const FigS: React.FC<{ xp?: number; yp?: number; arc?: number; sqFill?: string; shade?: string; glowQ?: number; children?: React.ReactNode; hideO?: boolean }> = ({
  xp = XT, yp = XT, arc = 1, sqFill = '#fff', shade = SHADE, glowQ = 0, children, hideO = false,
}) => {
  const g = geo(xp, yp);
  return (
    <>
      <Sv>
        <path d={`${ARC} L${OX},${OY} Z`} fill={shade} />
        {glowQ > 0 && <path d={`${ARC} L${OX},${OY} Z`} fill={GRN} opacity={0.45 * glowQ} />}
        <polygon points={pts(g.P, g.Rt, g.T, g.Q)} fill={sqFill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={ARC} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="14 12" opacity={(1 - arc) * 0.45} />
        <path d={ARC} fill="none" stroke={INK} strokeWidth={6} opacity={arc} />
        <line x1={OX} y1={OY} x2={OX + RS} y2={OY} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={OX} y1={OY} x2={OX} y2={OY - RS} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <polyline points={pts([OX + 26, OY], [OX + 26, OY - 26], [OX, OY - 26])} fill="none" stroke={INK} strokeWidth={3} />
        {children}
      </Sv>
      {!hideO && <div style={{ position: 'absolute', left: OX - 70, top: OY - 60, fontSize: 48, fontWeight: 800, fontStyle: 'italic', width: 50, textAlign: 'center' }}>O</div>}
    </>
  );
};

/** A letter label (x green, y violet, s ink, anything else ink). */
const Let: React.FC<{ x: number; y: number; start: number; end?: number; l: string; size?: number; bg?: boolean }> = ({ x, y, start, end = INF, l, size = 60, bg = false }) => (
  <Label x={x} y={y} start={start} end={end} size={size} weight={900} italic bg={bg} color={l === 'x' ? GRN : l === 'y' ? VIO : INK}>{l}</Label>
);

// ---------- question card and choices ----------
const CX = 1040, CW = 840;
const CHV = [T`25\pi - 50`, T`25\pi - 40`, T`25\pi - 32`, T`25\pi - 20`, T`100\pi - 40`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; m?: number[] }> = ({ y = 120, m = [] }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: CX, top: y, width: CW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A square sits inside {mk(mm(0), 'a quarter circle with radius 10')}. {mk(mm(1), 'One corner is on each straight edge')} and {mk(mm(2), 'the other two corners are on the arc')}, as shown. What is the {mk(mm(3), 'area of the shaded region')}?
    </div>
  );
};
const Chips: React.FC<{ y: number; start?: number; pulses?: number[]; greenAt?: number; end?: number; slide?: boolean }> = ({ y, start = 0, pulses = [], greenAt = INF, end = INF, slide = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const e = ease(f, start, slide ? 16 : 8);
  return (
    <>
      {CHV.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? 1 + 0.14 * (1 - Math.min(1, pop(f, greenAt))) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: CX + (i % 2) * 430 + (slide ? (1 - e) * 140 : 0), top: y + Math.floor(i / 2) * 86 + (slide ? 0 : (1 - e) * 24), width: 410, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap',
            opacity: e * (1 - ease(f, end - 7, 7)), background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * gp})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={52} color={green ? '#fff' : INK} />
            {green && <span style={{ fontSize: 52 }}>✓</span>}
          </div>
        );
      })}
    </>
  );
};
const CHIP_Y = 546;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 1.3, ox = 520, oy = 750;
  const aA = wf(scene, 0, 'square'), sh = wf(scene, 0, 'shaded');
  const pul = (a: number, b: number) => (f >= a && f <= b ? Math.sin((Math.PI * (f - a)) / (b - a)) : 0);
  const glowSq = pul(aA, aA + 30);
  const glowSh = pul(sh, sh + 46);
  const arrow = (a: P2, b: P2, start: number, color: string) => <Seg a={a} b={b} start={start} dur={14} color={color} w={7} arrow />;
  return (
    <>
      <FigP ox={ox} oy={oy} s={s} glowSq={glowSq} glowShade={glowSh} labelAt={0} />
      <Chip x={1150} y={430} start={aA} color={VIO} soft>the square</Chip>
      <Sv>{arrow([1140, 474], [ox + 358 * s + 18, oy - 215 * s + 12], aA + 6, VIO)}</Sv>
      <Chip x={1150} y={590} start={sh} color={GRN} soft>the shaded part</Chip>
      <Sv>{arrow([1140, 634], [ox + 350 * s, oy - 70 * s], sh + 6, GRN)}</Sv>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const dA = wf(scene, 2, 'each straight'), dB = wf(scene, 2, 'corners', 0, 0, 0);
  const pulses = [wf(scene, 4, 'twenty-five'), wf(scene, 4, 'minus', 0, 0, 1), wf(scene, 4, 'minus', 0, 0, 2), wf(scene, 4, 'minus', 0, 0, 3), wf(scene, 4, 'one hundred')];
  const sh = wf(scene, 3, 'shaded');
  const glowShade = ease(f, sh, 14) * (1 - ease(f, wf(scene, 4, 'twenty-five') - 10, 14));
  return (
    <>
      <FigP ox={520 + 100 * k} oy={750} s={1.3 - 0.3 * k} labelAt={0} pulseAt={wf(scene, 1, 'ten')} dotsA={dA} dotsB={dB} glowShade={glowShade} />
      <QCard m={[wf(scene, 1, 'quarter circle'), wf(scene, 2, 'one corner'), wf(scene, 2, 'the other'), wf(scene, 3, 'area')]} />
      <Chips y={CHIP_Y} start={12} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = wf(scene, 0, 'cut');
  const lift = ease(f, cut, 12) * (1 - ease(f, cut + 26, 12));
  return (
    <>
      <FigP ox={620} oy={750} labelAt={-20} sqDy={70 * lift} tagY={680} />
      <QCard />
      <Chips y={CHIP_Y} start={-20} />
      <EqSplit x={50} y={140} size={64} parts={[[cw(GRN, 'shaded'), wf(scene, 0, 'shaded')], [W('='), wf(scene, 0, 'is')], [cw(GRN, 'quarter circle'), wf(scene, 0, 'quarter')], [W('−'), wf(scene, 0, 'with')], [cw(VIO, 'square'), wf(scene, 0, 'square')]]} />
      <Chip x={50} y={230} start={wf(scene, 1, 'quarter')} color={OK} soft>quarter circle ✓</Chip>
      <Chip x={50} y={330} start={wf(scene, 1, 'square')} color={VIO} soft>square = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <FigP ox={620} oy={750} labelAt={-20} tagY={680} />
    <QCard />
    <Chips y={CHIP_Y} start={-20} />
    <Countdown scene={scene} seconds={5} x={330} y={470} tick={TICK} />
  </>
);

// ---------- sol1-turn ----------
const LX = 237, LY = 140;
const PX = 1060; // right panel
const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(LX, LY);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tri = w(1, 'triangle');
  const pl = (a: number, b: number) => (f >= a && f <= b ? Math.sin((Math.PI * (f - a)) / (b - a)) : 0);
  const c1 = w(2, 'quarter');
  const rot1 = ease(f, c1, 62);
  const snap = w(2, 'perfect');
  const c2 = w(3, 'top');
  const rot2 = ease(f, c2, 26);
  const [cx, cy] = g.C;
  const l4 = at(scene, 3);
  const fade1 = 1 - 0.7 * ease(f, w(3, 'the top'), 10);
  return (
    <>
      <FigS xp={LX} yp={LY} arc={0}>
        {/* triangle O-P-Q */}
        <Poly p={[g.O, g.P, g.Q]} start={tri} fill={VT} stroke={VIO} sw={4} />
        {/* x and y braces */}
        <Dot p={g.P} start={w(0, 'bottom')} color={GRN} />
        <Seg a={g.O} b={g.P} start={w(0, 'is')} dur={26} color={GRN} w={12 + 8 * pl(w(1, 'x'), w(1, 'x') + 20)} />
        <Dot p={g.Q} start={w(0, 'left')} color={VIO} />
        <Seg a={g.O} b={g.Q} start={w(0, 'is', 0, 0, 1)} dur={26} color={VIO} w={12 + 8 * pl(w(1, 'y'), w(1, 'y') + 20)} />
        {/* long side glows */}
        <Seg a={g.Q} b={g.P} start={w(1, 'long')} dur={20} color={AMB} w={14} />
        {/* copy 1: quarter turn under the right corner */}
        {f >= w(2, 'triangle') && (
          <g transform={`rotate(${-90 * rot1} ${cx} ${cy})`} opacity={ease(f, w(2, 'triangle'), 8)}>
            <polygon points={pts(g.O, g.P, g.Q)} fill="rgba(123,97,255,0.34)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {f >= snap && <polyline points={pts([g.F[0] - 28, g.F[1]], [g.F[0] - 28, g.F[1] - 28], [g.F[0], g.F[1] - 28])} fill="none" stroke={INK} strokeWidth={4} />}
        {f >= snap && <polygon points={pts(g.F, g.Rt, g.P)} fill="none" stroke={AMB} strokeWidth={5 + 8 * pl(snap, snap + 14)} strokeLinejoin="round" />}
        {/* copy 2: under the top corner */}
        {f >= c2 && (
          <g transform={`rotate(${90 * rot2} ${cx} ${cy})`} opacity={ease(f, c2, 6)}>
            <polygon points={pts(g.O, g.P, g.Q)} fill="rgba(123,97,255,0.34)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
          </g>
        )}
        {f >= c2 + 26 && <polyline points={pts([g.G[0] + 28, g.G[1]], [g.G[0] + 28, g.G[1] + 28], [g.G[0], g.G[1] + 28])} fill="none" stroke={INK} strokeWidth={4} />}
        {/* walking arrows */}
        <Seg a={[OX, OY - 18]} b={[g.F[0] - 6, OY - 18]} start={w(3, 'x')} dur={40} color={AMB} w={8} arrow op={fade1} />
        <Seg a={[g.F[0] - 22, OY - 18]} b={[g.F[0] - 22, g.Rt[1] + 8]} start={w(3, 'x', 0, 0, 1)} dur={26} color={AMB} w={8} arrow op={fade1} />
        <Dot p={g.Rt} start={w(3, 'up')} color={AMB} />
        <Seg a={[OX, OY - 56]} b={[g.T[0] - 6, OY - 56]} start={w(3, 'y across', 0, 0, 1)} dur={30} color={C.blue} w={8} arrow />
        <Seg a={[g.T[0] + 22, OY - 56]} b={[g.T[0] + 22, g.T[1] + 10]} start={w(3, 'plus', 0, 0, 1)} dur={26} color={C.blue} w={8} arrow />
        <Dot p={g.T} start={w(3, 'up', 0, 0, 1)} color={C.blue} />
      </FigS>
      <Let x={(g.O[0] + g.P[0]) / 2} y={OY - 84} start={w(0, 'x')} l="x" />
      <Let x={OX - 40} y={OY - LY / 2 - 70} start={w(0, 'y')} l="y" />
      <Label x={PX + 20} y={170} center={false} start={w(1, 'one side')} end={at(scene, 2)} color={VIO} size={48}>long side = square's side</Label>
      {/* copy labels */}
      <Let x={(g.P[0] + g.F[0]) / 2 + 6} y={OY - 70} start={snap + 8} l="y" />
      <Let x={g.F[0] + 34} y={(g.F[1] + g.Rt[1]) / 2 - 36} start={snap + 8} l="x" />
      <Let x={g.G[0] - 34} y={(g.G[1] + g.Q[1]) / 2 - 36} start={c2 + 28} l="x" />
      <Let x={(g.G[0] + g.T[0]) / 2} y={g.G[1] + 10} start={c2 + 28} l="y" />
      {/* right panel */}
      <Label x={PX + 20} y={290} center={false} start={w(3, 'right')} color={C.muted}>Right corner</Label>
      <EqSplit x={PX + 20} y={350} parts={[[T`(${X} + ${Y})\ \text{across}`, w(3, 'x')], [T`,\ ${X}\ \text{up}`, w(3, 'x', 0, 0, 1)]]} />
      <Label x={PX + 20} y={500} center={false} start={w(3, 'the top')} color={C.muted}>Top corner</Label>
      <EqSplit x={PX + 20} y={560} parts={[[T`${Y}\ \text{across}`, w(3, 'y across', 0, 0, 1)], [T`,\ (${X} + ${Y})\ \text{up}`, w(3, 'plus', 0, 0, 1)]]} />
      <Chime start={snap} src={TICK} vol={0.4} />
      <Chime start={c2 + 24} src={TICK} vol={0.3} />
      <div style={{ display: 'none' }}>{l4}</div>
    </>
  );
};

// ---------- sol1-equal ----------
const SolEqual: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const m0 = w(1, 'equals');
  const m = ease(f, m0, 56);
  const xp = LX + (XT - LX) * m, yp = LY + (XT - LY) * m;
  const g = geo(xp, yp);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const yL = m > 0.5 ? 'x' : 'y';
  const dir = (p: P2): P2 => { const d = Math.hypot(p[0] - OX, OY - p[1]); return [OX + ((p[0] - OX) / d) * RS, OY + ((p[1] - OY) / d) * RS]; };
  const aRt = dir(g.Rt), aT = dir(g.T);
  const ten = w(0, 'ten');
  const rad1 = (p: P2): P2 => [(OX + p[0]) / 2 + 0, (OY + p[1]) / 2 + 0];
  // L2 schematic triangles (right panel): both have hypotenuse 10 and long leg x + y
  const bx = 1100, by = 610, lw = 300, sh = 150;
  const hl = ease(f, w(1, 'short legs'), 10) * (1 - ease(f, w(1, 'x equals y', 0, 20) , 10));
  const tri = (x0: number, tcol: string) => (
    <>
      <polygon points={pts([x0, by], [x0 + lw, by], [x0 + lw, by - sh])} fill={GT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <line x1={x0} y1={by + 14} x2={x0 + lw} y2={by + 14} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
      <line x1={x0 + lw + 10} y1={by} x2={x0 + lw + 10} y2={by - sh} stroke={tcol} strokeWidth={9 + 8 * hl} strokeLinecap="round" />
      <polyline points={pts([x0 + lw - 26, by], [x0 + lw - 26, by - 26], [x0 + lw, by - 26])} fill="none" stroke={INK} strokeWidth={3} />
    </>
  );
  return (
    <>
      <FigS xp={xp} yp={yp} arc={ease(f, 0, 14)}>
        <Poly p={[g.O, g.P, g.Q]} start={0} fill={VT} stroke={VIO} sw={3} />
        <Poly p={[g.F, g.Rt, g.P]} start={0} fill={VT} stroke={VIO} sw={3} />
        <Poly p={[g.G, g.T, g.Q]} start={0} fill={VT} stroke={VIO} sw={3} />
        <Seg a={g.O} b={g.P} start={-40} dur={1} color={GRN} w={12} />
        <Seg a={g.O} b={g.Q} start={-40} dur={1} color={m > 0.5 ? GRN : VIO} w={12} />

        <Seg a={g.O} b={aT} start={ten - 18} dur={20} end={L3} color={RED} w={6} dash="12 10" />
        {/* L3: right triangle with 2x across, x up */}
        <Poly p={[g.O, g.F, g.Rt]} start={L3} fill="rgba(12,194,129,0.16)" stroke={GRN} sw={5} />
        <Dot p={g.Rt} start={L3} color={GRN} />
        <Seg a={g.O} b={aRt} start={ten - 24} dur={20} color={RED} w={6} dash="12 10" />
        <Dot p={g.T} start={w(1, 'equals', 0, 50)} color={GRN} />
      </FigS>
      {/* x / y labels on the figure (y turns into a green x) */}
      <Let x={(g.O[0] + g.P[0]) / 2} y={OY - 84} start={-40} end={L3} l="x" />
      <Let x={OX - 40} y={OY - yp / 2 - 70} start={-40} end={L3} l={yL} />
      <Let x={(g.P[0] + g.F[0]) / 2 + 6} y={OY - 70} start={-40} l={yL} end={L3} />
      <Let x={g.F[0] - 40} y={(g.F[1] + g.Rt[1]) / 2 - 36} start={-40} l="x" end={L3} />
      <Let x={g.G[0] - 34} y={(g.G[1] + g.Q[1]) / 2 - 36} start={-40} l="x" end={L3} />
      <Let x={(g.G[0] + g.T[0]) / 2} y={g.G[1] + 10} start={-40} l={yL} end={L3} />
      {/* L1: radii */}
      <Label x={OX + 0.74 * (aRt[0] - OX) - 6} y={OY + 0.74 * (aRt[1] - OY) - 74} start={ten} bg size={56} color={RED} weight={900}>10</Label>
      <Label x={OX + 0.7 * (aT[0] - OX) - 56} y={OY + 0.7 * (aT[1] - OY) - 30} start={ten + 6} end={L3} bg size={56} color={RED} weight={900}>10</Label>
      <Chip x={PX + 20} y={300} start={w(0, 'both')} end={L2} color={RED} soft>on the arc = 10 from O</Chip>
      {/* L2: the two triangles side by side */}
      <Win from={L2} to={L3}>
        <Sv>
          {tri(bx, GRN)}
          {tri(bx + 400, m > 0.5 ? GRN : VIO)}
        </Sv>
        <Label x={bx + lw / 2} y={by + 24} start={w(1, 'x plus')} size={48} color={AMB} weight={900}>x + y</Label>
        <Label x={bx + 400 + lw / 2} y={by + 24} start={w(1, 'x plus', 0, 0)} size={48} color={AMB} weight={900}>x + y</Label>
        <Label x={bx + lw / 2 - 40} y={by - sh / 2 - 96} start={w(0, 'ten', 0, 0)} size={56} color={RED} weight={900}>10</Label>
        <Label x={bx + 400 + lw / 2 - 40} y={by - sh / 2 - 96} start={w(0, 'ten', 0, 0)} size={56} color={RED} weight={900}>10</Label>
        <Let x={bx + lw + 44} y={by - sh / 2 - 36} start={w(1, 'short legs')} l="x" />
        <Let x={bx + 400 + lw + 44} y={by - sh / 2 - 36} start={w(1, 'short legs')} l={yL} />
        <EqSplit x={1440} y={720} center size={84} parts={[[X + ' = ' + Y, w(1, 'x equals y')]]} />
      </Win>
      {/* L3: 2x across, x up, radius 10 */}
      <Label x={(g.O[0] + g.F[0]) / 2} y={OY - 66} start={w(2, 'two')} bg size={60} weight={900} color={GRN}>2x</Label>
      <Let x={g.F[0] - 40} y={(g.F[1] + g.Rt[1]) / 2 - 36} start={w(2, 'x', 0, 0, 0) + 40} l="x" />
      <Chip x={PX + 20} y={300} start={w(2, 'ten')} color={RED} soft>radius = 10</Chip>
    </>
  );
};

// ---------- sol1-pyth ----------
const SolPyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(XT, XT);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const sqf = ease(f, w(3, 'forty'), 14);
  return (
    <>
      <FigS sqFill={`rgba(33,196,93,${0.35 * sqf})`}>
        <Poly p={[g.O, g.F, g.Rt]} start={0} end={L3} fill="rgba(12,194,129,0.16)" stroke={GRN} sw={5} />
        <Seg a={g.O} b={g.Rt} start={-30} dur={1} end={L3} color={RED} w={6} dash="12 10" />
        <Poly p={[g.O, g.P, g.Q]} start={w(2, 'legs', 0, -30)} fill="rgba(123,97,255,0.22)" stroke={VIO} sw={5} />
        <Seg a={g.Q} b={g.P} start={w(2, 'side')} dur={14} color={AMB} w={14} />
      </FigS>
      {/* L1 labels */}
      <Label x={(g.O[0] + g.F[0]) / 2} y={OY - 66} start={-30} end={L3} bg size={60} weight={900} color={GRN}>2x</Label>
      <Let x={g.F[0] + 38} y={(g.F[1] + g.Rt[1]) / 2 - 36} start={-30} end={L3} l="x" />
      <Label x={OX + 0.74 * (g.Rt[0] - OX) - 6} y={OY + 0.74 * (g.Rt[1] - OY) - 74} start={-30} end={L3} bg size={56} weight={900} color={RED}>10</Label>
      {/* L3 labels */}
      <Let x={(g.O[0] + g.P[0]) / 2} y={OY - 84} start={w(2, 'x')} l="x" />
      <Let x={OX - 40} y={(g.O[1] + g.Q[1]) / 2 - 36} start={w(2, 'x', 0, 0, 1)} l="x" />
      <Label x={(g.P[0] + g.Q[0]) / 2 + 30} y={(g.P[1] + g.Q[1]) / 2 - 36} start={w(2, 'side')} bg size={60} weight={900} italic>s</Label>
      {/* rows */}
      <EqSplit x={PX} y={200} end={L3} parts={[[T`(2${X})^2`, w(0, 'two')], [T`+ ${X}^2`, w(0, 'plus')], [T`= 10^2`, w(0, 'equals')]]} />
      <EqSplit x={PX} y={300} end={L3} parts={[[T`4${X}^2`, w(1, 'four')], [T`+ ${X}^2`, w(1, 'plus')], [T`= 5${X}^2`, w(1, 'is')]]} />
      <EqSplit x={PX} y={400} end={L3} parts={[[T`5${X}^2 =`, w(1, "that's")], [T`100`, w(1, 'one hundred')]]} />
      <EqSplit x={PX} y={500} box parts={[[T`${X}^2 =`, w(1, 'so')], [T`20`, w(1, 'twenty')]]} />
      <EqSplit x={PX} y={200} end={INF} parts={[[T`s^2 =`, w(3, 'area')], [T`${X}^2`, w(3, 'x')], [T`+ ${X}^2`, w(3, 'plus')]]} />
      <EqSplit x={PX} y={300} parts={[[T`s^2 =`, w(3, 'twenty')], [T`20`, w(3, 'twenty')], [T`+ 20`, w(3, 'twenty', 0, 0, 1)]]} />
      <EqSplit x={PX} y={640} parts={[[T`\text{square} =`, w(3, 'forty', 0, -6)], [T`40`, w(3, 'forty')]]} lastColor={OK} size={72} />
      <Label x={(g.P[0] + g.Rt[0]) / 2 - 80} y={(g.P[1] + g.T[1]) / 2 - 40} start={w(3, 'forty')} size={72} weight={900} color={OK}>40</Label>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- sol1-answer ----------
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end3 = lineEnd(scene, 2);
  const g = geo(XT, XT);
  const gq = Math.max(ease(f, 0, 12) * (1 - ease(f, L2, 12)), ease(f, w(1, 'shaded'), 10) * (1 - ease(f, w(1, 'minus'), 12)) * 0.8, ease(f, L3, 10) * (1 - ease(f, L4, 14)) * 0.9);
  return (
    <>
      <FigS glowQ={gq} />
      {/* L1 */}
      <EqSplit x={PX} y={190} end={L2} parts={[[W('quarter circle ='), w(0, 'quarter')], [T`\dfrac{1}{4}`, w(0, 'one')], [T`\times \pi`, w(0, 'pi')], [T`\times 10^2`, w(0, 'ten')]]} size={62} />
      <EqSplit x={PX} y={340} end={L2} parts={[[T`= 25\pi`, w(0, 'twenty-five')]]} lastColor={GRN} size={72} />
      {/* L2 */}
      <EqSplit x={PX} y={200} end={L3} parts={[[cw(GRN, 'shaded'), w(1, 'shaded')], [W('='), w(1, 'is')], [cw(GRN, 'quarter circle'), w(1, 'quarter')]]} size={64} />
      <EqSplit x={PX} y={290} end={L3} parts={[[W('−'), w(1, 'minus')], [cw(VIO, 'square'), w(1, 'square')]]} size={64} />
      <Label x={PX + 20} y={380} center={false} start={lineEnd(scene, 1) - 6} end={L3} size={56} weight={900} color={GRN}>25π</Label>
      <Label x={PX + 260} y={380} center={false} start={lineEnd(scene, 1) - 6} end={L3} size={56} weight={900} color={VIO}>40</Label>
      {/* L3 */}
      <EqSplit x={PX} y={190} end={L4} size={110} parts={[[T`25\pi`, w(2, 'twenty-five')], [T`-`, w(2, 'minus')], [T`40`, w(2, 'forty')]]} lastColor={OK} />
      <Chips y={420} start={L3} end={L4} slide greenAt={end3} />
      <Confetti x={1700} y={200} start={end3} seed={7} />
      <Chime start={end3} />
      {/* L4: check */}
      <EqSplit x={PX} y={200} size={72} parts={[[T`25\pi \to`, w(3, 'twenty-five')], [W('just over 78'), w(3, 'seventy-eight')]]} />
      <EqSplit x={PX} y={340} size={72} parts={[[cw(GRN, 'shaded'), w(3, 'so')], [W('→'), w(3, 'so')], [W('just over 38'), w(3, 'thirty-eight')]]} />
      <div style={{ display: 'none' }}>{g.O[0]}{L2}</div>
    </>
  );
};

// ---------- sol2: the grid trick ----------
const CELL = XT;
const BOX = 2 * XT;
const Grid: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 18) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o} stroke="#8a91a0" strokeWidth={2.5}>
      {[0, 1, 2].map((k) => <line key={`v${k}`} x1={OX + k * CELL} y1={OY} x2={OX + k * CELL} y2={OY - BOX} />)}
      {[0, 1, 2].map((k) => <line key={`h${k}`} x1={OX} y1={OY - k * CELL} x2={OX + BOX} y2={OY - k * CELL} />)}
    </g>
  );
};
const cellPoly = (c: number, r: number): P2[] => [[OX + c * CELL, OY - r * CELL], [OX + (c + 1) * CELL, OY - r * CELL], [OX + (c + 1) * CELL, OY - (r + 1) * CELL], [OX + c * CELL, OY - (r + 1) * CELL]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(XT, XT);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const PXS = 1130;
  const BR: P2 = [OX + BOX, OY], TR: P2 = [OX + BOX, OY - BOX], TL: P2 = [OX, OY - BOX];
  const corners: { p: P2[]; d: P2; c: P2 }[] = [
    { p: [g.O, g.P, g.Q], d: [-1, 0], c: [OX + XT / 3, OY - XT / 3] },
    { p: [g.P, BR, g.Rt], d: [1, 0], c: [OX + XT * 1.67, OY - XT / 3] },
    { p: [g.Rt, TR, g.T], d: [1, -1], c: [OX + XT * 1.67, OY - XT * 1.67] },
    { p: [g.T, TL, g.Q], d: [-1, -1], c: [OX + XT / 3, OY - XT * 1.67] },
  ];
  const slideAt = [w(2, 'cut'), w(2, 'four'), w(2, 'corner'), w(2, 'triangles')];
  const tagAt = [w(2, 'half'), w(2, 'half', 0, 7), w(2, 'half', 0, 14), w(2, 'half', 0, 21)];
  const back = ease(f, L4, 14);
  const pulseDot = (s: number) => (f >= s && f <= s + 30 ? 1 + 0.5 * Math.sin((Math.PI * (f - s)) / 30) : 1);
  const lit = [0, 1, 2, 3, 4].map((i) => w(4, 'five', 0, i * 6));
  const extra: P2[] = [[OX + BOX, OY], [OX + BOX + CELL, OY], [OX + BOX + CELL, OY - CELL], [OX + BOX, OY - CELL]];
  return (
    <>
      <FigS sqFill={f >= w(5, 'forty') ? `rgba(33,196,93,${0.3 * ease(f, w(5, 'forty'), 12)})` : '#fff'}>
        <Grid start={w(0, 'draw')} />
        {/* L1: one cell */}
        <Poly p={cellPoly(0, 0)} start={w(0, 'little')} end={L2} fill="none" stroke={GRN} sw={9} />
        {/* L2: 2x2 block */}
        <Poly p={[g.O, BR, TR, TL]} start={w(1, 'two')} fill="none" stroke={GRN} sw={9} />
        {[g.P, g.Rt, g.T, g.Q].map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r={15 * pulseDot(w(1, 'middles') + i * 8) * Math.min(1, pop(f, w(1, 'touch')))} fill={f >= w(1, 'touch') ? AMB : 'none'} stroke="#fff" strokeWidth={4} />
        ))}
        {/* L3: four corner triangles slide out and back */}
        {corners.map((c, i) => {
          const s = ease(f, slideAt[i] + i * 4, 16) * (1 - back);
          return (
            <g key={i} transform={`translate(${c.d[0] * 42 * s} ${c.d[1] * 42 * s})`}>
              <polygon points={pts(...c.p)} fill="rgba(245,159,10,0.38)" stroke={AMB} strokeWidth={4} strokeLinejoin="round" opacity={f >= slideAt[i] && f < L4 + 14 ? ease(f, slideAt[i], 8) * (1 - back) : 0} />
            </g>
          );
        })}
        {/* L4: radius and its triangle */}
        <Poly p={[g.O, g.F, g.Rt]} start={w(3, 'long')} end={L5 + 20} fill="rgba(12,194,129,0.18)" stroke={GRN} sw={6} />
        <Seg a={g.O} b={g.Rt} start={w(3, 'radius')} dur={14} color={RED} w={6} dash="12 10" end={L6} />
        {/* L5: five cells light up */}
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([c, r], i) => <Poly key={i} p={cellPoly(c, r)} start={lit[i]} end={L6} fill="rgba(12,194,129,0.30)" stroke={GRN} sw={3} />)}
        <Poly p={extra} start={lit[4]} end={L6} fill="rgba(123,97,255,0.32)" stroke={VIO} sw={3} dash="10 8" />
      </FigS>
      {/* labels */}
      <Label x={OX + CELL / 2} y={OY - CELL / 2 - 34} start={w(0, 'by')} end={L2} bg size={48} weight={900} color={GRN}>x by x</Label>
      {corners.map((c, i) => {
        const s = ease(f, slideAt[i] + i * 4, 16) * (1 - back);
        const off = c.d[1] === 0 ? (c.d[0] < 0 ? 200 : 170) : 125;
        return <Label key={i} x={c.c[0] + c.d[0] * (42 * s + (off - 42) * Math.min(1, s * 4))} y={c.c[1] + c.d[1] * (42 * s + (off - 42) * Math.min(1, s * 4)) - (c.d[1] === 0 ? 72 : 46)} start={tagAt[i]} end={L4} size={56} weight={900} color="#b36f00" bg><Tex tex={T`\dfrac{1}{2}`} size={56} color="#b36f00" /></Label>;
      })}
      <Label x={OX + 0.8 * BOX} y={OY - 66} start={w(3, 'two')} end={L5} bg size={60} weight={900} color={GRN}>2</Label>
      <Label x={g.F[0] - 40} y={(g.F[1] + g.Rt[1]) / 2 - 34} start={w(3, 'one')} end={L5} size={60} weight={900} color={GRN}>1</Label>
      <Label x={OX + 0.74 * (g.Rt[0] - OX) - 6} y={OY + 0.74 * (g.Rt[1] - OY) - 74} start={w(3, 'radius')} end={L5} bg size={56} weight={900} color={RED}>10</Label>
      <Chip x={PXS} y={150} start={w(0, 'squares')} end={L2} color={GRN} soft>little square = 1 cell</Chip>
      {/* rows */}
      <EqSplit x={PXS} y={200} end={L4} parts={[[T`4\text{ cells}`, w(2, 'four')], [T`- 4 \times \dfrac{1}{2}\text{ cell}`, w(2, 'half')]]} />
      <EqSplit x={PXS} y={390} end={L4} parts={[[T`\text{square} =`, w(2, 'two')], [T`2\text{ cells}`, w(2, 'two')]]} lastColor={GRN} />
      <EqSplit x={PXS} y={230} end={L6} parts={[[T`10^2`, w(4, 'ten')], [T`= 4\text{ cells}`, w(4, 'four')], [T`+ 1\text{ cell}`, w(4, 'one')]]} size={58} />
      <EqSplit x={PXS} y={340} end={L6} parts={[[T`5\text{ cells}`, w(4, 'five')], [T`= 100`, w(4, 'one hundred')]]} />
      <EqSplit x={PXS} y={230} end={L7} parts={[[T`1\text{ cell} =`, w(5, 'one')], [T`20`, w(5, 'twenty')]]} />
      <EqSplit x={PXS} y={340} end={L7} parts={[[T`\text{square} =`, w(5, 'tilted')], [T`2 \times 20`, w(5, 'two')]]} />
      <EqSplit x={PXS} y={450} end={L7} parts={[[T`\text{square} =`, w(5, 'forty', 0, -8)], [T`40`, w(5, 'forty')]]} lastColor={OK} />
      {/* L7 */}
      <Chip x={PXS} y={190} start={w(6, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={PXS} y={310} center={false} w={720} start={w(6, 'whenever')} size={56} weight={900} color={INK}>Tilted square on a grid? Count little squares.</Label>
    </>
  );
};

// ---------- traps ----------
const TX = 1040;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(XT, XT);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const act = f < L1 ? 0 : f < L3 ? 1 : f < L5 ? 2 : 3;
  const tabs: { l: string; v: string; ls: number; vs: number }[] = [
    { l: 'E', v: T`100\pi - 40`, ls: w(0, 'choice'), vs: w(0, 'one hundred') },
    { l: 'D', v: T`25\pi - 20`, ls: w(1, 'choice'), vs: w(1, 'twenty') },
    { l: 'A', v: T`25\pi - 50`, ls: w(3, 'choice'), vs: w(3, 'fifty') },
    { l: 'C', v: T`25\pi - 32`, ls: w(5, 'choice'), vs: w(5, 'thirty-two') },
  ];
  const xs = (x: number): number => OX + x * (RS / 10);
  const gx = (n: number): P2[] => { const u = RS / 10 * n; return [[OX + u, OY], [OX + 2 * u, OY - u], [OX + u, OY - 2 * u], [OX, OY - u]]; };
  const g5 = gx(5), g4 = gx(4);
  const circ = ease(f, w(0, 'whole'), 14) * (1 - ease(f, w(0, 'quarter', 0, 0, 0), 12));
  const ptsC = (p: P2[]) => p;
  return (
    <>
      <FigS>
        {/* E: the whole circle */}
        <path d={`M${OX + RS},${OY} A${RS},${RS} 0 0 0 ${OX - RS},${OY}`} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="16 12" opacity={circ * 0.8} />
        {/* D: little square x by x */}
        <Poly p={[g.O, [OX + XT, OY], [OX + XT, OY - XT], [OX, OY - XT]]} start={w(1, 'x squared')} end={L3} fill="rgba(12,194,129,0.18)" stroke={GRN} sw={5} dash="12 8" />
        <Seg a={g.O} b={g.P} start={w(2, 'x')} dur={14} end={L3} color={GRN} w={16} />
        <Seg a={g.Q} b={g.P} start={w(2, 'side')} dur={16} end={L3} color={INK} w={14} />
        {/* A: the diagonal is a full radius, x = 5 */}
        <Seg a={[xs(5), OY]} b={[xs(5), OY - RS]} start={w(3, 'diagonal')} dur={30} end={L5} color={RED} w={7} dash="14 10" />
        <Poly p={ptsC(g5)} start={w(4, 'right')} end={L5} stroke={RED} sw={6} dash="14 10" />
        <Dot p={g5[1]} start={w(4, 'outside')} end={L5} color={RED} r={20} />
        {/* C: x = 4 */}
        <Poly p={ptsC(g4)} start={w(5, 'that')} fill="none" stroke={AMB} sw={6} dash="14 10" />
        <Dot p={g4[1]} start={w(5, 'eight')} color={AMB} r={20} />
        <Seg a={g.O} b={g4[1]} start={w(6, 'eight')} dur={30} color={AMB} w={6} dash="10 8" />
        <Seg a={[OX + (g4[1][0] - OX) * (RS / Math.hypot(g4[1][0] - OX, OY - g4[1][1])), OY + (g4[1][1] - OY) * (RS / Math.hypot(g4[1][0] - OX, OY - g4[1][1]))]} b={g4[1]} start={w(6, 'misses')} dur={14} color={RED} w={12} />
      </FigS>
      {/* the card and tabs */}
      <Card x={TX} y={120} w={840} h={700} start={0} />
      {tabs.map((t, i) => {
        const x = TX + 30 + (i % 2) * 400, y = 145 + Math.floor(i / 2) * 90;
        const on = act === i;
        const st = f >= t.ls;
        if (!st) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 380, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: on ? RED : '#fff', color: on ? '#fff' : RED, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 24px',
            opacity: (on ? 1 : 0.4) * ease(f, t.ls, 8), transform: `scale(${Math.min(1, pop(f, t.ls))})`, fontSize: 48, fontWeight: 900 }}>
            <span>{t.l}</span>
            <span style={{ opacity: ease(f, t.vs, 8) }}><Tex tex={t.v} size={52} color={on ? '#fff' : RED} /></span>
          </div>
        );
      })}
      {/* E */}
      <EqSplit x={TX + 40} y={350} end={L1} parts={[[T`\pi \times 10^2 = 100\pi`, w(0, 'whole')]]} />
      <Win from={w(0, 'whole')} to={L1}>
        <Sv>
          <path d="M1760,400 L1810,400 A50,50 0 0 0 1760,350 Z" fill={SHADE} />
          <circle cx={1760} cy={400} r={50} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
          <path d="M1810,400 A50,50 0 0 0 1760,350" fill="none" stroke={INK} strokeWidth={5} />
        </Sv>
      </Win>
      <Chip x={TX + 40} y={470} start={w(0, 'whole', 0, 8)} end={L1} color={RED} soft>the whole circle</Chip>
      <Label x={TX + 40} y={590} center={false} start={w(0, 'only')} end={L1} color={GRN} weight={900}>we only have a quarter</Label>
      {/* D */}
      <EqSplit x={TX + 40} y={350} end={L3} parts={[[T`\text{square} =`, w(1, 'took')], [T`${X}^2\ ?`, w(1, 'x squared')]]} />
      <Strike x={TX + 30} y={388} w={400} start={w(2, 'longer')} end={L3} />
      <Chip x={TX + 40} y={480} start={w(2, 'longer')} end={L3} color={RED} soft>side is longer than x</Chip>
      {/* A */}
      <EqSplit x={TX + 40} y={350} end={L5} parts={[[T`\text{diagonal} =`, w(3, 'diagonal')], [T`10`, w(3, 'ten')]]} />
      <EqSplit x={TX + 40} y={440} end={L5} parts={[[T`\text{square} = 10^2 \div 2 = 50`, w(3, 'fifty', 0, 0, 1)]]} />
      <Label x={xs(5) + 36} y={OY - RS - 4} start={w(3, 'ten')} end={L5} bg size={56} color={RED} weight={900}>10?</Label>
      <EqSplit x={TX + 40} y={540} end={L5} parts={[[T`${X} = 5`, w(4, 'five')]]} />
      <Chip x={TX + 40} y={640} start={w(4, 'ten')} end={L5} color={RED} soft>corner: 10 across, 5 up</Chip>
      <Label x={TX + 40} y={730} center={false} start={w(4, 'outside')} end={L5} color={RED} weight={900}>outside the arc!</Label>
      {/* C */}
      <EqSplit x={TX + 40} y={350} parts={[[T`\text{square} = 32`, w(5, 'thirty-two')], [T`\to\ ${X} = 4`, w(5, 'four')]]} />
      <Chip x={TX + 40} y={450} start={w(5, 'eight')} color={AMB} soft>corner: 8 across, 4 up</Chip>
      <EqSplit x={TX + 40} y={570} parts={[[T`8^2`, w(6, 'eight')], [T`+ 4^2`, w(6, 'plus')], [T`= 80`, w(6, 'eighty')], [rc('\\ne 100'), w(6, 'one hundred')]]} />
      <Label x={TX + 40} y={690} center={false} start={w(6, 'misses')} color={RED} weight={900}>the corner misses the arc</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; n20: number }> = ({ y = 300, n20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CX, top: y, width: CW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Same picture, radius <span style={{ opacity: ease(f, n20, 8), fontWeight: 900, color: GRN }}>20</span>. What is the area of the shaded region?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const n20 = wf(scene, 0, 'twenty');
  return (
    <>
      <FigP ox={620} oy={750} label="20" labelAt={n20} />
      <Chip x={CX} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
      <VCard n20={n20} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <FigP ox={620} oy={750} label="20" labelAt={-20} tagY={680} />
    <Chip x={CX} y={150} start={0} color={GRN} size={60}>Your turn!</Chip>
    <VCard n20={-20} />
    <Countdown scene={scene} seconds={5} x={330} y={470} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(XT, XT);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const PXS = 1130;
  const extra: P2[] = [[OX + BOX, OY], [OX + BOX + CELL, OY], [OX + BOX + CELL, OY - CELL], [OX + BOX, OY - CELL]];
  const lit = [0, 1, 2, 3, 4].map((i) => w(0, 'five', 0, i * 6));
  return (
    <>
      <FigS sqFill={f >= w(1, 'one hundred') ? `rgba(33,196,93,${0.3 * ease(f, w(1, 'one hundred'), 12)})` : '#fff'} glowQ={ease(f, L3, 12) * (1 - ease(f, L4, 14)) * 0.8 + ease(f, L4, 10) * 0.5}>
        <Grid start={-30} />
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([c, r], i) => <Poly key={i} p={cellPoly(c, r)} start={lit[i]} end={L2} fill="rgba(12,194,129,0.30)" stroke={GRN} sw={3} />)}
        <Poly p={extra} start={lit[4]} end={L2} fill="rgba(123,97,255,0.32)" stroke={VIO} sw={3} dash="10 8" />
        <Seg a={g.O} b={g.Rt} start={-30} dur={1} color={RED} w={6} dash="12 10" />
      </FigS>
      <Label x={OX + 0.74 * (g.Rt[0] - OX) - 6} y={OY + 0.74 * (g.Rt[1] - OY) - 74} start={-30} bg size={56} weight={900} color={RED}>20</Label>
      {/* L1 */}
      <EqSplit x={PXS} y={200} end={L3} parts={[[T`5\text{ cells}`, w(0, 'five')], [T`= 20^2`, w(0, 'twenty')]]} />
      <EqSplit x={PXS} y={300} end={L3} parts={[[T`5\text{ cells} =`, w(0, 'four hundred')], [T`400`, w(0, 'four hundred')]]} />
      <EqSplit x={PXS} y={400} end={L3} parts={[[T`1\text{ cell} =`, w(0, 'one little')], [T`80`, w(0, 'eighty')]]} lastColor={GRN} />
      {/* L2 */}
      <EqSplit x={PXS} y={520} end={L3} parts={[[T`\text{square} =`, w(1, 'two')], [T`2 \times 80`, w(1, 'two')]]} />
      <EqSplit x={PXS} y={620} parts={[[T`\text{square} =`, w(1, 'one hundred sixty', 0, -6)], [T`160`, w(1, 'one hundred sixty')]]} lastColor={OK} />
      {/* L3 */}
      <EqSplit x={1090} y={190} end={L4} parts={[[W('quarter circle ='), w(2, 'quarter')], [T`\dfrac{1}{4}`, w(2, 'one')], [T`\times 400\pi`, w(2, 'four hundred')]]} size={62} />
      <EqSplit x={1090} y={340} end={L4} parts={[[T`= 100\pi`, w(2, 'one hundred', 0, 0, 0)]]} lastColor={GRN} />
      {/* L4 */}
      <EqSplit x={PXS} y={380} size={110} parts={[[T`100\pi`, w(3, 'one hundred')], [T`-`, w(3, 'minus')], [T`160`, w(3, 'sixty', 0, -14)]]} lastColor={OK} />
      <Confetti x={1500} y={150} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const g = geo(XT, XT);
  const L2 = at(scene, 1);
  return (
    <>
      <FigS>
        <Poly p={[g.O, g.F, g.Rt]} start={w(0, 'let')} fill="rgba(12,194,129,0.16)" stroke={GRN} sw={5} />
        <Seg a={g.O} b={g.P} start={w(0, 'name')} dur={14} color={GRN} w={14} />
        <Seg a={g.F} b={g.Rt} start={w(0, 'name', 0, 8)} dur={14} color={GRN} w={14} />
        <Seg a={g.O} b={g.Rt} start={w(0, 'pythagoras')} dur={14} color={RED} w={6} dash="12 10" />
      </FigS>
      <Let x={(g.O[0] + g.P[0]) / 2} y={OY - 84} start={w(0, 'name')} l="x" />
      <Let x={g.F[0] + 38} y={(g.F[1] + g.Rt[1]) / 2 - 36} start={w(0, 'name', 0, 8)} l="x" />
      <Chip x={PX + 20} y={250} start={w(0, 'name')} end={L2 + 40} color={GRN} soft>Name one short distance</Chip>
      <Chip x={PX + 20} y={380} start={w(0, 'pythagoras')} end={L2 + 40} color={RED} soft>Pythagoras at the arc</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Try the grid trick!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-turn': SolTurn,
  'sol1-equal': SolEqual,
  'sol1-pyth': SolPyth,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with "?" in the shaded part. No numbers but the 10, no choices.
export const Thumb: React.FC = () => {
  const s = 1.12, ox = 70, oy = 580;
  const pt = (x: number, y: number): P2 => [ox + x * s, oy - y * s];
  const sq = SQP.map(([x, y]) => pt(x, y));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={["What's", <span key="u" style={{ color: RED }}>Left Over?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${ox},${oy} L${ox + 400 * s},${oy} A${400 * s},${480 * s} 0 0 0 ${ox},${oy - 480 * s} Z`} fill="#a9e6cb" />
          <polygon points={pts(...sq)} fill="#fff" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <path d={`M${ox + 400 * s},${oy} A${400 * s},${480 * s} 0 0 0 ${ox},${oy - 480 * s}`} fill="none" stroke={INK} strokeWidth={8} />
          <line x1={ox} y1={oy} x2={ox + 400 * s} y2={oy} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={ox} y1={oy} x2={ox} y2={oy - 480 * s} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: pt(318, 66)[0] - 30, top: pt(318, 66)[1] - 68, fontSize: 110, fontWeight: 900, color: '#0a8f60' }}>?</div>
        <div style={{ position: 'absolute', left: pt(200, 0)[0] - 40, top: oy + 8, fontSize: 56, fontWeight: 900 }}>10</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
