import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leaf-in-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = '#333333';
const GREY = '#d9d9d9';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of a spoken phrase (hyphenated numbers like "twenty-five" are one word) in line i; nth = which occurrence. A missing phrase THROWS. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- 2-D figure helpers (math coords, y up) ----------
type V = { s: number; ox: number; oy: number };
const lerpV = (a: V, b: V, t: number): V => ({ s: a.s + (b.s - a.s) * t, ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t });
const X = (v: V, x: number) => v.ox + v.s * x;
const Y = (v: V, y: number) => v.oy - v.s * y;
const P = (v: V, x: number, y: number) => `${X(v, x)} ${Y(v, y)}`;

const BIG: V = { s: 150, ox: 660, oy: 750 };
const QV: V = { s: 100, ox: 110, oy: 600 };
const PV: V = { s: 70, ox: 80, oy: 500 };
const AV: V = { s: 70, ox: 380, oy: 530 };
const TV: V = { s: 75, ox: 100, oy: 500 };
const S2: V = { s: 105, ox: 110, oy: 610 };
const VF: V = { s: 45, ox: 110, oy: 640 };

/** Paths for a square of side n with corners A(0,0) B(n,0) C(n,n) D(0,n). Both arcs run B to D. */
const mp = (v: V, n = 4) => {
  const p = (x: number, y: number) => P(v, x, y);
  const a = `A ${n * v.s} ${n * v.s} 0 0 0`;
  return {
    sq: `M ${p(0, 0)} L ${p(n, 0)} L ${p(n, n)} L ${p(0, n)} Z`,
    arcA: `M ${p(n, 0)} ${a} ${p(0, n)}`,
    arcC: `M ${p(0, n)} ${a} ${p(n, 0)}`,
    qA: `M ${p(0, 0)} L ${p(n, 0)} ${a} ${p(0, n)} Z`,
    qC: `M ${p(n, n)} L ${p(0, n)} ${a} ${p(n, 0)} Z`,
    leaf: `M ${p(n, 0)} ${a} ${p(0, n)} ${a} ${p(n, 0)} Z`,
    halfC: `M ${p(n, 0)} ${a} ${p(0, n)} Z`,
    halfA: `M ${p(0, n)} ${a} ${p(n, 0)} Z`,
    white: `M ${p(n, 0)} ${a} ${p(0, n)} L ${p(n, n)} Z`,
    triA: `M ${p(0, 0)} L ${p(n, 0)} L ${p(0, n)} Z`,
    triC: `M ${p(n, 0)} L ${p(n, n)} L ${p(0, n)} Z`,
    chord: `M ${p(n, 0)} L ${p(0, n)}`,
  };
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Sh: React.FC<{ d: string; fill?: string; op?: number; stroke?: string; sw?: number; dash?: string }> = ({ d, fill = 'none', op = 1, stroke = 'none', sw = 3, dash }) => (
  <path d={d} fill={fill} fillOpacity={op} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" />
);
const bump = (f: number, start: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

const Fade: React.FC<{ start: number; end?: number; dur?: number; children: React.ReactNode }> = ({ start, end = INF, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 7, 7))}>{children}</g>;
};
const Dot: React.FC<{ v: V; x: number; y: number; start: number; end?: number; color?: string; r?: number }> = ({ v, x, y, start, end = INF, color = INK, r = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={X(v, x)} cy={Y(v, y)} r={r * Math.min(1.1, pop(f, start))} fill={color} stroke="#fff" strokeWidth={3} />;
};
const Seg: React.FC<{ v: V; a: [number, number]; b: [number, number]; start: number; end?: number; color?: string; dash?: string; sw?: number }> = ({ v, a, b, start, end = INF, color = INK, dash = 'none', sw = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return <line x1={X(v, a[0])} y1={Y(v, a[1])} x2={X(v, a[0] + (b[0] - a[0]) * p)} y2={Y(v, a[1] + (b[1] - a[1]) * p)} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" />;
};
/** A path that draws itself from `start`. */
const Draw: React.FC<{ d: string; start: number; color?: string; sw?: number; dur?: number }> = ({ d, start, color = INK, sw = 4, dur = 22 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} />;
};

// ---------- HTML building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** The side label under the bottom of the square. */
const Side: React.FC<{ v: V; n?: number; start?: number; end?: number; text?: string }> = ({ v, n = 4, start = 0, end = INF, text }) => (
  <Label x={X(v, n / 2)} y={Y(v, 0) + 14} start={start} end={end}>{text ?? n}</Label>
);
/** Plain dark corner letters. starts = [A, B, C, D]. */
const Corners: React.FC<{ v: V; n?: number; starts?: number[]; end?: number }> = ({ v, n = 4, starts = [0, 0, 0, 0], end = INF }) => (
  <>
    <Label x={X(v, 0) - 38} y={Y(v, 0) + 4} start={starts[0]} end={end}>A</Label>
    <Label x={X(v, n) + 38} y={Y(v, 0) + 4} start={starts[1]} end={end}>B</Label>
    <Label x={X(v, n) + 38} y={Y(v, n) - 62} start={starts[2]} end={end}>C</Label>
    <Label x={X(v, 0) - 38} y={Y(v, n) - 62} start={starts[3]} end={end}>D</Label>
  </>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; box?: string }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      ...(box ? { border: `5px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: '#fff' } : {}) }}>
      {parts.map(([t, s], i) => {
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
            {typeof t === 'string' ? <Tex tex={/^[-+] /.test(t) ? `{}${t}` : t} size={size} color={color} /> : t}
          </span>
        );
      })}
    </div>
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CHOICES = [T`16 - 4\pi`, T`4\pi - 8`, T`8\pi - 16`, T`8\pi`, T`16\pi - 16`];
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  // not lib Mark: its font weight changes when it turns on, which re-wraps the card
  const mk = (on: number, children: React.ReactNode) => <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat' }}>{children}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      In {mk(m[0], 'square ABCD')} with side 4, {mk(m[1], 'a quarter circle centered at A')} and {mk(m[2], 'a quarter circle centered at C')} are drawn, each with radius 4. What is the area of {mk(m[3], 'the shaded region inside both')} quarter circles?
    </div>
  );
};
const Choices: React.FC<{ x: number; y: number; w: number; start?: number; pulses?: number[]; green?: [number, number]; idx?: number[]; tex?: string[] }> = ({
  x, y, w, start = 0, pulses = [], green, idx = [0, 1, 2, 3, 4], tex = CHOICES,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, ...fadeUp(f, start, 8) }}>
      {tex.map((c, i) => {
        if (!idx.includes(i)) return null;
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const on = green !== undefined && green[0] === i && f >= green[1];
        const gp = on ? pop(f, green![1]) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12, background: on ? OK : C.card, color: on ? '#fff' : C.ink, border: `4px solid ${on ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px 6px 8px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * Math.min(1.1, gp)})` }}>
            <span style={{ width: 64, height: 64, borderRadius: '50%', background: on ? '#fff' : '#e3e6ee', color: on ? OK : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={on ? '#fff' : C.ink} />
            {on ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

/** The quiz figure: both quarter circles' arcs, the leaf grey. tints = extra fills drawn under the leaf. */
const Fig: React.FC<{ v: V; n?: number; leaf?: number; leafColor?: string; arcs?: number; under?: React.ReactNode }> = ({ v, n = 4, leaf = 1, leafColor = GREY, arcs = 1, under }) => {
  const m = mp(v, n);
  return (
    <>
      {under}
      <Sh d={m.leaf} fill={leafColor} op={leaf} />
      <Sh d={m.sq} stroke={INK} sw={3.5} />
      <g opacity={arcs}>
        <Sh d={m.arcA} stroke={INK} sw={4} />
        <Sh d={m.arcC} stroke={INK} sw={4} />
      </g>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BIG;
  const m = mp(v);
  const leafAt = wf(scene, 0, 'leaf');
  const k = bump(f, leafAt + 10, 40);
  return (
    <>
      <Svg>
        <Sh d={m.leaf} fill={GREY} op={ease(f, leafAt, 14)} /><Sh d={m.leaf} fill={OK} op={0.5 * k} />
        <Sh d={m.sq} stroke={INK} sw={4} />
        <Draw d={m.arcA} start={wf(scene, 0, 'two')} sw={5} color={GRN} />
        <Draw d={m.arcC} start={wf(scene, 0, 'cross')} sw={5} color={VIO} />
      </Svg>
      <Side v={v} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(BIG, QV, ease(f, 6, 30));
  const m = mp(v);
  const cA = wf(scene, 2, 'corner'), cC = wf(scene, 2, 'corner', 1);
  const gA = bump(f, cA, 40), gC = bump(f, cC, 40);
  const lf = bump(f, wf(scene, 3, 'both'), 40);
  const L3 = at(scene, 3);
  const pulses = [wf(scene, 4, 'choice'), wf(scene, 4, 'choice', 1), wf(scene, 5, 'choice'), wf(scene, 5, 'choice', 1), wf(scene, 5, 'choice', 2)];
  return (
    <>
      <Svg>
        <Fig v={v} leaf={0.9} under={<>
          <Sh d={m.qA} fill={GRN} op={0.55 * gA} />
          <Sh d={m.qC} fill={VIO} op={0.5 * gC} />
        </>} />
        <Sh d={m.leaf} fill={OK} op={0.55 * lf} />
        <Seg v={QV} a={[0, 0]} b={[3.464, 2]} start={cA + 14} end={L3} color={GRN} sw={7} />
        <Seg v={QV} a={[4, 4]} b={[0.536, 2]} start={cC + 14} end={L3} color={VIO} sw={7} />
      </Svg>
      <Side v={v} />
      <Corners v={v} starts={[wf(scene, 1, 'a', 1), wf(scene, 1, 'b'), wf(scene, 1, 'c'), wf(scene, 1, 'd')]} />
      <Label x={X(QV, 2)} y={Y(QV, 0) + 74} start={wf(scene, 2, 'radius')} end={L3}>radius 4</Label>
      <QCard x={640} y={150} w={1240} m={[wf(scene, 1, 'corners'), cA, cC, wf(scene, 3, 'shaded')]} />
      <Choices x={640} y={560} w={1240} start={16} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = QV;
  const m = mp(v);
  const opp = wf(scene, 0, 'opposite'), btw = wf(scene, 0, 'between');
  const lf = wf(scene, 1, 'leaf');
  const g = bump(f, wf(scene, 1, 'both'), 50);
  const run = (s: number) => ease(f, s, 40);
  const th = (s: number) => (Math.PI / 2) * run(s);
  const aDot = { x: 4 * Math.cos(th(btw)), y: 4 * Math.sin(th(btw)) };
  const cDot = { x: 4 - 4 * Math.cos(th(btw + 6)), y: 4 - 4 * Math.sin(th(btw + 6)) };
  return (
    <>
      <Svg>
        <Fig v={v} leaf={0.9} />
        {f >= lf ? <Sh d={m.leaf} fill={OK} op={0.2 + 0.4 * g} /> : null}
        <Fade start={opp}><circle cx={X(v, 0)} cy={Y(v, 0)} r={22 + 4 * bump(f, opp, 30)} fill="none" stroke={GRN} strokeWidth={6} /></Fade>
        <Fade start={opp + 8}><circle cx={X(v, 4)} cy={Y(v, 4)} r={22 + 4 * bump(f, opp + 8, 30)} fill="none" stroke={VIO} strokeWidth={6} /></Fade>
        <Dot v={v} x={0} y={0} start={wf(scene, 0, 'a')} color={GRN} r={16} />
        <Dot v={v} x={4} y={4} start={wf(scene, 0, 'c')} color={VIO} r={16} />
        <Dot v={v} x={4} y={0} start={wf(scene, 0, 'b')} color={INK} />
        <Dot v={v} x={0} y={4} start={wf(scene, 0, 'd')} color={INK} />
        {f >= btw && f < lf + 40 ? <circle cx={X(v, aDot.x)} cy={Y(v, aDot.y)} r={14} fill={GRN} stroke="#fff" strokeWidth={3} /> : null}
        {f >= btw + 6 && f < lf + 40 ? <circle cx={X(v, cDot.x)} cy={Y(v, cDot.y)} r={14} fill={VIO} stroke="#fff" strokeWidth={3} /> : null}
      </Svg>
      <Side v={v} />
      <Corners v={v} />
      <QCard x={640} y={150} w={1240} />
      <Choices x={640} y={560} w={1240} />
      <Chip x={1030} y={672} start={wf(scene, 1, 'both')} color={OK} size={50}>the leaf: inside BOTH</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig v={PV} leaf={0.9} /></Svg>
    <Side v={PV} />
    <Corners v={PV} />
    <QCard x={470} y={150} w={940} />
    <Choices x={470} y={590} w={940} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Areas: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = AV;
  const m = mp(v);
  const cir = wf(scene, 0, 'circle');
  const q1 = wf(scene, 1, 'quarter');
  const eachQ = wf(scene, 1, 'quarter', 1);
  const f4 = wf(scene, 1, 'four'), f4b = wf(scene, 1, 'four', 1);
  const RX = 800;
  return (
    <>
      <Svg>
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        <Fade start={cir}><circle cx={X(v, 0)} cy={Y(v, 0)} r={4 * v.s} fill={GRN} fillOpacity={0.08} stroke={GRN} strokeWidth={5} strokeDasharray="14 10" /></Fade>
        <Fade start={q1}><Sh d={m.qA} fill={GRN} op={0.4} /></Fade>
        <Fade start={eachQ}><Sh d={m.qC} fill={VIO} op={0.28} /></Fade>
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        <Seg v={v} a={[0, 0]} b={[4, 0]} start={wf(scene, 0, 'radius')} end={q1} color={GRN} sw={9} />
      </Svg>
      <Side v={v} />
      <Corners v={v} />
      <EqSplit x={RX} y={200} parts={[[T`\text{circle} =`, wf(scene, 0, 'area')], [T`4^2`, wf(scene, 0, 'four', 1)], [T`{}\times \pi`, wf(scene, 0, 'times')], [T`= 16\pi`, wf(scene, 0, 'sixteen')]]} />
      <EqSplit x={RX} y={340} parts={[[T`16\pi \div 4`, q1], [T`= 4\pi`, f4]]} />
      <EqSplit x={RX} y={450} color={GRN} parts={[[T`\text{quarter circle at A} = 4\pi`, f4]]} />
      <EqSplit x={RX} y={540} color={VIO} parts={[[T`\text{quarter circle at C} = 4\pi`, f4b]]} />
      <EqSplit x={RX} y={670} parts={[[T`\text{square} =`, wf(scene, 2, 'square')], [T`4 \times 4`, wf(scene, 2, 'four')], [T`= 16`, wf(scene, 2, 'sixteen')]]} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const MiniRow: React.FC<{ x: number; y: number; starts: number[] }> = ({ x, y, starts }) => {
  const s = 32;
  const step = 204;
  const mk2 = (k: number) => mp({ s, ox: x + k * step, oy: y }, 4);
  const m0 = mk2(0), m1 = mk2(1), m2 = mk2(2), m3 = mk2(3);
  const f = useCurrentFrame();
  const o = (i: number) => ease(f, starts[i], 10);
  return (
    <>
      <Svg>
        <g opacity={o(0)}><Sh d={m0.qA} fill={GRN} op={0.4} stroke={INK} sw={3} /></g>
        <g opacity={o(2)}><Sh d={m1.qC} fill={VIO} op={0.35} stroke={INK} sw={3} /></g>
        <g opacity={o(4)}><Sh d={m2.sq} fill={GREY} op={0.5} stroke={INK} sw={3} /></g>
        <g opacity={o(6)}><Sh d={m3.leaf} fill={GREY} op={1} stroke={INK} sw={3} /></g>
      </Svg>
      {[1, 3, 5].map((i, k) => <Label key={k} x={x + (k + 1) * step - 38} y={y - 100} start={starts[i]} size={64}>{['+', '=', '+'][k]}</Label>)}
      <Label x={x + 64} y={y + 14} start={starts[0]} color={GRN}>slice</Label>
      <Label x={x + step + 64} y={y + 14} start={starts[2]} color={VIO}>slice</Label>
      <Label x={x + 2 * step + 64} y={y + 14} start={starts[4]}>square</Label>
      <Label x={x + 3 * step + 64} y={y + 14} start={starts[6]} color={OK}>leaf</Label>
    </>
  );
};

const Cover: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = QV;
  const m = mp(v);
  const both = wf(scene, 0, 'both');
  const misses = wf(scene, 0, 'misses');
  const fills = wf(scene, 1, 'fills');
  const slide = 1 - ease(f, fills - 10, 28);
  const twice = wf(scene, 2, 'twice');
  const lp = bump(f, twice, 40);
  const l3 = at(scene, 3);
  const e = wf(scene, 3, 'four'), p1 = wf(scene, 3, 'plus'), e2 = wf(scene, 3, 'four', 1);
  const sqW = wf(scene, 3, 'square'), p2 = wf(scene, 3, 'plus', 1), lfW = wf(scene, 3, 'leaf');
  const eqS = [e, p1, e2, sqW - 6, sqW, p2, lfW];
  return (
    <>
      <Svg>
        <Fade start={both}><Sh d={m.qA} fill={GRN} op={0.3} /></Fade>
        {f >= fills - 10 ? <g opacity={ease(f, fills - 10, 8)} transform={`translate(${slide * 3.5 * v.s} 0)`}><Sh d={m.qC} fill={VIO} op={0.3} /></g> : null}
        <Fade start={misses} end={fills - 4}><Sh d={m.white} fill={RED} op={0.25 + 0.4 * bump(f, misses, 40)} /></Fade>
        {f >= twice ? <Sh d={m.leaf} fill={OK} op={0.45 * lp} /> : null}
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        <Sh d={m.arcA} stroke={INK} sw={3} />
        <Sh d={m.arcC} stroke={INK} sw={3} />
      </Svg>
      <Side v={v} />
      <Corners v={v} />
      <Label x={X(v, 4) + 30} y={Y(v, 3.6)} start={misses} end={fills - 4} color={RED} center={false}>not covered</Label>
      <Chip x={640} y={170} start={wf(scene, 1, 'no')} end={l3} color={OK} size={56}>No gaps!</Chip>
      <Chip x={X(v, 2)} y={Y(v, 2) - 38} center start={twice} color={VIO} size={52}>×2</Chip>
      <MiniRow x={650} y={470} starts={eqS} />
      <EqSplit x={650} y={580} parts={[[T`4\pi`, e], [T`+ 4\pi`, p1], [T`= 16`, sqW], [T`+ \text{leaf}`, p2]]} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = QV;
  const m = mp(v);
  const sqW = wf(scene, 0, 'square'), away = wf(scene, 0, 'away');
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const e8 = wf(scene, 1, 'eight');
  const end = lineEnd(scene, 1);
  const lift = ease(f, away, 22);
  const RX = 650;
  const bar = 800;
  const nine = wf(scene, 3, 'nine'), sixteen = wf(scene, 3, 'sixteen');
  return (
    <>
      <Svg>
        <g opacity={1 - lift}>
          <Sh d={m.qA} fill={GRN} op={0.3} />
          <Sh d={m.qC} fill={VIO} op={0.3} />
        </g>
        <Sh d={m.leaf} fill={OK} op={0.35 + 0.35 * lift} />
        <g transform={`translate(0 ${-lift * 150})`} opacity={1 - lift}><Sh d={m.sq} stroke={f >= sqW && f < away ? '#f5a524' : INK} sw={f >= sqW && f < away ? 9 : 3.5} /></g>
        <Sh d={m.arcA} stroke={INK} sw={3.5} />
        <Sh d={m.arcC} stroke={INK} sw={3.5} />
        <Fade start={wf(scene, 3, 'leaf')}>
          <rect x={RX} y={760} width={bar} height={44} rx={10} fill="#e3e6ee" />
          <rect x={RX} y={760} width={(bar * 9) / 16} height={44} rx={10} fill={OK} opacity={ease(f, nine, 14)} />
        </Fade>
      </Svg>
      <Side v={v} />
      <Corners v={v} />
      <EqSplit x={RX} y={200} end={L1} parts={[[T`4\pi + 4\pi = 16 + \text{leaf}`, 0]]} />
      <EqSplit x={RX} y={330} end={L1} parts={[[T`\text{leaf} =`, wf(scene, 0, 'just')], [T`4\pi + 4\pi - 16`, wf(scene, 0, 'left')]]} />
      <EqSplit x={RX} y={220} size={72} parts={[[T`\text{leaf} =`, e8], [T`8\pi`, e8], [T`- 16`, wf(scene, 1, 'sixteen')]]} color={OK} box={OK} />
      <Choices x={RX} y={368} w={700} idx={[2]} green={[2, wf(scene, 1, 'square')]} start={wf(scene, 1, 'square')} />
      <EqSplit x={RX} y={492} parts={[[T`\pi > 3`, wf(scene, 2, 'three')]]} />
      <EqSplit x={RX} y={578} parts={[[T`8\pi`, wf(scene, 2, 'eight')], [T`\approx 25`, wf(scene, 2, 'twenty-five')]]} />
      <Label x={RX} y={670} center={false} start={nine} color={OK}>leaf ≈ 25 − 16 = 9</Label>
      <Label x={RX + 530} y={670} center={false} start={sixteen}>square = 16</Label>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2}</div>
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = S2;
  const m = mp(v);
  const L = (i: number) => at(scene, i);
  const chord = wf(scene, 0, 'line');
  const halfOn = wf(scene, 1, 'half');
  const curved = wf(scene, 1, 'curved');
  const slice = wf(scene, 2, 'quarter');
  const tri = wf(scene, 2, 'triangle');
  const mirror = wf(scene, 4, 'mirror');
  const other = wf(scene, 4, 'other');
  const k = 2 * ease(f, mirror, 40);
  const mat = `matrix(${1 - k / 2} ${-k / 2} ${-k / 2} ${1 - k / 2} ${2 * k} ${2 * k})`;
  const RX = 700;
  const when = wf(scene, 6, 'when', 1);
  /** 1 while the slice and its triangle are the topic: the other half of the leaf steps back. */
  const dim = ease(f, slice, 12) * (1 - ease(f, L(4), 12));
  const e4 = wf(scene, 3, 'four'), e4b = wf(scene, 3, 'four', 1);
  const done = f >= mirror + 40;
  return (
    <>
      <Svg>
        <Sh d={m.leaf} fill={GREY} op={0.9 * (1 - dim)} />
        <Fade start={halfOn}><Sh d={m.halfC} fill={OK} op={0.6} /></Fade>
        <Fade start={slice} end={L(4)}><Sh d={m.qA} fill={GRN} op={0.25 * (1 - ease(f, tri, 10))} stroke={GRN} sw={12} /></Fade>
        <Fade start={tri} end={L(4)}><Sh d={m.triA} fill={RED} op={0.3} stroke={RED} sw={4} /></Fade>
        {f >= mirror ? (
          <g transform={`translate(${v.ox} ${v.oy}) scale(${v.s} ${-v.s}) ${mat}`}>
            <path d="M 4 0 A 4 4 0 0 1 0 4 Z" fill={VIO} fillOpacity={done ? 0 : 0.5} />
          </g>
        ) : null}
        <Fade start={mirror + 38}><Sh d={m.halfA} fill={VIO} op={0.5} /></Fade>
        <Fade start={other} end={mirror}><Sh d={m.halfA} stroke={INK} sw={4} dash="12 9" /></Fade>
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        <Sh d={m.arcA} stroke={f >= curved && f < L(2) ? OK : INK} sw={f >= curved && f < L(2) ? 10 : 4} />
        <g opacity={1 - 0.8 * dim}><Sh d={m.arcC} stroke={INK} sw={4} /></g>
        <Seg v={v} a={[4, 0]} b={[0, 4]} start={chord} color={INK} sw={6} />
        <Seg v={v} a={[0, 0]} b={[4, 0]} start={e4} end={L(4)} color={RED} sw={8} />
        <Seg v={v} a={[0, 0]} b={[0, 4]} start={e4b} end={L(4)} color={RED} sw={8} />
        <Fade start={e4b + 10} end={L(4)}><path d={`M ${P(v, 0.3, 0)} L ${P(v, 0.3, 0.3)} L ${P(v, 0, 0.3)}`} fill="none" stroke={INK} strokeWidth={4.5} /></Fade>
        <Dot v={v} x={4} y={0} start={wf(scene, 0, 'b')} />
        <Dot v={v} x={0} y={4} start={wf(scene, 0, 'd')} />
        <Seg v={v} a={[0, 0]} b={[2.828, 2.828]} start={wf(scene, 1, 'quarter')} end={L(2)} color={OK} dash="10 8" sw={5} />
      </Svg>
      <Side v={v} />
      <Label x={X(v, 0) - 56} y={Y(v, 2) - 30} start={e4b} end={L(4)} color={RED}>4</Label>
      <Corners v={v} />
      <Label x={RX} y={200} center={false} start={wf(scene, 1, 'belongs')} end={L(2)} color={GRN}>arc of the circle at A</Label>
      <EqSplit x={RX} y={200} end={when} parts={[[T`\text{half} =`, wf(scene, 2, 'half')], [T`\text{slice}`, slice], [T`- \text{triangle}`, wf(scene, 2, 'minus')]]} />
      <EqSplit x={RX} y={310} end={when} parts={[[T`\text{triangle} =`, wf(scene, 3, 'half')], [T`\dfrac{4 \times 4}{2}`, wf(scene, 3, 'four', 2)], [T`= 8`, wf(scene, 3, 'eight')]]} />
      <EqSplit x={RX} y={462} end={when} parts={[[T`\text{half leaf} =`, wf(scene, 4, 'half')], [T`4\pi`, wf(scene, 4, 'four')], [T`- 8`, wf(scene, 4, 'eight')]]} color={OK} />
      <EqSplit x={RX} y={546} end={when} parts={[[T`2 \times 4\pi`, wf(scene, 5, 'two')], [T`= 8\pi`, wf(scene, 5, 'eight')]]} />
      <EqSplit x={RX} y={628} end={when} parts={[[T`2 \times 8`, wf(scene, 5, 'two', 1)], [T`= 16`, wf(scene, 5, 'sixteen')]]} />
      <EqSplit x={RX} y={710} end={when} parts={[[T`\text{leaf} = 8\pi - 16`, wf(scene, 5, 'matches')]]} color={OK} box={OK} />
      <Card x={RX} y={230} w={1100} h={400} start={when} color={GRN} />
      <Label x={RX + 550} y={270} start={when} size={60} weight={900} color={GRN}>When to use it</Label>
      <Label x={RX + 550} y={390} start={wf(scene, 6, 'no')} size={60} weight={900}>No neat square?</Label>
      <Label x={RX + 550} y={500} start={wf(scene, 6, 'slice')} size={60} weight={900} color={VIO}>Slice − triangle.</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = TV;
  const m = mp(v);
  const L = (i: number) => at(scene, i);
  const CX = 560, CW = 1320;
  const chipRow = (i: number, start: number, end: number) => (
    <div style={{ position: 'absolute', left: CX + 50, top: 205, display: 'flex', gap: 18, alignItems: 'center', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={64} />
    </div>
  );
  const BX = CX + 50, BW = 800;
  const d1 = wf(scene, 0, 'adds'), d2 = wf(scene, 0, 'forgets');
  const e1 = wf(scene, 4, 'two', 0), e2 = wf(scene, 4, 'circles');
  const hd = (x: number, col: string, st: number) => {
    const s = 30, ox = x, oy = 640;
    const d = `M ${ox} ${oy} A ${4 * s} ${4 * s} 0 0 1 ${ox + 8 * s} ${oy} Z`;
    return <Fade start={st}><path d={d} fill={col} fillOpacity={0.4} stroke={INK} strokeWidth={3} /></Fade>;
  };
  return (
    <>
      <Svg>
        {/* D: both quarter circles side by side, no square taken away */}
        <Fade start={d1} end={L(2)}><Sh d={m.qA} fill={GRN} op={0.3} /><Sh d={m.qC} fill={VIO} op={0.28} /></Fade>
        <Fade start={wf(scene, 1, 'square')} end={L(2)}><Sh d={m.sq} stroke={OK} sw={8} dash="14 10" /></Fade>
        {/* B: half the leaf */}
        <Fade start={L(2)} end={L(3)}><Sh d={m.leaf} fill={GREY} op={0.5} /><Sh d={m.halfC} fill={OK} op={0.7} /></Fade>
        {/* A: the white corner */}
        <Fade start={wf(scene, 3, 'quarter')} end={L(4)}><Sh d={m.qA} fill={GRN} op={0.3} /></Fade>
        <Fade start={wf(scene, 3, 'white')} end={L(4)}><Sh d={m.white} fill={RED} op={0.5} /></Fade>
        {/* E: the real quarters */}
        <Fade start={wf(scene, 4, 'quarters')}><Sh d={m.qA} fill={GRN} op={0.3} /><Sh d={m.qC} fill={VIO} op={0.28} /></Fade>
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        <Sh d={m.arcA} stroke={INK} sw={3.5} />
        <Sh d={m.arcC} stroke={INK} sw={3.5} />
      </Svg>
      <Side v={v} />
      <Corners v={v} />
      <Card x={CX} y={175} w={CW} h={620} start={0} />
      <Svg>
        {hd(CX + 120, GRN, e1)}
        {hd(CX + 120 + 8 * 30 + 130, VIO, e1 + 10)}
        <Fade start={wf(scene, 1, 'twenty-five')} end={L(2)}>
          <rect x={BX} y={600} width={BW} height={44} rx={10} fill={RED} opacity={0.9} />
        </Fade>
        <Fade start={wf(scene, 1, 'sixteen')} end={L(2)}>
          <rect x={BX} y={720} width={(BW * 16) / 25} height={44} rx={10} fill={OK} />
        </Fade>
      </Svg>
      {chipRow(3, 6, L(2))}
      <Strike x={700} y={248} w={140} start={d2} end={L(2)} />
      <EqSplit x={CX + 50} y={330} end={L(2)} parts={[[T`4\pi + 4\pi`, d1], [T`= 8\pi`, wf(scene, 0, 'quarter')]]} />
      <Label x={CX + 50} y={440} center={false} start={d2} end={L(1)} color={RED} size={52}>the square was never taken away</Label>
      <Label x={BX} y={535} center={false} start={wf(scene, 1, 'twenty-five')} end={L(2)} color={RED}>8π ≈ 25</Label>
      <Label x={BX} y={655} center={false} start={wf(scene, 1, 'sixteen')} end={L(2)}>square = 16</Label>
      {chipRow(1, L(2), L(3))}
      <Strike x={700} y={248} w={230} start={wf(scene, 2, 'just')} end={L(3)} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 2, 'half')} end={L(3)} color={RED} size={52}>only HALF the leaf</Label>
      <Label x={CX + 50} y={430} center={false} start={wf(scene, 2, 'one')} end={L(3)} size={52}>1 slice − 1 triangle</Label>
      {chipRow(0, L(3), L(4))}
      <Strike x={700} y={248} w={290} start={wf(scene, 3, "that's")} end={L(4)} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 3, 'square')} end={L(4)} size={52}>square − 1 quarter circle</Label>
      <Label x={CX + 50} y={430} center={false} start={wf(scene, 3, "that's")} end={L(4)} color={RED} size={52}>a white corner, not the leaf</Label>
      {chipRow(4, L(4), INF)}
      <Strike x={700} y={248} w={350} start={wf(scene, 4, 'not')} />
      <Label x={CX + 50} y={330} center={false} start={wf(scene, 4, 'half')} color={INK} size={52}>half circles: 8π each</Label>
      <EqSplit x={CX + 50} y={420} parts={[[T`8\pi + 8\pi - 16`, e2]]} />
      <Label x={985} y={545} start={e1 + 10} end={INF} size={64}>+</Label>
      <Label x={CX + 50} y={700} center={false} start={wf(scene, 4, 'quarters')} color={GRN} size={52}>quarter circles, not halves</Label>
    </>
  );
};

// ---------- variant ----------
const VText: React.FC<{ starts: number[]; x: number; y: number; w: number }> = ({ starts, x, y, w }) => {
  const f = useCurrentFrame();
  const parts = ['Square ABCD', 'has side 10.', 'A quarter circle is centered at corner A,', 'with radius 10.', 'The other shape is triangle BCD.', 'What is the area where they overlap?'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      {parts.map((t, i) => <span key={i} style={{ opacity: ease(f, starts[i], 8) }}>{t} </span>)}
    </div>
  );
};
const VarFig: React.FC<{ qa: number; tri: number; ovl?: number; hide?: [number, number] }> = ({ qa, tri, ovl = INF, hide }) => {
  const f = useCurrentFrame();
  const v = VF;
  const m = mp(v, 10);
  /** hide = [from, to]: the quarter circle steps back while the triangle is measured. */
  const q = hide ? 1 - 0.85 * ease(f, hide[0], 10) * (1 - ease(f, hide[1], 10)) : 1;
  return (
    <>
      <Svg>
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        {f >= qa ? <Sh d={m.qA} fill={GRN} op={0.28 * q * ease(f, qa, 14)} /> : null}
        {f >= tri ? <g opacity={ease(f, tri, 14)}><Sh d={m.triC} fill={VIO} op={0.26} stroke={VIO} sw={5} /></g> : null}
        {f >= ovl ? <Sh d={m.halfC} fill={OK} op={0.2 + 0.4 * bump(f, ovl, 50)} /> : null}
        <Sh d={m.sq} stroke={INK} sw={3.5} />
        {f >= qa ? <path d={m.arcA} fill="none" opacity={q} stroke={INK} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, qa, 22)} /> : null}
      </Svg>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const v = VF;
  const ten = wf(scene, 0, 'ten');
  const ovl = wf(scene, 2, 'overlap');
  return (
    <>
      <VarFig qa={wf(scene, 1, 'quarter')} tri={wf(scene, 2, 'triangle')} ovl={ovl} />
      <Side v={v} n={10} start={ten} />
      <Corners v={v} n={10} starts={[wf(scene, 0, 'a', 1), wf(scene, 0, 'b'), wf(scene, 0, 'c'), wf(scene, 0, 'd')]} />
      <VText x={640} y={190} w={1240} starts={[wf(scene, 0, 'your'), wf(scene, 0, 'has'), at(scene, 1), wf(scene, 1, 'with'), at(scene, 2), wf(scene, 2, 'what')]} />
      <Chip x={640} y={560} start={wf(scene, 2, 'area')} color={VIO} soft size={52}>Area = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const v = VF;
  return (
    <>
      <VarFig qa={0} tri={0} />
      <Side v={v} n={10} />
      <Corners v={v} n={10} />
      <VText x={640} y={190} w={760} starts={[0, 0, 0, 0, 0, 0]} />
      <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
    </>
  );
};
const VarAnswer: SceneComponent = ({ scene }) => {
  const v = VF;
  const end = lineEnd(scene, 4);
  const RX = 680;
  const ovl = wf(scene, 2, 'overlap');
  const fin = wf(scene, 4, 'twenty-five');
  return (
    <>
      <VarFig qa={-20} tri={at(scene, 1)} ovl={ovl} hide={[at(scene, 1), at(scene, 2)]} />
      <Side v={v} n={10} />
      <Corners v={v} n={10} />
      <EqSplit x={RX} y={190} color={GRN} parts={[[T`\text{quarter circle} =`, wf(scene, 0, 'quarter')], [T`100\pi \div 4`, wf(scene, 0, 'one')], [T`= 25\pi`, wf(scene, 0, 'twenty-five')]]} />
      <EqSplit x={RX} y={300} color={VIO} parts={[[T`\text{triangle} =`, wf(scene, 1, 'triangle')], [T`100 \div 2`, wf(scene, 1, 'one')], [T`= 50`, wf(scene, 1, 'fifty')]]} />
      <Chip x={RX} y={410} start={wf(scene, 2, 'whole')} end={at(scene, 3)} color={OK} size={52}>No gaps!</Chip>
      <Label x={X(v, 6.03)} y={Y(v, 6.03) - 30} start={wf(scene, 2, 'twice')} weight={900}>×2</Label>
      <EqSplit x={RX} y={440} parts={[[T`25\pi`, wf(scene, 3, 'twenty-five')], [T`+ 50`, wf(scene, 3, 'fifty')], [T`- 100`, wf(scene, 3, 'one')]]} />
      <EqSplit x={RX} y={570} size={72} parts={[[T`\text{overlap} =`, fin], [T`25\pi`, fin], [T`- 50`, wf(scene, 4, 'fifty')]]} color={OK} box={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = wf(scene, 1, 'with');
  const v: V = { s: 80, ox: 260, oy: 560 };
  const m = mp(v);
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={170} w={1600} h={440} start={wf(scene, 0, 'big')} end={L2} color={VIO} />
      <Svg>
        <Fade start={wf(scene, 0, 'big')} end={L2}>
          <Sh d={m.qA} fill={GRN} op={0.3} />
          <Sh d={m.qC} fill={VIO} op={0.3} />
          <Sh d={m.leaf} fill={OK} op={0.5} />
          <Sh d={m.sq} stroke={INK} sw={3.5} />
          <Sh d={m.arcA} stroke={INK} sw={3.5} />
          <Sh d={m.arcC} stroke={INK} sw={3.5} />
        </Fade>
      </Svg>
      <Label x={680} y={260} center={false} start={wf(scene, 0, 'add')} end={L2} size={56} weight={900}>Two shapes cover a region</Label>
      <EqSplit x={680} y={400} end={L2} parts={[[T`\text{both areas}`, wf(scene, 0, 'areas')], [T`- \text{covered}`, wf(scene, 0, 'away')], [T`= \text{overlap}`, wf(scene, 0, 'overlap')]]} />
      <SignOff start={L2} text="Draw two arcs. Find the leaf!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-areas': Areas,
  'sol1-cover': Cover,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the square with both arcs, the leaf grey and a "?". No answer.
export const Thumb: React.FC = () => {
  const v: V = { s: 100, ox: 130, oy: 440 };
  const m = mp(v);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Measure', <span key="u">the <span style={{ color: RED }}>LEAF</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Sh d={m.leaf} fill={GREY} op={1} />
          <Sh d={m.sq} stroke={INK} sw={6} />
          <Sh d={m.arcA} stroke={INK} sw={7} />
          <Sh d={m.arcC} stroke={INK} sw={7} />
        </svg>
        <div style={{ position: 'absolute', left: X(v, 2), top: Y(v, 2) - 62, transform: 'translateX(-50%)', fontSize: 120, fontWeight: 900, color: VIO }}>?</div>
        <div style={{ position: 'absolute', left: X(v, 2), top: Y(v, 0) + 8, transform: 'translateX(-50%)', fontSize: 64, fontWeight: 900 }}>4</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
