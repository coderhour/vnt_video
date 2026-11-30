import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';
import WORDS from './words.json';

export const SLUG = '2026-11-29-square-wedged-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
type Words = Record<string, [string, number][]>;
/** Frame (scene-relative) of a spoken phrase in line i (word timing from words.json); nth = which occurrence. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const R3 = Math.sqrt(3);
const HT = 300 * R3; // true apex height of the side-6 triangle (519.6 px)
const HO = 460; // off-scale apex height (before the pause)

const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- geometry ----------
type Geo = { cx: number; by: number; bw: number; H: number };
const geo = (g: Geo) => {
  const s = (g.bw * g.H) / (g.bw + g.H); // top corners exactly on the sides
  return { ax: g.cx, ay: g.by - g.H, lx: g.cx - g.bw / 2, rx: g.cx + g.bw / 2, by: g.by, s, sx0: g.cx - s / 2, sx1: g.cx + s / 2, sy: g.by - s };
};
const G6 = (H: number): Geo => ({ cx: 960, by: 760, bw: 600, H });
type Fx = { ox: number; oy: number; k: number };
const X = (F: Fx, x: number) => F.ox + F.k * x;
const Y = (F: Fx, y: number) => F.oy + F.k * y;
const F_SOL: Fx = { ox: -440, oy: -50, k: 1 };
const RX = 1010; // right panel x in the solution scenes

const SvgL: React.FC<{ F: Fx; children: React.ReactNode }> = ({ F, children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <g transform={`translate(${F.ox} ${F.oy}) scale(${F.k})`}>{children}</g>
  </svg>
);

/** SVG group that fades in at `from` and out at `to`. */
const G: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <g opacity={ease(f, from, 10) * (1 - ease(f, to - 8, 8))}>{children}</g>;
};

/** Line that draws itself on from (x1,y1) to (x2,y2). */
const Ln: React.FC<{ a: [number, number]; b: [number, number]; from: number; dur?: number; to?: number; color?: string; w?: number; dash?: string }> = ({ a, b, from, dur = 18, to = INF, color = C.ink, w = 7, dash }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const p = ease(f, from, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, to - 8, 8)} />;
};

/** The triangle, with the square on top of it. */
const Body: React.FC<{ g: Geo; sqFill?: number; sqW?: number }> = ({ g, sqFill = 0.25, sqW = 7 }) => {
  const o = geo(g);
  return (
    <>
      <polygon points={`${o.ax},${o.ay} ${o.lx},${o.by} ${o.rx},${o.by}`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      <rect x={o.sx0} y={o.sy} width={o.s} height={o.s} fill={GRN} fillOpacity={sqFill} stroke={GRN} strokeWidth={sqW} strokeLinejoin="round" />
    </>
  );
};
/** Dimension line under the base, with end ticks (and a middle tick when `mid`). */
const Dim: React.FC<{ g: Geo; mid?: number; to?: number }> = ({ g, mid = INF, to = INF }) => {
  const f = useCurrentFrame();
  const o = geo(g);
  const y = o.by + 36;
  if (f >= to) return null;
  return (
    <g stroke={MET} strokeWidth={5} opacity={1 - ease(f, to - 8, 8)}>
      <line x1={o.lx} y1={y} x2={o.rx} y2={y} />
      <line x1={o.lx} y1={y - 12} x2={o.lx} y2={y + 12} />
      <line x1={o.rx} y1={y - 12} x2={o.rx} y2={y + 12} />
      {f >= mid && <line x1={o.ax} y1={y - 12} x2={o.ax} y2={y + 12} />}
    </g>
  );
};

// ---------- html pieces ----------
/** Text centred on (x, y) in screen px. */
const Tag: React.FC<{ x: number; y: number; from?: number; to?: number; size?: number; color?: string; bg?: boolean; italic?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, from = 0, to = INF, size = 56, color = C.ink, bg = false, italic = false, weight = 900, children,
}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * ease(f, from, 10)})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, fontStyle: italic ? 'italic' : 'normal',
      opacity: ease(f, from, 8) * (1 - ease(f, to - 7, 7)), lineHeight: 1.1, ...(bg ? { background: 'rgba(255,255,255,0.92)', borderRadius: 14, padding: '2px 12px' } : {}) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + Math.max(8, s.lines[i].frames - 14);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A square sits inside {mk(m1, <>an equilateral triangle with side length <Tex tex="6" size={sz} /></>)}. One side of the square lies on a side of the triangle, and {mk(m2, 'the other two corners of the square touch the other two sides')}, as shown. {mk(m3, 'What is the side length of the square?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 150, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      An equilateral triangle has a height of <Tex tex="6" size={sz} />. A square sits inside it the same way: one side on the base, and the other two corners on the other two sides. What is the side length of the square?
    </div>
  );
};

