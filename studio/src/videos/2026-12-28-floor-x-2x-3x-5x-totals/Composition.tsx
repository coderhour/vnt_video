import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame where the spoken phrase starts in line i (words.json). Throws when it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const SLUG = '2026-12-28-floor-x-2x-3x-5x-totals';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G1 = '#8a8a8a'; // floor x
export const G2 = C.violet; // floor 2x
export const G3 = C.primary; // floor 3x
export const G5 = C.blue; // floor 5x (variant: 6x)
export const TOT = '#333333';
export const OK = C.green;
export const BAD = C.red;

export const F1 = '\\lfloor x\\rfloor';
export const F2 = '\\lfloor 2x\\rfloor';
export const F3 = '\\lfloor 3x\\rfloor';
export const F5 = '\\lfloor 5x\\rfloor';
const F6 = '\\lfloor 6x\\rfloor';
export const CHOICES = ['71', '72', '73', '74', '75'];

// ---------- helpers ----------

const Parts: React.FC<{ x: number; y: number; parts: [number, string, string?][]; size?: number; center?: boolean; gap?: number; opacity?: number }> = ({
  x, y, parts, size = 52, center = false, gap = 6, opacity = 1,
}) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, right: center ? 0 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : 'flex-start', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity }}>
      {parts.map(([start, tex, color], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number; center?: boolean }> = ({ start, tex, color, ...rest }) => (
  <Parts {...rest} parts={[[start, tex, color]]} />
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; opacity?: number }> = ({ x, y, start, color, children, size = 40, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>{children}</div>;
};

/** Maths label centred on (x, y). */
export const Lbl: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; anchor?: 'center' | 'right' | 'left'; opacity?: number; pops?: boolean }> = ({
  x, y, tex, start, size = 48, color = C.ink, anchor = 'center', opacity = 1, pops = false,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * opacity;
  if (p <= 0) return null;
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  const sc = pops ? 0.6 + 0.4 * Math.min(1.15, pop(f, start, 30)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${sc})`, opacity: p, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; fill?: string; children?: React.ReactNode; opacity?: number; pad?: number }> = ({
  x, y, w, h, start, color, fill = C.card, children, opacity = 1, pad = 0,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', padding: pad, background: fill, borderRadius: 22, border: color ? `5px solid ${color}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

// ---------- staircase graph pieces (SVG, pixel coords) ----------

export type Mapper = (x: number, y: number) => Pt;
export const mk = (ox: number, oy: number, ux: number, uy: number): Mapper => (x, y) => [ox + x * ux, oy - y * uy];

export const Axes: React.FC<{ g: Mapper; xmax: number; ymax: number; xticks: number[]; start?: number; opacity?: number }> = ({ g, xmax, ymax, xticks, start = -100, opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * opacity;
  const [x0, y0] = g(0, 0);
  const [x1] = g(xmax, 0);
  const [, y1] = g(0, ymax);
  return (
    <g opacity={o} stroke={C.ink} strokeWidth={5} strokeLinecap="round" fill="none">
      <line x1={x0 - 10} y1={y0} x2={x1} y2={y0} />
      <path d={`M ${x1 - 18} ${y0 - 12} L ${x1} ${y0} L ${x1 - 18} ${y0 + 12}`} />
      <line x1={x0} y1={y0 + 10} x2={x0} y2={y1} />
      <path d={`M ${x0 - 12} ${y1 + 18} L ${x0} ${y1} L ${x0 + 12} ${y1 + 18}`} />
      {xticks.map((x) => (
        <line key={x} x1={g(x, 0)[0]} y1={y0 - 10} x2={g(x, 0)[0]} y2={y0 + 10} />
      ))}
    </g>
  );
};

/** One step: horizontal segment drawn left to right, filled dot at the left end, hollow dot at the right end. */
export const Seg: React.FC<{ a: Pt; b: Pt; start: number; dur?: number; color: string; w?: number; r?: number; opacity?: number; hollow?: boolean }> = ({
  a, b, start, dur = 16, color, w = 10, r = 13, opacity = 1, hollow = true,
}) => {
  const f = useCurrentFrame();
  const e = ease(f, start, dur);
  if (e <= 0 || opacity <= 0) return null;
  const x2 = a[0] + (b[0] - a[0]) * e;
  const pa = Math.min(1.1, pop(f, start, 30));
  const pb = hollow && e >= 1 ? Math.min(1.1, pop(f, start + dur, 30)) : 0;
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={x2} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="butt" />
      <circle cx={a[0]} cy={a[1]} r={r * pa} fill={color} />
      {pb > 0 && <circle cx={b[0]} cy={b[1]} r={r * pb} fill={C.bg} stroke={color} strokeWidth={w * 0.6} />}
    </g>
  );
};

/** Faint dashed vertical for a jump (never a solid riser). */
export const Vert: React.FC<{ a: Pt; b: Pt; start: number; color?: string; opacity?: number; w?: number }> = ({ a, b, start, color = C.muted, opacity = 0.7, w = 4 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 14) * opacity;
  if (e <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray="10 10" opacity={e} />;
};

// steps of the total f(x) = floor x + floor 2x + floor 3x + floor 5x: [x from, x to, value]
export type S3 = [number, number, number];
export const T1: S3[] = [[0, 1 / 5, 0], [1 / 5, 1 / 3, 1], [1 / 3, 2 / 5, 2], [2 / 5, 1 / 2, 3], [1 / 2, 3 / 5, 4], [3 / 5, 2 / 3, 5], [2 / 3, 4 / 5, 6], [4 / 5, 1, 7]];
export const T2: S3[] = T1.map(([a, b, v]): S3 => [a + 1, b + 1, v + 11]);
export const fval = (x: number) => Math.floor(x) + Math.floor(2 * x) + Math.floor(3 * x) + Math.floor(5 * x);

export const SegList: React.FC<{ g: Mapper; steps: S3[]; start: (i: number) => number; color?: string; w?: number; r?: number; opacity?: number; dy?: number; dur?: number }> = ({
  g, steps, start, color = TOT, w = 12, r = 15, opacity = 1, dy = 0, dur = 14,
}) => (
  <>
    {steps.map(([x0, x1, v], i) => {
      const a = g(x0, v), b = g(x1, v);
      return <Seg key={i} a={[a[0], a[1] + dy]} b={[b[0], b[1] + dy]} start={start(i)} color={color} w={w} r={r} opacity={opacity} dur={dur} />;
    })}
  </>
);

/** Vertical arrow pointing up from a to b (b above a), drawn upward. */
export const Arrow: React.FC<{ a: Pt; b: Pt; start: number; color: string; w?: number }> = ({ a, b, start, color, w = 9 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 14);
  if (e <= 0) return null;
  const ty = a[1] + (b[1] - a[1]) * e;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={a[0]} y2={ty + 6} />
      <path d={`M ${a[0] - 15} ${ty + 24} L ${a[0]} ${ty} L ${a[0] + 15} ${ty + 24}`} />
    </g>
  );
};


/** Row of remainder cells; green = makeable, red = skipped. */
export const Strip: React.FC<{ x: number; y: number; n: number; good: number[]; start: number; cell?: number; gap?: number; label?: string; labelStart?: number; starts?: number[] }> = ({
  x, y, n, good, start, starts, cell = 72, gap = 8, label, labelStart,
}) => {
  const f = useCurrentFrame();
  const fs = Math.max(48, Math.round(cell * 0.62));
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (cell + gap), top: y, width: cell, height: cell, borderRadius: 16, background: good.includes(i) ? OK : BAD, color: '#fff', fontSize: fs, letterSpacing: i > 9 ? -3 : 0, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, starts?.[i] ?? start + i * 3, 10) }}>
          {i}
        </div>
      ))}
      {label && <Lbl x={x} y={y + cell + 48} tex={label} start={labelStart ?? start} anchor="left" color={C.ink} />}
    </>
  );
};

