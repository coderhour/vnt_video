import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-round-down-x-2x-4x';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G1 = '#8a8a8a'; // floor x
const G2 = C.violet; // floor 2x (3x in the variant)
const G4 = C.primary; // floor 4x (6x in the variant)
const TOT = '#333333';
const OK = C.green;
const BAD = C.red;
const F1 = '\\lfloor x\\rfloor';
const F2 = '\\lfloor 2x\\rfloor';
const F4 = '\\lfloor 4x\\rfloor';
const F3 = '\\lfloor 3x\\rfloor';
const F6 = '\\lfloor 6x\\rfloor';
const CHOICES = ['35', '40', '50', '56', '70'];
const GOOD7 = [0, 1, 3, 4];

// ---------- spoken-word cues (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- helpers ----------
const Parts: React.FC<{ x: number; y: number; parts: [number, string, string?][]; size?: number; gap?: number; opacity?: number }> = ({ x, y, parts, size = 56, gap = 14, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (opacity <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity }}>
      {parts.map(([start, tex, color], i) => (
        <div key={i} style={fadeUp(f, start)}>
          <Tex tex={tex} size={size} color={color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; opacity?: number }> = ({ start, tex, color, ...rest }) => (
  <Parts {...rest} parts={[[start, tex, color]]} />
);

const Tag: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; opacity?: number }> = ({ x, y, start, color, children, size = 48, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>{children}</div>;
};

/** Maths label centred (vertically) on (x, y). */
const Lbl: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; anchor?: 'center' | 'right' | 'left'; opacity?: number; pops?: boolean }> = ({
  x, y, tex, start, size = 48, color = C.ink, anchor = 'center', opacity = 1, pops = false,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * opacity;
  if (p <= 0) return null;
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0%';
  const sc = pops ? 0.6 + 0.4 * Math.min(1.15, pop(f, start, 30)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%) scale(${sc})`, opacity: p, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={Math.max(48, size)} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; fill?: string; children?: React.ReactNode; opacity?: number }> = ({
  x, y, w, h, start, color, fill = C.card, children, opacity = 1,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, borderRadius: 22, border: color ? `5px solid ${color}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </div>
  );
};

/** A number cell: neutral, green (makeable) or red (skipped, struck). */
const Cell: React.FC<{ x: number; y: number; w: number; h: number; n: string; start: number; state: 'neutral' | 'good' | 'bad'; opacity?: number }> = ({ x, y, w, h, n, start, state, opacity = 1 }) => {
  const f = useCurrentFrame();
  const col = state === 'good' ? OK : state === 'bad' ? BAD : C.line;
  const s = fadeUp(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: state === 'good' ? 'rgba(33,196,93,0.2)' : state === 'bad' ? 'rgba(239,67,67,0.16)' : C.card, border: `4px solid ${col}`, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', color: state === 'bad' ? BAD : C.ink, ...s, opacity: (s.opacity as number) * opacity }}>
      {n}
      {state === 'bad' && (
        <svg width={w} height={h} style={{ position: 'absolute', left: -4, top: -4 }}>
          <line x1={12} y1={h - 10} x2={w - 12} y2={10} stroke={BAD} strokeWidth={5} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A row of n cells numbered from `first`; `at(i)` = frame cell i turns green/red (before it: neutral). */
const RemStrip: React.FC<{ x: number; y: number; n: number; good: number[]; start: number; colorAt: (i: number) => number; cell?: number; gap?: number; opacity?: number }> = ({
  x, y, n, good, start, colorAt, cell = 72, gap = 6, opacity = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Cell key={i} x={x + i * (cell + gap)} y={y} w={cell} h={cell} n={String(i)} start={start + i * 2} state={f < colorAt(i) ? 'neutral' : good.includes(i) ? 'good' : 'bad'} opacity={opacity} />
      ))}
    </>
  );
};

/** Choice chips A-E; `lit(i)` = frame the chip is read out (green ring), `struck` strikes the chip. */
const Chips: React.FC<{ x: number; y: number; w?: number; gap?: number; start: number; lit?: (i: number) => number; dim?: number }> = ({ x, y, w = 210, gap = 14, start, lit, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: C.card, borderRadius: 18, padding: '10px 0', border: `5px solid ${on > 0.5 ? C.primary : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontWeight: 800, ...fadeUp(f, start, 10), opacity: (fadeUp(f, start, 10).opacity as number) * (dim + (1 - dim) * on) }}>
            <span style={{ color: C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </>
  );
};

// ---------- staircase graph pieces ----------
type Mapper = (x: number, y: number) => Pt;
const mk = (ox: number, oy: number, ux: number, uy: number): Mapper => (x, y) => [ox + x * ux, oy - y * uy];

const Axes: React.FC<{ g: Mapper; xmax: number; ymax: number; xticks: number[]; start?: number; opacity?: number }> = ({ g, xmax, ymax, xticks, start = -100, opacity = 1 }) => {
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

/** One step: segment drawn left to right, filled dot at the left end, hollow dot at the right end. */
const Seg: React.FC<{ a: Pt; b: Pt; start: number; dur?: number; color: string; w?: number; r?: number; opacity?: number; hollow?: boolean }> = ({ a, b, start, dur = 16, color, w = 10, r = 13, opacity = 1, hollow = true }) => {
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
const Vert: React.FC<{ a: Pt; b: Pt; start: number; color?: string; opacity?: number; w?: number }> = ({ a, b, start, color = C.muted, opacity = 0.7, w = 4 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 14) * opacity;
  if (e <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeDasharray="10 10" opacity={e} />;
};

const XMk: React.FC<{ at: Pt; start: number }> = ({ at: p, start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10)} stroke={BAD} strokeWidth={7} strokeLinecap="round">
      <line x1={p[0] - 14} y1={p[1] - 14} x2={p[0] + 14} y2={p[1] + 14} />
      <line x1={p[0] + 14} y1={p[1] - 14} x2={p[0] - 14} y2={p[1] + 14} />
    </g>
  );
};

const Ring: React.FC<{ at: Pt; start: number; color: string; r?: number }> = ({ at: p, start, color, r = 30 }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 14);
  if (e <= 0) return null;
  return <circle cx={p[0]} cy={p[1]} r={r + e * 14} fill="none" stroke={color} strokeWidth={8} opacity={1 - e * 0.45} />;
};

// total f(x) = floor x + floor 2x + floor 4x, as steps [x0, x1, value]
type S3 = [number, number, number];
const T1: S3[] = [[0, 1 / 4, 0], [1 / 4, 1 / 2, 1], [1 / 2, 3 / 4, 3], [3 / 4, 1, 4]];
const T2: S3[] = [[1, 5 / 4, 7], [5 / 4, 3 / 2, 8], [3 / 2, 7 / 4, 10], [7 / 4, 2, 11]];
const fval = (x: number) => Math.floor(x) + Math.floor(2 * x) + Math.floor(4 * x);

const SegList: React.FC<{ g: Mapper; steps: S3[]; start: (i: number) => number; color?: string; w?: number; r?: number; opacity?: number; dy?: number; dur?: number }> = ({
  g, steps, start, color = TOT, w = 12, r = 15, opacity = 1, dy = 0, dur = 14,
}) => (
  <>
    {steps.map(([x0, x1, v], i) => {
      const a = g(x0, v), b = g(x1, v);
      return <Seg key={i} a={[a[0], a[1] + dy]} b={[b[0], b[1] + dy]} start={start(i)} color={color} w={w} r={r} opacity={opacity} dur={dur} />;
    })}
  </>
);

// ---------- the question card (up from the intro's second line on) ----------
const NEVER = () => 1e9; // not read out yet
const QCard: React.FC<{ start: number; range?: number; terms?: [number, number, number, number]; lit?: (i: number) => number }> = ({ start, range = 1e9, terms = [1e9, 1e9, 1e9, 1e9], lit = NEVER }) => {
  const f = useCurrentFrame();
  const dim = (t: number) => 0.55 + 0.45 * ease(f, t, 10);
  return (
    <>
      <Pill x={100} y={130} color={C.violet} style={{ ...fadeUp(f, start), fontSize: 48 }}>Question</Pill>
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 52px', fontSize: 52, fontWeight: 700, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          How many whole numbers
          <Mark on={range}><Tex tex="1\le n\le 70" size={56} /></Mark>
          can be written as
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 20, whiteSpace: 'nowrap' }}>
          <div style={{ opacity: dim(terms[0]) }}><Tex tex={`n=${F1}`} size={66} color={G1} /></div>
          <div style={{ opacity: dim(terms[1]) }}><Tex tex={`+${F2}`} size={66} color={G2} /></div>
          <div style={{ opacity: dim(terms[2]) }}><Tex tex={`+${F4}`} size={66} color={G4} /></div>
        </div>
        <div style={{ marginTop: 14, fontSize: 48, color: C.muted, opacity: dim(terms[3]) }}>
          for some real number <Tex tex="x" size={52} />?
        </div>
      </div>
      <Chips x={100} y={650} w={310} gap={14} start={start} dim={0.55} lit={lit} />
    </>
  );
};

// ---------- Scene: intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, wf(scene, 1, 'you'), 0, 12);
  const cols = [420, 960, 1500];
  const names = ['number', 'double', 'four times'];
  const xs = ['x', '2x', '4x'];
  const fl = [F1, F2, F4];
  const cl = [G1, G2, G4];
  const bs = [wf(scene, 0, 'number'), wf(scene, 0, 'double'), wf(scene, 0, 'four')];
  const hundred = wf(scene, 1, 'hundred');
  const so = wf(scene, 1, 'so');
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
              <g opacity={ease(f, bs[i] + 20, 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
                <line x1={cx} y1={325} x2={cx} y2={400} />
                <path d={`M ${cx - 14} ${386} L ${cx} ${402} L ${cx + 14} ${386}`} />
              </g>
            </Stage>
            <Text x={cx + 28} y={332} w={300} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, bs[i] + 20, 12) }}>round down</Text>
            <Card x={cx - 150} y={420} w={300} h={110} start={bs[i] + 20} color={cl[i]}>
              <Tex tex={fl[i]} size={62} color={cl[i]} />
            </Card>
          </div>
        ))}
        <Parts x={666} y={620} size={64} parts={[[wf(scene, 0, 'add'), `${F1}+${F2}+${F4}`]]} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontSize: 260, fontWeight: 900, color: C.ink, opacity: ease(f, hundred, 12) * fadeTo(f, so - 8, 0, 8) }}>100</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', opacity: ease(f, hundred + 8, 8) * fadeTo(f, so - 8, 0, 8), transform: `rotate(-6deg) scale(${1.4 - 0.4 * ease(f, hundred + 8, 8)})` }}>
        <span style={{ display: 'inline-block', border: `10px solid ${BAD}`, color: BAD, borderRadius: 24, padding: '8px 40px', fontSize: 84, fontWeight: 900 }}>can't make</span>
      </div>
      <QCard start={so} />
    </>
  );
};

// ---------- Scene: question ----------
const Question: SceneComponent = ({ scene }) => (
  <QCard
    start={-100}
    range={wf(scene, 1, 'one')}
    terms={[wf(scene, 2, 'equals'), wf(scene, 2, 'floor', 1), wf(scene, 2, 'floor', 2), wf(scene, 2, 'for')]}
    lit={(i) => [wf(scene, 3, 'thirty five'), wf(scene, 3, 'forty'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty six'), wf(scene, 3, 'seventy')][i]}
  />
);

// ---------- Scene: asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nx0 = 1000, ux = 380, ny = 410; // number line: 3 at nx0, 4 at nx0+ux
  const dotX = nx0 + ux * 0.5;
  const seven = wf(scene, 1, 'seven');
  return (
    <>
      <Card x={150} y={136} w={1620} h={104} start={wf(scene, 0, 'floor')} color={C.primary}>
        <Tex tex="\lfloor\ \rfloor" size={56} />
        <span style={{ fontSize: 50, fontWeight: 800, marginLeft: 24 }}>floor = round <span style={{ color: C.primary }}>DOWN</span> to a whole number</span>
      </Card>
      <Parts x={150} y={320} size={64} parts={[[seven, '\\left\\lfloor \\dfrac72 \\right\\rfloor=', C.ink], [wf(scene, 1, 'is three'), '3', OK]]} />
      <Parts x={150} y={560} size={64} parts={[[wf(scene, 1, 'five'), '\\lfloor 5\\rfloor=5']]} />
      <Stage>
        <g opacity={ease(f, seven, 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round" fill="none">
          <line x1={nx0 - 80} y1={ny} x2={nx0 + ux + 80} y2={ny} />
          <line x1={nx0} y1={ny - 20} x2={nx0} y2={ny + 20} />
          <line x1={nx0 + ux} y1={ny - 20} x2={nx0 + ux} y2={ny + 20} />
        </g>
        <circle cx={dotX} cy={ny} r={18} fill={C.violet} opacity={ease(f, seven + 6, 10)} />
        <g opacity={ease(f, wf(scene, 1, 'is three'), 14)} stroke={C.primary} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d={`M ${dotX - 12} ${ny + 44} Q ${(dotX + nx0) / 2} ${ny + 130} ${nx0 + 8} ${ny + 56}`} />
          <path d={`M ${nx0 + 6} ${ny + 84} L ${nx0 + 8} ${ny + 56} L ${nx0 + 32} ${ny + 66}`} />
        </g>
      </Stage>
      <Lbl x={nx0} y={ny - 56} tex="3" start={seven} />
      <Lbl x={nx0 + ux} y={ny - 56} tex="4" start={seven} />
      <Lbl x={dotX} y={ny + 150} tex="\dfrac72" start={seven + 6} color={C.violet} />
      <Parts x={150} y={680} size={52} parts={[[wf(scene, 2, 'pick'), 'x'], [wf(scene, 2, 'round'), '\\to'], [wf(scene, 2, 'round'), `${F1},\\ ${F2},\\ ${F4}`], [wf(scene, 2, 'add'), '\\to\\ \\text{add}']]} gap={16} />
      <Tag x={150} y={770} start={wf(scene, 2, 'which')} color={C.primary}>Which totals from 1 to 70?</Tag>
      <Parts x={1000} y={680} size={52} parts={[[wf(scene, 3, 'negative', 0), 'x<0\\ \\Rightarrow\\ \\text{total}<0', BAD]]} />
      <Tag x={1000} y={770} start={wf(scene, 3, 'so')} color={C.ink}>so we start at x = 0</Tag>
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
      <Text x={100} y={460} w={1100} size={48} color={C.muted} style={fadeUp(f, 8)}>{withChoices ? 'Which choice is the count?' : 'How many n can you make?'}</Text>
      {withChoices && <Chips x={100} y={580} start={10} />}
      <Countdown scene={scene} seconds={seconds} x={1530} y={560} tick={TICK} />
    </>
  );
};

// ---------- Scene: steps (staircase on [0,1)) ----------
const X1: Mapper = mk(250, 660, 1100, 118);
const X1TICKS = [0, 1 / 4, 1 / 2, 3 / 4, 1];
const X1TEX = ['0', '\\dfrac14', '\\dfrac12', '\\dfrac34', '1'];

const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = X1;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const partFade = fadeTo(f, w(3, 'stack'), 0.28, 14);
  const hi = (x: number, t: number) => <rect x={g(x, 0)[0] - 36} y={g(0, 0)[1] + 32} width={72} height={122} rx={14} fill={C.amber} opacity={0.22 * ease(f, t, 10)} />;
  const tStep = [w(3, 'stack'), w(3, 'goes'), w(4, 'straight'), w(5, 'steps')];
  const dy1 = -26, dy2 = -13;
  return (
    <>
      <Stage>
        <Axes g={g} xmax={1.08} ymax={4.4} xticks={X1TICKS} start={w(0, 'staircase')} />
        {hi(1 / 2, w(1, 'one over two'))}
        {hi(1 / 4, w(2, 'one over four'))}
        {hi(3 / 4, w(2, 'three over four'))}
        <SegList g={g} steps={[[0, 1, 0]]} start={() => w(1, 'zero')} color={G1} w={9} r={10} opacity={partFade} dy={dy1} />
        <SegList g={g} steps={[[0, 1 / 2, 0], [1 / 2, 1, 1]]} start={(i) => [w(1, 'floor', 1), w(1, 'up to')][i]} color={G2} w={9} r={10} opacity={partFade} dy={dy2} />
        <SegList g={g} steps={[[0, 1 / 4, 0], [1 / 4, 1 / 2, 1], [1 / 2, 3 / 4, 2], [3 / 4, 1, 3]]} start={(i) => [w(2, 'floor'), w(2, 'one over four'), w(2, 'one over two'), w(2, 'three over four')][i]} color={G4} w={9} r={10} opacity={partFade} />
        <SegList g={g} steps={T1} start={(i) => tStep[i]} />
        {T1.slice(1).map(([x0, , v], i) => (
          <Vert key={i} a={g(x0, i === 1 ? 1 : v - 1)} b={g(x0, v)} start={tStep[i + 1]} color={i === 1 ? BAD : C.muted} opacity={i === 1 ? 0.95 : 0.7} w={i === 1 ? 6 : 4} />
        ))}
        <Ring at={[g(0.5, 1)[0], g(0.5, 1)[1] + dy2]} start={w(4, 'two floors')} color={G2} />
        <Ring at={g(0.5, 2)} start={w(4, 'two floors')} color={G4} />
        <XMk at={g(0, 2)} start={w(5, 'two')} />
      </Stage>
      {X1TICKS.map((x, i) => (
        <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 92} tex={X1TEX[i]} start={w(0, 'staircase')} />
      ))}
      {[0, 1, 3, 4].map((v) => (
        <Lbl key={v} x={g(0, 0)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={w(0, 'staircase')} anchor="right" />
      ))}
      <Lbl x={g(0, 2)[0] - 28} y={g(0, 2)[1]} tex="2" start={w(0, 'staircase')} anchor="right" color={f >= w(5, 'two') ? BAD : C.ink} />
      {T1.map(([x0, x1, v], i) => (
        <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] + (v === 0 ? -76 : -50)} tex={String(v)} start={tStep[i]} pops />
      ))}
      <Parts x={1470} y={190} size={58} parts={[[w(1, 'zero'), F1, G1]]} />
      <Parts x={1470} y={280} size={58} parts={[[w(1, 'floor', 1), F2, G2]]} />
      <Parts x={1470} y={370} size={58} parts={[[w(2, 'floor'), F4, G4]]} />
      <Parts x={1470} y={470} size={58} parts={[[w(3, 'stack'), 'f(x)=\\text{total}', TOT]]} />
      <Lbl x={g(0.25, 0)[0] + 30} y={g(0, 0.5)[1]} tex="+1" start={w(3, 'to one')} color={OK} anchor="left" size={56} />
      <Lbl x={g(0.5, 0)[0] - 58} y={g(0, 2)[1]} tex="+2" start={w(4, 'straight')} color={BAD} anchor="right" size={64} />
      <Lbl x={g(0.75, 0)[0] + 30} y={g(0, 3.5)[1]} tex="+1" start={w(5, 'four')} color={OK} anchor="left" size={56} />
      <Tag x={g(0, 0)[0] + 50} y={g(0, 2)[1] - 32} start={w(5, 'skipped')} color={BAD}>skipped!</Tag>
    </>
  );
};

// ---------- Scene: jump (x from 0 to 2) ----------
const J: Mapper = mk(250, 760, 500, 42.5);

const PanelRow: React.FC<{ y: number; bare: string; full: string; color: string; start: number; swap: number; opacity?: number }> = ({ y, bare, full, color, start, swap, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <Parts x={1430} y={y} size={54} opacity={opacity} parts={[[start, f >= swap ? full : bare, color]]} />;
};

const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = J;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const panelOut = fadeTo(f, w(4, 'so'), 0, 14);
  const t0 = w(0, 'watch');
  const mp = ease(f, t0, 34);
  const mx = 0.03 + mp * 0.94;
  const mPos = g(mx, fval(mx));
  const mOpacity = ease(f, t0, 6) * (1 - ease(f, w(0, 'all'), 6));
  const flash = (t: number) => ease(f, t, 14);
  const ghost = ease(f, w(3, 'add'), 14);
  const t2s = [w(4, 'seven', 1), w(4, 'eight'), w(4, 'ten'), w(4, 'eleven')];
  const redY: [number, number][] = [[2, -100], [5, w(2, 'five')], [6, w(2, 'six')], [9, w(4, 'ten')], [12, w(4, 'leap')], [13, w(4, 'leap') + 6]];
  return (
    <>
      <Stage>
        <Axes g={g} xmax={2.2} ymax={14.5} xticks={[0, 1, 2]} />
        <SegList g={g} steps={T1} start={() => -100} w={11} r={14} />
        {T1.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, i === 1 ? 1 : v - 1)} b={g(x0, v)} start={-100} color={i === 1 ? BAD : C.muted} />)}
        {mOpacity > 0 && <circle cx={mPos[0]} cy={mPos[1]} r={20} fill={C.amber} opacity={mOpacity} />}
        {[G1, G2, G4].map((c, i) => {
          const e = flash(w(0, 'all') + i * 3);
          const fo = 1 - ease(f, w(1, 'floor'), 10);
          return e > 0 ? <circle key={i} cx={g(1, 0)[0]} cy={g(0, 0)[1]} r={14 + e * (10 + i * 10)} fill="none" stroke={c} strokeWidth={8} opacity={(1 - e * 0.35) * fo} /> : null;
        })}
        <Vert a={g(1, 4)} b={g(1, 7)} start={w(2, 'straight')} color={BAD} opacity={0.95} w={6} />
        {ghost > 0 && T1.map(([x0, x1, v], i) => (
          <line key={i} x1={g(x0 + 1, v + 7)[0]} y1={g(0, v + 7)[1]} x2={g(x1 + 1, v + 7)[0]} y2={g(0, v + 7)[1]} stroke={TOT} strokeWidth={11} opacity={0.22 * ghost * (1 - ease(f, w(4, 'so'), 20))} />
        ))}
        <Seg a={g(1, 7)} b={g(1, 7)} start={w(1, 'seven')} hollow={false} color={TOT} r={15} w={11} />
        <SegList g={g} steps={T2} start={(i) => t2s[i]} w={11} r={14} />
        {T2.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, i === 1 ? 8 : v - 1)} b={g(x0, v)} start={t2s[i + 1]} color={i === 1 ? BAD : C.muted} />)}
        <Vert a={g(2, 11)} b={g(2, 14)} start={w(4, 'leap')} color={BAD} opacity={0.95} w={6} />
        <Seg a={g(2, 14)} b={g(2.08, 14)} start={w(4, 'fourteen')} hollow={false} color={TOT} w={11} r={15} dur={8} />
        {redY.map(([v, t]) => <XMk key={v} at={g(0, v)} start={t} />)}
      </Stage>
      <Lbl x={g(1, 0)[0]} y={g(0, 0)[1] + 62} tex="1" start={-100} />
      <Lbl x={g(2, 0)[0]} y={g(0, 0)[1] + 62} tex="2" start={-100} />
      <Lbl x={g(0, 0)[0] - 28} y={g(0, 0)[1]} tex="0" start={-100} anchor="right" />
      <Lbl x={g(0, 7)[0] - 28} y={g(0, 7)[1]} tex="7" start={w(1, 'seven')} anchor="right" />
      {redY.map(([v, t]) => (
        <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={t} anchor="right" color={BAD} />
      ))}
      {T1.map(([x0, x1, v], i) => (
        <Lbl key={i} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 40} tex={String(v)} start={-100} opacity={i === 0 ? 0 : 1} />
      ))}
      {T2.map(([x0, x1, v], i) => (
        <Lbl key={v} x={g((x0 + x1) / 2, 0)[0]} y={g(0, v)[1] - 40} tex={String(v)} start={t2s[i]} pops />
      ))}
      <Lbl x={g(2, 0)[0] + 90} y={g(0, 14)[1]} tex="14" start={w(4, 'fourteen')} pops />
      <Lbl x={g(1, 0)[0] + 28} y={g(0, 5.5)[1]} tex="+3" start={w(2, 'seven')} anchor="left" color={BAD} size={56} />
      <Tag x={g(0, 0)[0] + 70} y={g(0, 5.5)[1] - 30} start={w(2, 'skipped')} color={BAD}>skipped!</Tag>
      <Tag x={1430} y={100} start={w(0, 'all')} color={C.amber} opacity={panelOut}>at x = 1</Tag>
      <PanelRow y={170} bare={F1} full={`${F1}=1`} color={G1} start={w(0, 'all')} swap={w(1, 'one')} opacity={panelOut} />
      <PanelRow y={250} bare={F2} full={`${F2}=2`} color={G2} start={w(0, 'all')} swap={w(1, 'becomes two')} opacity={panelOut} />
      <PanelRow y={330} bare={F4} full={`${F4}=4`} color={G4} start={w(0, 'all')} swap={w(1, 'becomes four')} opacity={panelOut} />
      <Parts x={1430} y={420} size={56} opacity={panelOut} parts={[[w(1, 'the total'), '1+2+4=', TOT], [w(1, 'seven'), '7', OK]]} />
      <Eq x={1310} y={520} size={52} start={w(3, 'that\'s seven')} tex="f(x+1)=f(x)+7" opacity={panelOut} />
      <Parts x={1310} y={620} size={52} opacity={panelOut} parts={[[w(3, 'one', 1), '+1', G1], [w(3, 'two'), '+2', G2], [w(3, 'four'), '+4', G4]]} gap={36} />
      <RemStrip x={1330} y={560} n={7} good={GOOD7} start={w(5, 'divide')} colorAt={(i) => [w(5, 'zero'), w(5, 'one'), w(5, 'two'), w(5, 'three'), w(5, 'four'), w(5, 'five'), w(5, 'six')][i]} />
      <Tag x={1330} y={650} start={w(5, 'divide')} color={C.ink}>remainder (÷ 7)</Tag>
    </>
  );
};

// ---------- Scene: count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const stripY = 150 + (560 - 150) * (1 - ease(f, 0, 22));
  const cw = 130, ch = 66, gx = 150, gap = 8;
  const rowY = [190, 265, 340];
  const lastY = 480;
  const goodCols = [0, 2, 3, 6]; // numbers 7r+1, 7r+3, 7r+4, 7r+7 (remainders 1, 3, 4, 0)
  const colorT: Record<number, number> = { 0: w(1, 'one'), 2: w(1, 'three'), 3: w(1, 'four', 1), 6: w(1, 'zero'), 1: w(2, 'two'), 4: w(2, 'five'), 5: w(2, 'six') };
  const remTag: Record<number, string> = { 0: '1', 2: '3', 3: '4', 6: '0', 1: '2', 4: '5', 5: '6' };
  const rowCell = (r: number, c: number, y: number, n: number, start: number) => {
    const t = colorT[c];
    return <Cell key={`${r}-${c}`} x={gx + c * (cw + gap)} y={y} w={cw} h={ch} n={String(n)} start={start} state={f < t ? 'neutral' : goodCols.includes(c) ? 'good' : 'bad'} />;
  };
  const bx = gx + 7 * (cw + gap) + 14;
  return (
    <>
      <Parts x={150} y={640} size={68} parts={[[w(0, 'seventy'), '70=7\\times10']]} />
      <RemStrip x={1330} y={stripY} n={7} good={GOOD7} start={-100} colorAt={() => -100} />
      <Tag x={1330} y={stripY + 90} start={-100} color={C.ink}>remainder (÷ 7)</Tag>
      {rowY.map((y, r) => Array.from({ length: 7 }, (_, c) => rowCell(r, c, y, 7 * r + c + 1, w(0, 'rows', 0) + r * 8)))}
      <Text x={470} y={400} w={200} size={56} weight={900} color={C.muted} align="center" style={fadeUp(f, w(0, 'seventy'))}>&#8942;</Text>
      {Array.from({ length: 7 }, (_, c) => rowCell(9, c, lastY, 64 + c, w(0, 'seventy')))}
      <Stage>
        <path d={`M ${bx} ${rowY[0]} L ${bx + 20} ${rowY[0]} L ${bx + 20} ${lastY + ch} L ${bx} ${lastY + ch}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(0, 'ten', 1), 14)} />
      </Stage>
      <Tag x={bx + 40} y={340} start={w(0, 'ten', 1)} color={C.ink}>10 rows</Tag>
      {Array.from({ length: 7 }, (_, c) => (
        <Tag key={c} x={gx + c * (cw + gap) + cw / 2 - 14} y={lastY + ch + 8} start={colorT[c]} color={goodCols.includes(c) ? OK : BAD}>{remTag[c]}</Tag>
      ))}
      <Tag x={bx + 40} y={410} start={w(1, 'four')} color={OK}>4 per row</Tag>
      <Tag x={bx + 40} y={480} start={w(2, 'other three')} color={BAD}>3 skipped</Tag>
    </>
  );
};

// ---------- Scene: reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const land = wf(scene, 0, 'forty');
  const s = Math.min(1.15, pop(f, land, 30));
  return (
    <>
      <Parts x={150} y={300} size={110} parts={[[wf(scene, 0, 'ten'), '10\\times4=']]} />
      <div style={{ position: 'absolute', left: 720, top: 250, fontSize: 190, fontWeight: 900, color: OK, transform: `scale(${s})`, transformOrigin: 'left center', opacity: ease(f, land, 6) }}>40</div>
      <Answer x={960} y={650} value="B" start={lineEnd(scene, 0)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: sol2 (count the quarter steps) ----------
const S2: Mapper = mk(250, 672, 960, 74);
const HOP: Pt[] = [[0, 0], [1 / 4, 1], [1 / 2, 3], [3 / 4, 4], [1, 7]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = S2;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const gOut = fadeTo(f, w(5, 'from'), 0, 14);
  const nlOut = fadeTo(f, w(6, 'the'), 0, 14);
  const ticks = [1 / 4, 1 / 2, 3 / 4, 1];
  const tk = [0, 1, 2, 3].map((i) => w(1, 'grows') + i * 14);
  const marks: [number, number, number][] = [[1 / 2, w(2, 'only'), 24], [1, w(2, 'only'), 24], [1, w(2, 'same'), 36]];
  const hopT = [w(3, 'every'), w(3, 'lands'), w(3, 'new'), w(3, 'total')];
  let landed = 0;
  while (landed < hopT.length && f >= hopT[landed]) landed++;
  let dp: Pt = HOP[landed];
  let lift = 0;
  if (landed < hopT.length) {
    const t = Math.max(0, Math.min(1, (f - (hopT[landed] - 9)) / 9));
    dp = [HOP[landed][0] + (HOP[landed + 1][0] - HOP[landed][0]) * t, HOP[landed][1] + (HOP[landed + 1][1] - HOP[landed][1]) * t];
    lift = Math.sin(t * Math.PI) * 34;
  }
  const dotPos = g(dp[0], dp[1]);
  const nlY = 450, nx = 200, nu = 150;
  const sweep = ease(f, w(5, 'ten', 1), 80);
  const nTicks = Math.floor(sweep * 40);
  const total = w(6, 'one');
  return (
    <>
      <div style={{ opacity: gOut }}>
        <Stage>
          <Axes g={g} xmax={1.08} ymax={7.4} xticks={[0, 1 / 4, 1 / 2, 3 / 4, 1]} start={w(0, 'staircase')} />
          <SegList g={g} steps={T1} start={(i) => w(0, 'staircase') + 6 + i * 8} w={11} r={14} />
          <Seg a={g(1, 7)} b={g(1.07, 7)} start={w(0, 'staircase') + 38} hollow={false} color={TOT} w={11} r={14} dur={8} />
          {T1.slice(1).map(([x0, , v], i) => <Vert key={i} a={g(x0, i === 1 ? 1 : v - 1)} b={g(x0, v)} start={w(0, 'staircase') + 10 + i * 8} color={i === 1 ? BAD : C.muted} />)}
          <Vert a={g(1, 4)} b={g(1, 7)} start={w(0, 'staircase') + 36} color={BAD} />
          {ticks.map((x, i) => (
            <g key={x}>
              <line x1={g(x, 0)[0]} y1={g(0, 0)[1]} x2={g(x, 0)[0]} y2={g(0, 7)[1]} stroke={G4} strokeWidth={3} strokeDasharray="8 10" opacity={0.5 * ease(f, tk[i], 10)} />
              <circle cx={g(x, 0)[0]} cy={g(0, 0)[1]} r={13} fill={G4} opacity={ease(f, tk[i], 10)} />
              <Ring at={g(x, 0)} start={tk[i]} color={G4} r={18} />
            </g>
          ))}
          {marks.map(([x, t, r], i) => (
            <circle key={i} cx={g(x, 0)[0]} cy={g(0, 0)[1]} r={r} fill="none" stroke={i === 2 ? G1 : G2} strokeWidth={7} opacity={ease(f, t, 10)} />
          ))}
          {landed > 0 || f >= hopT[0] - 9 ? <circle cx={dotPos[0]} cy={dotPos[1] - lift} r={22} fill={C.amber} /> : null}
        </Stage>
        {X1TICKS.map((x, i) => (
          <Lbl key={i} x={g(x, 0)[0]} y={g(0, 0)[1] + 96} tex={X1TEX[i]} start={w(0, 'staircase')} />
        ))}
        {HOP.slice(1).map(([x, v], i) => (
          <Lbl key={i} x={g(x, 0)[0] - 36} y={g(0, v)[1] - 8 - (i === 0 ? 20 : 0)} tex={String(v)} start={hopT[i] + 6} pops anchor="right" />
        ))}
        <Parts x={1310} y={180} size={58} parts={[[w(1, 'floor'), F4, G4]]} />
        <Parts x={1310} y={270} size={58} parts={[[w(2, 'only'), F2, G2]]} />
        <Parts x={1310} y={360} size={58} parts={[[w(2, 'same'), F1, G1]]} />
        <Parts x={1310} y={470} size={56} parts={[[w(4, 'when'), 'x=10']]} />
        <Parts x={1310} y={560} size={56} parts={[[w(4, 'ten', 1), '10+20+40=', TOT], [w(4, 'seventy'), '70', OK]]} />
      </div>
      <div style={{ opacity: nlOut * ease(f, w(5, 'from'), 12) }}>
        <Stage>
          <g opacity={ease(f, w(5, 'from'), 12)} stroke={C.ink} strokeWidth={6} strokeLinecap="round">
            <line x1={nx - 40} y1={nlY} x2={nx + 10 * nu + 40} y2={nlY} />
          </g>
          {Array.from({ length: 41 }, (_, k) => (
            <line key={k} x1={nx + (k / 4) * nu} y1={nlY - (k % 4 === 0 ? 30 : 16)} x2={nx + (k / 4) * nu} y2={nlY + (k % 4 === 0 ? 30 : 16)} stroke={k % 4 === 0 ? C.ink : G4} strokeWidth={k % 4 === 0 ? 6 : 4} opacity={sweep > 0 && k <= nTicks ? 1 : 0} />
          ))}
        </Stage>
        {Array.from({ length: 11 }, (_, k) => (
          <Lbl key={k} x={nx + k * nu} y={nlY + 76} tex={String(k)} start={k === 0 ? w(5, 'from') : w(5, 'ten', 1) + k * 8} />
        ))}
        <Parts x={150} y={640} size={80} parts={[[w(5, 'four', 0), '10\\times4=', C.ink], [w(5, 'forty'), '40', OK]]} />
      </div>
      <Parts x={150} y={280} size={72} parts={[[total, '1,\\ 3,\\ 4,\\ 7,\\ \\ldots,\\ '], [w(6, 'seventy'), '70', OK]]} />
      <Stage>
        <path d="M 150 400 L 150 420 L 828 420 L 828 400" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, w(6, 'forty'), 14)} />
      </Stage>
      <Tag x={385} y={440} start={w(6, 'forty')} color={OK}>40 totals</Tag>
      <Pill x={150} y={580} color={OK} style={{ ...fadeUp(f, w(6, 'again')), fontSize: 52 }}>same answer!</Pill>
      <Text x={150} y={720} w={1700} size={52} weight={800} color={C.muted} style={fadeUp(f, w(7, 'when', 1))}>use when: one floor steps at every jump</Text>
    </>
  );
};

// ---------- Scene: traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const cards: { i: number; letter: string; val: string; tex: string; note: string; t: number }[] = [
    { i: 1, letter: 'A', val: '35', tex: '70\\div2=35', note: '3 in every 7, not 1 in 2', t: w(1, 'thirty five') },
    { i: 2, letter: 'C', val: '50', tex: '10\\times5=50', note: 'kept remainder 2', t: w(2, 'fifty') },
    { i: 3, letter: 'D', val: '56', tex: '', note: 'missed the leap 4 to 7', t: w(3, 'fifty six') },
    { i: 4, letter: 'E', val: '70', tex: '', note: 'nothing skipped?', t: w(5, 'seventy') },
  ];
  const strike = [w(1, 'skipped'), w(2, 'two'), w(3, 'five'), w(5, 'skipped')];
  const xs = 440;
  const d4 = w(4, 'fourteen');
  return (
    <>
      <Pill x={560} y={36} color={BAD} style={{ ...fadeUp(f, w(0, 'wrong')), fontSize: 48, padding: '4px 28px' }}>wrong answers = traps</Pill>
      {cards.map((t, k) => {
        const y = 130 + k * 138;
        return (
          <div key={k}>
            <Card x={100} y={y} w={1720} h={122} start={t.t} fill="rgba(239,67,67,0.09)" color={BAD} />
            <div style={{ position: 'absolute', left: 130, top: y, height: 122, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 900, color: BAD, textDecoration: f >= strike[k] ? 'line-through' : 'none', ...fadeUp(f, t.t) }}>{t.letter} · {t.val}</div>
            {t.tex && (
              <div style={{ position: 'absolute', left: xs, top: y, height: 122, display: 'flex', alignItems: 'center', ...fadeUp(f, t.t + 8) }}>
                <Tex tex={t.tex} size={56} />
              </div>
            )}
            {k !== 2 && (
              <div style={{ position: 'absolute', left: 1040, top: y, height: 122, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: BAD, ...fadeUp(f, k === 3 ? w(5, 'nothing') : strike[k]) }}>{t.note}</div>
            )}
          </div>
        );
      })}
      {/* D: rows of five */}
      {[0, 1, 3, 4].map((v, j) => <Cell key={v} x={xs + j * 80} y={130 + 2 * 138 + 25} w={72} h={72} n={String(v)} start={w(3, 'rows')} state="good" />)}
      <div style={{ position: 'absolute', left: xs + 4 * 80 + 4, top: 130 + 2 * 138, height: 122, display: 'flex', alignItems: 'center', fontSize: 56, fontWeight: 900, color: C.muted, ...fadeUp(f, w(3, 'rows')) }}>|</div>
      {[5, 6, 8, 9].map((v, j) => <Cell key={v} x={xs + 4 * 80 + 36 + j * 80} y={130 + 2 * 138 + 25} w={72} h={72} n={String(v)} start={w(3, 'rows')} state={GOOD7.includes(v % 7) ? 'good' : 'bad'} />)}
      <div style={{ position: 'absolute', left: 1140, top: 130 + 2 * 138, height: 122, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800, color: BAD, opacity: ease(f, w(3, 'missed'), 8) * fadeTo(f, d4, 0, 8) }}>missed the leap 4 to 7</div>
      <div style={{ position: 'absolute', left: 1140, top: 130 + 2 * 138, height: 122, display: 'flex', alignItems: 'center', opacity: ease(f, d4, 10) }}>
        <Tex tex="14\times4=56" size={56} />
      </div>
      {/* E: 2, 5, 6 are skipped */}
      {[2, 5, 6].map((v, j) => <Cell key={v} x={xs + j * 80} y={130 + 3 * 138 + 25} w={72} h={72} n={String(v)} start={w(5, 'skipped')} state="bad" />)}
      <Card x={100} y={720} w={1720} h={110} start={w(6, 'habit')} fill={C.primarySoft} color={C.primary}>
        <span style={{ fontSize: 50, fontWeight: 900 }}>Habit: two or more floors at once = a skip</span>
      </Card>
    </>
  );
};