const CH = [T`4\sqrt3-6`, T`6\sqrt3-9`, T`3\sqrt3-3`, T`6-2\sqrt3`, T`12\sqrt3-18`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; okAt?: number; w?: number }> = ({ x, y, size, start = 0, pulses = [], okAt = INF, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 4 && f >= okAt;
        const gp = ok ? pop(f, okAt) : 1;
        return (
          <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={ok ? '#fff' : C.ink} />
            {ok ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figure pieces shared by scenes ----------
const F_Q: Fx = { ox: 898, oy: -80, k: 0.7 };
const F_A: Fx = { ox: -35, oy: 284, k: 0.62 };
const F_I: Fx = { ox: 0, oy: -20, k: 1 };
const GO = G6(HO);
const goo = geo(GO);
const GT = G6(HT);
const gt = geo(GT);
const DIM_Y = 760 + 36;

const SixLabel: React.FC<{ F: Fx; size?: number; from?: number; to?: number }> = ({ F, size = 56, from = 0, to = INF }) => (
  <Tag x={X(F, 960)} y={Y(F, DIM_Y + 48)} size={size} from={from} to={to}>6</Tag>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const F = F_I;
  return (
    <>
      <SvgL F={F}>
        <Body g={GO} />
        <Dim g={GO} />
      </SvgL>
      <SixLabel F={F} />
      <Tag x={X(F, 960)} y={Y(F, goo.sy - 70)} size={90} color={VIO} from={wd(scene, 0, 'how')}>?</Tag>
      <Chip x={1330} y={420} start={wd(scene, 0, 'guess')} color={VIO} size={60}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const F: Fx = { ox: F_I.ox + (F_Q.ox - F_I.ox) * k, oy: F_I.oy + (F_Q.oy - F_I.oy) * k, k: 1 + (F_Q.k - 1) * k };
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [wd(scene, 4, 'choice a'), wd(scene, 4, 'choice b'), wd(scene, 5, 'choice c'), wd(scene, 5, 'choice d'), wd(scene, 5, 'choice e')];
  return (
    <>
      <SvgL F={F}>
        <Body g={GO} />
        <Dim g={GO} />
      </SvgL>
      <SixLabel F={F} size={50} />
      <Tag x={X(F, 960)} y={Y(F, goo.sy - 70)} size={72} color={VIO}>?</Tag>
      <QCard w={1250} sz={48} y={150} m1={wd(scene, 1, 'equilateral')} m2={wd(scene, 2, 'its')} m3={wd(scene, 3, 'what')} />
      <ChoiceRow x={60} y={620} size={52} start={L(1, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F_A;
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulse = (s: number) => 0.5 + 0.5 * Math.sin(((f - s) / 10) * Math.PI);
  const b0 = wd(scene, 0, 'bottom'), c0 = wd(scene, 0, 'top');
  return (
    <>
      <QCard w={1800} sz={46} y={120} />
      <ChoiceRow x={60} y={355} size={46} />
      <SvgL F={F}>
        <Body g={GO} />
        <Dim g={GO} />
        <G from={b0} to={c0}>
          <line x1={goo.sx0} y1={760} x2={goo.sx1} y2={760} stroke={OK} strokeWidth={14 + 6 * pulse(b0)} strokeLinecap="round" />
        </G>
        <G from={c0}>
          <circle cx={goo.sx0} cy={goo.sy} r={14 + 3 * pulse(c0)} fill={VIO} />
          <circle cx={goo.sx1} cy={goo.sy} r={14 + 3 * pulse(c0)} fill={VIO} />
        </G>
      </SvgL>
      <SixLabel F={F} size={48} />
      <Tag x={X(F, 960)} y={Y(F, goo.sy - 70)} size={64} color={VIO} italic to={L(1, 0)}>?</Tag>
      <Tag x={X(F, 960)} y={Y(F, goo.sy - 62)} size={72} color={VIO} italic from={wd(scene, 1, 's')}>s</Tag>
    </>
  );
};

// ---------- try1 / try2 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={46} y={120} />
    <ChoiceRow x={60} y={355} size={46} />
    <SvgL F={F_A}>
      <Body g={GO} />
      <Dim g={GO} />
    </SvgL>
    <SixLabel F={F_A} size={48} />
    <Tag x={X(F_A, 960)} y={Y(F_A, goo.sy - 62)} size={72} color={VIO} italic>s</Tag>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '1300px 440px' }}>
      <Countdown scene={scene} seconds={5} x={1300} y={695} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1: heights ----------
const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = ease(f, wd(scene, 0, 'first'), 36);
  const g = G6(HO + (HT - HO) * m);
  const o = geo(g);
  const hAt = wd(scene, 3, 'three');
  return (
    <>
      <SvgL F={F}>
        <Body g={g} />
        <Dim g={g} mid={wd(scene, 1, 'splits')} />
        <Ln a={[960, o.ay]} b={[960, 760]} from={wd(scene, 1, 'drop')} dur={26} color={MET} w={6} dash="14 12" />
        <G from={wd(scene, 2, 'by')}>
          <polygon points={`${o.ax},${o.ay} ${o.lx},760 960,760`} fill={AMB} fillOpacity={0.2} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        </G>
      </SvgL>
      <SixLabel F={F} />
      <Tag x={X(F, 810)} y={Y(F, DIM_Y + 48)} from={wd(scene, 1, 'three', 0)}>3</Tag>
      <Tag x={X(F, 1110)} y={Y(F, DIM_Y + 48)} from={wd(scene, 1, 'three', 1)}>3</Tag>
      <Tag x={X(F, 735)} y={Y(F, 455)} color={AMB} from={wd(scene, 2, 'by')}>6</Tag>
      <Tag x={X(F, 960)} y={Y(F, 620)} bg color={AMB} from={wd(scene, 2, 'height')} to={hAt}>h</Tag>
      <Tag x={X(F, 960)} y={Y(F, 620)} bg color={OK} from={hAt}>3√3</Tag>
      <Eq x={RX} y={210} start={wd(scene, 0, 'how')} end={L(1, 0)} tex={T`\text{height} = ?`} />
      <EqSplit x={RX} y={230} parts={[[T`h^2 =`, wd(scene, 2, 'height')], [T`6^2`, wd(scene, 2, 'six')], [T`{}- 3^2`, wd(scene, 2, 'minus')], [T`= 27`, wd(scene, 2, 'twenty-seven')]]} />
      <EqSplit x={RX} y={380} parts={[[T`h = \sqrt{27}`, wd(scene, 3, 'root')], [T`= 3\sqrt3`, wd(scene, 3, 'three')]]} lastColor={OK} />
    </>
  );
};

const Arc: React.FC<{ d: string; from: number }> = ({ d, from }) => (
  <G from={from}>
    <path d={d} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
  </G>
);

const SolTop: SceneComponent = ({ scene }) => {
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const sm = `${gt.ax},${gt.ay} ${gt.sx0},${gt.sy} ${gt.sx1},${gt.sy}`;
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} />
        <Dim g={GT} />
        <Ln a={[960, gt.ay]} b={[960, 760]} from={0} dur={1} color={MET} w={5} dash="14 12" />
        <G from={wd(scene, 0, 'small')}>
          <polygon points={sm} fill={VIO} fillOpacity={0.24} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        </G>
        <Arc from={wd(scene, 1, 'sixty')} d={`M ${gt.ax - 20} ${gt.ay + 34.6} A 40 40 0 0 0 ${gt.ax + 20} ${gt.ay + 34.6}`} />
        <Arc from={wd(scene, 1, 'sixty', 0, 8)} d={`M ${gt.sx0 + 40} ${gt.sy} A 40 40 0 0 0 ${gt.sx0 + 20} ${gt.sy - 34.6}`} />
        <Arc from={wd(scene, 1, 'sixty', 0, 16)} d={`M ${gt.sx1 - 40} ${gt.sy} A 40 40 0 0 1 ${gt.sx1 - 20} ${gt.sy - 34.6}`} />
      </SvgL>
      <SixLabel F={F} />
      <Tag x={X(F, 960)} y={Y(F, gt.ay - 48)} size={50} color={VIO} from={wd(scene, 1, 'sixty')}>60°</Tag>
      <Tag x={X(F, 770)} y={Y(F, 440)} size={50} color={VIO} from={wd(scene, 1, 'sixty', 0, 8)}>60°</Tag>
      <Tag x={X(F, 1150)} y={Y(F, 440)} size={50} color={VIO} from={wd(scene, 1, 'sixty', 0, 16)}>60°</Tag>
      <Chip x={RX} y={170} start={wd(scene, 1, 'equilateral')} color={VIO} size={56}>equilateral too!</Chip>
      <Label x={RX} y={330} start={wd(scene, 2, 'side')} size={50}>Big triangle: side 6</Label>
      <EqSplit x={RX} y={395} parts={[[T`\text{height } 3\sqrt3`, wd(scene, 2, 'three')], [T`= \dfrac{\sqrt3}{2}\cdot 6`, wd(scene, 2, 'root', 1)]]} />
      <Label x={RX} y={560} start={wd(scene, 2, 'so')} size={50} color={VIO}>Small triangle: side s</Label>
      <Eq x={RX} y={625} start={wd(scene, 2, 'gives')} tex={T`\text{height } \dfrac{\sqrt3}{2}\,s`} color={VIO} />
      <Tag x={X(F, 960)} y={Y(F, 400)} size={48} color={VIO} bg from={wd(scene, 2, 'root', 2)}>
        <Tex tex={T`\dfrac{\sqrt3}{2}s`} size={50} color={VIO} />
      </Tag>
    </>
  );
};

const Brace: React.FC<{ from: number }> = ({ from }) => (
  <G from={from}>
    <path d={`M 1272 ${gt.ay} L 1296 ${gt.ay} L 1296 506 L 1318 500 L 1296 494 L 1296 760 L 1272 760`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
  </G>
);
const AltSplit: React.FC<{ from: number }> = ({ from }) => (
  <G from={from}>
    <line x1={960} y1={760} x2={960} y2={gt.sy} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
    <line x1={960} y1={gt.sy} x2={960} y2={gt.ay} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
  </G>
);

const SolSolve: SceneComponent = ({ scene }) => {
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const sm = `${gt.ax},${gt.ay} ${gt.sx0},${gt.sy} ${gt.sx1},${gt.sy}`;
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} />
        <Dim g={GT} />
        <polygon points={sm} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        <AltSplit from={wd(scene, 0, 's')} />
        <Brace from={wd(scene, 0, 'equals')} />
      </SvgL>
      <SixLabel F={F} />
      <Tag x={X(F, 1010)} y={Y(F, 630)} italic size={60} color={GRN} bg from={wd(scene, 0, 's')}>s</Tag>
      <Tag x={X(F, 960)} y={Y(F, 395)} size={48} color={VIO} bg>
        <Tex tex={T`\dfrac{\sqrt3}{2}s`} size={50} color={VIO} />
      </Tag>
      <Tag x={X(F, 1385)} y={Y(F, 500)} size={52} from={wd(scene, 0, 'three', 1)}>3√3</Tag>
      <EqSplit x={RX} y={110} parts={[[gc('s') + T`\,+`, wd(scene, 0, 's')], [vc(T`\dfrac{\sqrt3}{2}s`), wd(scene, 0, 'plus')], [T`= 3\sqrt3`, wd(scene, 0, 'equals')]]} />
      <EqSplit x={RX} y={290} size={50} parts={[[T`2s+\sqrt3\,s`, wd(scene, 1, 'double')], [T`=(2+\sqrt3)\,s`, wd(scene, 1, 'pull')], [T`= 6\sqrt3`, wd(scene, 1, 'equals')]]} />
      <EqSplit x={RX} y={375} parts={[[T`s =`, wd(scene, 2, 'so')], [T`\dfrac{6\sqrt3}{2+\sqrt3}`, wd(scene, 2, 'six')]]} />
      <Eq x={1400} y={390} start={wd(scene, 3, 'multiply')} tex={T`\times\ \dfrac{2-\sqrt3}{2-\sqrt3}`} color={AMB} />
      <EqSplit x={RX} y={560} end={L(4, 0)} parts={[[T`(2+\sqrt3)(2-\sqrt3)`, wd(scene, 3, 'bottom')]]} />
      <EqSplit x={RX} y={660} end={L(4, 0)} parts={[[T`=4-3`, wd(scene, 3, 'four')], [T`=1`, wd(scene, 3, 'one')]]} />
      <EqSplit x={RX} y={560} parts={[[T`6\sqrt3\cdot 2`, wd(scene, 4, 'six')], [T`= 12\sqrt3`, wd(scene, 4, 'twelve')]]} />
      <EqSplit x={RX} y={670} parts={[[T`6\sqrt3\cdot\sqrt3`, wd(scene, 4, 'six', 1)], [T`= 18`, wd(scene, 4, 'eighteen')]]} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const rev = wd(scene, 1, 'twelve');
  const end = lineEnd(scene, 1);
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} sqFill={0.32} />
        <Dim g={GT} />
      </SvgL>
      <SixLabel F={F} />
      <EqSplit x={RX} y={170} end={rev} parts={[[T`s =`, wd(scene, 0, 'so')], [<div key="b" style={{ width: 300, height: 90, border: `6px dashed ${MET}`, borderRadius: 16 }} />, wd(scene, 0, 'is')]]} size={80} />
      <div style={{ position: 'absolute', left: RX, top: 160, transform: `scale(${f >= rev ? 0.9 + 0.1 * pop(f, rev) : 0})`, transformOrigin: '0 50%' }}>
        {f >= rev && <Tex tex={T`s = 12\sqrt3 - 18`} size={84} color={OK} />}
      </div>
      <Confetti x={X(F, 1300)} y={260} start={end} seed={29} />
      <Chime start={end} />
      <ChoiceRow x={RX} y={280} size={46} w={900} start={wd(scene, 2, "that's")} okAt={wd(scene, 2, 'e')} />
      <EqSplit x={RX} y={650} parts={[[T`12\sqrt3`, wd(scene, 2, 'twelve')], [T`< 21`, wd(scene, 2, 'under')]]} />
      <Eq x={RX} y={745} start={wd(scene, 2, 'just')} tex={T`s < 3`} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const baseOn = ease(f, wd(scene, 0, 'bottom'), 14);
  const gx = gt.sx0, hx = gt.sx1;
  const end = (i: number) => (i < scene.lines.length ? at(scene, i, 0) : INF);
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} />
        <Dim g={GT} to={wd(scene, 1, 'the')} />
        <G from={wd(scene, 0, 'bottom')} to={wd(scene, 1, 'square')}>
          <line x1={gt.lx} y1={760} x2={gt.rx} y2={760} stroke={AMB} strokeWidth={16} strokeLinecap="round" opacity={baseOn} />
        </G>
        <G from={wd(scene, 1, 'square')}>
          <line x1={gt.lx} y1={760} x2={gx} y2={760} stroke={AMB} strokeWidth={16} strokeLinecap="round" />
          <line x1={gx} y1={760} x2={hx} y2={760} stroke={GRN} strokeWidth={16} strokeLinecap="round" />
          <line x1={hx} y1={760} x2={gt.rx} y2={760} stroke={AMB} strokeWidth={16} strokeLinecap="round" />
        </G>
        <G from={wd(scene, 2, 'each')}>
          <polygon points={`${gt.lx},760 ${gx},760 ${gx},${gt.sy}`} fill={AMB} fillOpacity={0.22} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M ${gx - 28} 760 L ${gx - 28} 732 L ${gx} 732`} fill="none" stroke={C.ink} strokeWidth={5} />
          <path d={`M ${gt.lx + 50} 760 A 50 50 0 0 0 ${gt.lx + 25} 716.7`} fill="none" stroke={C.ink} strokeWidth={6} />
          <path d={`M ${gx} ${gt.sy + 40} A 40 40 0 0 1 ${gx - 20} ${gt.sy + 34.6}`} fill="none" stroke={C.ink} strokeWidth={6} />
        </G>
      </SvgL>
      <Tag x={X(F, 960)} y={Y(F, DIM_Y + 48)} to={wd(scene, 1, 'the')}>6</Tag>
      <Tag x={X(F, 740)} y={Y(F, 825)} size={50} color={AMB} from={wd(scene, 1, 'gap')} to={wd(scene, 3, 'over')}>gap</Tag>
      <Tag x={X(F, 960)} y={Y(F, 825)} size={56} color={GRN} italic from={wd(scene, 1, 'square')}>s</Tag>
      <Tag x={X(F, 1180)} y={Y(F, 825)} size={50} color={AMB} from={wd(scene, 1, 'gap', 0, 6)} to={wd(scene, 3, 'over')}>gap</Tag>
      <Tag x={X(F, 740)} y={Y(F, 830)} size={48} color={AMB} from={wd(scene, 3, 'over')} to={end(5)}><Tex tex={T`\dfrac{s}{\sqrt3}`} size={48} color={AMB} /></Tag>
      <Tag x={X(F, 1180)} y={Y(F, 830)} size={48} color={AMB} from={wd(scene, 3, 'over')} to={end(5)}><Tex tex={T`\dfrac{s}{\sqrt3}`} size={48} color={AMB} /></Tag>
      <Tag x={X(F, 600)} y={Y(F, 715)} size={48} color={C.ink} from={wd(scene, 2, 'thirty-sixty-ninety')}>60°</Tag>
      <Tag x={X(F, 770)} y={Y(F, 450)} size={48} color={C.ink} from={wd(scene, 2, 'thirty-sixty-ninety', 0, 8)}>30°</Tag>
      <Tag x={X(F, 795)} y={Y(F, 640)} size={54} color={GRN} italic from={wd(scene, 2, 's')}>s</Tag>
      <EqSplit x={RX} y={200} end={L(5, 0)} parts={[[T`\text{long leg} = \sqrt3`, wd(scene, 3, 'root')], [T`\cdot\,\text{short leg}`, wd(scene, 3, 'times')]]} />
      <EqSplit x={RX} y={300} end={L(5, 0)} color={AMB} parts={[[T`\text{gap} =`, wd(scene, 3, 'each')], [T`\dfrac{s}{\sqrt3}`, wd(scene, 3, 'over')]]} />
      <Eq x={RX} y={470} start={L(4, 0.08)} end={L(5, 0)} tex={T`6 = s + \dfrac{2s}{\sqrt3}`} />
      <Eq x={RX} y={640} start={L(4, 0.55)} end={L(5, 0)} tex={T`6\sqrt3 = \sqrt3\,s + 2s`} />
      <Label x={RX} y={170} start={wd(scene, 5, 'same')} end={L(6, 0)} size={50} color={AMB}>Solution 2</Label>
      <Eq x={RX} y={235} size={50} start={wd(scene, 5, 'same')} end={L(6, 0)} tex={T`\sqrt3\,s + 2s = (2+\sqrt3)\,s = 6\sqrt3`} />
      <Label x={RX} y={380} start={wd(scene, 5, 'equation')} end={L(6, 0)} size={50} color={VIO}>Solution 1</Label>
      <Eq x={RX} y={445} start={wd(scene, 5, 'equation')} end={L(6, 0)} tex={T`(2+\sqrt3)\,s = 6\sqrt3`} />
      <Chip x={RX} y={590} start={wd(scene, 5, 'equation', 0, 10)} end={L(6, 0)} color={OK} size={58}>same!</Chip>
      <Eq x={RX} y={700} start={wd(scene, 5, 'twelve')} end={L(6, 0)} tex={T`s = 12\sqrt3 - 18`} color={OK} />
      <Card x={RX - 30} y={230} w={900} h={260} start={wd(scene, 6, 'when')} color={VIO} />
      <Label x={RX + 20} y={270} start={wd(scene, 6, 'when', 0, 4)} size={56}>Know 30-60-90?</Label>
      <Label x={RX + 20} y={380} start={wd(scene, 6, 'skip')} size={56} color={VIO}>Skip the height.</Label>
    </>
  );
};

// ---------- traps ----------
const F_TR: Fx = { ox: -388, oy: 28, k: 0.8 };
const CX = 720; // card x
const Traps: SceneComponent = ({ scene }) => {
  const F = F_TR;
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardEnd = (i: number) => L(i, 0);
  const D1 = wd(scene, 7, 'using');
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} />
        <Dim g={GT} />
        <Ln a={[960, gt.ay]} b={[960, 760]} from={D1} dur={20} color={MET} w={6} dash="14 12" />
        <G from={D1}>
          <line x1={960} y1={586.8} x2={960} y2={760} stroke={RED} strokeWidth={12} strokeLinecap="round" />
          <circle cx={960} cy={586.8} r={14} fill={RED} />
        </G>
      </SvgL>
      <SixLabel F={F} size={60} />
      <Tag x={X(F, 740)} y={Y(F, 880)} size={60} color={RED} from={wd(scene, 4, 'root', 1)} to={L(6, 0)}><Tex tex={T`\sqrt3`} size={60} color={RED} /></Tag>
      <Tag x={X(F, 1180)} y={Y(F, 880)} size={60} color={RED} from={wd(scene, 4, 'root', 1)} to={L(6, 0)}><Tex tex={T`\sqrt3`} size={60} color={RED} /></Tag>
      <Tag x={X(F, 960)} y={Y(F, 640)} size={64} color={RED} italic from={wd(scene, 4, 'three', 1)} to={L(6, 0)}>3?</Tag>
      <Tag x={X(F, 1015)} y={Y(F, 673)} size={60} color={RED} bg from={D1}><Tex tex={T`\sqrt3`} size={60} color={RED} /></Tag>
      <Tag x={X(F, 1175)} y={Y(F, 400)} size={56} color={MET} from={D1}><Tex tex={T`3\sqrt3`} size={56} color={MET} /></Tag>

      <Label x={CX} y={200} start={wd(scene, 0, 'each')} end={L(1, 0)} size={64} weight={900}>Every wrong choice hides a slip</Label>

      {/* B */}
      <Card x={CX} y={160} w={1160} h={640} start={L(1, 0)} end={cardEnd(2)} />
      <Chip x={CX + 40} y={190} start={wd(scene, 1, 'choice b')} end={cardEnd(2)} color={RED} size={56}>B<Tex tex={T`\ 6\sqrt3-9`} size={58} color="#fff" /></Chip>
      <Eq x={CX + 40} y={320} start={wd(scene, 1, 'half')} end={cardEnd(2)} tex={T`6\sqrt3-9 = \dfrac12\,(12\sqrt3-18)`} />
      <Label x={CX + 40} y={480} start={wd(scene, 1, 'using')} end={cardEnd(2)} size={52} color={RED}>side 3, not 6</Label>
      <Tag x={1680} y={655} size={72} color={RED} from={wd(scene, 1, 'using', 0, 10)} to={cardEnd(2)}>3</Tag>

      <SvgL F={{ ox: 0, oy: 0, k: 1 }}>
        <G from={wd(scene, 1, 'using')} to={cardEnd(2)}>
          <polygon points="1560,600 1800,600 1680,392" fill="none" stroke={RED} strokeWidth={6} strokeLinejoin="round" />
        </G>
      </SvgL>

      {/* C */}
      <Card x={CX} y={160} w={1160} h={640} start={L(2, 0)} end={cardEnd(4)} />
      <Chip x={CX + 40} y={190} start={wd(scene, 2, 'choice c')} end={cardEnd(4)} color={RED} size={56}>C<Tex tex={T`\ 3\sqrt3-3`} size={58} color="#fff" /></Chip>
      <Eq x={CX + 40} y={340} start={wd(scene, 2, 'solves')} end={cardEnd(4)} tex={T`s + \sqrt3\,s = 6`} />
      <Eq x={CX + 40} y={500} start={wd(scene, 3, 'root')} end={cardEnd(4)} tex={rc(T`\dfrac{\sqrt3}{2}\,s`)} />
      <Strike x={CX + 25} y={578} w={190} start={wd(scene, 3, 'used')} end={cardEnd(4)} />
      <Label x={CX + 330} y={525} start={wd(scene, 3, 'gap', 1)} end={cardEnd(4)} size={56}>→</Label>
      <Eq x={CX + 440} y={500} start={wd(scene, 3, 'over', 1)} end={cardEnd(4)} tex={gc(T`\dfrac{s}{\sqrt3}`)} />

      {/* D */}
      <Card x={CX} y={160} w={1160} h={640} start={L(4, 0)} end={cardEnd(6)} />
      <Chip x={CX + 40} y={190} start={wd(scene, 4, 'choice d')} end={cardEnd(6)} color={RED} size={56}>D<Tex tex={T`\ 6-2\sqrt3`} size={58} color="#fff" /></Chip>
      <Eq x={CX + 40} y={310} start={wd(scene, 4, 'guessing')} end={cardEnd(6)} tex={T`\text{guess } s = 3`} />
      <Eq x={CX + 40} y={410} start={wd(scene, 4, 'each')} end={cardEnd(6)} tex={T`\text{gap} = \dfrac{3}{\sqrt3} = \sqrt3`} />
      <Eq x={CX + 40} y={590} start={wd(scene, 4, 'root', 1)} end={wd(scene, 5, 'smaller')} tex={T`6 - 2\sqrt3`} />
      <Eq x={CX + 40} y={590} start={wd(scene, 5, 'smaller')} end={cardEnd(6)} tex={T`6 - 2\sqrt3 < 3`} />
      <Chip x={CX + 560} y={605} start={wd(scene, 5, 'guess')} end={cardEnd(6)} color={RED} size={52}>✗ doesn't check</Chip>

      {/* A */}
      <Card x={CX} y={160} w={1160} h={640} start={L(6, 0)} />
      <Chip x={CX + 40} y={190} start={wd(scene, 6, 'choice a')} color={RED} size={56}>A<Tex tex={T`\ 4\sqrt3-6`} size={58} color="#fff" /></Chip>
      <Eq x={CX + 40} y={320} start={wd(scene, 6, 'one third')} tex={T`4\sqrt3-6 = \dfrac13\,(12\sqrt3-18)`} />
      <Label x={CX + 40} y={470} start={wd(scene, 7, 'using')} size={52} color={RED}>used the center height</Label>
      <Eq x={CX + 40} y={540} start={wd(scene, 7, 'whole')} tex={T`\sqrt3 \;\text{instead of}\; 3\sqrt3`} color={RED} />
      <Eq x={CX + 40} y={635} start={wd(scene, 8, 'one third')} tex={T`\dfrac13 \cdot 3\sqrt3 = \sqrt3`} />
    </>
  );
};

// ---------- variant ----------
const GV: Geo = { cx: 600, by: 830, bw: 12 / R3 * 80, H: 480 };
const gv = geo(GV);
const F_V: Fx = { ox: 0, oy: 0, k: 1 };
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SvgL F={F_V}>
        <Body g={GV} />
        <Ln a={[GV.cx, gv.ay]} b={[GV.cx, GV.by]} from={wd(scene, 0, 'height')} dur={26} color={MET} w={6} dash="14 12" />
      </SvgL>
      <Tag x={GV.cx + 26} y={gv.ay + 115} bg size={52} color={C.ink} from={wd(scene, 0, 'six')}>6</Tag>
      <Chip x={RX} y={250} start={wd(scene, 0, 'height')} color={VIO} size={58}>height = 6</Chip>
      <Chip x={RX} y={400} start={wd(scene, 1, 'same')} color={GRN} soft size={58}>same square setup</Chip>
      <Label x={RX} y={560} start={wd(scene, 1, 'what')} size={96} weight={900} color={VIO}>s = ?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={46} y={120} />
    <SvgL F={F_V}>
      <Body g={GV} />
      <Ln a={[GV.cx, gv.ay]} b={[GV.cx, GV.by]} from={0} dur={1} color={MET} w={6} dash="14 12" />
    </SvgL>
    <Tag x={GV.cx + 26} y={gv.ay + 115} bg size={52} color={C.ink}>6</Tag>
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rev = wd(scene, 3, 'twelve');
  const end = lineEnd(scene, 3);
  const sm = `${gv.ax},${gv.ay} ${gv.sx0},${gv.sy} ${gv.sx1},${gv.sy}`;
  return (
    <>
      <SvgL F={F_V}>
        <Body g={GV} sqFill={0.32} />
        <Ln a={[GV.cx, gv.ay]} b={[GV.cx, GV.by]} from={0} dur={1} color={MET} w={6} dash="14 12" />
        <G from={wd(scene, 0, 'stack')}>
          <polygon points={sm} fill={VIO} fillOpacity={0.24} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        </G>
      </SvgL>
      <Tag x={GV.cx + 26} y={gv.ay + 115} bg size={52} color={C.ink}>6</Tag>
      <EqSplit x={RX} y={150} parts={[[gc('s') + T`\,+`, wd(scene, 0, 's')], [vc(T`\dfrac{\sqrt3}{2}s`), wd(scene, 0, 'plus')], [T`= 6`, wd(scene, 0, 'equals')]]} />
      <EqSplit x={RX} y={345} size={50} parts={[[T`2s+\sqrt3\,s`, wd(scene, 1, 'double')], [T`=(2+\sqrt3)\,s`, wd(scene, 1, 'pull')], [T`= 12`, wd(scene, 1, 'equals')]]} />
      <Eq x={RX} y={440} start={wd(scene, 2, 'divide')} tex={T`s = \dfrac{12}{2+\sqrt3}\cdot\dfrac{2-\sqrt3}{2-\sqrt3}`} />
      <Eq x={RX} y={640} start={wd(scene, 2, 'side')} end={rev} tex={T`s = \ldots`} />
      <div style={{ position: 'absolute', left: RX, top: 630, transform: `scale(${f >= rev ? 0.9 + 0.1 * pop(f, rev) : 0})`, transformOrigin: '0 50%' }}>
        {f >= rev && <Tex tex={T`s = 24 - 12\sqrt3`} size={84} color={OK} />}
      </div>
      <Confetti x={1790} y={600} start={end} seed={31} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const F = F_SOL;
  const L = (i: number, t = 0) => at(scene, i, t);
  const sm = `${gt.ax},${gt.ay} ${gt.sx0},${gt.sy} ${gt.sx1},${gt.sy}`;
  return (
    <>
      <SvgL F={F}>
        <Body g={GT} />
        <Dim g={GT} />
        <polygon points={sm} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
        <AltSplit from={wd(scene, 0, 'split')} />
        <Brace from={wd(scene, 0, 'big', 1)} />
      </SvgL>
      <SixLabel F={F} />
      <Tag x={X(F, 1010)} y={Y(F, 630)} italic size={60} color={GRN} bg from={wd(scene, 0, 'square')}>s</Tag>
      <Tag x={X(F, 960)} y={Y(F, 395)} size={48} color={VIO} bg from={wd(scene, 0, 'little')}>
        <Tex tex={T`\dfrac{\sqrt3}{2}s`} size={50} color={VIO} />
      </Tag>
      <Tag x={X(F, 1385)} y={Y(F, 500)} size={52} from={wd(scene, 0, 'big', 1)}>3√3</Tag>
      <Label x={RX} y={250} start={wd(scene, 0, 'big', 1)} size={68} weight={900}>big height</Label>
      <Label x={RX} y={350} start={wd(scene, 0, 'square')} size={68} weight={900} color={GRN}>= square</Label>
      <Label x={RX} y={450} start={wd(scene, 0, 'plus')} size={68} weight={900} color={VIO}>+ little triangle</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Stack the heights. Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-height': SolHeight,
  'sol1-top': SolTop,
  'sol1-solve': SolSolve,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure with "s = ?". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Wide', <span key="u" style={{ color: RED }}>Is It?</span>]}>
    <svg width={660} height={560} viewBox="630 280 660 560">
      <Body g={GO} sqW={9} />
      <line x1={660} y1={796} x2={1260} y2={796} stroke={MET} strokeWidth={6} />
      <line x1={660} y1={780} x2={660} y2={812} stroke={MET} strokeWidth={6} />
      <line x1={1260} y1={780} x2={1260} y2={812} stroke={MET} strokeWidth={6} />
      <text x={960} y={838} fontSize={64} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily="Nunito, sans-serif">6</text>
      <text x={960} y={goo.sy - 20} fontSize={78} fontWeight={900} fontStyle="italic" textAnchor="middle" fill={VIO} fontFamily="Nunito, sans-serif">s = ?</text>
    </svg>
  </ThumbFrame>
);
