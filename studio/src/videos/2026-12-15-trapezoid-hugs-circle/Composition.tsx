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

export const SLUG = '2026-12-15-trapezoid-hugs-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry (figure units, y up -> screen px) ----------
type Pt = [number, number];
type G = { ox: number; oy: number; k: number };
const X = (g: G, p: Pt): Pt => [g.ox + g.k * p[0], g.oy - g.k * p[1]];
const un = (a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerpG = (a: G, b: G, t: number): G => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, k: a.k + (b.k - a.k) * t });

type Shape = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt; T: Pt; lab: { A: Pt; B: Pt; C: Pt; D: Pt } };
const PP: Pt = [-72 / 13, 30 / 13];
const TOP: Pt = [0, 6];
const BOT: Pt = [0, -6];
const OO: Pt = [0, 0];
const SH1: Shape = { A: [-4, 6], B: [3, 6], C: [12, -6], D: [-9, -6], P: PP, T: [4.8, 3.6], lab: { A: [-34, -24], B: [34, -24], C: [34, 52], D: [-34, 52] } };
const SH2: Shape = { A: [-4, 6], B: [12, 6], C: [3, -6], D: [-9, -6], P: PP, T: [4.8, -3.6], lab: { A: [-34, -24], B: [34, -24], C: [30, 52], D: [-34, 52] } };
const SHV: Shape = { A: [-3, 6], B: [4, 6], C: [9, -6], D: [-12, -6], P: [-4.8, 3.6], T: [72 / 13, 30 / 13], lab: { A: [-34, -24], B: [34, -24], C: [34, 52], D: [-34, 52] } };

// ---------- svg primitives (px coordinates) ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);
const al = (f: number, s: number, e: number) => ease(f, s, 8) * (1 - ease(f, e - 7, 7));
const pulseOf = (f: number, p?: number) => (p === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26))));