// ---------- Scene: intro ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 1, 0), 0, 12);
  const cols = [270, 690, 1110, 1530];
  const names = ['number', 'double', 'triple', '5 times'];
  const xs = ['x', '2x', '3x', '5x'];
  const fl = [F1, F2, F3, F5];
  const cl = [G1, G2, G3, G5];
  const bs = [wf(scene, 0, 'number'), wf(scene, 0, 'double'), wf(scene, 0, 'triple'), wf(scene, 0, 'five')];
  return (
    <>
      <div style={{ opacity: out }}>
        {cols.map((cx, i) => (
          <div key={i}>
            <Text x={cx} y={130} w={340} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, bs[i])}>{names[i]}</Text>
            <Card x={cx - 170} y={190} w={340} h={120} start={bs[i]}>
              <Tex tex={xs[i]} size={66} />
            </Card>
            <Stage>
              <g opacity={ease(f, bs[i] + 14, 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
                <line x1={cx} y1={325} x2={cx} y2={400} />
                <path d={`M ${cx - 14} ${386} L ${cx} ${402} L ${cx + 14} ${386}`} />
              </g>
            </Stage>
            <Text x={cx + 28} y={338} w={300} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, bs[i] + 14, 12) }}>round down</Text>
            <Card x={cx - 150} y={420} w={300} h={110} start={bs[i] + 14} color={cl[i]}>
              <Tex tex={fl[i]} size={62} color={cl[i]} />
            </Card>
          </div>
        ))}
        <Parts x={0} y={620} center size={64} parts={[[wf(scene, 0, 'add'), `${F1}+${F2}+${F3}+${F5}`]]} />
      </div>
      <Card x={250} y={140} w={300} h={130} start={wf(scene, 1, 'seven')} color={OK}>
        <Tex tex="7" size={84} />
        <span style={{ fontSize: 84, fontWeight: 900, color: OK, marginLeft: 20 }}>&#10003;</span>
      </Card>
      <Card x={640} y={140} w={200} h={130} start={wf(scene, 1, 'eight')} color={BAD} fill="rgba(239,67,67,0.09)">
        <Tex tex="8" size={84} color={BAD} />
      </Card>
      <Pill x={880} y={170} color={BAD} style={{ ...fadeUp(f, wf(scene, 1, 'eight', 8)), fontSize: 56, transform: 'rotate(-6deg)' }}>never</Pill>
      <Parts x={0} y={300} center size={66} parts={[[at(scene, 1, 0.05), `n=${F1}+${F2}+${F3}+${F5}`]]} />
      <Text x={960} y={430} w={1600} size={56} weight={900} color={C.primary} align="center" style={fadeUp(f, at(scene, 1, 0.1))}>how many totals from 1 to 100?</Text>
      <Choices x={500} y={580} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => at(scene, 1, 0.02 + i * 0.03)} />
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = (t: number) => ({ opacity: 0.3 + 0.7 * ease(f, t, 10) });
  return (
    <>
      <Pill x={100} y={130} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 48 }}>Question</Pill>
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1720, background: C.card, borderRadius: 32, padding: '30px 52px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          How many whole numbers
          <Mark on={wf(scene, 0, 'one hundred')}><Tex tex="1\le n\le 100" size={56} /></Mark>
          can be written as
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 20, whiteSpace: 'nowrap' }}>
          <div style={lit(wf(scene, 1, 'floor'))}><Tex tex={`n=${F1}`} size={66} color={G1} /></div>
          <div style={lit(wf(scene, 1, 'floor', 0, 1))}><Tex tex={`{}+${F2}`} size={66} color={G2} /></div>
          <div style={lit(wf(scene, 1, 'floor', 0, 2))}><Tex tex={`{}+${F3}`} size={66} color={G3} /></div>
          <div style={lit(wf(scene, 1, 'floor', 0, 3))}><Tex tex={`{}+${F5}`} size={66} color={G5} /></div>
        </div>
        <div style={{ marginTop: 14, fontSize: 48, color: C.muted, ...fadeUp(f, wf(scene, 2, 'any')) }}>
          for some real number <Tex tex="x" size={50} />?
        </div>
      </div>
      <Choices x={170} y={650} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => 8 + i * 3} />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx0 = 1000, ux = 380, ny = 380; // number line: 3 at nx0, 4 at nx0+ux
  const dotX = nx0 + ux * 0.5;
  return (
    <>
      <Card x={150} y={120} w={1620} h={100} start={at(scene, 0, 0.1)} color={C.primary}>
        <Tex tex="\lfloor\ \rfloor" size={64} />
        <span style={{ fontSize: 50, fontWeight: 800, marginLeft: 24 }}>floor = round <span style={{ color: C.primary }}>DOWN</span> to a whole number</span>
      </Card>
      <Parts x={150} y={290} size={64} parts={[[at(scene, 1, 0.08), '\\left\\lfloor \\dfrac72 \\right\\rfloor'], [wf(scene, 1, 'three'), '{}=3']]} />
      <Parts x={150} y={500} size={64} parts={[[wf(scene, 1, 'five'), '\\lfloor 5\\rfloor'], [wf(scene, 1, 'five', 0, 1), '{}=5']]} />
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.1), 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={nx0 - 80} y1={ny} x2={nx0 + ux + 80} y2={ny} />
          <line x1={nx0} y1={ny - 20} x2={nx0} y2={ny + 20} />
          <line x1={nx0 + ux} y1={ny - 20} x2={nx0 + ux} y2={ny + 20} />
        </g>
        <circle cx={dotX} cy={ny} r={18} fill={C.violet} opacity={ease(f, at(scene, 1, 0.15), 10)} />
        <g opacity={ease(f, wf(scene, 1, 'is'), 14)} stroke={C.primary} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d={`M ${dotX - 12} ${ny + 44} Q ${(dotX + nx0) / 2} ${ny + 130} ${nx0 + 8} ${ny + 56}`} />
          <path d={`M ${nx0 + 6} ${ny + 84} L ${nx0 + 8} ${ny + 56} L ${nx0 + 32} ${ny + 66}`} />
        </g>
      </Stage>
      <Lbl x={nx0} y={ny - 56} tex="3" start={at(scene, 1, 0.1)} />
      <Lbl x={nx0 + ux} y={ny - 56} tex="4" start={at(scene, 1, 0.1)} />
      <Lbl x={dotX} y={ny + 150} tex="\dfrac72" start={at(scene, 1, 0.15)} color={C.violet} />
      <Parts x={150} y={630} size={50} parts={[[at(scene, 2, 0.1), 'x'], [at(scene, 2, 0.1), '\\to'], [at(scene, 2, 0.3), `${F1},\\ ${F2},\\ ${F3},\\ ${F5}`], [at(scene, 2, 0.6), '\\to\\ \\text{add}']]} gap={16} />
      <Tag x={150} y={705} start={at(scene, 2, 0.75)} color={C.primary} size={48}>Which totals from 1 to 100?</Tag>
      <Parts x={1050} y={700} size={52} parts={[[at(scene, 3, 0.35), 'x<0\\ \\Rightarrow\\ \\text{total}<0', BAD]]} />
      <Tag x={1050} y={770} start={at(scene, 3, 0.6)} color={C.ink} size={48}>so we start at x = 0</Tag>
    </>
  );
};

