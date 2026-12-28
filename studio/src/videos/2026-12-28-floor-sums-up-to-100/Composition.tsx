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

export const SLUG = '2026-12-28-floor-sums-up-to-100';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const G1 = '#8a8a8a'; // floor x
export const G2 = C.violet; // floor 2x
export const G3 = C.primary; // floor 3x
const G4 = C.blue; // floor 4x (variant)
export const TOT = '#333333';
export const OK = C.green;
export const BAD = C.red;

export const F1 = '\\lfloor x\\rfloor';
export const F2 = '\\lfloor 2x\\rfloor';
export const F3 = '\\lfloor 3x\\rfloor';
const F4 = '\\lfloor 4x\\rfloor';
export const CHOICES = ['50', '60', '66', '67', '100'];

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

// steps of the total f(x) = floor x + floor 2x + floor 3x
export type S3 = [number, number, number];
export const T1: S3[] = [[0, 1 / 3, 0], [1 / 3, 1 / 2, 1], [1 / 2, 2 / 3, 2], [2 / 3, 1, 3]];
export const T2: S3[] = [[1, 4 / 3, 6], [4 / 3, 3 / 2, 7], [3 / 2, 5 / 3, 8], [5 / 3, 2, 9]];
export const fval = (x: number) => Math.floor(x) + Math.floor(2 * x) + Math.floor(3 * x);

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

/** Row of remainder cells; green = makeable, red = skipped. */
export const Strip: React.FC<{ x: number; y: number; n: number; good: number[]; start: number; cell?: number; gap?: number; label?: string; labelStart?: number; starts?: number[] }> = ({
  x, y, n, good, start, starts, cell = 72, gap = 8, label, labelStart,
}) => {
  const f = useCurrentFrame();
  const fs = Math.max(48, Math.round(cell * 0.62));
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * (cell + gap), top: y, width: cell, height: cell, borderRadius: 16, background: good.includes(i) ? OK : BAD, color: '#fff', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, starts?.[i] ?? start + i * 3, 10) }}>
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
  const cols = [420, 960, 1500];
  const names = ['number', 'double', 'triple'];
  const xs = ['x', '2x', '3x'];
  const fl = [F1, F2, F3];
  const cl = [G1, G2, G3];
  const bs = [0.08, 0.4, 0.55];
  const cs = [0.3, 0.52, 0.64];
  return (
    <>
      <div style={{ opacity: out }}>
        {cols.map((cx, i) => (
          <div key={i}>
            <Text x={cx} y={130} w={340} size={48} weight={800} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, bs[i]))}>{names[i]}</Text>
            <Card x={cx - 170} y={190} w={340} h={120} start={at(scene, 0, bs[i])}>
              <Tex tex={xs[i]} size={66} />
            </Card>
            <Stage>
              <g opacity={ease(f, at(scene, 0, cs[i]), 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
                <line x1={cx} y1={325} x2={cx} y2={400} />
                <path d={`M ${cx - 14} ${386} L ${cx} ${402} L ${cx + 14} ${386}`} />
              </g>
            </Stage>
            <Text x={cx + 28} y={338} w={300} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 0, cs[i]), 12) }}>round down</Text>
            <Card x={cx - 150} y={420} w={300} h={110} start={at(scene, 0, cs[i])} color={cl[i]}>
              <Tex tex={fl[i]} size={62} color={cl[i]} />
            </Card>
          </div>
        ))}
        <Parts x={0} y={620} center size={64} parts={[[at(scene, 0, 0.82), `${F1}+${F2}+${F3}`]]} />
      </div>
      {['1', '2', '3', '4', '5', '\\cdots', '99', '100'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 431 + i * 134, top: 130, width: 120, height: 96, borderRadius: 18, background: C.card, border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, wf(scene, 1, 'every') + i * 3, 10) }}>
          <Tex tex={t} size={56} />
        </div>
      ))}
      <Parts x={0} y={290} center size={66} parts={[[wf(scene, 1, 'total'), `n=${F1}+${F2}+${F3}`]]} />
      <Text x={960} y={420} w={1600} size={56} weight={900} color={C.primary} align="center" style={fadeUp(f, wf(scene, 1, 'total', 6))}>every total from 1 to 100?</Text>
      <Choices x={500} y={580} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => at(scene, 1, 0.3 + i * 0.08)} />
    </>
  );
};