// ---------- Scene: variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <Pill x={100} y={140} color={C.violet} style={{ ...fadeUp(f, w(0, 'ready')), fontSize: 48 }}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 100, top: 260, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <div style={fadeUp(f, w(1, 'floor'))}><Tex tex={`n=${F1}+`} size={84} /></div>
        <div style={{ ...fadeUp(f, w(1, 'three')), background: 'rgba(123,97,255,0.16)', borderRadius: 14, padding: '0 10px' }}><Tex tex={F3} size={84} color={G2} /></div>
        <div style={fadeUp(f, w(1, 'six'))}><Tex tex="+" size={84} /></div>
        <div style={{ ...fadeUp(f, w(1, 'six')), background: 'rgba(12,194,129,0.16)', borderRadius: 14, padding: '0 10px', marginLeft: 8 }}><Tex tex={F6} size={84} color={G4} /></div>
      </div>
      <Parts x={100} y={480} size={76} parts={[[w(2, 'one'), '1\\le n\\le 75']]} />
      <Tag x={100} y={620} start={w(2, 'make')} color={C.primary} size={64}>How many?</Tag>
    </>
  );
};

// ---------- Scene: variant-answer ----------
const V: Mapper = mk(250, 690, 1050, 52);
const VT: S3[] = [[0, 1 / 6, 0], [1 / 6, 1 / 3, 1], [1 / 3, 1 / 2, 3], [1 / 2, 2 / 3, 4], [2 / 3, 5 / 6, 6], [5 / 6, 1, 7]];

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = V;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const out = fadeTo(f, w(4, 'so'), 0, 14);
  const vs = [w(0, 'from zero'), w(0, 'steps up'), w(1, 'to three'), w(2, 'four'), w(2, 'six'), w(3, 'seven')];
  const sixths = [1, 2, 3, 4, 5, 6];
  const sixTex = ['\\dfrac16', '\\dfrac13', '\\dfrac12', '\\dfrac23', '\\dfrac56', '1'];
  const redAt: [number, number][] = [[2, w(1, 'jumps')], [5, w(2, 'jumps')], [8, w(3, 'leaps')], [9, w(3, 'leaps') + 8]];
  const lastT = w(4, 'repeats');
  const lastCol = [w(4, 'zero'), w(4, 'one'), 0, w(4, 'three'), w(4, 'four'), 0, w(4, 'six'), w(4, 'seven'), 0, 0];
  const redT = w(4, 'work');
  const good10 = [0, 1, 3, 4, 6, 7];
  const nine = (i: number) => (lastCol[i] > 0 ? lastCol[i] : redT);
  const c71 = [w(6, 'seventy one'), w(6, 'only'), w(6, 'seventy three'), w(6, 'seventy four'), w(6, 'work')];
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Axes g={g} xmax={1.08} ymax={10.4} xticks={[0, ...sixths.map((k) => k / 6)]} start={w(0, 'staircase')} />
          <SegList g={g} steps={VT} start={(i) => vs[i]} w={12} r={14} />
          <Seg a={g(1, 10)} b={g(1.07, 10)} start={w(3, 'ten')} hollow={false} color={TOT} w={12} r={14} dur={8} />
          <Vert a={g(1 / 6, 0)} b={g(1 / 6, 1)} start={vs[1]} />
          <Vert a={g(1 / 3, 1)} b={g(1 / 3, 3)} start={vs[2]} color={BAD} opacity={0.95} w={6} />
          <Vert a={g(1 / 2, 3)} b={g(1 / 2, 4)} start={vs[3]} />
          <Vert a={g(2 / 3, 4)} b={g(2 / 3, 6)} start={vs[4]} color={BAD} opacity={0.95} w={6} />
          <Vert a={g(5 / 6, 6)} b={g(5 / 6, 7)} start={vs[5]} />
          <Vert a={g(1, 7)} b={g(1, 10)} start={w(3, 'leaps')} color={BAD} opacity={0.95} w={6} />
          {redAt.map(([v, t]) => <XMk key={v} at={g(0, v)} start={t} />)}
        </Stage>
        {sixths.map((k, i) => (
          <Lbl key={k} x={g(k / 6, 0)[0]} y={g(0, 0)[1] + 80} tex={sixTex[i]} start={w(0, 'staircase')} />
        ))}
        <Lbl x={g(0, 0)[0] - 28} y={g(0, 0)[1]} tex="0" start={w(0, 'staircase')} anchor="right" />
        {[[1, vs[1]], [3, vs[2]], [4, vs[3]], [6, vs[4]], [7, vs[5]], [10, w(3, 'ten')]].map(([v, t]) => (
          <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={t} anchor="right" />
        ))}
        {redAt.map(([v, t]) => (
          <Lbl key={v} x={g(0, v)[0] - 28} y={g(0, v)[1]} tex={String(v)} start={t} anchor="right" color={BAD} />
        ))}
        <Lbl x={g(1 / 3, 0)[0] + 40} y={g(0, 2)[1]} tex="+2" start={w(1, 'two floors')} color={BAD} size={56} anchor="left" />
        <Lbl x={g(2 / 3, 0)[0] + 40} y={g(0, 5)[1]} tex="+2" start={w(2, 'jumps')} color={BAD} size={56} anchor="left" />
        <Lbl x={g(1, 0)[0] + 40} y={g(0, 8.5)[1]} tex="+3" start={w(3, 'leaps')} color={BAD} size={56} anchor="left" />
        <Parts x={1520} y={190} size={58} parts={[[w(1, 'two floors'), F3, G2]]} />
        <Parts x={1520} y={270} size={58} parts={[[w(1, 'two floors'), F6, G4]]} />
        <Tag x={1450} y={110} start={w(1, 'two floors')} color={BAD} opacity={fadeTo(f, w(2, 'at'), 0, 10)}>both step at 1/3</Tag>
      </div>
      <RemStrip x={150} y={180} n={10} good={good10} start={lastT} colorAt={nine} cell={72} gap={8} opacity={ease(f, w(4, 'so'), 10)} />
      <Tag x={1000} y={190} start={w(4, 'last')} color={C.ink}>last digit</Tag>
      <Parts x={150} y={320} size={68} parts={[[w(5, 'rows'), '70=7\\times10']]} />
      <Parts x={150} y={440} size={68} parts={[[w(5, 'six'), '7\\times6=', C.ink], [w(5, 'forty two'), '42', OK]]} />
      {[71, 72, 73, 74, 75].map((n, j) => (
        <Cell key={n} x={150 + j * 96} y={580} w={88} h={80} n={String(n)} start={w(6, 'after')} state={f < c71[j === 1 ? 4 : j === 4 ? 4 : j === 2 ? 2 : j === 3 ? 3 : 0] ? 'neutral' : [71, 73, 74].includes(n) ? 'good' : 'bad'} />
      ))}
      <Parts x={700} y={580} size={68} parts={[[w(6, "that's"), f >= w(7, 'forty five') ? '42+3=45' : '42+3=?', f >= w(7, 'forty five') ? OK : C.ink]]} />
      <Answer x={1620} y={700} value="45" start={lineEnd(scene, 7)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: recap ----------
const RG: Mapper = mk(300, 720, 420, 42);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = RG;
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const gOut = fadeTo(f, at(scene, 1, 0.02), 0, 12);
  const jt = w(0, 'a jump');
  return (
    <>
      <div style={{ opacity: gOut }}>
        <Stage>
          <Axes g={g} xmax={2.2} ymax={14.5} xticks={[0, 1, 2]} start={4} />
          <SegList g={g} steps={[...T1, ...T2]} start={(i) => 6 + i * 6} w={10} r={12} dur={10} />
          <Vert a={g(0.5, 1)} b={g(0.5, 3)} start={jt} color={BAD} opacity={0.95} w={8} />
          <Vert a={g(1, 4)} b={g(1, 7)} start={jt + 12} color={BAD} opacity={0.95} w={8} />
        </Stage>
        {[1, 2].map((x) => <Lbl key={x} x={g(x, 0)[0]} y={g(0, 0)[1] + 46} tex={String(x)} start={4} />)}
        <Lbl x={g(0.5, 0)[0] - 20} y={g(0, 2.5)[1]} tex="+2" start={jt} color={BAD} size={72} anchor="right" />
        <Lbl x={g(1, 0)[0] + 24} y={g(0, 5.5)[1]} tex="+3" start={jt + 12} color={BAD} size={72} anchor="left" />
      </div>
      <Text x={1280} y={260} w={580} size={54} weight={900} style={{ ...fadeUp(f, w(0, 'a jump')), opacity: ease(f, w(0, 'a jump'), 12) * gOut }}>
        a jump bigger than 1 <span style={{ color: BAD }}>skips</span> numbers
      </Text>
      <RemStrip x={480} y={300} n={7} good={GOOD7} start={at(scene, 1, 0.05)} colorAt={() => at(scene, 1, 0.1)} cell={120} gap={14} />
      <Tag x={500} y={470} start={w(1, 'repeats')} color={C.ink} size={60}>repeats every 7</Tag>
      <Tag x={500} y={580} start={w(1, 'remainders')} color={BAD} size={54}>skipped: remainders 2, 5, 6</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Try it without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(`n=${F1}+${F2}+${F4}`, '1\\le n\\le 70', true, 5),
  steps: Steps,
  jump: Jump,
  count: Count,
  reveal: Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(`n=${F1}+${F3}+${F6}`, '1\\le n\\le 75', false, 5),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three floors and a "?" box, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Round', 'Down,', <span key="a">Then <span style={{ color: C.red }}>Add</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontWeight: 900 }}>
      {[[F1, G1], [F2, G2], [F4, G4]].map(([t, c], i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ fontSize: 80, color: C.muted, width: 50 }}>{i === 0 ? '' : '+'}</span>
          <div style={{ background: C.card, borderRadius: 30, padding: '10px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
            <Tex tex={t} size={104} color={c} />
          </div>
        </div>
      ))}
      <div style={{ marginTop: 6, marginLeft: 70, background: C.violet, color: '#fff', borderRadius: 30, padding: '0 70px', fontSize: 110, lineHeight: 1.1 }}>= ?</div>
    </div>
  </ThumbFrame>
);