// ---------- pauses ----------

const makePause = (tex: string, rangeTex: string, withChoices: boolean, seconds: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={100} y={190} start={4} size={60} tex={tex} />
      <Parts x={100} y={360} size={56} parts={[[6, 'n:\\ ' + rangeTex]]} />
      <Text x={100} y={460} w={1000} size={48} color={C.muted} style={fadeUp(f, 8)}>{withChoices ? 'Which choice is the count?' : 'How many n can you make?'}</Text>
      {withChoices && <Choices x={100} y={580} items={CHOICES.map((c) => <Tex key={c} tex={c} size={52} />)} start={() => 10} />}
      <Countdown scene={scene} seconds={seconds} x={1530} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: steps (staircase on [0,1)) ----------

const X1 = mk(200, 650, 1500, 62);
const X1TICKS = [0, 1 / 5, 1 / 3, 2 / 5, 1 / 2, 3 / 5, 2 / 3, 4 / 5, 1];
const X1TEX = ['0', '\\dfrac15', '\\dfrac13', '\\dfrac25', '\\dfrac12', '\\dfrac35', '\\dfrac23', '\\dfrac45', '1'];

const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = X1;
  const L = (i: number, t = 0) => at(scene, i, t);
  const partFade = fadeTo(f, L(4, 0), 0.28, 14) * fadeTo(f, L(5, 0), 0, 14);
  const stack = wf(scene, 4, 'stack');
  const tot = T1.map((_, i) => stack + i * 7);
  const t15 = [wf(scene, 1, 'one over two'), wf(scene, 2, 'one over three'), wf(scene, 2, 'two over three')];
  const t5 = [wf(scene, 3, 'one two three'), wf(scene, 3, 'two three'), wf(scene, 3, 'three and'), wf(scene, 3, 'four over')];
  const hi = (x: number, t: number, c = C.amber) => (
    <rect x={g(x, 0)[0] - 36} y={g(0, 0)[1] + 28} width={72} height={128} rx={14} fill={c} opacity={0.22 * ease(f, t, 10)} />
  );
  const lab0 = wf(scene, 5, 'zero'), lab7 = wf(scene, 5, 'seven');
  return (
    <>
      <Stage>
        <Axes g={g} xmax={1.06} ymax={7.6} xticks={X1TICKS} start={L(0, 0.1)} />
        {hi(1 / 2, t15[0])}
        {hi(1 / 3, t15[1])}
        {hi(2 / 3, t15[2])}
        {[1 / 5, 2 / 5, 3 / 5, 4 / 5].map((x, i) => hi(x, t5[i], G5))}
        {/* floor x: grey */}
        <SegList g={g} steps={[[0, 1, 0]]} start={() => L(1, 0.12)} color={G1} w={9} r={10} opacity={partFade} dy={-42} />
        {/* floor 2x: purple */}
        <SegList g={g} steps={[[0, 1 / 2, 0], [1 / 2, 1, 1]]} start={(i) => [L(1, 0.5), t15[0]][i]} color={G2} w={9} r={10} opacity={partFade} dy={-28} />
        {/* floor 3x: green */}
        <SegList g={g} steps={[[0, 1 / 3, 0], [1 / 3, 2 / 3, 1], [2 / 3, 1, 2]]} start={(i) => [L(2, 0.1), t15[1], t15[2]][i]} color={G3} w={9} r={10} opacity={partFade} dy={-14} />
        {/* floor 5x: blue */}
        <SegList g={g} steps={[[0, 1 / 5, 0], [1 / 5, 2 / 5, 1], [2 / 5, 3 / 5, 2], [3 / 5, 4 / 5, 3], [4 / 5, 1, 4]]} start={(i) => [L(3, 0.1), ...t5][i]} color={G5} w={9} r={10} opacity={partFade} />
        {/* total */}
        <SegList g={g} steps={T1} start={(i) => tot[i]} w={12} r={13} />
        {T1.slice(1).map(([x0, , v], i) => (
          <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={tot[i + 1]} />
        ))}
      </Stage>
      {X1TICKS.map((x, i) => (
        <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 88} tex={X1TEX[i]} start={L(0, 0.2)} />
      ))}
      {T1.map(([x0, x1, v], i) => (
        <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 40} tex={String(v)} start={lab0 + Math.round(((lab7 - lab0) * i) / 7)} pops />
      ))}
      {/* legend */}
      <Parts x={270} y={170} size={52} parts={[[L(1, 0.12), F1, G1]]} />
      <Parts x={270} y={240} size={52} parts={[[L(1, 0.5), F2, G2]]} />
      <Parts x={270} y={310} size={52} parts={[[L(2, 0.2), F3, G3]]} />
      <Parts x={270} y={380} size={52} parts={[[L(3, 0.2), F5, G5]]} />
      <Parts x={270} y={450} size={52} parts={[[stack, 'f(x)=\\text{total}', TOT]]} />
      {/* L4: +1 tags */}
      {T1.slice(1).map(([x0, , v], i) => (
        <Lbl key={i} x={g(x0, 0)[0] + 14} y={g(0, v - 0.5)[1]} tex="+1" start={wf(scene, 4, 'climbs') + i * 5} color={OK} anchor="left" />
      ))}
      <Tag x={760} y={150} start={wf(scene, 5, 'nothing')} color={OK} size={48}>
        <span style={{ marginRight: 12 }}>&#10003;</span>nothing skipped&hellip; yet
      </Tag>
    </>
  );
};