// ---------- Scene: question ----------

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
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
          <div style={fadeUp(f, wf(scene, 1, 'floor'))}><Tex tex={`n=${F1}`} size={66} color={G1} /></div>
          <div style={fadeUp(f, wf(scene, 1, 'floor', 0, 1))}><Tex tex={`{}+${F2}`} size={66} color={G2} /></div>
          <div style={fadeUp(f, wf(scene, 1, 'floor', 0, 2))}><Tex tex={`{}+${F3}`} size={66} color={G3} /></div>
        </div>
        <div style={{ marginTop: 14, fontSize: 48, color: C.muted, ...fadeUp(f, wf(scene, 1, 'for')) }}>
          for some real number <Tex tex="x" size={50} />?
        </div>
      </div>
      <Choices x={170} y={650} items={CHOICES.map((c) => <Tex key={c} tex={c} size={56} />)} start={(i) => at(scene, 2, 0.1 + i * 0.14)} />
    </>
  );
};

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx0 = 1000, ux = 380, ny = 410; // number line: 3 at nx0, 4 at nx0+ux
  const dotX = nx0 + ux * 0.5;
  return (
    <>
      <Card x={150} y={120} w={1620} h={100} start={at(scene, 0, 0.1)} color={C.primary}>
        <Tex tex="\lfloor\ \rfloor" size={64} />
        <span style={{ fontSize: 50, fontWeight: 800, marginLeft: 24 }}>floor = round <span style={{ color: C.primary }}>DOWN</span> to a whole number</span>
      </Card>
      <Parts x={150} y={320} size={64} parts={[[at(scene, 1, 0.08), '\\left\\lfloor \\dfrac72 \\right\\rfloor'], [wf(scene, 1, 'three'), '{}=3']]} />
      <Parts x={150} y={560} size={64} parts={[[wf(scene, 1, 'five'), '\\lfloor 5\\rfloor'], [wf(scene, 1, 'five', 0, 1), '{}=5']]} />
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
      <Parts x={150} y={680} size={50} parts={[[at(scene, 2, 0.1), 'x'], [at(scene, 2, 0.1), '\\to'], [at(scene, 2, 0.3), `${F1},\\ ${F2},\\ ${F3}`], [at(scene, 2, 0.6), '\\to\\ \\text{add}']]} gap={16} />
      <Tag x={150} y={760} start={at(scene, 2, 0.75)} color={C.primary} size={48}>Which totals from 1 to 100?</Tag>
      <Parts x={1050} y={680} size={52} parts={[[at(scene, 3, 0.35), 'x<0\\ \\Rightarrow\\ \\text{total}<0', BAD]]} />
      <Tag x={1050} y={760} start={at(scene, 3, 0.6)} color={C.ink} size={48}>so we start at x = 0</Tag>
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

const X1 = ((): Mapper => mk(250, 650, 1100, 140))();
const X1TICKS = [0, 1 / 3, 1 / 2, 2 / 3, 1];
const X1TEX = ['0', '\\dfrac13', '\\dfrac12', '\\dfrac23', '1'];

const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = X1;
  const L = (i: number, t = 0) => at(scene, i, t);
  const partFade = fadeTo(f, L(3, 0), 0.28, 14);
  const tot = ['zero', 'one', 'two', 'three'].map((w) => wf(scene, 3, w));
  const hi = (x: number, t: number, c = C.amber) => (
    <rect x={g(x, 0)[0] - 36} y={g(0, 0)[1] + 28} width={72} height={128} rx={14} fill={c} opacity={0.22 * ease(f, t, 10)} />
  );
  return (
    <>
      <Stage>
        <Axes g={g} xmax={1.08} ymax={3.4} xticks={X1TICKS} start={L(0, 0.1)} />
        {hi(1 / 2, wf(scene, 1, 'one', 0, 1))}
        {hi(1 / 3, wf(scene, 2, 'one'))}
        {hi(2 / 3, wf(scene, 2, 'two'))}
        {/* floor x: grey */}
        <SegList g={g} steps={[[0, 1, 0]]} start={() => L(1, 0.12)} color={G1} w={9} r={10} opacity={partFade} dy={-26} />
        {/* floor 2x: purple */}
        <SegList g={g} steps={[[0, 1 / 2, 0], [1 / 2, 1, 1]]} start={(i) => L(1, 0.5 + i * 0.28)} color={G2} w={9} r={10} opacity={partFade} dy={-13} />
        {/* floor 3x: green */}
        <SegList g={g} steps={[[0, 1 / 3, 0], [1 / 3, 2 / 3, 1], [2 / 3, 1, 2]]} start={(i) => [L(2, 0.1), wf(scene, 2, 'one'), wf(scene, 2, 'two')][i]} color={G3} w={9} r={10} opacity={partFade} />
        {/* total */}
        <SegList g={g} steps={T1} start={(i) => tot[i]} />
        {T1.slice(1).map(([x0, , v], i) => (
          <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={tot[i + 1]} />
        ))}
      </Stage>
      {X1TICKS.map((x, i) => (
        <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 92} tex={X1TEX[i]} start={L(0, 0.2)} />
      ))}
      {[0, 1, 2, 3].map((v) => (
        <Lbl key={v} x={g(0, 0)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={L(0, 0.2)} anchor="right" />
      ))}
      {T1.map(([x0, x1, v], i) => (
        <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 52} tex={String(v)} start={tot[i]} pops />
      ))}
      {/* legend */}
      <Parts x={1470} y={190} size={58} parts={[[L(1, 0.12), F1, G1]]} />
      <Parts x={1470} y={280} size={58} parts={[[L(1, 0.5), F2, G2]]} />
      <Parts x={1470} y={370} size={58} parts={[[L(2, 0.2), F3, G3]]} />
      <Parts x={1470} y={470} size={58} parts={[[L(3, 0.2), 'f(x)=\\text{total}', TOT]]} />
      {/* L4: +1 tags */}
      {[1 / 3, 1 / 2, 2 / 3].map((x, i) => (
        <Lbl key={i} x={g(x, 0)[0] + 30} y={g(0, i + 0.5)[1]} tex="+1" start={L(4, 0.1 + i * 0.12)} color={OK} anchor="left" />
      ))}
      <Tag x={330} y={196} start={L(4, 0.45)} color={OK} size={48}>
        <span style={{ marginRight: 12 }}>&#10003;</span>nothing skipped&hellip; yet
      </Tag>
    </>
  );
};

