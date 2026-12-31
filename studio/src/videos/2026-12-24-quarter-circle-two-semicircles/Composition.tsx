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

export const SLUG = '2026-12-24-quarter-circle-two-semicircles';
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
          {typeof t === 'string' ? <Tex tex={/^(=|\+|-|\\approx)/.test(t) ? `{}${t}` : t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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

const BLU = 'rgba(60, 131, 246, 0.32)';
const AMT = 'rgba(245, 159, 10, 0.32)';
const VTS = 'rgba(123, 97, 255, 0.50)';
const REDT = 'rgba(239, 67, 67, 0.34)';
const bc = (s: string) => T`\textcolor{#3c83f6}{${s}}`;
const ac = (s: string) => T`\textcolor{#f59f0a}{${s}}`;
const ok = (s: string) => T`\textcolor{#21c45d}{${s}}`;

// ---------- the figure: quarter circle of radius 4 units, half circles on OA and OB (to scale: the question fixes the shape) ----------
const mkG = (ox: number, oy: number, u: number) => {
  const pt = (x: number, y: number): P2 => [ox + x * u, oy - y * u];
  const O = pt(0, 0), A = pt(4, 0), B = pt(0, 4), M = pt(2, 0), N = pt(0, 2), P = pt(2, 2);
  const r = 2 * u, R = 4 * u;
  return {
    pt, O, A, B, M, N, P, u, R,
    quarter: `M${O} L${A} A${R},${R} 0 0 0 ${B} Z`,
    hA: `M${O} A${r},${r} 0 0 1 ${A} Z`,
    hB: `M${O} A${r},${r} 0 0 0 ${B} Z`,
    hAo: `M${O} A${r},${r} 0 0 1 ${A}`,
    hBo: `M${O} A${r},${r} 0 0 0 ${B}`,
    shaded: `M${A} A${R},${R} 0 0 0 ${B} A${r},${r} 0 0 1 ${P} A${r},${r} 0 0 1 ${A} Z`,
    white: `M${O} L${A} A${r},${r} 0 0 0 ${P} A${r},${r} 0 0 0 ${B} Z`,
    petal: `M${O} A${r},${r} 0 0 1 ${P} A${r},${r} 0 0 1 ${O} Z`,
    qM: `M${M} L${P} A${r},${r} 0 0 1 ${A} Z`,
    qN: `M${N} L${P} A${r},${r} 0 0 0 ${B} Z`,
    sq: [O, M, P, N] as P2[],
  };
};
const FX = 360, FY = 760, FU = 150; // figure origin and px per unit
const FG = mkG(FX, FY, FU);

/** Path pulse (outline, or fill when `fill` is given) between frames a and b. */
const Pul: React.FC<{ d: string; a: number; b: number; color: string; w?: number; fill?: boolean }> = ({ d, a, b, color, w = 12, fill = false }) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const o = Math.sin((Math.PI * (f - a)) / (b - a));
  return <path d={d} fill={fill ? color : 'none'} stroke={fill ? 'none' : color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" opacity={fill ? 0.55 * o : o} />;
};

type FigProps = {
  ox?: number; oy?: number; u?: number; label?: string; labelAt?: number; labelEnd?: number; pulse?: number; halfAt?: number; shadeAt?: number; glow?: number;
  tintM?: number; tintN?: number; petalAt?: number; petalEnd?: number; sqAt?: number; sqEnd?: number; aAt?: number; bAt?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({
  ox = FX, oy = FY, u = FU, label = '4', labelAt = -30, labelEnd = INF, pulse = INF, halfAt = -30, shadeAt = -30, glow = 0, tintM = INF, tintN = INF,
  petalAt = INF, petalEnd = INF, sqAt = INF, sqEnd = INF, aAt = -30, bAt = -30, children,
}) => {
  const f = useCurrentFrame();
  const g = mkG(ox, oy, u);
  const hp = ease(f, halfAt, 28);
  const lp = Math.max(0, Math.min(1, (f - pulse) / 24));
  const lscale = 1 + 0.35 * Math.sin(Math.PI * lp);
  return (
    <>
      <Sv>
        <path d={g.quarter} fill="#eceff7" />
        <path d={g.shaded} fill={SHADE} opacity={ease(f, shadeAt, 18)} />
        {glow > 0 && <path d={g.shaded} fill={GRN} opacity={0.5 * glow} />}
        <path d={g.hA} fill="#fff" opacity={hp} />
        <path d={g.hB} fill="#fff" opacity={hp} />
        <path d={g.hA} fill={BLU} opacity={ease(f, tintM, 12)} />
        <path d={g.hB} fill={AMT} opacity={ease(f, tintN, 12)} />
        <path d={g.petal} fill={VTS} opacity={ease(f, petalAt, 12) * (1 - ease(f, petalEnd, 10))} />
        <polygon points={pts(...g.sq)} fill={AMT} stroke={AMB} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, sqAt, 10) * (1 - ease(f, sqEnd, 8))} />
        <path d={g.hAo} fill="none" stroke={INK} strokeWidth={5} pathLength={1} strokeDasharray={`${hp} 1`} />
        <path d={g.hBo} fill="none" stroke={INK} strokeWidth={5} pathLength={1} strokeDasharray={`${hp} 1`} />
        <path d={`M${g.A} A${g.R},${g.R} 0 0 0 ${g.B}`} fill="none" stroke={INK} strokeWidth={6} />
        <line x1={g.O[0]} y1={g.O[1]} x2={g.A[0]} y2={g.A[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={g.O[0]} y1={g.O[1]} x2={g.B[0]} y2={g.B[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <polyline points={pts([ox + 26, oy], [ox + 26, oy - 26], [ox, oy - 26])} fill="none" stroke={INK} strokeWidth={3} />
        {children}
      </Sv>
      <div style={{ position: 'absolute', left: ox - 70, top: oy - 60, fontSize: 48, fontWeight: 800, fontStyle: 'italic', width: 50, textAlign: 'center' }}>O</div>
      <Label x={g.A[0] + 34} y={g.A[1] - 64} start={aAt} italic weight={800}>A</Label>
      <Label x={g.B[0] - 40} y={g.B[1] - 34} start={bAt} italic weight={800}>B</Label>
      <div style={{ position: 'absolute', left: g.M[0], top: oy + 6, transform: `translateX(-50%) scale(${lscale})`, fontSize: 56, fontWeight: 900, opacity: ease(f, labelAt, 10) * (1 - ease(f, labelEnd, 8)), color: lp > 0 && lp < 1 ? VIO : INK }}>{label}</div>
    </>
  );
};

// ---------- question card and choices ----------
const CX = 1040, CW = 840;
const CHV = [T`\pi - 2`, T`2\pi - 4`, T`2\pi - 2`, T`4\pi - 8`, T`4\pi - 4`];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; m?: number[] }> = ({ y = 100, m = [] }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: CX, top: y, width: CW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      {mk(mm(0), 'A quarter circle')} has center <i>O</i> and radius 4. {mk(mm(1), 'Semicircles are drawn inward')} on its straight sides <i>OA</i> and <i>OB</i>. What is the {mk(mm(2), 'area of the shaded region')}, inside the quarter circle and outside both semicircles?
    </div>
  );
};
const Chips: React.FC<{ y: number; start?: number; pulses?: number[] }> = ({ y, start = 0, pulses = [] }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 8);
  return (
    <>
      {CHV.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ position: 'absolute', left: CX + (i % 3) * 285, top: y + Math.floor(i / 3) * 106 + (1 - e) * 24, width: 270, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap',
            opacity: e, background: C.card, color: INK, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.03 * p})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={52} color={INK} />
          </div>
        );
      })}
    </>
  );
};
const CHIP_Y = 600;
const pul = (f: number, a: number, b: number) => (f >= a && f <= b ? Math.sin((Math.PI * (f - a)) / (b - a)) : 0);
const wq = (s: Scene) => (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(s, i, p, sk, off, nth);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wf(scene, 0, 'half'), lo = wf(scene, 0, 'leftover');
  return (
    <>
      <Fig halfAt={h} shadeAt={lo} glow={pul(f, lo + 10, lo + 56)} aAt={INF} bAt={INF} label="4" labelAt={INF} />
      <Chip x={1100} y={330} start={h} color={VIO} soft>two half circles</Chip>
      <Chip x={1100} y={450} start={lo} color={GRN} soft>one curvy leftover</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const oa = w(2, 'o a', 1), ob = w(2, 'o b', 1);
  const five = w(4, 'five');
  return (
    <>
      <Fig label="4" labelAt={w(1, 'four')} pulse={w(1, 'four')} aAt={oa} bAt={ob} glow={pul(f, w(3, 'shaded'), w(3, 'shaded') + 50)}>
        <Seg a={FG.O} b={FG.A} start={w(2, 'o a')} dur={16} end={w(2, 'o a') + 60} color={VIO} w={14} />
        <Seg a={FG.O} b={FG.B} start={w(2, 'o b')} dur={16} end={w(2, 'o b') + 60} color={VIO} w={14} />
      </Fig>
      <QCard m={[w(1, 'quarter circle'), w(2, 'semicircles'), w(3, 'area')]} />
      <Chips y={CHIP_Y} start={4} pulses={[five, five + 6, five + 12, five + 18, five + 24]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const dia = w(0, 'diameter');
  const ov = w(1, 'overlap');
  return (
    <>
      <Fig pulse={w(0, 'four')}>
        <Seg a={FG.O} b={FG.A} start={dia} dur={20} end={w(1, 'so') + 4} color={GRN} w={16} />
        <Pul d={FG.petal} a={ov} b={ov + 50} color={VIO} w={12} />
      </Fig>
      <QCard />
      <Chips y={CHIP_Y} start={-20} />
      <Chip x={40} y={300} start={w(1, 'two')} color={GRN} soft>radius 2</Chip>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const PauseFig: React.FC<{ label: string }> = ({ label }) => <Fig ox={90} oy={740} u={82.5} label={label} />;
const Pause: SceneComponent = ({ scene }) => (
  <>
    <PauseFig label="4" />
    <QCard />
    <Chips y={CHIP_Y} start={-20} />
    <Countdown scene={scene} seconds={5} x={730} y={500} tick={TICK} />
  </>
);

// ---------- sol1-whole ----------
const PX = 1040;
const SolWhole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const q = w(0, 'quarter'), wt = w(0, 'white');
  const gq = w(1, 'quarter'), gh = w(1, 'full');
  return (
    <>
      <Fig>
        <Pul d={FG.quarter} a={q} b={q + 40} color={AMB} w={14} />
        <Pul d={FG.hA} a={wt} b={wt + 44} color={VIO} w={12} />
        <Pul d={FG.hB} a={wt + 6} b={wt + 50} color={VIO} w={12} />
      </Fig>
      <EqSplit x={PX} y={170} size={64} parts={[[cw(GRN, 'shaded'), w(0, 'plan')], [W('='), w(0, 'whole')], [cw(AMB, 'quarter circle'), q], [W('−'), w(0, 'minus')], [cw(VIO, 'white'), wt]]} />
      <EqSplit x={PX} y={310} parts={[[T`\pi \times 4 \times 4`, w(1, 'pi')], [T`= 16\pi`, w(1, 'sixteen')]]} />
      <EqSplit x={PX} y={430} parts={[[T`\dfrac{1}{4} \times 16\pi`, gq], [T`= 4\pi`, w(1, 'four pi')]]} />
      <Win from={gh}>
        <Sv>
          <circle cx={1730} cy={380} r={80} fill="#fff" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
          <path d="M1730,380 L1810,380 A80,80 0 0 0 1730,300 Z" fill={AMT} opacity={ease(f, gq, 10)} />
          <path d="M1810,380 A80,80 0 0 0 1730,300" fill="none" stroke={INK} strokeWidth={6} opacity={ease(f, gq, 10)} />
        </Sv>
      </Win>
    </>
  );
};

// ---------- sol1-white ----------
const SolWhite: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const c = w(0, 'center'), pt0 = w(1, 'point'), sqa = w(2, 'square'), cut = w(3, 'cut'), qa = w(4, 'quarter circle'), tot = w(5, 'four', 0, 0, 1);
  return (
    <>
      <Fig sqAt={sqa} sqEnd={cut} labelEnd={c - 8}>
        <Seg a={FG.O} b={FG.M} start={w(0, 'two')} dur={16} color={AMB} w={14} />
        <Seg a={FG.O} b={FG.N} start={w(0, 'two')} dur={16} color={AMB} w={14} />
        <Seg a={FG.N} b={FG.P} start={w(1, 'over')} dur={16} color={INK} w={6} dash="12 10" />
        <Seg a={FG.M} b={FG.P} start={w(1, 'up')} dur={16} color={INK} w={6} dash="12 10" />
        <Poly p={[FG.O, FG.M, FG.P]} start={w(3, 'each')} end={qa} fill={BLU} stroke="none" />
        <Poly p={[FG.O, FG.N, FG.P]} start={w(3, 'each', 0, 14)} end={qa} fill={AMT} stroke="none" />
        <Seg a={FG.O} b={FG.P} start={cut} dur={16} end={qa} color={INK} w={8} />
        <Poly p={FG.sq} start={qa - 4} fill={AMT} stroke={AMB} sw={6} />
        <path d={FG.qM} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, qa, 12)} />
        <path d={FG.qN} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, qa + 14, 12)} />
        <Pul d={FG.white} a={tot - 4} b={tot + 40} color={VIO} w={10} />
        <Dot p={FG.M} start={c} color={VIO} r={17} />
        <Dot p={FG.N} start={c + 10} color={VIO} r={17} />
        <Dot p={FG.O} start={w(1, 'cross')} color={RED} r={19} ring />
        <Dot p={FG.P} start={pt0} color={RED} r={19} />
      </Fig>
      <Label x={FG.M[0]} y={FY + 10} start={c} italic weight={900}>M</Label>
      <Label x={FG.N[0] - 44} y={FG.N[1] - 34} start={c + 10} italic weight={900}>N</Label>
      <Label x={FX + 150} y={FY + 10} start={w(0, 'two')} color={AMB} weight={900}>2</Label>
      <Label x={FX - 40} y={FY - 180} start={w(0, 'two')} color={AMB} weight={900}>2</Label>
      <Label x={FG.P[0] + 50} y={FG.P[1] - 74} start={pt0} italic weight={900} bg>P</Label>
      <Label x={FX + 150} y={FG.N[1] - 90} start={w(1, 'over')} weight={900} bg>2</Label>
      <Label x={FG.M[0] + 40} y={FY - 190} start={w(1, 'up')} weight={900} bg>2</Label>
      <EqSplit x={PX} y={190} parts={[[T`2 \times 2`, w(2, 'two by')], [T`= ${ac('4')}`, w(2, 'four')]]} />
      <Chip x={PX} y={300} start={w(3, 'white')} color={VIO} soft>the square is all white</Chip>
      <EqSplit x={PX} y={410} parts={[[T`\dfrac{1}{4} \times 4\pi`, w(4, 'quarter of')], [T`= ${bc('\\pi')}`, w(4, 'so')]]} />
      <EqSplit x={PX} y={600} parts={[[ac('4'), w(5, 'four')], [T`+ ${bc('\\pi')}`, w(5, 'plus')], [T`+ ${bc('\\pi')}`, w(5, 'plus', 0, 0, 1)]]} />
      <EqSplit x={PX} y={700} parts={[[T`= 4 + 2\pi`, tot]]} />
    </>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const w = wq(scene);
  const end = lineEnd(scene, 1);
  const sq = (i: number, x: number, full: number, t: number) => (
    <Win key={i} from={t}>
      <Sv><rect x={x} y={660} width={full} height={150} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={5} /></Sv>
    </Win>
  );
  return (
    <>
      <Fig glow={pul(useCurrentFrame(), w(1, 'two'), w(1, 'two') + 50)} />
      <EqSplit x={PX} y={220} size={76} parts={[[T`4\pi`, w(0, 'four pi')], [T`- ${bc('2\\pi')}`, w(0, 'minus two')], [T`- ${ac('4')}`, w(0, 'minus four')], [T`=\;?`, w(0, 'leaves')]]} />
      <EqSplit x={PX} y={370} size={84} box lastColor={OK} parts={[[T`2\pi - 4`, w(1, 'two')]]} />
      <Chip x={PX} y={540} start={w(1, 'choice b', 1)} color={OK}><span>B</span><Tex tex={T`2\pi - 4`} size={52} color="#fff" /><span>✓</span></Chip>
      <Confetti x={1700} y={510} start={end} seed={7} />
      <Chime start={end} />
      {sq(0, PX + 20, 150, w(2, 'two'))}
      {sq(1, PX + 190, 150, w(2, 'square'))}
      <Win from={w(2, 'thin')}><Sv><rect x={PX + 360} y={660} width={42} height={150} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={5} /></Sv></Win>
      <Label x={PX + 95} y={710} start={w(2, 'two')} size={48} weight={800}>1 × 1</Label>
      <EqSplit x={PX + 440} y={650} parts={[[T`2 \times 3.14 - 4`, w(2, 'two')]]} />
      <EqSplit x={PX + 440} y={735} parts={[[T`\approx 2.28`, w(2, 'thin')]]} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const L4 = at(scene, 4);
  const pe = w(2, 'petal');
  const Z = 270, zx = 1260, zy = 140;
  const zr = Z;
  const zO: P2 = [zx, zy + Z], zM: P2 = [zx + Z, zy + Z], zP: P2 = [zx + Z, zy], zN: P2 = [zx, zy];
  const sh = w(3, 'shaded');
  return (
    <>
      <Fig tintM={w(0, 'each')} tintN={w(0, 'half', 0, 0, 1)} petalAt={pe} glow={pul(f, w(2, 'bare'), w(2, 'bare') + 50) + pul(f, sh, sh + 40)}>
        <Pul d={FG.petal} a={w(3, 'petal')} b={w(3, 'petal') + 44} color={VIO} w={12} />
        <Poly p={FG.sq} start={L4} stroke={AMB} sw={10} />
      </Fig>
      <Label x={FX + 150} y={FY - 190} start={w(2, 'twice')} size={60} weight={900} color={VIO} bg>×2</Label>
      <Label x={FX + 362} y={FY - 400} start={w(2, 'bare')} size={60} weight={900} color="#0a8f60" bg>×0</Label>
      <EqSplit x={PX} y={170} end={L4} parts={[[T`\dfrac{1}{2} \times 4\pi`, w(0, 'half of')], [T`= 2\pi`, w(0, 'so')]]} />
      <EqSplit x={PX} y={350} end={L4} parts={[[T`2\pi + 2\pi`, w(1, 'together')], [T`= 4\pi`, w(1, 'four pi')]]} />
      <EqSplit x={PX} y={450} end={L4} parts={[[T`\text{quarter circle} = 4\pi`, w(1, 'whole')]]} />
      <EqSplit x={PX} y={560} end={L4} size={64} parts={[[cw(GRN, 'shaded'), sh], [W('='), w(3, 'same')], [cw(VIO, 'petal'), w(3, 'petal')]]} />
      <Win from={L4 - 6}>
        <Sv>
          <path d={`M${zM} L${zO} A${zr},${zr} 0 0 1 ${zP} Z`} fill={BLU} opacity={ease(f, w(4, 'two quarter'), 12)} />
          <path d={`M${zN} L${zP} A${zr},${zr} 0 0 1 ${zO} Z`} fill={AMT} opacity={ease(f, w(4, 'two quarter', 0, 14), 12)} />
          <path d={`M${zO} A${zr},${zr} 0 0 1 ${zP} A${zr},${zr} 0 0 1 ${zO} Z`} fill={VTS} opacity={ease(f, w(4, 'petal'), 12)} />
          <polygon points={pts(zO, zM, zP, zN)} fill="none" stroke={AMB} strokeWidth={6 + 8 * pul(f, w(4, 'cover'), w(4, 'cover') + 30)} strokeLinejoin="round" />
        </Sv>
        <Label x={zx - 40} y={zy - 8} start={L4} italic weight={900}>N</Label>
        <Label x={zx + Z + 36} y={zy + Z - 56} start={L4} italic weight={900}>M</Label>
        <Label x={zx - 40} y={zy + Z - 56} start={L4} italic weight={900}>O</Label>
        <Label x={zx + Z + 36} y={zy - 8} start={L4} italic weight={900}>P</Label>
      </Win>
      <EqSplit x={PX} y={450} parts={[[T`\pi + \pi`, w(4, 'quarter')], [T`= 2\pi`, w(4, 'two pi')]]} />
      <EqSplit x={PX} y={540} parts={[[T`2\pi = ${ac('4')} + ${vc('\\text{petal}')}`, w(4, 'cover')]]} />
      <EqSplit x={PX} y={640} parts={[[T`${vc('\\text{petal}')} = 2\pi - 4`, w(5, 'petal')]]} />
      <EqSplit x={PX} y={730} parts={[[T`${gc('\\text{shaded}')} = 2\pi - 4`, w(5, 'shaded')]]} />
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ i: number; l: string; v: string; start: number; strike: number; end: number }> = ({ i, l, v, start, strike, end }) => (
  <>
    <Chip x={PX} y={150} start={start} end={end} color={RED} soft><span>{l}</span><Tex tex={v} size={56} color={RED} /><span style={{ opacity: ease(useCurrentFrame(), strike, 8) }}>✗</span></Chip>
    <div style={{ display: 'none' }}>{i}</div>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const E = [L[1], L[2], L[3], INF];
  const ov = w(0, 'overlap');
  return (
    <>
      <Fig petalAt={ov} petalEnd={L[1]} sqAt={w(1, 'little')} sqEnd={L[2]}>
        {/* E: both quarter circles left red */}
        <path d={FG.qM} fill={REDT} stroke={RED} strokeWidth={5} opacity={ease(f, w(1, 'forgets'), 10) * (1 - ease(f, L[2], 8))} />
        <path d={FG.qN} fill={REDT} stroke={RED} strokeWidth={5} opacity={ease(f, w(1, 'forgets'), 10) * (1 - ease(f, L[2], 8))} />
        {/* C: both quarter circles and only half the square */}
        <path d={FG.qM} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, w(2, 'both'), 10) * (1 - ease(f, L[3], 8))} />
        <path d={FG.qN} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, w(2, 'both', 0, 12), 10) * (1 - ease(f, L[3], 8))} />
        <Poly p={[FG.O, FG.M, FG.P]} start={w(2, 'half')} end={L[3]} fill={AMT} stroke={AMB} sw={6} />
        {/* A: one half of the shaded shape */}
        <clipPath id="halfShade"><polygon points={pts(FG.O, [FX + 700, FY - 700], [FX + 700, FY])} /></clipPath>
        <g clipPath="url(#halfShade)" opacity={ease(f, w(3, 'half'), 12)}><path d={FG.shaded} fill={RED} opacity={0.55} /></g>
        <Seg a={FG.O} b={[FX + 440, FY - 440]} start={w(3, 'half')} dur={16} color={INK} w={6} dash="12 10" />
      </Fig>
      {/* D */}
      <TrapChip i={0} l="D" v={T`4\pi - 8`} start={w(0, 'choice')} strike={w(0, "you'd")} end={E[0]} />
      <EqSplit x={PX} y={290} end={E[0]} parts={[[T`2 \times (2\pi - 4)`, w(0, 'double')]]} />
      <Chip x={PX} y={410} start={w(0, 'counting')} end={E[0]} color={RED} soft>overlap counted twice</Chip>
      {/* E */}
      <TrapChip i={1} l="E" v={T`4\pi - 4`} start={w(1, 'choice')} strike={w(1, 'forgets')} end={E[1]} />
      <Chip x={PX} y={290} start={w(1, 'takes')} end={E[1]} color={AMB} soft>only the square removed</Chip>
      <Chip x={PX} y={410} start={w(1, 'forgets')} end={E[1]} color={RED} soft>both quarter circles left in</Chip>
      {/* C */}
      <TrapChip i={2} l="C" v={T`2\pi - 2`} start={w(2, 'choice')} strike={w(2, "you'd")} end={E[2]} />
      <EqSplit x={PX} y={290} end={E[2]} parts={[[T`4\pi - 2\pi - ${rc('2')}`, w(2, 'taking')]]} />
      <Chip x={PX} y={410} start={w(2, 'half')} end={E[2]} color={RED} soft>half the square, not all 4</Chip>
      {/* A */}
      <TrapChip i={3} l="A" v={T`\pi - 2`} start={w(3, 'choice')} strike={w(3, "you'd")} end={E[3]} />
      <EqSplit x={PX} y={290} parts={[[T`\dfrac{1}{2} \times (2\pi - 4)`, w(3, 'half')], [T`= \pi - 2`, w(3, 'stopped')]]} />
      <Chip x={PX} y={480} start={w(3, 'stopped')} color={RED} soft>only half of the shape</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; n8: number }> = ({ y = 260, n8 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: CX, top: y, width: CW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Same picture, but the quarter circle has radius <span style={{ opacity: ease(f, n8, 8), fontWeight: 900, color: GRN }}>8</span>. What is the area of the shaded region?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n8 = wf(scene, 0, 'eight');
  const sh = wf(scene, 1, 'shaded');
  return (
    <>
      <Fig label="8" labelAt={n8} pulse={n8} glow={pul(f, sh, sh + 50)} />
      <Chip x={CX} y={110} start={0} color={GRN} size={60}>Your turn!</Chip>
      <VCard n8={n8} />
      <Chip x={CX} y={560} start={sh} color={GRN} soft>shaded area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <PauseFig label="8" />
    <Chip x={CX} y={110} start={0} color={GRN} size={60}>Your turn!</Chip>
    <VCard n8={-20} />
    <Chip x={CX} y={560} start={-20} color={GRN} soft>shaded area = ?</Chip>
    <Countdown scene={scene} seconds={5} x={730} y={500} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Fig label="8" sqAt={w(1, 'little')} labelEnd={w(1, 'radius') - 8} glow={pul(f, L4, L4 + 60)}>
        <path d={FG.qM} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, w(2, 'two quarter'), 12)} />
        <path d={FG.qN} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, w(2, 'two quarter', 0, 14), 12)} />
        <Dot p={FG.M} start={w(1, 'radius')} color={VIO} r={17} />
        <Dot p={FG.N} start={w(1, 'radius')} color={VIO} r={17} />
      </Fig>
      <Label x={FX + 150} y={FY + 10} start={w(1, 'radius')} color={AMB} weight={900}>4</Label>
      <Label x={FX - 40} y={FY - 180} start={w(1, 'radius')} color={AMB} weight={900}>4</Label>
      <EqSplit x={PX} y={115} parts={[[T`\pi \times 8 \times 8`, w(0, 'pi')], [T`= 64\pi`, w(0, 'sixty-four')]]} />
      <EqSplit x={PX} y={225} parts={[[T`\dfrac{1}{4} \times 64\pi`, w(0, 'quarter')], [T`= 16\pi`, w(0, 'sixteen')]]} />
      <EqSplit x={PX} y={420} parts={[[T`4 \times 4`, w(1, 'four times')], [T`= ${ac('16')}`, w(1, 'sixteen')]]} />
      <EqSplit x={PX} y={510} parts={[[bc('4\\pi'), w(2, 'four pi')], [T`+ ${bc('4\\pi')}`, w(2, 'each')], [T`= 8\pi`, w(2, 'eight')]]} />
      <EqSplit x={PX} y={620} end={L4} size={76} parts={[[T`16\pi`, w(3, 'sixteen')], [T`- 8\pi`, w(3, 'minus')], [T`- 16`, w(3, 'minus', 0, 0, 1)], [T`=\;?`, w(3, 'leaves')]]} />
      <EqSplit x={PX} y={620} size={96} box lastColor={OK} parts={[[T`8\pi - 16`, L4 + 2]]} />
      <Confetti x={1740} y={600} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wq(scene);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const bare = w(0, 'bare');
  return (
    <>
      <Fig petalAt={w(0, 'doubled')} petalEnd={L1} sqAt={L1 + 10} glow={pul(f, bare, bare + 50)}>
        <path d={FG.qM} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, L1 + 30, 12)} />
        <path d={FG.qN} fill={BLU} stroke={INK} strokeWidth={4} opacity={ease(f, L1 + 30, 12)} />
      </Fig>
      <EqSplit x={PX} y={250} end={L1} size={64} parts={[[cw(GRN, 'bare part'), bare], [W('='), w(0, 'equals')], [cw(VIO, 'doubled part'), w(0, 'doubled')]]} />
      <Chip x={PX} y={280} start={w(1, 'squares')} end={L2} color={AMB} soft>squares</Chip>
      <Chip x={PX} y={400} start={w(1, 'quarter')} end={L2} color={C.blue} soft>quarter circles</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those curves coming!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-whole': SolWhole,
  'sol1-white': SolWhite,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question's figure with "4"; no square, centres, petal colour or answer.
export const Thumb: React.FC = () => {
  const g = mkG(70, 570, 125);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['The Curvy', <span key="u" style={{ color: RED }}>Leftover</span>]}>
      <div style={{ position: 'relative', width: 660, height: 640 }}>
        <svg width={660} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={g.quarter} fill="#eceff7" />
          <path d={g.shaded} fill="#a9e6cb" />
          <path d={g.hA} fill="#fff" />
          <path d={g.hB} fill="#fff" />
          <path d={g.hAo} fill="none" stroke={INK} strokeWidth={7} />
          <path d={g.hBo} fill="none" stroke={INK} strokeWidth={7} />
          <path d={`M${g.A} A${g.R},${g.R} 0 0 0 ${g.B}`} fill="none" stroke={INK} strokeWidth={8} />
          <line x1={g.O[0]} y1={g.O[1]} x2={g.A[0]} y2={g.A[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <line x1={g.O[0]} y1={g.O[1]} x2={g.B[0]} y2={g.B[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: g.M[0] - 20, top: 578, fontSize: 56, fontWeight: 900 }}>4</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