// ---------- Scene: jump (0..2) ----------

const J = mk(300, 740, 500, 27);
const JTICKS = [0, 1, 2];

const PanelRow: React.FC<{ y: number; bare: string; full: string; color: string; start: number; swap: number; size?: number; opacity?: number }> = ({ y, bare, full, color, start, swap, size = 54, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <Parts x={1430} y={y} size={size} opacity={opacity} parts={[[start, f >= swap ? full : bare, color]]} />;
};

const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = J;
  const L = (i: number, t = 0) => at(scene, i, t);
  const panelOut = fadeTo(f, L(5, 0), 0, 14);
  const eleven = wf(scene, 1, 'is eleven');
  const e11 = wf(scene, 4, 'eleven up');
  const e18 = wf(scene, 4, 'eighteen');
  const climb = T2.map((_, i) => (i === 0 ? eleven : e11 + Math.round(((e18 - e11) * (i - 1)) / 6)));
  const sk1 = [wf(scene, 2, 'eight'), wf(scene, 2, 'nine'), wf(scene, 2, 'ten')];
  const sk2 = [wf(scene, 4, 'leap', 4), wf(scene, 4, 'leap', 8), wf(scene, 4, 'leap', 12)];
  const rem0 = wf(scene, 5, 'zero'), rem7 = wf(scene, 5, 'seven');
  const rem = [rem0, ...[1, 2, 3, 4, 5, 6].map((k) => rem0 + Math.round(((rem7 - rem0) * k) / 7)), rem7, wf(scene, 5, 'eight'), wf(scene, 5, 'nine'), wf(scene, 5, 'ten')];
  // marker slides along the 0..1 staircase, only ever sitting on valid values
  const mp = ease(f, L(0, 0.08), Math.round(scene.lines[0].frames * 0.55));
  const mx = 0.03 + mp * 0.94;
  const mPos = g(mx, fval(mx));
  const mOpacity = ease(f, L(0, 0.05), 6) * (1 - ease(f, L(0, 0.68), 6));
  const flash = (t0: number) => ease(f, L(0, t0), 14);
  const ghost = ease(f, L(3, 0.45), 14);
  const X = (v: number, t: number) => (
    <g key={v} opacity={ease(f, t, 10)} stroke={BAD} strokeWidth={6} strokeLinecap="round">
      <line x1={g(0, v)[0] - 11} y1={g(0, v)[1] - 11} x2={g(0, v)[0] + 11} y2={g(0, v)[1] + 11} />
      <line x1={g(0, v)[0] + 11} y1={g(0, v)[1] - 11} x2={g(0, v)[0] - 11} y2={g(0, v)[1] + 11} />
    </g>
  );
  return (
    <>
      <Stage>
        <Axes g={g} xmax={2.2} ymax={22.6} xticks={JTICKS} />
        <SegList g={g} steps={T1} start={() => -100} w={9} r={9} />
        {T1.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={-100} />)}
        {/* marker */}
        {mOpacity > 0 && <circle cx={mPos[0]} cy={mPos[1]} r={20} fill={C.amber} opacity={mOpacity} />}
        {/* flash at x = 1 */}
        {[G1, G2, G3, G5].map((c, i) => {
          const e = flash(0.7 + i * 0.04);
          const fo = 1 - ease(f, L(1, 0.2), 10);
          return e > 0 ? <circle key={i} cx={g(1, 7)[0]} cy={g(1, 7)[1]} r={14 + e * (26 + i * 12)} fill="none" stroke={c} strokeWidth={8} opacity={(1 - e * 0.35) * fo} /> : null;
        })}
        {/* the leap 7 -> 11 */}
        <Vert a={g(1, 7)} b={g(1, 11)} start={wf(scene, 2, 'leaps')} color={BAD} opacity={0.95} w={6} />
        {/* ghost copy of the first staircase on 1..2 */}
        {ghost > 0 && f < e11 + 40 && T1.map(([x0, x1, v], i) => (
          <line key={i} x1={g(x0 + 1, v + 11)[0]} y1={g(0, v + 11)[1]} x2={g(x1 + 1, v + 11)[0]} y2={g(0, v + 11)[1]} stroke={TOT} strokeWidth={9} opacity={0.22 * ghost * (1 - ease(f, e11, 20))} />
        ))}
        {/* second unit, solid */}
        <SegList g={g} steps={T2} start={(i) => climb[i]} w={9} r={9} />
        {T2.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={climb[i + 1]} />)}
        <Vert a={g(2, 18)} b={g(2, 22)} start={wf(scene, 4, 'leap')} color={BAD} opacity={0.95} w={6} />
        <Seg a={g(2, 22)} b={g(2.08, 22)} start={wf(scene, 4, 'twenty two')} hollow={false} color={TOT} w={9} r={11} dur={8} />
        {/* skipped marks on the y axis */}
        {sk1.map((t, i) => X(8 + i, t))}
        {sk2.map((t, i) => X(19 + i, t))}
      </Stage>
      {/* axis labels */}
      <Lbl x={g(1, 0)[0]} y={g(0, 0)[1] + 52} tex="1" start={-100} />
      <Lbl x={g(2, 0)[0]} y={g(0, 0)[1] + 52} tex="2" start={-100} />
      <Lbl x={g(0, 0)[0] - 28} y={g(0, 0)[1]} tex="0" start={-100} anchor="right" />
      <Lbl x={g(0, 7)[0] - 28} y={g(0, 7)[1]} tex="7" start={-100} anchor="right" />
      <Lbl x={g(0, 11)[0] - 28} y={g(0, 11)[1]} tex="11" start={eleven} anchor="right" />
      <Lbl x={g(0, 18)[0] - 28} y={g(0, 18)[1]} tex="18" start={e18} anchor="right" />
      <Lbl x={g(0, 22)[0] - 28} y={g(0, 22)[1]} tex="22" start={wf(scene, 4, 'twenty two')} anchor="right" />
      <Lbl x={g(1, 0)[0] - 30} y={g(0, 9)[1]} tex="8,\ 9,\ 10\ \text{skipped!}" start={sk1[0]} anchor="right" color={BAD} size={48} />
      <Lbl x={g(2, 0)[0] - 30} y={g(0, 20)[1]} tex="19,\ 20,\ 21" start={sk2[0]} anchor="right" color={BAD} size={48} />
      <Lbl x={g(1, 0)[0] + 28} y={g(0, 9)[1]} tex="+4" start={eleven + 6} anchor="left" color={BAD} size={56} />
      {/* right panel */}
      <PanelRow y={175} bare={F1} full={`${F1}=1`} color={G1} start={L(0, 0.78)} swap={wf(scene, 1, 'one')} opacity={panelOut} />
      <PanelRow y={255} bare={F2} full={`${F2}=2`} color={G2} start={L(0, 0.82)} swap={wf(scene, 1, 'two')} opacity={panelOut} />
      <PanelRow y={335} bare={F3} full={`${F3}=3`} color={G3} start={L(0, 0.86)} swap={wf(scene, 1, 'three')} opacity={panelOut} />
      <PanelRow y={415} bare={F5} full={`${F5}=5`} color={G5} start={L(0, 0.9)} swap={wf(scene, 1, 'five')} opacity={panelOut} />
      <Parts x={1380} y={505} size={48} opacity={panelOut} parts={[[eleven, '1+2+3+5=11', TOT]]} />
      <Tag x={1430} y={110} start={L(0, 0.78)} color={C.amber} size={48} opacity={panelOut}>at x = 1</Tag>
      <Eq x={1300} y={580} size={48} start={wf(scene, 3, 'eleven')} tex="f(x+1)=f(x)+11" opacity={panelOut} />
      <Parts x={1300} y={650} size={50} opacity={panelOut} parts={[[wf(scene, 3, 'one', 0, 1), '+1', G1], [wf(scene, 3, 'two'), '+2', G2], [wf(scene, 3, 'three'), '+3', G3], [wf(scene, 3, 'five'), '+5', G5]]} gap={30} />
      <Strip x={1130} y={520} n={11} good={[0, 1, 2, 3, 4, 5, 6, 7]} start={rem0} starts={rem} cell={60} gap={6} label="\text{remainder, }\div 11" labelStart={wf(scene, 5, 'eleven')} />
    </>
  );
};