// ---------- Scene: jump (0..2) ----------

const J = ((): Mapper => mk(250, 760, 550, 50))();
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
  const six = wf(scene, 1, 'six');
  const climb = [wf(scene, 4, 'six', 0, 1), wf(scene, 4, 'seven'), wf(scene, 4, 'eight'), wf(scene, 4, 'nine')];
  const twelve = wf(scene, 4, 'twelve');
  const skips = [[4, wf(scene, 2, 'four')], [5, wf(scene, 2, 'five')], [10, twelve + 6], [11, twelve + 10]];
  const rem = ['zero', 'one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 5, w));
  // marker slides along the 0..1 staircase, only ever sitting on valid values
  const mp = ease(f, L(0, 0.08), Math.round(scene.lines[0].frames * 0.55));
  const mx = 0.03 + mp * 0.94;
  const mPos = g(mx, fval(mx));
  const mOpacity = ease(f, L(0, 0.05), 6) * (1 - ease(f, L(0, 0.68), 6));
  const flash = (t0: number) => ease(f, L(0, t0), 14);
  const ghost = ease(f, L(3, 0.45), 14);
  return (
    <>
      <Stage>
        <Axes g={g} xmax={2.2} ymax={12.6} xticks={JTICKS} />
        <SegList g={g} steps={T1} start={() => -100} w={11} r={14} />
        {T1.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={-100} />)}
        {/* marker */}
        {mOpacity > 0 && <circle cx={mPos[0]} cy={mPos[1]} r={20} fill={C.amber} opacity={mOpacity} />}
        {/* flash at x = 1 */}
        {[G1, G2, G3].map((c, i) => {
          const e = flash(0.7 + i * 0.04);
          const fo = 1 - ease(f, L(1, 0.2), 10);
          return e > 0 ? <circle key={i} cx={g(1, 3)[0]} cy={g(1, 3)[1]} r={14 + e * (26 + i * 12)} fill="none" stroke={c} strokeWidth={8} opacity={(1 - e * 0.35) * fo} /> : null;
        })}
        {/* the leap 3 -> 6 */}
        <Vert a={g(1, 3)} b={g(1, 6)} start={wf(scene, 2, 'leaps')} color={BAD} opacity={0.95} w={6} />
        {/* ghost copy of the first staircase on 1..2 */}
        {ghost > 0 && f < climb[0] + 40 && T1.map(([x0, x1, v], i) => (
          <line key={i} x1={g(x0 + 1, v + 6)[0]} y1={g(0, v + 6)[1]} x2={g(x1 + 1, v + 6)[0]} y2={g(0, v + 6)[1]} stroke={TOT} strokeWidth={11} opacity={0.22 * ghost * (1 - ease(f, climb[0], 20))} />
        ))}
        {/* second unit, solid */}
        <Seg a={g(1, 6)} b={g(1, 6)} start={six} hollow={false} color={TOT} r={15} w={11} />
        <SegList g={g} steps={T2} start={(i) => climb[i]} w={11} r={14} />
        {T2.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, v - 1)} b={g(x0, v)} start={climb[i + 1]} />)}
        <Vert a={g(2, 9)} b={g(2, 12)} start={wf(scene, 4, 'leap')} color={BAD} opacity={0.95} w={6} />
        <Seg a={g(2, 12)} b={g(2.08, 12)} start={twelve} hollow={false} color={TOT} w={11} r={15} dur={8} />
        {/* skipped marks on the y axis */}
        {skips.map(([v, t]) => (
          <g key={v} opacity={ease(f, t, 10)} stroke={BAD} strokeWidth={7} strokeLinecap="round">
            <line x1={g(0, v)[0] - 14} y1={g(0, v)[1] - 14} x2={g(0, v)[0] + 14} y2={g(0, v)[1] + 14} />
            <line x1={g(0, v)[0] + 14} y1={g(0, v)[1] - 14} x2={g(0, v)[0] - 14} y2={g(0, v)[1] + 14} />
          </g>
        ))}
      </Stage>
      {/* axis labels */}
      <Lbl x={g(1, 0)[0]} y={g(0, 0)[1] + 52} tex="1" start={-100} />
      <Lbl x={g(2, 0)[0]} y={g(0, 0)[1] + 52} tex="2" start={-100} />
      <Lbl x={g(0, 0)[0] - 28} y={g(0, 0)[1]} tex="0" start={-100} anchor="right" />
      <Lbl x={g(0, 3)[0] - 28} y={g(0, 3)[1]} tex="3" start={-100} anchor="right" />
      <Lbl x={g(0, 6)[0] - 28} y={g(0, 6)[1]} tex="6" start={six} anchor="right" />
      <Lbl x={g(0, 9)[0] - 28} y={g(0, 9)[1]} tex="9" start={climb[3]} anchor="right" />
      <Lbl x={g(0, 12)[0] - 28} y={g(0, 12)[1]} tex="12" start={twelve} anchor="right" />
      {skips.map(([v, t]) => (
        <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={t} anchor="right" color={BAD} />
      ))}
      {T2.map(([x0, x1, v], i) => (
        <Lbl key={v} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 40} tex={String(v)} start={climb[i]} pops />
      ))}
      <Tag x={g(0, 0)[0] + 40} y={g(0, 4.5)[1] - 28} start={wf(scene, 2, 'skipped')} color={BAD} size={48}>skipped!</Tag>
      <Lbl x={g(1, 0)[0] + 28} y={g(0, 4.5)[1]} tex="+3" start={wf(scene, 2, 'six')} anchor="left" color={BAD} size={56} />
      {/* right panel */}
      <PanelRow y={175} bare={F1} full={`${F1}=1`} color={G1} start={L(0, 0.78)} swap={wf(scene, 1, 'one')} opacity={panelOut} />
      <PanelRow y={255} bare={F2} full={`${F2}=2`} color={G2} start={L(0, 0.82)} swap={wf(scene, 1, 'two', 0, 1)} opacity={panelOut} />
      <PanelRow y={335} bare={F3} full={`${F3}=3`} color={G3} start={L(0, 0.86)} swap={wf(scene, 1, 'three', 0, 1)} opacity={panelOut} />
      <Parts x={1430} y={425} size={56} opacity={panelOut} parts={[[six, '1+2+3=6', TOT]]} />
      <Tag x={1430} y={110} start={L(0, 0.78)} color={C.amber} size={48} opacity={panelOut}>at x = 1</Tag>
      <Eq x={1360} y={520} size={48} start={wf(scene, 3, 'six')} tex="f(x+1)=f(x)+6" opacity={panelOut} />
      <Parts x={1360} y={610} size={50} opacity={panelOut} parts={[[wf(scene, 3, 'one', 0, 1), '+1', G1], [wf(scene, 3, 'two'), '+2', G2], [wf(scene, 3, 'three'), '+3', G3]]} gap={36} />
      <Strip x={1380} y={560} n={6} good={[0, 1, 2, 3]} start={rem[0]} starts={rem} label="\text{remainder, }\div 6" labelStart={wf(scene, 5, 'six')} />
    </>
  );
};