const Seg: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; dash?: string; grow?: number; op?: number }> = ({ a, b, start, end = INF, color = C.ink, w = 8, dash, grow = 14, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, grow);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={al(f, start, end) * op} />;
};
const Dot: React.FC<{ c: Pt; r?: number; start: number; end?: number; color?: string; pulse?: number }> = ({ c, r = 11, start, end = INF, color = C.ink, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pp = pulseOf(f, pulse);
  return <circle cx={c[0]} cy={c[1]} r={r * Math.min(1.25, pop(f, start)) * (1 + 0.7 * pp)} fill={color} stroke="#fff" strokeWidth={3} opacity={al(f, start, end)} />;
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, anchor = 'middle', pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pp = pulseOf(f, pulse);
  return (
    <text x={x} y={y} fontSize={size * (1 + 0.22 * pp)} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" stroke="#f6f7fb" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" opacity={al(f, start, end)}>
      {children}
    </text>
  );
};
const RA: React.FC<{ c: Pt; u: Pt; v: Pt; s?: number; start: number; end?: number; color?: string }> = ({ c, u, v, s = 30, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p1 = [c[0] + u[0] * s, c[1] + u[1] * s], p2 = [c[0] + (u[0] + v[0]) * s, c[1] + (u[1] + v[1]) * s], p3 = [c[0] + v[0] * s, c[1] + v[1] * s];
  return <polyline points={`${p1} ${p2} ${p3}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" opacity={al(f, start, end)} />;
};
const Arc: React.FC<{ c: Pt; a1: number; a2: number; r: number; start: number; end?: number; color: string; tick?: boolean }> = ({ c, a1, a2, r, start, end = INF, color, tick = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = a2 - a1;
  const p = ease(f, start, 16);
  const am = a1 + d * p;
  const s = [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)], e = [c[0] + r * Math.cos(am), c[1] + r * Math.sin(am)];
  const mm = (a1 + a2) / 2;
  return (
    <g opacity={al(f, start, end)}>
      <path d={`M${s[0]} ${s[1]} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      {tick && p > 0.95 && <line x1={c[0] + (r - 14) * Math.cos(mm)} y1={c[1] + (r - 14) * Math.sin(mm)} x2={c[0] + (r + 14) * Math.cos(mm)} y2={c[1] + (r + 14) * Math.sin(mm)} stroke={color} strokeWidth={6} />}
    </g>
  );
};
const Brk: React.FC<{ a: Pt; b: Pt; t: Pt; start: number; end?: number; color?: string }> = ({ a, b, t, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  return <path d={`M${a[0] + t[0]} ${a[1] + t[1]} L${a[0]} ${a[1]} L${b[0]} ${b[1]} L${b[0] + t[0]} ${b[1] + t[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={al(f, start, end)} />;
};
const Tick: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color: string }> = ({ a, b, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = mid(a, b), u = un(a, b), n: Pt = [-u[1], u[0]];
  return <line x1={m[0] - n[0] * 16} y1={m[1] - n[1] * 16} x2={m[0] + n[0] * 16} y2={m[1] + n[1] * 16} stroke={color} strokeWidth={7} strokeLinecap="round" opacity={al(f, start, end)} />;
};
const Poly: React.FC<{ pts: Pt[]; start: number; end?: number; fill: string; stroke?: string }> = ({ pts, start, end = INF, fill, stroke }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" opacity={al(f, start, end)} />;
};

/** The trapezoid, its circle and its vertex letters (plain dark text). */
const Base: React.FC<{ g: G; s: Shape; op?: number; letters?: boolean; ringPulse?: number; sw?: number }> = ({ g, s, op = 1, letters = true, ringPulse, sw = 6 }) => {
  const f = useCurrentFrame();
  const [A, B, C_, D] = [X(g, s.A), X(g, s.B), X(g, s.C), X(g, s.D)];
  const o = X(g, OO);
  const pp = pulseOf(f, ringPulse);
  const L = (k: 'A' | 'B' | 'C' | 'D', pt: Pt) => (
    <text key={k} x={pt[0] + s.lab[k][0]} y={pt[1] + s.lab[k][1]} fontSize={56} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="alphabetic">{k}</text>
  );
  return (
    <g opacity={op}>
      <polygon points={[A, B, C_, D].map((p) => p.join(',')).join(' ')} fill="#fff" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
      <circle cx={o[0]} cy={o[1]} r={6 * g.k} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={sw + 1 + 6 * pp} />
      {letters && (
        <>
          {L('A', A)}{L('B', B)}{L('C', C_)}{L('D', D)}
        </>
      )}
    </g>
  );
};
/** Four touch points of a shape as dots (colour per dot), each from its own start frame. */
const Touches: React.FC<{ g: G; s: Shape; starts: number[]; color?: string; pulse?: number; end?: number; r?: number }> = ({ g, s, starts, color = C.ink, pulse, end = INF, r = 11 }) => (
  <>
    {[TOP, s.P, BOT, s.T].map((p, i) => <Dot key={i} c={X(g, p)} start={starts[i]} end={end} color={color} pulse={pulse} r={r} />)}
  </>
);
/** A number beside a side: `n` = outward normal (figure units), `off` px away from the midpoint of p1..p2. */
const SideLab: React.FC<{ g: G; p1: Pt; p2: Pt; n: Pt; text: string; start: number; end?: number; color?: string; off?: number; pulse?: number; size?: number }> = ({ g, p1, p2, n, text, start, end, color = C.ink, off = 50, pulse, size = 52 }) => {
  const m = X(g, mid(p1, p2));
  return <Txt x={m[0] + n[0] * off} y={m[1] - n[1] * off} start={start} end={end} color={color} pulse={pulse} size={size}>{text}</Txt>;
};
const NAD: Pt = [PP[0] / 6, PP[1] / 6];
const nOf = (t: Pt): Pt => [t[0] / 6, t[1] / 6];

/** The pre-pause labels: AP, PD, BC (+ dot and letter P). */
const PreLabels: React.FC<{ g: G; s: Shape; labels: [string, string, string]; starts?: [number, number, number, number]; pulses?: [number | undefined, number | undefined, number | undefined]; end?: number; size?: number }> = ({ g, s, labels, starts = [0, 0, 0, 0], pulses = [undefined, undefined, undefined], end = INF, size = 52 }) => {
  const nBC = nOf(s.T);
  const n0 = [s.P[0] / 6, s.P[1] / 6] as Pt;
  const b1 = X(g, s.B), c1 = X(g, s.C);
  const bx = [b1[0] + nBC[0] * 24, b1[1] - nBC[1] * 24] as Pt, cx = [c1[0] + nBC[0] * 24, c1[1] - nBC[1] * 24] as Pt;
  const pxP = X(g, s.P);
  return (
    <>
      <SideLab g={g} p1={s.A} p2={s.P} n={n0} text={labels[0]} start={starts[0]} end={end} color={AMB} pulse={pulses[0]} size={size} />
      <SideLab g={g} p1={s.P} p2={s.D} n={n0} text={labels[1]} start={starts[1]} end={end} color={BLU} pulse={pulses[1]} size={size} />
      <Brk a={bx} b={cx} t={[-nBC[0] * 14, nBC[1] * 14]} start={starts[2]} end={end} color={VIO} />
      <SideLab g={g} p1={s.B} p2={s.C} n={nBC} text={labels[2]} start={starts[2]} end={end} color={VIO} off={size + 30} pulse={pulses[2]} size={size} />
      <Dot c={pxP} start={starts[3]} end={end} color={GRN} r={13} />
      <Txt x={pxP[0] + 38} y={pxP[1] + 8} start={starts[3]} end={end} color={C.ink} size={size}>P</Txt>
    </>
  );
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five value chips (no letters: A, B, C, D are the vertices) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number; mAll?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF, mAll = INF }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Trapezoid {t('ABCD')} has {mk(m1, t(T`AB \parallel CD`))}, and a circle inside it {mk(m2, 'touches all four sides')}. The circle touches {t('AD')} at {t('P')}, with {mk(m3, t('AP = 4'))} and {mk(m4, t('PD = 9'))}. Also {mk(m5, t('BC = 15'))}. What is {mk(m6, <>the sum of {mk(mAll, 'all')} possible values of {t('AB')}</>)}?
    </div>
  );
};
const CH = ['7', '16', '19', '23', '28'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; reds?: Record<number, number>; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, center = false, pulses = [], reds = {}, greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8), transform: `${center ? 'translateX(-50%) ' : ''}${fadeUp(f, start, 8).transform}` }}>
      {CH.map((c, i) => {
        const p = pulseOf(f, pulses[i]);
        const green = i === 3 && f >= greenAt;
        const red = reds[i] !== undefined && f >= reds[i];
        const gp = green ? pop(f, greenAt) : red ? pop(f, reds[i]) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const G0: G = { ox: 900, oy: 530, k: 40 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seven = wf(scene, 0, 'seven');
  const trap = wf(scene, 0, 'trap');
  const A = X(G0, SH1.A), B = X(G0, SH1.B);
  return (
    <>
      <Svg>
        <Base g={G0} s={SH1} />
        <PreLabels g={G0} s={SH1} labels={['4', '9', '15']} />
        <Seg a={A} b={B} start={seven - 6} color={RED} w={12} />
      </Svg>
      <Chip x={900} y={92} center start={seven} color={RED} soft size={56}>Oscar: AB = 7</Chip>
      <div style={{ position: 'absolute', left: 1500, top: 330, transform: `rotate(-9deg) scale(${f >= trap ? Math.min(1.1, pop(f, trap)) : 0})`, border: `10px solid ${RED}`, color: RED, borderRadius: 24, padding: '4px 36px', fontSize: 120, fontWeight: 900, letterSpacing: 6, background: 'rgba(255,255,255,0.85)' }}>TRAP</div>
    </>
  );
};

// ---------- question ----------
const G1: G = { ox: 330, oy: 540, k: 30 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(G0, G1, ease(f, 0, 26));
  const lw = ease(f, 0, 26);
  const pulses = [0, 1, 2, 3, 4].map((i) => wf(scene, 4, 'choices') + i * 7);
  const T1 = wf(scene, 1, 'parallel');
  const A = X(g, SH1.A), B = X(g, SH1.B), C_ = X(g, SH1.C), D = X(g, SH1.D);
  const m3 = wf(scene, 2, 'touches', 0, 0, 0);
  const touchP = wf(scene, 2, 'touches', 0, 0, 1);
  const tp = [m3, touchP, m3, m3];
  const k4 = wf(scene, 3, 'four'), k9 = wf(scene, 3, 'nine'), k15 = wf(scene, 3, 'fifteen');
  return (
    <>
      <Svg>
        <Base g={g} s={SH1} />
        <PreLabels g={g} s={SH1} labels={['4', '9', '15']} pulses={[k4, k9, k15]} />
        <Seg a={A} b={B} start={T1} end={T1 + 70} color={AMB} w={14} />
        <Seg a={D} b={C_} start={T1 + 8} end={T1 + 78} color={AMB} w={14} />
        <Touches g={g} s={SH1} starts={[tp[0], 9999, tp[2], tp[3]]} color={GRN} pulse={m3 + 14} end={wf(scene, 3, 'we')} />
      </Svg>
      <QCard x={770} y={130} w={1110} sz={48} m1={T1} m2={wf(scene, 2, 'touches')} m3={k4 - 20} m4={k9 - 20} m5={k15 - 20} m6={wf(scene, 4, 'sum')} />
      <ChoiceRow x={770} y={640} size={56} pulses={pulses} />
      <Label x={60} y={170} center={false} start={wf(scene, 1, 'amc')} end={wf(scene, 1, 'puzzle') + 40} size={50} color={VIO} w={600}>{lw > 0 ? 'AMC 10-style' : ''}</Label>
    </>
  );
};

// ---------- asked ----------
const GA: G = { ox: 330, oy: 640, k: 26 };
const Asked: SceneComponent = ({ scene }) => {
  const four = wf(scene, 0, 'four'), nine = wf(scene, 0, 'nine'), fif = wf(scene, 0, 'fifteen');
  const all = wf(scene, 1, 'all');
  return (
    <>
      <QCard x={60} y={120} w={1800} sz={48} mAll={all} />
      <Svg>
        <Base g={GA} s={SH1} />
        <PreLabels g={GA} s={SH1} labels={['4', '9', '15']} pulses={[four, nine, fif]} />
      </Svg>
      <Label x={800} y={420} center={false} start={wf(scene, 0, 'one')} size={54} color={C.muted}>What we know</Label>
      <EqSplit x={800} y={500} parts={[[W('AD: pieces'), wf(scene, 0, 'pieces')], [T`4`, four], [W('and'), nine - 8], [T`9`, nine]]} />
      <EqSplit x={800} y={600} parts={[[T`BC =`, wf(scene, 0, 'other')], [T`15`, fif], [W('(pieces unknown)'), fif + 12]]} />
      <EqSplit x={800} y={720} parts={[[W('AB may have more than one value'), wf(scene, 1, 'could')]]} />
    </>
  );
};

const GP: G = { ox: 1030, oy: 690, k: 18 };
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={48} />
    <ChoiceRow x={60} y={600} size={48} />
    <Svg>
      <Base g={GP} s={SH1} />
      <PreLabels g={GP} s={SH1} labels={['4', '9', '15']} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: tangents ----------
const GS: G = { ox: 560, oy: 470, k: 40 };
const Tangents: SceneComponent = ({ scene }) => {
  const g = GS;
  const [A, D, top, bot, p, o] = [X(g, SH1.A), X(g, SH1.D), X(g, TOP), X(g, BOT), X(g, PP), X(g, OO)];
  const t1 = wf(scene, 0, 'tangent'), eq = wf(scene, 0, 'equal');
  const four = wf(scene, 1, 'four'), nine = wf(scene, 1, 'nine');
  const dAt = wf(scene, 1, 'from corner', 0, 0, 1);
  const L4a = wf(scene, 3, 'left', 0, 0, 0), L4d = wf(scene, 3, 'left', 0, 0, 1);
  return (
    <>
      <Svg>
        <Base g={g} s={SH1} />
        <Dot c={top} start={t1} color={GRN} r={13} />
        <Dot c={p} start={t1} color={GRN} r={13} />
        <Seg a={A} b={top} start={t1} color={AMB} w={14} />
        <Seg a={A} b={p} start={t1 + 6} color={AMB} w={14} />
        <Tick a={A} b={top} start={eq} color={AMB} />
        <Tick a={A} b={p} start={eq} color={AMB} />
        <Dot c={bot} start={dAt} color={GRN} r={13} />
        <Seg a={D} b={p} start={dAt} color={BLU} w={14} />
        <Seg a={D} b={bot} start={dAt + 6} color={BLU} w={14} />
        <SideLab g={g} p1={SH1.A} p2={PP} n={NAD} text="4" start={four} color={AMB} />
        <Txt x={(A[0] + top[0]) / 2} y={A[1] - 62} start={four + 6} color={AMB}>4</Txt>
        <SideLab g={g} p1={PP} p2={SH1.D} n={NAD} text="9" start={nine} color={BLU} />
        <Txt x={(D[0] + bot[0]) / 2} y={D[1] + 64} start={nine + 6} color={BLU}>9</Txt>
        <Seg a={top} b={bot} start={wf(scene, 2, 'top')} color={C.ink} w={6} dash="12 12" grow={40} />
        <Dot c={o} r={9} start={wf(scene, 2, 'center')} color={C.ink} />
        <Brk a={[A[0], A[1] - 26]} b={[top[0], top[1] - 26]} t={[0, 14]} start={L4a} color={AMB} />
        <Brk a={[D[0], D[1] + 26]} b={[bot[0], bot[1] + 26]} t={[0, -14]} start={L4d} color={BLU} />
      </Svg>
      <Label x={1150} y={250} center={false} w={700} start={t1} end={wf(scene, 1, 'from')} size={56} color={AMB}>two tangents from one corner are equal</Label>
    </>
  );
};

// ---------- solution 1: height ----------
const Height: SceneComponent = ({ scene }) => {
  const g = GS;
  const [A, D, top, bot] = [X(g, SH1.A), X(g, SH1.D), X(g, TOP), X(g, BOT)];
  const A2 = X(g, [-4, -6]);
  const drop = wf(scene, 0, 'down');
  const slide = wf(scene, 0, 'slide');
  const h1 = wf(scene, 1, 'height');
  const h12 = wf(scene, 2, 'twelve');
  const m5 = mid(D, A2);
  return (
    <>
      <Svg>
        <Base g={g} s={SH1} />
        <Seg a={top} b={bot} start={0} color={MET} w={5} dash="12 12" grow={1} op={0.6} />
        <Poly pts={[A, A2, D]} start={drop} fill="rgba(245,159,10,0.16)" />
        <Seg a={A} b={A2} start={drop} color={C.ink} w={7} dash="14 12" grow={20} />
        <Seg a={A2} b={D} start={slide} color={AMB} w={12} />
        <RA c={A2} u={[-1, 0]} v={[0, -1]} start={drop + 14} color={C.ink} />
        <SideLab g={g} p1={SH1.A} p2={SH1.D} n={NAD} text="13" start={wf(scene, 0, 'thirteen')} color={VIO} off={52} />
        <Txt x={m5[0] + 30} y={m5[1] + 64} start={wf(scene, 0, 'five')} color={AMB}>5</Txt>
        <Txt x={A[0] + 42} y={(A[1] + A2[1]) / 2} start={h1} end={h12} color={VIO}>h</Txt>
        <Txt x={A[0] + 58} y={(A[1] + A2[1]) / 2} start={h12} color={VIO}>12</Txt>
      </Svg>
      <EqSplit x={1130} y={200} parts={[[T`4 + 9 =`, wf(scene, 0, 'four')], [T`13`, wf(scene, 0, 'thirteen')]]} />
      <EqSplit x={1130} y={300} parts={[[T`9 - 4 =`, wf(scene, 0, 'nine', 0, 0, 1)], [T`5`, wf(scene, 0, 'five')]]} />
      <EqSplit x={1130} y={440} parts={[[T`h^2 =`, h1], [T`13^2`, wf(scene, 1, 'thirteen')], [T`- 5^2`, wf(scene, 1, 'minus')]]} />
      <EqSplit x={1130} y={540} parts={[[T`h^2 =`, wf(scene, 1, 'one')], [T`144`, wf(scene, 1, 'forty-four')]]} />
      <EqSplit x={1130} y={680} parts={[[T`h =`, wf(scene, 2, 'height')], [T`12`, h12]]} lastColor={OK} />
    </>
  );
};

// ---------- solution 1: BC ----------
const BC: SceneComponent = ({ scene }) => {
  const g = GS;
  const S = SH1;
  const [B, C_, top, bot, tb] = [X(g, S.B), X(g, S.C), X(g, TOP), X(g, BOT), X(g, S.T)];
  const B2 = X(g, [3, -6]);
  const xs = wf(scene, 0, 'x'), ys = wf(scene, 0, 'y');
  const nBC = nOf(S.T);
  const sl = wf(scene, 1, 'sideways'), dr = wf(scene, 1, 'drops'), t12 = wf(scene, 1, 'twelve');
  const nine3 = wf(scene, 2, 'nine');
  return (
    <>
      <Svg>
        <Base g={g} s={S} />
        <Seg a={top} b={bot} start={0} color={MET} w={5} dash="12 12" grow={1} op={0.5} />
        <Dot c={top} start={xs} color={GRN} r={13} />
        <Dot c={tb} start={xs} color={GRN} r={13} />
        <Dot c={bot} start={ys} color={GRN} r={13} />
        <Seg a={B} b={top} start={xs} color={VIO} w={14} />
        <Seg a={B} b={tb} start={xs + 6} color={VIO} w={14} />
        <Seg a={C_} b={tb} start={ys} color={VIO} w={14} />
        <Seg a={C_} b={bot} start={ys + 6} color={VIO} w={14} />
        <Txt x={(B[0] + top[0]) / 2} y={B[1] - 62} start={xs + 6} color={VIO}>x</Txt>
        <SideLab g={g} p1={S.B} p2={S.T} n={nBC} text="x" start={xs + 8} color={VIO} off={50} />
        <SideLab g={g} p1={S.C} p2={S.T} n={nBC} text="y" start={ys + 6} color={VIO} off={50} />
        <Txt x={(C_[0] + bot[0]) / 2} y={C_[1] + 64} start={ys + 8} end={sl} color={VIO}>y</Txt>
        <Poly pts={[B, B2, C_]} start={sl} fill="rgba(123,97,255,0.14)" />
        <Seg a={B2} b={C_} start={sl} color={VIO} w={12} />
        <Seg a={B} b={B2} start={dr} color={C.ink} w={7} dash="14 12" grow={20} />
        <RA c={B2} u={[1, 0]} v={[0, -1]} start={dr + 14} color={C.ink} />
        <Txt x={(B2[0] + C_[0]) / 2 - 60} y={B2[1] + 62} start={wf(scene, 1, 'difference')} end={nine3} color={VIO} size={50}>slide = difference</Txt>
        <Txt x={(B2[0] + C_[0]) / 2 - 60} y={B2[1] + 62} start={nine3} color={VIO} size={50}>slide = 9</Txt>
        <Txt x={B[0] + 62} y={(B[1] + B2[1]) / 2 - 10} start={t12} color={C.ink}>12</Txt>
      </Svg>
      <EqSplit x={1130} y={210} parts={[[vc('x') + T` + ` + rc('y') + T` =`, wf(scene, 0, 'x', 0, 0, 1)], [T`15`, wf(scene, 0, 'fifteen')]]} />
      <EqSplit x={1130} y={320} parts={[[T`15^2 - 12^2 =`, wf(scene, 2, 'fifteen')], [T`81`, wf(scene, 2, 'eighty-one')]]} end={at(scene, 3)} />
      <EqSplit x={1130} y={430} parts={[[W('slide ='), wf(scene, 2, 'differ')], [T`9`, nine3]]} end={at(scene, 3)} />
      <EqSplit x={1130} y={320} parts={[[W('difference ='), wf(scene, 3, 'differ')], [T`9`, wf(scene, 3, 'nine')]]} />
      <Chip x={1180} y={470} start={wf(scene, 3, 'twelve')} color={VIO} size={64}>12</Chip>
      <Chip x={1380} y={470} start={wf(scene, 3, 'three')} color={BLU} size={64}>3</Chip>
    </>
  );
};
const rc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- solution 1: both shapes ----------
const GL: G = { ox: 330, oy: 520, k: 24 };
const GR: G = { ox: 1500, oy: 520, k: 24 };
const Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = lerpG(GS, GL, ease(f, 0, 24));
  const L2 = at(scene, 1), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const rise = (f - 0) / 36;
  const dx = 78 * Math.cos(Math.PI * rise);
  const hov = f >= 20 && f < L2 + 6;
  const bPx = X(g, SH1.B);
  const tBTop = wf(scene, 3, 'touches');
  const dots = [0, 1, 2, 3].map((i) => tBTop + i * 9);
  const A1 = X(GL, SH1.A), B1 = X(GL, SH1.B), A2 = X(GR, SH2.A), B2 = X(GR, SH2.B);
  return (
    <>
      <Svg>
        <Base g={g} s={SH1} ringPulse={wf(scene, 3, 'circle')} />
        {f >= L3 - 4 && <Base g={GR} s={SH2} op={ease(f, L3 - 4, 12)} ringPulse={wf(scene, 3, 'circle')} />}
        <Touches g={GL} s={SH1} starts={dots} color={OK} r={15} />
        <Touches g={GR} s={SH2} starts={dots.map((d) => d + 4)} color={OK} r={15} />
        <Brk a={[A1[0], A1[1] - 28]} b={[B1[0], B1[1] - 28]} t={[0, 14]} start={wf(scene, 1, 'side')} color={VIO} />
        <Brk a={[A2[0], A2[1] - 28]} b={[B2[0], B2[1] - 28]} t={[0, 14]} start={wf(scene, 2, 'side')} color={VIO} />
        <Txt x={bPx[0]} y={bPx[1] - 215} start={20} end={L2 + 6} color={VIO} size={64}>?</Txt>
      </Svg>
      {hov && (
        <>
          <Chip x={bPx[0] + dx} y={bPx[1] - 190} center start={20} end={L2 + 6} color={VIO} size={52}>12</Chip>
          <Chip x={bPx[0] - dx} y={bPx[1] - 190} center start={20} end={L2 + 6} color={BLU} size={52}>3</Chip>
        </>
      )}
      <EqSplit x={(A1[0] + B1[0]) / 2} y={bPx[1] - 195} center parts={[[T`4 + 3 =`, wf(scene, 1, 'four')], [T`7`, wf(scene, 1, 'seven')]]} />
      <EqSplit x={(A2[0] + B2[0]) / 2} y={bPx[1] - 195} center parts={[[T`4 + 12 =`, wf(scene, 2, 'four')], [T`16`, wf(scene, 2, 'sixteen')]]} />
      <EqSplit x={960} y={590} center size={64} parts={[[T`7 + 16 =`, wf(scene, 4, 'possible')], [T`?`, wf(scene, 4, 'is')]]} end={L6} />
      <EqSplit x={960} y={590} center size={64} parts={[[T`7 + 16 =`, L6], [T`23`, L6 + 2]]} lastColor={OK} />
      <ChoiceRow x={960} y={740} center size={56} start={L6} greenAt={end} />
      <Confetti x={960} y={400} start={end} seed={7} />
      <Badge x={960} y={400} value="23" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const G2: G = { ox: 560, oy: 470, k: 40 };
const ang = (a: Pt, b: Pt) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const Sol2: SceneComponent = ({ scene }) => {
  const g = G2;
  const S = SH1;
  const [A, B, C_, D, p, o] = [X(g, S.A), X(g, S.B), X(g, S.C), X(g, S.D), X(g, PP), X(g, OO)];
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const oa = wf(scene, 0, 'center'), od = wf(scene, 0, 'd');
  const cut = wf(scene, 0, 'halve');
  const par = wf(scene, 1, 'top');
  const uA = un(o, A), uD = un(o, D), uB = un(o, B), uC = un(o, C_);
  const uPO = un(p, o), uPA = un(p, A);
  return (
    <>
      <Svg>
        <Base g={g} s={S} />
        <Seg a={A} b={B} start={par} end={L[2]} color={AMB} w={13} />
        <Seg a={D} b={C_} start={par + 8} end={L[2]} color={AMB} w={13} />
        <Poly pts={[A, o, D]} start={wf(scene, 2, 'angle')} end={L[4]} fill="rgba(123,97,255,0.14)" />
        <Seg a={o} b={A} start={oa} color={VIO} w={9} />
        <Seg a={o} b={D} start={od} color={VIO} w={9} />
        <Dot c={o} r={10} start={oa} color={C.ink} />
        <Arc c={A} a1={0} a2={ang(A, o)} r={52} start={cut} end={L[4]} color={AMB} />
        <Arc c={A} a1={ang(A, o)} a2={ang(A, D)} r={52} start={cut + 8} end={L[4]} color={AMB} />
        <Arc c={D} a1={0} a2={ang(D, o)} r={58} start={cut + 4} end={L[4]} color={BLU} />
        <Arc c={D} a1={ang(D, o)} a2={ang(D, A)} r={58} start={cut + 12} end={L[4]} color={BLU} />
        <RA c={o} u={uA} v={uD} s={32} start={wf(scene, 2, 'right')} color={C.ink} />
        <Seg a={o} b={p} start={wf(scene, 3, 'radius')} color={GRN} w={10} />
        <Dot c={p} r={13} start={wf(scene, 3, 'radius')} color={GRN} />
        <Txt x={(o[0] + p[0]) / 2 + 6} y={(o[1] + p[1]) / 2 + 40} start={wf(scene, 3, 'radius', 0, 6)} color={GRN}>r</Txt>
        <Txt x={p[0] - 40} y={p[1] + 2} start={wf(scene, 3, 'p')} color={C.ink}>P</Txt>
        <RA c={p} u={uPO} v={uPA} s={26} start={wf(scene, 3, 'right')} color={C.ink} />
        <Seg a={A} b={D} start={wf(scene, 3, 'long')} end={L[4]} color={VIO} w={12} />
        <Poly pts={[A, o, p]} start={wf(scene, 4, 'similar')} end={L[5]} fill="rgba(123,97,255,0.18)" stroke={VIO} />
        <Poly pts={[o, p, D]} start={wf(scene, 4, 'similar', 0, 6)} end={L[5]} fill="rgba(123,97,255,0.18)" stroke={VIO} />
        <SideLab g={g} p1={S.A} p2={PP} n={NAD} text="4" start={wf(scene, 4, 'four')} color={AMB} />
        <SideLab g={g} p1={PP} p2={S.D} n={NAD} text="9" start={wf(scene, 4, 'nine')} color={BLU} />
        <Seg a={o} b={B} start={wf(scene, 5, 'b')} color={GRN} w={9} />
        <Seg a={o} b={C_} start={wf(scene, 5, 'c')} color={GRN} w={9} />
        <RA c={o} u={uB} v={uC} s={32} start={wf(scene, 5, 'works')} color={C.ink} />
      </Svg>
      <EqSplit x={1130} y={200} end={L[3]} parts={[[T`\angle A + \angle D =`, wf(scene, 1, 'angles')], [T`180^\circ`, wf(scene, 1, 'one')]]} />
      <EqSplit x={1130} y={310} end={L[3]} parts={[[T`\text{half} + \text{half} =`, wf(scene, 2, 'halves')], [T`90^\circ`, wf(scene, 2, 'ninety')]]} />
      <EqSplit x={1130} y={200} end={L[7]} parts={[[T`r^2 =`, wf(scene, 4, 'radius')], [T`AP \cdot PD`, wf(scene, 4, 'a')]]} />
      <EqSplit x={1130} y={300} end={L[7]} parts={[[T`r^2 =`, wf(scene, 4, 'four')], [T`4 \times 9`, wf(scene, 4, 'four')]]} />
      <EqSplit x={1130} y={400} end={L[7]} parts={[[T`r^2 =`, wf(scene, 4, 'thirty-six')], [T`36`, wf(scene, 4, 'thirty-six')]]} lastColor={GRN} />
      <EqSplit x={1130} y={530} end={L[7]} parts={[[vc('x') + T` \cdot ` + rc('y') + T` =`, wf(scene, 5, 'multiply')], [T`36`, wf(scene, 5, 'thirty-six')]]} />
      <EqSplit x={1130} y={630} end={L[7]} parts={[[vc('x') + T` + ` + rc('y') + T` =`, wf(scene, 5, 'add')], [T`15`, wf(scene, 5, 'fifteen')]]} />
      <Chip x={1180} y={730} start={L[6]} end={L[7]} color={VIO} size={64}>12</Chip>
      <Chip x={1440} y={730} start={wf(scene, 6, 'three')} end={L[7]} color={BLU} size={64}>3</Chip>
      <Label x={1375} y={738} start={wf(scene, 6, 'three')} end={L[7]} size={64} color={C.muted}>⇄</Label>
      <Card x={1130} y={280} w={730} h={330} start={L[7]} color={VIO} />
      <Label x={1495} y={320} start={L[7] + 8} w={650} size={56} weight={900}>circle in a trapezoid</Label>
      <Label x={1495} y={400} start={wf(scene, 7, 'one')} size={64} color={VIO}>↓</Label>
      <Eq x={1495} y={480} center start={wf(scene, 7, 'one', 0, 6)} tex={T`r^2 = \text{piece} \times \text{piece}`} size={60} color={GRN} />
    </>
  );
};

// ---------- traps ----------
const GT: G = { ox: 420, oy: 370, k: 22 };
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const reds: Record<number, number> = { 0: wf(scene, 0, 'seven'), 1: wf(scene, 1, 'sixteen'), 4: wf(scene, 2, 'twenty-eight'), 2: wf(scene, 3, 'nineteen') };
  return (
    <>
      <Card x={100} y={150} w={1720} h={440} start={0} />
      <Win from={0} to={L[1]}>
        <Svg><Base g={GT} s={SH1} /></Svg>
        <Label x={800} y={300} center={false} w={950} size={60} color={RED} start={reds[0] + 6}>only the short-top trapezoid</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <Svg><Base g={GT} s={SH2} /></Svg>
        <Label x={800} y={300} center={false} w={950} size={60} color={RED} start={reds[1] + 6}>only the long-top trapezoid</Label>
      </Win>
      <EqSplit x={960} y={230} center size={72} end={L[3]} parts={[[T`AB + CD =`, wf(scene, 2, 'parallel')], [T`13 + 15`, wf(scene, 2, 'thirteen')]]} />
      <EqSplit x={960} y={400} center size={72} end={L[3]} parts={[[T`13 + 15 =`, wf(scene, 2, 'fifteen', 0, 4)], [T`28`, wf(scene, 2, 'fifteen', 0, 14)]]} lastColor={RED} />
      <EqSplit x={960} y={230} center size={80} parts={[[T`4 + 15 =`, wf(scene, 3, 'four')], [T`19`, wf(scene, 3, 'fifteen', 0, 8)]]} lastColor={RED} />
      <Label x={960} y={380} start={wf(scene, 3, 'added')} size={56} color={RED}>AP + all of BC</Label>
      <Label x={960} y={470} start={wf(scene, 3, 'all')} size={52} color={C.muted}>a piece mixed with a whole side</Label>
      <ChoiceRow x={960} y={660} center size={56} reds={{ 0: reds[0], 1: reds[1], 4: reds[4], 2: reds[2] }} greenAt={0} />
    </>
  );
};

// ---------- variant ----------
const GV: G = { ox: 640, oy: 500, k: 38 };
const Variant: SceneComponent = ({ scene }) => {
  const three = wf(scene, 0, 'three'), twelve = wf(scene, 0, 'twelve'), thirteen = wf(scene, 0, 'thirteen');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Svg>
        <Base g={GV} s={SHV} />
        <PreLabels g={GV} s={SHV} labels={['3', '12', '13']} starts={[three, twelve, thirteen, 0]} />
      </Svg>
      <EqSplit x={1130} y={260} parts={[[T`AP =`, wf(scene, 0, 'a')], [T`3`, three]]} />
      <EqSplit x={1130} y={360} parts={[[T`PD =`, wf(scene, 0, 'p')], [T`12`, twelve]]} />
      <EqSplit x={1130} y={460} parts={[[T`BC =`, wf(scene, 0, 'side')], [T`13`, thirteen]]} />
      <EqSplit x={1130} y={600} parts={[[W('sum of all possible'), wf(scene, 1, 'sum')], [T`AB`, wf(scene, 1, 'a')], [T`= ?`, wf(scene, 1, 'b')]]} />
    </>
  );
};
const GV2: G = { ox: 430, oy: 560, k: 30 };
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Svg>
      <Base g={GV2} s={SHV} />
      <PreLabels g={GV2} s={SHV} labels={['3', '12', '13']} />
    </Svg>
    <Label x={900} y={380} center={false} w={430} size={52} start={0} weight={800}>Sum of all possible values of AB?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GVA: G = { ox: 560, oy: 500, k: 34 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <Base g={GVA} s={SHV} />
        <PreLabels g={GVA} s={SHV} labels={['3', '12', '13']} />
      </Svg>
      <Win from={0} to={L3}>
        <EqSplit x={1100} y={200} parts={[[T`r^2 =`, w(0, 'radius')], [T`3 \times 12`, w(0, 'three')]]} />
        <EqSplit x={1100} y={300} parts={[[T`r^2 =`, w(0, 'thirty-six')], [T`36`, w(0, 'thirty-six')]]} lastColor={GRN} />
        <EqSplit x={1100} y={420} parts={[[vc('x') + T` + ` + rc('y') + T` =`, w(1, 'add')], [T`13`, w(1, 'thirteen')]]} />
        <EqSplit x={1100} y={520} parts={[[vc('x') + T` \cdot ` + rc('y') + T` =`, w(1, 'multiply')], [T`36`, w(1, 'thirty-six')]]} />
        <Chip x={1150} y={640} start={w(1, 'nine')} color={VIO} size={64}>9</Chip>
        <Chip x={1330} y={640} start={w(1, 'four')} color={BLU} size={64}>4</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={1100} y={240} size={60} parts={[[T`AB = 3 +`, w(2, 'three')], [T`4`, w(2, 'four')], [T`= 7`, w(2, 'seven')]]} />
        <EqSplit x={1100} y={340} size={60} parts={[[T`AB = 3 +`, w(2, 'three', 0, 0, 1)], [T`9`, w(2, 'nine')], [T`= 12`, w(2, 'twelve')]]} />
        <EqSplit x={1100} y={460} size={72} end={at(scene, 3)} parts={[[T`7 + 12 =`, w(2, 'sum')], [T`?`, w(2, 'is', 0, 0, 1)]]} />
        <EqSplit x={1100} y={460} size={72} parts={[[T`7 + 12 =`, at(scene, 3)], [T`19`, at(scene, 3) + 2]]} lastColor={OK} />
        <Confetti x={1500} y={700} start={end} seed={9} />
        <Badge x={1500} y={700} value="19" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const GR2: G = { ox: 560, oy: 470, k: 40 };
const GRa: G = { ox: 480, oy: 560, k: 24 };
const GRb: G = { ox: 1440, oy: 560, k: 24 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = GR2;
  const S = SH1;
  const [A, B, C_, D, o] = [X(g, S.A), X(g, S.B), X(g, S.C), X(g, S.D), X(g, OO)];
  const both = wf(scene, 1, 'both');
  return (
    <>
      <Win from={0} to={L2}>
        <Svg>
          <Base g={g} s={S} />
          <Seg a={o} b={A} start={wf(scene, 0, 'center')} color={VIO} w={9} />
          <Seg a={o} b={D} start={wf(scene, 0, 'center', 0, 6)} color={VIO} w={9} />
          <RA c={o} u={un(o, A)} v={un(o, D)} s={32} start={wf(scene, 0, 'right')} color={C.ink} />
          <Seg a={o} b={B} start={wf(scene, 0, 'slanted')} color={GRN} w={9} />
          <Seg a={o} b={C_} start={wf(scene, 0, 'slanted', 0, 6)} color={GRN} w={9} />
          <RA c={o} u={un(o, B)} v={un(o, C_)} s={32} start={wf(scene, 0, 'angle')} color={C.ink} />
        </Svg>
        <Label x={1130} y={300} center={false} w={720} size={56} start={wf(scene, 0, 'remember')}>The center sees each slanted side at a right angle</Label>
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={960} y={170} center start={L2 + 8} tex={T`r^2 = \text{piece} \times \text{piece}`} size={68} color={GRN} />
        <Svg>
          <Base g={GRa} s={SH1} letters={false} />
          <Base g={GRb} s={SH2} letters={false} op={ease(f, both, 10)} />
        </Svg>
        <Label x={960} y={290} start={wf(scene, 1, 'always')} size={56} color={VIO}>check both orders</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text={(<>Next time a puzzle asks for all possible values,<br />hunt down every last one. Catch you later!</>) as unknown as string} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tangents': Tangents,
  'sol1-height': Height,
  'sol1-bc': BC,
  'sol1-both': Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trapezoid with its circle and the three lengths. No answer, no choices.
const GTH: G = { ox: 340, oy: 330, k: 29 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stop at', <span key="u" style={{ color: RED }}>7?</span>]}>
    <svg width={700} height={620} viewBox="0 0 700 660">
      <g transform="translate(0,20)">
        <Base g={GTH} s={SH1} letters={false} sw={8} />
        <PreLabels g={GTH} s={SH1} labels={['4', '9', '15']} starts={[-30, -30, -30, -30]} size={64} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