// ---------- Scene: count ----------

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stripY = 150 + (520 - 150) * (1 - ease(f, 0, 22));
  const cards: { x: number; w: number; tex: string; chips: string[] }[] = [
    { x: 150, w: 250, tex: '1\\!-\\!11', chips: ['8', '9', '10'] },
    { x: 420, w: 290, tex: '12\\!-\\!22', chips: ['19', '20', '21'] },
    { x: 730, w: 110, tex: '\\cdots', chips: ['\\cdots', '\\cdots', '\\cdots'] },
    { x: 860, w: 270, tex: '89\\!-\\!99', chips: ['96', '97', '98'] },
  ];
  const three = wf(scene, 1, 'three');
  const hundred = wf(scene, 2, 'make');
  return (
    <>
      <Parts x={150} y={215} size={66} parts={[[wf(scene, 0, 'one hundred'), '100={}'], [wf(scene, 0, 'nine'), '9\\times11'], [wf(scene, 0, 'plus'), '{}+1']]} />
      <Strip x={1130} y={stripY} n={11} good={[0, 1, 2, 3, 4, 5, 6, 7]} start={-100} cell={60} gap={6} label="\text{remainder, }\div 11" labelStart={-100} />
      {cards.map((c, i) => (
        <div key={i}>
          <Card x={c.x} y={330} w={c.w} h={80} start={wf(scene, 0, 'blocks') + i * 5}>
            <Tex tex={c.tex} size={52} />
          </Card>
          {c.chips.map((t, j) => (
            <Card key={j} x={c.x} y={420 + j * 66} w={c.w} h={58} start={three + i * 4 + j * 3} fill="rgba(239,67,67,0.14)" color={BAD}>
              <Tex tex={t} size={50} color={BAD} />
            </Card>
          ))}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1160, top: 330, width: 200, height: 80, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${f >= hundred ? OK : C.line}`, background: f >= hundred ? 'rgba(33,196,93,0.16)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, wf(scene, 0, 'plus')) }}>
        <Tex tex="100" size={56} color={f >= hundred ? OK : C.ink} />
      </div>
      <Tag x={1160} y={426} start={wf(scene, 2, 'remainder')} color={OK} size={48}>remainder 1</Tag>
      <Stage>
        <path d="M 150 625 L 150 645 L 1130 645 L 1130 625" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(scene, 0, 'blocks'), 14)} />
      </Stage>
      <Tag x={540} y={655} start={wf(scene, 0, 'blocks')} color={C.ink} size={48}>9 blocks</Tag>
      <Parts x={150} y={745} size={68} parts={[[wf(scene, 1, 'nine times'), '9\\times3'], [wf(scene, 1, 'twenty seven'), '{}=27']]} />
      <Pill x={720} y={750} color={BAD} style={{ ...fadeUp(f, wf(scene, 1, 'twenty seven', 6)), fontSize: 48 }}>can't make</Pill>
    </>
  );
};

// ---------- Scene: reveal ----------

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = wf(scene, 0, 'seventy three');
  const s = Math.min(1.15, pop(f, land, 30));
  return (
    <>
      <Parts x={150} y={300} size={110} parts={[[4, '100-27=']]} />
      <div style={{ position: 'absolute', left: 820, top: 285, fontSize: 190, fontWeight: 900, color: OK, transform: `scale(${s}) translateY(-30px)`, transformOrigin: 'left center', opacity: ease(f, land, 6) }}>73</div>
      <Answer x={960} y={650} value="C" start={lineEnd(scene, 0)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: sol2 (count the jumps) ----------

const K = mk(200, 700, 1400, 48);
const JX = T1.slice(1).map(([x0]) => x0); // the seven jump positions in (0, 1)
const JCOL = [G5, G3, G5, G2, G5, G3, G5]; // which floor makes each jump: 1/5 5x, 1/3 3x, 2/5 5x, 1/2 2x, 3/5 5x, 2/3 3x, 4/5 5x

const hopPath = (g: Mapper): Pt[] => {
  const pts: Pt[] = [];
  T1.forEach(([x0, x1, v], i) => {
    pts.push(g((x0 + x1) / 2, v));
    if (i < T1.length - 1) {
      pts.push(g(x1, v));
      pts.push(g(x1, v + 1));
    }
  });
  return pts;
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = K;
  const L = (i: number, t = 0) => at(scene, i, t);
  const gOut = fadeTo(f, L(4, 0), 0, 12);
  // L1: a dot hops up the staircase, only ever on a step or in a jump
  const pts = hopPath(g);
  const hp = ease(f, L(1, 0.3), Math.round(scene.lines[1].frames * 0.6)) * (pts.length - 1);
  const hk = Math.min(Math.floor(hp), pts.length - 2);
  const hf = hp - hk;
  const hx = pts[hk][0] + (pts[hk + 1][0] - pts[hk][0]) * hf;
  const hy = pts[hk][1] + (pts[hk + 1][1] - pts[hk][1]) * hf;
  const hopOn = ease(f, L(1, 0.25), 8) * (1 - ease(f, L(2, 0), 8));
  // L2: seven arrows, 1 + 2 + 4
  const a2 = [wf(scene, 2, 'one', 0, 1), wf(scene, 2, 'two'), wf(scene, 2, 'four')];
  const arrowAt = (c: string) => (c === G2 ? a2[0] : c === G3 ? a2[1] : a2[2]);
  const okLine = wf(scene, 7, 'every');
  return (
    <>
      <div style={{ opacity: gOut }}>
        <Stage>
          <Axes g={g} xmax={1.12} ymax={11.8} xticks={[0, ...JX, 1]} start={L(0, 0.05)} />
          <SegList g={g} steps={T1} start={(i) => L(0, 0.1 + i * 0.03)} w={9} r={9} opacity={0.4} dur={10} />
          {T1.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={L(0, 0.15 + i * 0.03)} />)}
          {hopOn > 0 && <circle cx={hx} cy={hy} r={20} fill={C.amber} opacity={hopOn} />}
          {T1.slice(1).map(([x0, , v], i) => (
            <Arrow key={i} a={g(x0, v - 1)} b={g(x0, v)} start={arrowAt(JCOL[i]) + 8 * JCOL.slice(0, i).filter((c) => c === JCOL[i]).length} color={JCOL[i]} />
          ))}
          <Arrow a={g(1, 7)} b={g(1, 11)} start={wf(scene, 3, 'together')} color={TOT} w={12} />
          <circle cx={g(1, 11)[0]} cy={g(1, 11)[1]} r={14} fill={TOT} opacity={ease(f, wf(scene, 3, 'together', 12), 10)} />
        </Stage>
        <Lbl x={g(0, 0)[0] - 28} y={g(0, 0)[1]} tex="0" start={L(0, 0.1)} anchor="right" />
        <Lbl x={g(1, 0)[0]} y={g(0, 0)[1] + 52} tex="1" start={L(0, 0.1)} />
        <Parts x={300} y={170} size={64} parts={[[a2[0], '1', G2], [a2[1], '{}+2', G3], [a2[2], '{}+4', G5], [wf(scene, 2, 'seven'), '{}=7']]} />
        <Parts x={300} y={270} size={64} parts={[[wf(scene, 3, 'eight'), '7+1=8', TOT]]} />
        <Tag x={300} y={350} start={wf(scene, 3, 'in all')} color={C.ink} size={48}>jumps per stretch</Tag>
      </div>
      <Parts x={150} y={190} size={68} parts={[
        [L(4, 0.05), 'x=9:'],
        [wf(scene, 4, 'nine plus'), '\\quad 9', G1],
        [wf(scene, 4, 'eighteen'), '{}+18', G2],
        [wf(scene, 4, 'twenty seven'), '{}+27', G3],
        [wf(scene, 4, 'forty five'), '{}+45', G5],
        [wf(scene, 4, 'ninety nine'), '{}=99', TOT],
      ]} />
      {/* L5: nine equal stretches */}
      <Stage>
        <g opacity={ease(f, L(4, 0.1), 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={200} y1={430} x2={1700} y2={430} />
          {Array.from({ length: 10 }, (_, i) => <line key={i} x1={200 + i * 150} y1={414} x2={200 + i * 150} y2={446} />)}
        </g>
      </Stage>
      {Array.from({ length: 10 }, (_, i) => <Lbl key={i} x={200 + i * 150} y={496} tex={String(i)} start={L(4, 0.1)} />)}
      {Array.from({ length: 9 }, (_, i) => (
        <Card key={i} x={200 + i * 150 + 35} y={340} w={80} h={64} start={L(5, 0.08) + i * 5} fill={C.primarySoft} color={C.primary}>
          <Tex tex="8" size={50} />
        </Card>
      ))}
      <Parts x={150} y={640} size={68} parts={[[wf(scene, 5, 'nine times'), '9\\times8'], [wf(scene, 5, 'seventy two'), '{}=72']]} />
      {/* L6: a tick just past 9 */}
      <Stage>
        <g opacity={ease(f, wf(scene, 6, 'one fifth'), 12)} stroke={C.amber} strokeWidth={8} strokeLinecap="round">
          <line x1={200 + 9.2 * 150} y1={404} x2={200 + 9.2 * 150} y2={456} />
        </g>
      </Stage>
      <Lbl x={1620} y={500} tex="9\dfrac15" start={wf(scene, 6, 'one fifth')} color={C.amber} anchor="left" />
      <Parts x={1150} y={635} size={64} parts={[[wf(scene, 6, 'lands'), '9\\dfrac15\\to 100', C.amber]]} />
      <Parts x={150} y={745} size={68} parts={[[wf(scene, 6, 'seventy three'), '72+1=73', OK]]} />
      <Pill x={720} y={750} color={OK} style={{ ...fadeUp(f, wf(scene, 6, 'again')), fontSize: 48 }}>same answer!</Pill>
      <Text x={150} y={560} w={1200} size={48} weight={800} color={C.muted} style={fadeUp(f, okLine)}>use when: you can list every jump from 0 to 1</Text>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const traps: { letter: string; val: string; tex: string; note: string; line: number; y: number }[] = [
    { letter: 'A', val: '71', tex: '73-2=71\\qquad\\cancel{99}\\ \\ \\cancel{100}', note: 'missed the last two', line: 1, y: 120 },
    { letter: 'B', val: '72', tex: '73-1=72\\qquad\\cancel{100}', note: 'stopped at 99', line: 2, y: 252 },
    { letter: 'D', val: '74', tex: '73+1=74\\qquad\\cancel{0},\\ 1,\\ 2,\\ \\ldots', note: 'n starts at 1', line: 3, y: 384 },
    { letter: 'E', val: '75', tex: '100-25=75', note: '1 in 4 skipped?', line: 4, y: 516 },
  ];
  const cOut = fadeTo(f, L(6, 0), 0, 10);
  const SHORT = Array.from({ length: 11 }, (_, i) => i);
  const ring = (t: number, x: number, w: number) => (
    <div style={{ position: 'absolute', left: x, top: 372, width: w, height: 112, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${C.amber}`, opacity: ease(f, t, 10) }} />
  );
  return (
    <>
      <Pill x={560} y={34} color={BAD} style={{ ...fadeUp(f, L(0, 0.3)), fontSize: 48, padding: '6px 24px' }}>wrong answers = traps</Pill>
      <div style={{ opacity: fadeTo(f, L(1, 0), 0, 8) }}>
        <Choices x={500} y={380} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => 6 + i * 4} />
      </div>
      <div style={{ opacity: cOut }}>
        {traps.map((t, i) => (
          <Card key={i} x={100} y={t.y} w={1720} h={116} start={L(t.line, 0.15)} fill="rgba(239,67,67,0.09)" color={BAD}>
            <div style={{ position: 'absolute', left: 30, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, color: BAD }}>{t.letter} · {t.val}</div>
            <div style={{ position: 'absolute', left: 330, top: 0, bottom: 0, display: 'flex', alignItems: 'center' }}><Tex tex={t.tex} size={54} /></div>
            <div style={{ position: 'absolute', left: 1230, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: BAD }}>{t.note}</div>
          </Card>
        ))}
        {/* line 5: three out of every eleven is more than one in four */}
        <div style={{ opacity: ease(f, L(5, 0.05), 10) }}>
          {SHORT.map((n, c) => (
            <div key={n} style={{ position: 'absolute', left: 100 + c * 72, top: 665, width: 64, height: 64, boxSizing: 'border-box', borderRadius: 14, background: n < 8 ? OK : BAD, color: '#fff', fontSize: 48, letterSpacing: n > 9 ? -3 : 0, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(5, 0.05 + c * 0.02), 10) }}>{n}</div>
          ))}
          <Parts x={1000} y={655} size={64} parts={[[wf(scene, 5, 'three in'), '\\dfrac{3}{11}>\\dfrac14', C.ink]]} />
        </div>
      </div>
      {/* L6: check both ends */}
      <Card x={100} y={200} w={1720} h={110} start={L(6, 0.15)} fill={C.primarySoft} color={C.primary}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>Habit: check both ends of the list.</span>
      </Card>
      {['1', '2', '3', '4', '\\cdots', '98', '99', '100'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 261 + i * 170, top: 380, width: 140, height: 96, borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(6, 0.25 + i * 0.02), 10) }}>
          <Tex tex={t} size={56} />
        </div>
      ))}
      {ring(wf(scene, 6, 'starts'), 253, 156)}
      {ring(wf(scene, 6, 'stops'), 253 + 7 * 170 - 8, 156)}
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 1, 'six');
  return (
    <>
      <Pill x={100} y={140} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 48 }}>Your turn!</Pill>
      <Parts x={100} y={260} size={84} parts={[[at(scene, 0, 0.35), `n=${F1}+${F2}+${F3}`], [at(scene, 0, 0.35), `{}+${f >= six ? F6 : F5}`, f >= six ? G5 : C.ink]]} />
      <Parts x={100} y={480} size={76} parts={[[at(scene, 2, 0.1), '1\\le n\\le 75']]} />
      <Tag x={100} y={620} start={at(scene, 2, 0.5)} color={C.primary} size={64}>How many?</Tag>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const V = mk(250, 680, 1100, 42);