// ---------- Scene: count ----------

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stripY = 150 + (560 - 150) * (1 - ease(f, 0, 22));
  const cards: { x: number; w: number; tex: string; chip4: string; chip5: string }[] = [
    { x: 150, w: 270, tex: '1\\!-\\!6', chip4: '4', chip5: '5' },
    { x: 450, w: 300, tex: '7\\!-\\!12', chip4: '10', chip5: '11' },
    { x: 780, w: 110, tex: '\\cdots', chip4: '\\cdots', chip5: '\\cdots' },
    { x: 920, w: 360, tex: '91\\!-\\!96', chip4: '94', chip5: '95' },
  ];
  return (
    <>
      <Parts x={150} y={215} size={66} parts={[[wf(scene, 0, 'one hundred'), '100={}'], [wf(scene, 0, 'six'), '6\\times16'], [wf(scene, 0, 'plus'), '{}+4']]} />
      <Strip x={1380} y={stripY} n={6} good={[0, 1, 2, 3]} start={-100} label="\text{remainder, }\div 6" labelStart={-100} />
      {cards.map((c, i) => (
        <div key={i}>
          <Card x={c.x} y={330} w={c.w} h={90} start={L(1, 0.12 + i * 0.1)}>
            <Tex tex={c.tex} size={52} />
          </Card>
          <Card x={c.x} y={435} w={c.w} h={62} start={L(1, 0.3 + i * 0.1)} fill="rgba(239,67,67,0.14)" color={BAD}>
            <Tex tex={c.chip4} size={50} color={BAD} />
          </Card>
          <Card x={c.x} y={510} w={c.w} h={62} start={L(3, 0.2 + i * 0.1)} fill="rgba(239,67,67,0.14)" color={BAD}>
            <Tex tex={c.chip5} size={50} color={BAD} />
          </Card>
        </div>
      ))}
      <Card x={1310} y={330} w={250} h={90} start={wf(scene, 2, 'one hundred')} fill="rgba(239,67,67,0.14)" color={BAD}>
        <Tex tex="100" size={56} color={BAD} />
      </Card>
      <Stage>
        <path d="M 150 595 L 150 615 L 1280 615 L 1280 595" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(scene, 1, 'blocks'), 14)} />
      </Stage>
      <Tag x={605} y={628} start={wf(scene, 1, 'blocks')} color={C.ink} size={48}>16 blocks</Tag>
      <Parts x={1310} y={432} size={56} opacity={fadeTo(f, wf(scene, 2, 'one hundred'), 0, 10)} parts={[[wf(scene, 1, 'sixteen'), '16', BAD]]} />
      <Parts x={1310} y={432} size={56} opacity={ease(f, wf(scene, 2, 'seventeen'), 10)} parts={[[wf(scene, 2, 'seventeen'), '16+1=17', BAD]]} />
      <Parts x={1310} y={507} size={56} parts={[[wf(scene, 3, 'sixteen'), '16', BAD]]} />
      <Parts x={150} y={720} size={68} parts={[[wf(scene, 4, 'thirty three'), '17+16=33']]} />
      <Pill x={660} y={720} color={BAD} style={{ ...fadeUp(f, wf(scene, 4, 'we')), fontSize: 48 }}>can't make</Pill>
    </>
  );
};

// ---------- Scene: reveal ----------

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = wf(scene, 0, 'sixty');
  const s = Math.min(1.15, pop(f, land, 30));
  return (
    <>
      <Parts x={150} y={300} size={110} parts={[[4, '100-33=']]} />
      <div style={{ position: 'absolute', left: 820, top: 285, fontSize: 190, fontWeight: 900, color: OK, transform: `scale(${s}) translateY(-30px)`, transformOrigin: 'left center', opacity: ease(f, land, 6) }}>67</div>
      <Answer x={960} y={650} value="D" start={lineEnd(scene, 0)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: rows ----------

const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cw = 130, ch = 66, gx = 150, gap = 8;
  const rowY = [190, 265, 340, 415];
  const lastFullY = 540, shortY = 625;
  const good = [0, 1, 2, 5]; // columns 1,2,3,6
  const cell = (r: number, c: number, y: number, start: number, mode: 'neutral' | 'color', n: number) => {
    const isGood = good.includes(c);
    const colored = mode === 'color';
    return (
      <div key={`${r}-${c}`} style={{ position: 'absolute', left: gx + c * (cw + gap), top: y, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 14, background: colored ? (isGood ? 'rgba(33,196,93,0.2)' : 'rgba(239,67,67,0.16)') : C.card, border: `4px solid ${colored ? (isGood ? OK : BAD) : C.line}`, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', color: colored && !isGood ? BAD : C.ink, ...fadeUp(f, start, 10) }}>
        {n}
        {colored && !isGood && <svg width={cw} height={ch} style={{ position: 'absolute', left: -4, top: -4 }}><line x1={14} y1={ch - 10} x2={cw - 14} y2={10} stroke={BAD} strokeWidth={5} strokeLinecap="round" /></svg>}
      </div>
    );
  };
  const out = fadeTo(f, L(1, 0), 0, 10);
  return (
    <>
      <Text x={950} y={118} w={900} size={52} weight={900} color={C.primary} align="center" style={{ ...fadeUp(f, L(0, 0.2)), opacity: ease(f, L(0, 0.2), 12) * out }}>count what we CAN make</Text>
      {rowY.map((y, r) => Array.from({ length: 6 }, (_, c) => cell(r, c, y, L(1, 0.05 + r * 0.12), 'color', 6 * r + c + 1)))}
      <Tag x={1070} y={190} start={L(1, 0.6)} color={C.ink} size={48}><span style={{ color: OK }}>4 &#10003;</span>  <span style={{ color: BAD }}>2 &#10007;</span> per row</Tag>
      <Text x={470} y={478} w={200} size={56} weight={900} color={C.muted} align="center" style={fadeUp(f, L(2, 0.05))}>&#8942;</Text>
      {Array.from({ length: 6 }, (_, c) => cell(15, c, lastFullY, L(2, 0.15), 'color', 96 - 5 + c))}
      <Stage>
        <path d={`M ${gx + 6 * (cw + gap) + 14} ${rowY[0]} L ${gx + 6 * (cw + gap) + 34} ${rowY[0]} L ${gx + 6 * (cw + gap) + 34} ${lastFullY + ch} L ${gx + 6 * (cw + gap) + 14} ${lastFullY + ch}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, L(2, 0.5), 14)} />
      </Stage>
      <Tag x={1070} y={330} start={wf(scene, 2, 'sixteen')} color={C.ink} size={48}>16 rows</Tag>
      <Parts x={1070} y={400} size={56} parts={[[wf(scene, 2, 'sixteen'), '6\\times16=96']]} />
      <Parts x={1070} y={500} size={56} parts={[[wf(scene, 3, 'sixty four'), '16\\times4=64', OK]]} />
      {[0, 1, 2, 3].map((c) => cell(16, c, shortY, L(4, 0.35 + c * 0.1), f >= (c < 3 ? L(5, 0.1) : wf(scene, 5, 'one')) ? 'color' : 'neutral', 97 + c))}
      {[0, 1, 2, 3].map((c) => (
        <Tag key={c} x={gx + c * (cw + gap) + 30} y={shortY + 70} start={c < 3 ? L(5, 0.15 + c * 0.05) : wf(scene, 5, 'four')} color={c < 3 ? OK : BAD} size={48}>r{c + 1}</Tag>
      ))}
      <Tag x={712} y={shortY + 70} start={wf(scene, 5, 'remainder')} color={C.muted} size={48}>r = remainder</Tag>
      <Parts x={1070} y={625} size={60} parts={[[wf(scene, 6, 'sixty seven'), '64+3=67', OK]]} />
      <Pill x={1475} y={628} color={OK} style={{ ...fadeUp(f, wf(scene, 6, 'same')), fontSize: 48 }}>same answer!</Pill>
      <Text x={1070} y={740} w={800} size={48} weight={800} color={C.muted} style={fadeUp(f, L(7, 0.35))}>use when: the end is tricky</Text>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const traps: { letter: string; val: string; tex: string; note: string; line: number; y: number }[] = [
    { letter: 'A', val: '50', tex: '67-17=50', note: 'left out 17 (remainder 3)', line: 1, y: 130 },
    { letter: 'B', val: '60', tex: '15\\times4=60', note: 'stopped at 90', line: 2, y: 268 },
    { letter: 'C', val: '66', tex: '\\dfrac23\\times100=66.6\\ldots', note: 'rounded down', line: 3, y: 406 },
    { letter: 'E', val: '100', tex: '\\text{all }100?\\ \\ \\cancel{4}\\ \\cancel{5}', note: 'never saw the skips', line: 5, y: 406 },
  ];
  // C keeps its card through line 4 (the short last row); E takes its place on line 5
  const cOut = fadeTo(f, L(5, 0), 0, 10);
  const eIn = ease(f, L(5, 0.05), 10);
  const SHORT = [97, 98, 99, 100];
  return (
    <>
      <Pill x={560} y={34} color={BAD} style={{ ...fadeUp(f, L(0, 0.3)), fontSize: 48, padding: '6px 24px' }}>wrong answers = traps</Pill>
      {traps.map((t, i) => (
        <div key={i} style={{ opacity: t.letter === 'C' ? cOut : t.letter === 'E' ? eIn : 1 }}>
          <Card x={100} y={t.y} w={1720} h={t.letter === 'C' ? 172 : 122} start={L(t.line, 0.15)} fill="rgba(239,67,67,0.09)" color={BAD}>
            <div style={{ position: 'absolute', left: 30, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, color: BAD }}>{t.letter} · {t.val}</div>
            <div style={{ position: 'absolute', left: 400, top: 0, bottom: 0, display: 'flex', alignItems: 'center' }}><Tex tex={t.tex} size={54} /></div>
            <div style={{ position: 'absolute', left: 1100, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: BAD }}>{t.note}</div>
          </Card>
        </div>
      ))}
      {/* line 4: four out of six is two thirds, but the last row is short */}
      <div style={{ opacity: ease(f, L(4, 0.05), 10) * cOut }}>
        <Parts x={100} y={600} size={60} parts={[[L(4, 0.05), '\\dfrac46=\\dfrac23']]} />
        {SHORT.map((n, c) => (
          <div key={n} style={{ position: 'absolute', left: 560 + c * 150, top: 636, width: 130, height: 66, boxSizing: 'border-box', borderRadius: 14, background: c < 3 ? 'rgba(33,196,93,0.2)' : 'rgba(239,67,67,0.16)', border: `4px solid ${c < 3 ? OK : BAD}`, fontSize: 48, fontWeight: 800, color: c < 3 ? C.ink : BAD, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(4, 0.35 + c * 0.1), 10) }}>{n}</div>
        ))}
        <Tag x={1190} y={636} start={L(4, 0.75)} color={C.ink} size={48}>3 of 4 work</Tag>
      </div>
      <Card x={100} y={700} w={1720} h={110} start={L(6, 0.25)} fill={C.primarySoft} color={C.primary}>
        <span style={{ fontSize: 48, fontWeight: 900 }}>Habit: watch for big jumps. Check the last number.</span>
      </Card>
    </>
  );
};

// ---------- Scene: variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={100} y={140} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.2)), fontSize: 48 }}>Your turn!</Pill>
      <Parts x={100} y={260} size={84} parts={[[wf(scene, 1, 'floor', 0, 1), `n=${F1}`], [wf(scene, 1, 'two'), `{}+${F2}`], [wf(scene, 1, 'three'), `{}+${F3}`], [wf(scene, 1, 'four'), `{}+${F4}`, G4]]} />
      <Parts x={100} y={480} size={76} parts={[[at(scene, 2, 0.1), '1\\le n\\le 75']]} />
      <Tag x={100} y={620} start={at(scene, 2, 0.5)} color={C.primary} size={64}>How many?</Tag>
    </>
  );
};

// ---------- Scene: variant-answer ----------

const V = ((): Mapper => mk(250, 660, 1100, 52))();
const VX = [0, 1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4, 1];
const VXT = ['0', '\\dfrac14', '\\dfrac13', '\\dfrac12', '\\dfrac23', '\\dfrac34', '1'];
// steps of f(x) = floor x + floor 2x + floor 3x + floor 4x on [0, 1)
const V4: S3[] = [[0, 1 / 4, 0], [1 / 4, 1 / 3, 1], [1 / 3, 1 / 2, 2], [1 / 2, 2 / 3, 4], [2 / 3, 3 / 4, 5], [3 / 4, 1, 6]];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = V;
  const L = (i: number, t = 0) => at(scene, i, t);
  const each = wf(scene, 3, 'each');
  const out = fadeTo(f, each - 16, 0, 14);
  // when each step is spoken (L0: "one at one over four, two at one over three"; L1: jump to four; L2: five, six, ten)
  const st = [
    L(0, 0.05),
    wf(scene, 0, 'one', 0, 0),
    wf(scene, 0, 'two'),
    wf(scene, 1, 'four'),
    wf(scene, 2, 'five'),
    wf(scene, 2, 'six'),
  ];
  const X = (v: number, tt: number) => (
    <g key={v} opacity={ease(f, tt, 10)} stroke={BAD} strokeWidth={7} strokeLinecap="round">
      <line x1={g(0, v)[0] - 14} y1={g(0, v)[1] - 14} x2={g(0, v)[0] + 14} y2={g(0, v)[1] + 14} />
      <line x1={g(0, v)[0] + 14} y1={g(0, v)[1] - 14} x2={g(0, v)[0] - 14} y2={g(0, v)[1] + 14} />
    </g>
  );
  const row = Array.from({ length: 10 }, (_, i) => i + 1);
  const okRow = [1, 2, 4, 5, 6, 10];
  const OKW = ['one', 'two', 'four', 'five', 'six', 'ten'];
  return (
    <>
      <Stage>
        <Axes g={g} xmax={1.08} ymax={10.4} xticks={VX} start={L(0, 0.02)} opacity={out} />
        <g opacity={out}>
          {V4.map(([x0, x1, v], i) => (
            <Seg key={i} a={g(x0, v)} b={g(x1, v)} start={st[i]} color={TOT} w={12} r={15} />
          ))}
          {V4.slice(1).map(([x0, , v], i) => (
            <Vert key={i} a={g(x0, V4[i][2])} b={g(x0, v)} start={st[i + 1]} color={v - V4[i][2] > 1 ? BAD : C.muted} opacity={v - V4[i][2] > 1 ? 0.95 : 0.7} w={v - V4[i][2] > 1 ? 6 : 4} />
          ))}
          <Seg a={g(1, 10)} b={g(1.07, 10)} start={wf(scene, 2, 'ten')} color={TOT} w={12} r={15} hollow={false} dur={8} />
          <Vert a={g(1, 6)} b={g(1, 10)} start={wf(scene, 2, 'leaps')} color={BAD} opacity={0.95} w={6} />
          {X(3, wf(scene, 1, 'skipped'))}
          {[7, 8, 9].map((v, i) => X(v, wf(scene, 2, 'ten') + 6 + i * 4))}
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        {VX.map((x, i) => (
          <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 92} tex={VXT[i]} start={L(0, 0.1)} />
        ))}
        {[0, 1, 2, 4, 5, 6, 10].map((v, i) => (
          <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={v === 10 ? wf(scene, 2, 'ten') : v === 0 ? L(0, 0.1) : st[V4.findIndex((q) => q[2] === v)]} anchor="right" />
        ))}
        {[3, 7, 8, 9].map((v) => (
          <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={v === 3 ? wf(scene, 1, 'skipped') : wf(scene, 2, 'ten') + 6 + (v - 7) * 4} anchor="right" color={BAD} />
        ))}
        {V4.map(([x0, x1, v], i) => (
          <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 48} tex={String(v)} start={st[i]} pops />
        ))}
        <Lbl x={g(0.5, 0)[0] + 34} y={g(0, 3)[1]} tex="+2" start={wf(scene, 1, 'four')} color={BAD} size={56} anchor="left" />
        <Lbl x={g(1, 0)[0] + 40} y={g(0, 8)[1]} tex="+4" start={wf(scene, 2, 'leaps')} color={BAD} size={56} anchor="left" />
        {/* L1: the two floors that step together */}
        <Parts x={1450} y={190} size={58} opacity={fadeTo(f, L(2, 0), 0, 10)} parts={[[L(1, 0.3), F2, G2]]} />
        <Parts x={1450} y={270} size={58} opacity={fadeTo(f, L(2, 0), 0, 10)} parts={[[L(1, 0.3), F4, G4]]} />
        <Tag x={1450} y={110} start={L(1, 0.3)} color={BAD} size={48} opacity={fadeTo(f, L(2, 0), 0, 10)}>both step up</Tag>
      </div>
      {/* L3: one period, 1 to 10 */}
      <Parts x={150} y={135} size={60} parts={[[each, '1+2+3+4=10', TOT]]} />
      <Tag x={800} y={142} start={each + 6} color={C.ink} size={48}>repeats every 10</Tag>
      {row.map((n, c) => (
        <div key={n} style={{ position: 'absolute', left: 150 + c * 150, top: 240, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 16, background: okRow.includes(n) ? OK : BAD, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, okRow.includes(n) ? wf(scene, 3, OKW[okRow.indexOf(n)], 0, n === 10 || n === 6 ? 1 : 0) : each + 10, 10) }}>{n}</div>
      ))}
      {/* L4 to L6: the short row sits under its remainders in the row above */}
      <Parts x={150} y={375} size={68} parts={[[wf(scene, 4, 'seventy five', 10), '75=7\\times10+5']]} />
      <Parts x={950} y={375} size={68} parts={[[wf(scene, 4, 'forty two'), '7\\times6=42']]} />
      {[71, 72, 73, 74, 75].map((n, c) => (
        <div key={n} style={{ position: 'absolute', left: 150 + c * 150, top: 510, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 16, background: n === 73 ? BAD : OK, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(5, 0.1 + c * 0.1), 10) }}>{n}</div>
      ))}
      <Tag x={950} y={520} start={wf(scene, 5, 'four')} color={OK} size={56}>4 work</Tag>
      <Parts x={150} y={680} size={72} parts={[[wf(scene, 6, 'forty six'), '42+4=46', OK]]} />
      <Answer x={1560} y={720} value="46" start={lineEnd(scene, 6)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------

const RG = ((): Mapper => mk(300, 720, 420, 42))();

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = RG;
  const L = (i: number, t = 0) => at(scene, i, t);
  const gOut = fadeTo(f, L(1, 0.02), 0, 12);
  return (
    <>
      <div style={{ opacity: gOut }}>
        <Stage>
          <Axes g={g} xmax={2.2} ymax={12.6} xticks={[0, 1, 2]} start={4} />
          <SegList g={g} steps={[...T1, ...T2]} start={(i) => L(0, 0.05 + i * 0.07)} w={10} r={12} dur={10} />
          <Vert a={g(1, 3)} b={g(1, 6)} start={L(0, 0.55)} color={BAD} opacity={0.95} w={8} />
        </Stage>
        <Lbl x={g(1, 0)[0] + 30} y={g(0, 4.5)[1]} tex="+3" start={L(0, 0.55)} color={BAD} size={84} anchor="left" />
      </div>
      <Text x={1280} y={260} w={580} size={54} weight={900} style={{ ...fadeUp(f, L(0, 0.5)), opacity: ease(f, L(0, 0.5), 12) * gOut }}>
        a jump bigger than 1 <span style={{ color: BAD }}>skips</span> numbers
      </Text>
      <Strip x={558} y={300} n={6} good={[0, 1, 2, 3]} start={L(1, 0.1)} cell={120} gap={14} />
      <Tag x={560} y={470} start={L(1, 0.5)} color={C.ink} size={60}>repeats every 6</Tag>
      <Tag x={560} y={580} start={L(1, 0.65)} color={BAD} size={54}>skipped: remainders 4 and 5</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(`n=${F1}+${F2}+${F3}`, '1\\le n\\le 100', true, 5),
  steps: Steps,
  jump: Jump,
  count: Count,
  reveal: Reveal,
  rows: Rows,
  traps: Traps,
  variant: Variant,
  try2: makePause(`n=${F1}+${F2}+${F3}+${F4}`, '1\\le n\\le 75', false, 5),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the three floors over a plain strip 1 to 100, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hit Every', <span style={{ color: C.red }}>Number?</span>]}>
    <div style={{ background: C.card, borderRadius: 40, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, fontWeight: 900 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
        <Tex tex={`n=${F1}`} size={84} color={G1} />
        <Tex tex={`+${F2}`} size={84} color={G2} />
        <Tex tex={`+${F3}`} size={84} color={G3} />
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