const VX = [0, 1 / 6, 1 / 3, 1 / 2, 2 / 3, 5 / 6, 1];
const VXT = ['0', '\\dfrac16', '\\dfrac13', '\\dfrac12', '\\dfrac23', '\\dfrac56', '1'];
// steps of f(x) = floor x + floor 2x + floor 3x + floor 6x on [0, 1)
const V6: S3[] = [[0, 1 / 6, 0], [1 / 6, 1 / 3, 1], [1 / 3, 1 / 2, 3], [1 / 2, 2 / 3, 5], [2 / 3, 5 / 6, 7], [5 / 6, 1, 8]];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = V;
  const L = (i: number, t = 0) => at(scene, i, t);
  const each = wf(scene, 4, 'each');
  const out = fadeTo(f, each - 16, 0, 14);
  const tTwelve = wf(scene, 3, 'twelve');
  const t13 = wf(scene, 1, 'three'); // "one over three"
  const t12 = wf(scene, 2, 'one over two');
  const t23 = wf(scene, 2, 'two over three');
  const st = [L(0, 0.05), wf(scene, 0, 'total'), wf(scene, 1, 'jumps'), wf(scene, 2, 'five'), wf(scene, 2, 'seven'), wf(scene, 3, 'eight')];
  const X = (v: number, tt: number) => (
    <g key={v} opacity={ease(f, tt, 10)} stroke={BAD} strokeWidth={6} strokeLinecap="round">
      <line x1={g(0, v)[0] - 11} y1={g(0, v)[1] - 11} x2={g(0, v)[0] + 11} y2={g(0, v)[1] + 11} />
      <line x1={g(0, v)[0] + 11} y1={g(0, v)[1] - 11} x2={g(0, v)[0] - 11} y2={g(0, v)[1] + 11} />
    </g>
  );
  const redLv: [number, number][] = [[2, st[2]], [4, st[3]], [6, st[4]], [9, tTwelve], [10, tTwelve + 5], [11, tTwelve + 10]];
  const row = Array.from({ length: 12 }, (_, i) => i + 1);
  const okRow = [1, 3, 5, 7, 8, 12];
  const OKW: [string, number][] = [['one', 0], ['three', 0], ['five', 0], ['seven', 0], ['eight', 0], ['twelve', 1]];
  const pair = (t0: number, t1: number, a: string, ca: string, op = 1) => (
    <>
      <Parts x={1480} y={190} size={58} opacity={ease(f, t0, 8) * (1 - ease(f, t1, 8)) * op} parts={[[t0, a, ca]]} />
      <Parts x={1480} y={270} size={58} opacity={ease(f, t0, 8) * (1 - ease(f, t1, 8)) * op} parts={[[t0, F6, G5]]} />
    </>
  );
  const tag0 = wf(scene, 1, 'at');
  return (
    <>
      <Stage>
        <Axes g={g} xmax={1.08} ymax={12.4} xticks={VX} start={L(0, 0.02)} opacity={out} />
        <g opacity={out}>
          {V6.map(([x0, x1, v], i) => (
            <Seg key={i} a={g(x0, v)} b={g(x1, v)} start={st[i]} color={TOT} w={12} r={14} />
          ))}
          {V6.slice(1).map(([x0, , v], i) => (
            <Vert key={i} a={g(x0, V6[i][2])} b={g(x0, v)} start={st[i + 1]} color={v - V6[i][2] > 1 ? BAD : C.muted} opacity={v - V6[i][2] > 1 ? 0.95 : 0.7} w={v - V6[i][2] > 1 ? 6 : 4} />
          ))}
          <Seg a={g(1, 12)} b={g(1.07, 12)} start={tTwelve} color={TOT} w={12} r={15} hollow={false} dur={8} />
          <Vert a={g(1, 8)} b={g(1, 12)} start={wf(scene, 3, 'leaps')} color={BAD} opacity={0.95} w={6} />
          {redLv.map(([v, t]) => X(v, t))}
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        {VX.map((x, i) => (
          <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 88} tex={VXT[i]} start={L(0, 0.1)} />
        ))}
        {[0, 12].map((v) => (
          <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={v === 12 ? tTwelve : v === 0 ? L(0, 0.1) : st[V6.findIndex((q) => q[2] === v)]} anchor="right" />
        ))}
        {redLv.map(([v, t]) => (
          <Lbl key={v} x={g(0, v)[0] - (v === 9 || v === 11 ? 90 : 28)} y={g(0, v)[1]} tex={String(v)} start={t} anchor="right" color={BAD} />
        ))}
        {V6.map(([x0, x1, v], i) => (
          <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 40} tex={String(v)} start={st[i]} pops />
        ))}
        <Lbl x={g(1 / 3, 0)[0] + 30} y={g(0, 2)[1]} tex="+2" start={st[2]} color={BAD} size={56} anchor="left" />
        {/* the two floors that step together at 1/3, 1/2, 2/3 */}
        {pair(tag0, t12, F3, G3)}
        {pair(t12, t23, F2, G2)}
        {pair(t23, wf(scene, 3, 'at'), F3, G3)}
        <Tag x={1480} y={110} start={tag0} color={BAD} size={48} opacity={ease(f, tag0, 8) * (1 - ease(f, wf(scene, 3, 'at'), 8))}>both step up</Tag>
      </div>
      {/* L4: one period, 1 to 12 */}
      <Parts x={150} y={135} size={60} parts={[[each, '1+2+3+6=12', TOT]]} />
      <Tag x={830} y={142} start={each + 6} color={C.ink} size={48}>repeats every 12</Tag>
      {row.map((n, c) => {
        const k = okRow.indexOf(n);
        return (
          <div key={n} style={{ position: 'absolute', left: 150 + c * 130, top: 240, width: 120, height: 90, boxSizing: 'border-box', borderRadius: 16, background: k >= 0 ? OK : BAD, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, k >= 0 ? wf(scene, 4, OKW[k][0], 0, OKW[k][1]) : each + 10, 10) }}>{n}</div>
        );
      })}
      {/* L5 to L7: the short row sits under its remainders in the row above */}
      <Parts x={150} y={375} size={68} parts={[[wf(scene, 5, 'seventy five', 10), '75=6\\times12+3']]} />
      <Parts x={950} y={375} size={68} parts={[[wf(scene, 5, 'thirty six'), '6\\times6=36']]} />
      {[73, 74, 75].map((n, c) => (
        <div key={n} style={{ position: 'absolute', left: 150 + c * 130, top: 510, width: 120, height: 90, boxSizing: 'border-box', borderRadius: 16, background: n === 74 ? BAD : OK, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, wf(scene, 6, n === 73 ? 'seventy three' : n === 74 ? 'seventy four' : 'seventy five'), 10) }}>{n}</div>
      ))}
      <Tag x={650} y={520} start={wf(scene, 6, 'skipped')} color={BAD} size={56}>74 is skipped</Tag>
      <Parts x={150} y={680} size={72} parts={[[wf(scene, 6, 'work'), '36+2=\\,?']]} opacity={1 - ease(f, wf(scene, 7, 'thirty eight'), 4)} />
      <Parts x={150} y={680} size={72} parts={[[wf(scene, 7, 'thirty eight'), '36+2=38', OK]]} />
      <Answer x={1560} y={720} value="38" start={lineEnd(scene, 7)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const RG = mk(300, 760, 420, 27);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = RG;
  const L = (i: number, t = 0) => at(scene, i, t);
  const gOut = fadeTo(f, L(1, 0.02), 0, 12);
  return (
    <>
      <div style={{ opacity: gOut }}>
        <Stage>
          <Axes g={g} xmax={2.2} ymax={22.6} xticks={[0, 1, 2]} start={4} />
          <SegList g={g} steps={[...T1, ...T2]} start={(i) => L(0, 0.05 + i * 0.04)} w={9} r={9} dur={10} />
          <Vert a={g(1, 7)} b={g(1, 11)} start={L(0, 0.55)} color={BAD} opacity={0.95} w={8} />
        </Stage>
        <Lbl x={g(1, 0)[0] + 30} y={g(0, 9)[1]} tex="+4" start={L(0, 0.55)} color={BAD} size={84} anchor="left" />
      </div>
      <Text x={1280} y={260} w={580} size={54} weight={900} style={{ ...fadeUp(f, L(0, 0.5)), opacity: ease(f, L(0, 0.5), 12) * gOut }}>
        a jump bigger than 1 <span style={{ color: BAD }}>skips</span> numbers
      </Text>
      <Strip x={300} y={300} n={11} good={[0, 1, 2, 3, 4, 5, 6, 7]} start={L(1, 0.1)} cell={100} gap={10} />
      <Tag x={300} y={470} start={L(1, 0.5)} color={C.ink} size={60}>repeats every 11</Tag>
      <Tag x={300} y={580} start={L(1, 0.65)} color={BAD} size={54}>skipped: remainders 8, 9 and 10</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Try it without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(`n=${F1}+${F2}+${F3}+${F5}`, '1\\le n\\le 100', true, 5),
  steps: Steps,
  jump: Jump,
  count: Count,
  reveal: Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(`n=${F1}+${F2}+${F3}+${F6}`, '1\\le n\\le 75', false, 5),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four floors over a plain strip 1 to 100, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Sums', <span style={{ color: C.red }}>Work?</span>]}>
    <div style={{ background: C.card, borderRadius: 40, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, fontWeight: 900 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 0 }}>
        <Tex tex={`n=${F1}`} size={68} color={G1} />
        <Tex tex={`+${F2}`} size={68} color={G2} />
        <Tex tex={`+${F3}`} size={68} color={G3} />
        <Tex tex={`+${F5}`} size={68} color={G5} />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        {['1', '2', '3', '\\cdots', '100'].map((t, i) => (
          <div key={i} style={{ minWidth: 84, height: 84, padding: '0 8px', boxSizing: 'border-box', borderRadius: 16, background: C.bg, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={t} size={52} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
