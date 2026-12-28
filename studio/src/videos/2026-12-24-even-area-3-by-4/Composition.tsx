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

export const SLUG = '2026-12-24-even-area-3-by-4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = '#3b82f6';
const ORG = '#f59e0b';
const INK = '#2b3045';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json); skip = token inside the phrase, nth = which occurrence. */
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

const W = (t: string) => <span style={{ fontSize: 52, fontWeight: 800 }}>{t}</span>;

// ---------- building blocks ----------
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A bordered card; children use card-local coordinates. `dim` = frame windows where the card is dimmed. */
const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; dim?: [number, number][]; children?: React.ReactNode }> = ({ x, y, w, h, color, start, dim = [], children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = dim.some(([a, b]) => f >= a && f < b) ? 0.45 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * d }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid ----------
/** l/r = left/right line, b/t = bottom/top line, counted up from the bottom. */
type R = { l: number; r: number; b: number; t: number; color: string; start: number; end?: number; draw?: number; fill?: boolean };
type VL = { i: number; cols: [number, string][]; end?: number };
type NM = { i: number; start: number; cols?: [number, string][] };
const colAt = (cols: [number, string][] | undefined, f: number, base: string) => {
  let c = base;
  for (const [a, b] of cols ?? []) if (f >= a) c = b;
  return c;
};

/** cols × rows grid of unit squares at (x, y), cell c px. Line numbers, colored lines and outlined rectangles on top. Children are SVG, in grid px. */
const Grid: React.FC<{ x: number; y: number; c?: number; cols?: number; rows?: number; start?: number; draw?: number; rects?: R[]; vl?: VL[]; nums?: NM[]; hl?: VL[]; hnums?: NM[]; children?: React.ReactNode }> = ({
  x, y, c = 140, cols = 4, rows = 3, start = 0, draw = 0, rects = [], vl = [], nums = [], hl = [], hnums = [], children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const wd = cols * c, ht = rows * c;
  const p = draw ? ease(f, start, draw) : 1;
  const seq = (n: number) => Array.from({ length: n + 1 }, (_, i) => i);
  const colored = (v: VL, k: number, p1: [number, number], p2: [number, number]) => {
    const s = v.cols[0][0];
    if (f < s || (v.end !== undefined && f >= v.end)) return null;
    const o = ease(f, s, 8) * (v.end !== undefined ? 1 - ease(f, v.end - 6, 6) : 1);
    return <line key={k} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={colAt(v.cols, f, INK)} strokeWidth={11} strokeLinecap="round" opacity={o} />;
  };
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={wd} height={ht} viewBox={`0 0 ${wd} ${ht}`}>
      <rect width={wd} height={ht} fill="#fff" opacity={p} rx={4} />
      <g stroke={INK} strokeWidth={4} strokeLinecap="round">
        {seq(rows).map((i) => <line key={`h${i}`} x1={0} y1={i * c} x2={wd * p} y2={i * c} />)}
        {seq(cols).map((i) => <line key={`v${i}`} x1={i * c} y1={0} x2={i * c} y2={ht * p} />)}
      </g>
      {hl.map((v, k) => colored(v, k, [-6, (rows - v.i) * c], [wd + 6, (rows - v.i) * c]))}
      {vl.map((v, k) => colored(v, k, [v.i * c, -6], [v.i * c, ht + 6]))}
      {rects.map((r, k) => {
        if (f < r.start || (r.end !== undefined && f >= r.end)) return null;
        const pr = r.draw ? ease(f, r.start, r.draw) : 1;
        const o = r.end !== undefined ? 1 - ease(f, r.end - 6, 6) : 1;
        const box = { x: r.l * c, y: (rows - r.t) * c, width: (r.r - r.l) * c, height: (r.t - r.b) * c };
        return (
          <g key={k} opacity={o}>
            {r.fill && <rect {...box} fill={r.color} opacity={0.18 * ease(f, r.start, 8)} />}
            <rect {...box} fill="none" stroke={r.color} strokeWidth={11} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
          </g>
        );
      })}
      {nums.map((m, k) => (f < m.start ? null : (
        <text key={k} x={m.i * c} y={ht + 62} fontSize={56} fontWeight={900} textAnchor="middle" fill={colAt(m.cols, f, INK)} opacity={ease(f, m.start, 8)}>{m.i}</text>
      )))}
      {hnums.map((m, k) => (f < m.start ? null : (
        <text key={k} x={-46} y={(rows - m.i) * c + 19} fontSize={56} fontWeight={900} textAnchor="middle" fill={colAt(m.cols, f, INK)} opacity={ease(f, m.start, 8)}>{m.i}</text>
      )))}
      {children}
    </svg>
  );
};
/** Turns a bracket above the grid into one at its left edge, measured up from the bottom line. */
const Side: React.FC<{ h: number; children: React.ReactNode }> = ({ h, children }) => <g transform={`translate(0 ${h}) rotate(-90)`}>{children}</g>;

/** A bracket above the grid from line a to line b (grid px). */
const Brk: React.FC<{ c: number; a: number; b: number; start: number; end?: number; color?: string }> = ({ c, a, b, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = a * c + 6, x2 = b * c - 6;
  return <path d={`M${x1},-6 L${x1},-34 L${x2},-34 L${x2},-6`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};
/** A bracket of w cells that hops through its k spots, one every `step` frames. */
const HopBr: React.FC<{ c: number; w: number; k: number; t0: number; color?: string; step?: number; hold?: number }> = ({ c, w, k, t0, color = VIO, step = 10, hold = 14 }) => {
  const f = useCurrentFrame();
  const endF = t0 + k * step + hold;
  if (f < t0 || f >= endF) return null;
  const idx = Math.min(k - 1, Math.floor((f - t0) / step));
  const x1 = idx * c + 6, x2 = (idx + w) * c - 6;
  return (
    <g opacity={ease(f, t0, 6) * (1 - ease(f, endF - Math.min(7, hold), Math.min(7, hold)))}>
      {Array.from({ length: idx }, (_, j) => (
        <path key={j} d={`M${j * c + 6},-34 L${(j + w) * c - 6},-34`} stroke={color} strokeWidth={6} opacity={0.22} strokeLinecap="round" />
      ))}
      <path d={`M${x1},-6 L${x1},-34 L${x2},-34 L${x2},-6`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Dot: React.FC<{ cx: number; cy: number; r?: number; color: string; start: number; end?: number }> = ({ cx, cy, r = 20, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={cx} cy={cy} r={r * pop(f, start)} fill={color} opacity={1 - ease(f, end - 6, 6)} />;
};

// ---------- question card and choice chips ----------
const CHOICES = ['24', '30', '36', '40', '60'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In a grid of {mk(m1, '3 rows and 4 columns')} of unit squares, how many rectangles have {mk(m2, 'an even area')}? {mk(m3, '(A\u00a0square counts as a rectangle.)')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// grid slot used by most solution scenes
const GX = 250, GY = 240, GC = 140;
const GH = 3 * GC;
const EVODD = (i: number, blue: number, orange: number): [number, string][] => [i % 2 === 0 ? [blue, BLU] : [orange, ORG]];
const VERT: React.CSSProperties = { position: 'absolute', transform: 'translate(-50%,-50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: VIO };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'rectangle'), t2 = wf(scene, 0, 'grid');
  return (
    <>
      <Grid x={340} y={150} c={170} draw={18} rects={[
        { l: 0, r: 2, b: 0, t: 3, color: VIO, start: t1, draw: 26 },
        { l: 3, r: 4, b: 0, t: 3, color: AMB, start: t2, draw: 26 },
      ]} />
      <Chip x={510} y={362} center start={t1 + 26} color={VIO} soft size={56}>?</Chip>
      <Chip x={935} y={362} center start={t2 + 26} color={AMB} soft size={56}>?</Chip>
      <Label x={1130} y={300} start={wf(scene, 0, 'its')} size={76} weight={900}>Is its area…</Label>
      <Chip x={1130} y={420} start={wf(scene, 0, 'even')} color={VIO} size={72}>even or odd?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['twenty-four', 'thirty', 'thirty-six', 'forty', 'sixty'].map((p) => wf(scene, 3, p));
  const any = wf(scene, 2, 'rectangles'), sq = wf(scene, 2, 'square');
  return (
    <>
      <Grid x={340 + 400 * k} y={150 + 340 * k} c={170 - 60 * k} rects={[
        { l: 1, r: 4, b: 1, t: 3, color: VIO, fill: true, start: any, end: sq - 4 },
        { l: 0, r: 1, b: 0, t: 1, color: AMB, fill: true, start: sq, end: at(scene, 3) },
      ]} />
      <QCard y={125} w={1800} sz={52} m1={wf(scene, 1, 'three rows and four columns')} m2={wf(scene, 2, 'even area')} m3={wf(scene, 2, 'square counts')} />
      <ChoiceRow x={60} y={345} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const AX = 200, AY = 430, AC = 125;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const one = wf(scene, 0, 'one'), up = wf(scene, 0, 'up'), whole = wf(scene, 0, 'whole', 0, -4);
  const unit = wf(scene, 1, 'one by one'), wid = wf(scene, 1, 'width'), hei = wf(scene, 1, 'height');
  return (
    <>
      <QCard y={125} w={1800} sz={50} />
      <ChoiceRow x={920} y={322} size={48} />
      <Grid x={AX} y={AY} c={AC} rects={[
        { l: 1, r: 2, b: 1, t: 2, color: VIO, fill: true, start: one, end: up },
        { l: 0, r: 2, b: 0, t: 2, color: VIO, fill: true, start: up, end: whole },
        { l: 0, r: 4, b: 0, t: 3, color: VIO, fill: true, start: whole, end: L2 + 6 },
        { l: 0, r: 3, b: 0, t: 2, color: VIO, fill: true, start: wf(scene, 1, 'so'), draw: 20 },
        { l: 3, r: 4, b: 0, t: 1, color: AMB, start: unit, draw: 16 },
      ]}>
        <Brk c={AC} a={0} b={3} start={wid} />
        <Side h={3 * AC}><Brk c={AC} a={0} b={2} start={hei} /></Side>
      </Grid>
      <Label x={AX + 1.5 * AC} y={AY - 98} center start={wid} color={VIO}>width</Label>
      <div style={{ ...VERT, left: AX - 76, top: AY + 2 * AC, opacity: ease(f, hei, 10) }}>height</div>
      <Chip x={AX + 4 * AC + 16} y={AY + 2.5 * AC - 42} start={unit} color={AMB} soft>1 by 1</Chip>
      <Label x={980} y={440} start={wf(scene, 0, 'sides')} size={56}>Sides on the grid lines</Label>
      <EqSplit x={980} y={520} parts={[[T`\text{area} = \text{width} \times \text{height}`, wf(scene, 1, 'area')]]} size={60} />
      <Label x={980} y={620} start={at(scene, 2)} size={56}>Want: width × height is even</Label>
      <EqSplit x={980} y={700} parts={[[T`2,`, wf(scene, 2, 'two')], [T`4,`, wf(scene, 2, 'four')], [T`6, \ldots`, wf(scene, 2, 'six')]]} size={64} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={150} />
    <ChoiceRow x={60} y={430} size={50} />
    <Grid x={80} y={570} c={78} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: widths and heights ----------
const Widths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const [L2, L3, L5] = [at(scene, 1), at(scene, 2), at(scene, 4)];
  const five = w(1, 'five'), left = w(1, 'left'), right = w(1, 'right');
  const glow = [0, 1, 2, 3, 4].map((i): VL => ({ i, cols: [[five + i * 5, AMB]], end: five + i * 5 + 24 }));
  const rows = [
    { n: 4, k: 1, a: w(2, 'four'), v: w(2, 'one') },
    { n: 3, k: 2, a: w(2, 'three'), v: w(2, 'two') },
    { n: 2, k: 3, a: w(2, 'two', 1), v: w(2, 'three', 1) },
    { n: 1, k: 4, a: w(2, 'one', 1), v: w(2, 'four', 1) },
  ];
  const hts = [
    { n: 3, k: 1, a: w(4, 'three'), v: w(4, 'one') },
    { n: 2, k: 2, a: w(4, 'two'), v: w(4, 'two', 1) },
    { n: 1, k: 3, a: w(4, 'one', 1), v: w(4, 'three', 1) },
  ];
  const r3 = w(3, 'three', 1);
  return (
    <>
      <Grid x={GX} y={GY} vl={[{ i: 1, cols: [[left, VIO]], end: L3 }, { i: 3, cols: [[right, VIO]], end: L3 }, ...glow]}
        rects={[
          { l: 1, r: 3, b: 0, t: 2, color: VIO, fill: true, start: 0, end: L3 },
          ...[0, 1, 2].map((k): R => ({ l: 0, r: 4, b: k, t: k + 1, color: GRN, fill: true, start: r3 + k * 8, end: L5 })),
        ]}>
        <g transform={`translate(0 ${Math.sin(f / 7) * 5 - 5})`}><Brk c={GC} a={1} b={3} start={0} end={L2} /></g>
        {rows.map((r) => <HopBr key={r.n} c={GC} w={r.n} k={r.k} t0={r.a} step={11} />)}
        <Side h={GH}>{hts.map((r) => <HopBr key={r.n} c={GC} w={r.n} k={r.k} t0={r.a} step={14} color={GRN} />)}</Side>
      </Grid>
      <Label x={GX + 2 * GC} y={GY - 112} center start={0} end={L2} color={VIO}>width</Label>
      <Chip x={900} y={300} start={w(1, 'two')} end={L3} color={VIO} soft size={52}>2 of the 5 upright lines</Chip>
      {rows.map((r, k) => (
        <EqSplit key={r.n} x={900} y={190 + k * 95} parts={[[W(`width ${r.n}:`), r.a], [T`${r.k}`, r.v], [W(r.k === 1 ? 'way' : 'ways'), r.v + 6]]} end={L5} />
      ))}
      <EqSplit x={900} y={600} parts={[
        [T`1 +{}`, w(3, 'one')], [T`2 +{}`, w(3, 'two')], [T`3 +{}`, w(3, 'three')], [T`4`, w(3, 'four')],
        [T`= 10`, w(3, 'ten')], [W('widths'), w(3, 'widths')],
      ]} />
      <Chip x={GX + 2 * GC} y={GY + GH + 24} center start={r3} end={L5} color={GRN} soft>only 3 rows</Chip>
      {hts.map((r, k) => (
        <EqSplit key={r.n} x={900} y={190 + k * 95} parts={[[W(`height ${r.n}:`), r.a], [T`${r.k}`, r.v], [W(r.k === 1 ? 'way' : 'ways'), r.v + 6]]} />
      ))}
      <EqSplit x={900} y={700} parts={[[T`1 + 2 + 3 = 6`, w(4, 'six')], [W('heights'), w(4, 'six') + 6]]} />
    </>
  );
};

// ---------- solution 1: parity ----------
const ROWS: [string, string, string][] = [['even', 'even', 'even'], ['even', 'odd', 'even'], ['odd', 'even', 'even'], ['odd', 'odd', 'odd']];
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'width');
  const atL = wf(scene, 0, 'at least');
  const only = at(scene, 1);
  const oddRes = wf(scene, 1, 'odd', 0, 0, 2);
  return (
    <>
      {ROWS.map(([a, b, r], k) => {
        const s = t0 + k * 12;
        const rs = k < 3 ? atL + k * 14 : oddRes;
        const isOdd = k === 3;
        const glow = isOdd && f >= only;
        return (
          <div key={k} style={{ position: 'absolute', left: 220, top: 200 + k * 120, display: 'flex', alignItems: 'center', gap: 20, fontSize: 60, fontWeight: 800, whiteSpace: 'nowrap', padding: '4px 30px', borderRadius: 24,
            border: `6px solid ${glow ? ORG : 'transparent'}`, background: glow ? 'rgba(245,159,11,0.12)' : 'transparent', opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}>
            <span>{a} × {b} =</span>
            <span style={{ color: isOdd ? ORG : OK, opacity: f >= rs ? ease(f, rs, 8) : 1 }}>{f >= rs ? r : <span style={{ color: C.muted }}>?</span>}</span>
          </div>
        );
      })}
      <Chip x={1140} y={225} start={0} color={GRN} soft size={56}>10 widths, 6 heights</Chip>
      <EqSplit x={1200} y={430} size={84} parts={[[T`1 \times 3 =`, wf(scene, 1, 'one')], [T`3`, wf(scene, 1, 'three', 0, 0, 1)]]} />
      <Chip x={1200} y={560} start={wf(scene, 1, 'three', 0, 6, 1)} color={ORG} size={56}>odd</Chip>
    </>
  );
};

// ---------- solution 1: cases ----------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end7 = lineEnd(scene, 6);
  const pulse = f >= w(5, 'exactly') ? 0.55 + 0.45 * Math.sin((f - w(5, 'exactly')) / 5) : 0;
  return (
    <>
      <Box x={40} y={160} w={860} h={590} color={VIO} start={0}>
        <Chip x={22} y={16} start={w(0, 'case')} color={VIO} size={50}>Case 1: width even</Chip>
        <EqSplit x={26} y={100} parts={[[W('width 2:'), w(0, 'two')], [T`3`, w(0, 'three')], [W('spots'), w(0, 'spots')]]} />
        <EqSplit x={26} y={180} parts={[[W('width 4:'), w(0, 'four')], [T`1`, w(0, 'one', 0, 0, 1)], [W('spot'), w(0, 'one', 0, 6, 1)]]} />
        <EqSplit x={26} y={262} parts={[[T`3 + 1 =`, w(0, 'four', 0, -8, 1)], [T`4`, w(0, 'four', 0, 0, 1)], [W('even widths'), w(0, 'even', 0, 0, 1)]]} lastColor={VIO} />
        <Chip x={22} y={355} start={w(1, 'six')} color={VIO} soft size={50}>any of the 6 heights</Chip>
        <EqSplit x={26} y={445} parts={[[T`4 \times 6 =`, w(1, 'four')], [T`24`, w(1, 'twenty-four')]]} lastColor={VIO} />
      </Box>
      <Box x={1020} y={160} w={860} h={590} color={GRN} start={0}>
        <Chip x={22} y={16} start={w(2, 'case')} color={GRN} size={50}>Case 2: width odd</Chip>
        <Label x={26} y={104} start={w(2, 'height')} size={48}>so the height must be even</Label>
        <EqSplit x={26} y={160} parts={[[W('width 1:'), w(3, 'width')], [T`4`, w(3, 'width', 0, 4)], [W('spots'), w(3, 'width', 0, 10)]]} />
        <EqSplit x={26} y={237} parts={[[W('width 3:'), w(3, 'two')], [T`2`, w(3, 'two', 0, 4)], [W('spots'), w(3, 'two', 0, 10)]]} />
        <EqSplit x={26} y={318} parts={[[T`4 + 2 =`, w(3, 'that\'s')], [T`6`, w(3, 'six')], [W('odd widths'), w(3, 'six', 0, 6)]]} />
        <EqSplit x={26} y={398} parts={[[W('height 2:'), w(4, 'two')], [T`2`, w(4, 'two', 0, 0, 1)], [W('spots'), w(4, 'spots')]]} />
        <EqSplit x={26} y={484} parts={[[T`6 \times 2 =`, w(4, 'six')], [T`12`, w(4, 'twelve')]]} lastColor={GRN} />
      </Box>
      {pulse > 0 && (
        <>
          <div style={{ position: 'absolute', left: 955, top: 165, width: 10, height: 580, borderRadius: 5, background: ORG, opacity: pulse }} />
          <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 50, fontWeight: 900, color: ORG, whiteSpace: 'nowrap', background: C.bg, padding: '0 14px', opacity: ease(f, w(5, 'exactly'), 8) }}>no overlap</div>
        </>
      )}
      <EqSplit x={380} y={758} size={72} parts={[[T`24 +{}`, w(5, 'twenty-four')], [T`12`, w(5, 'twelve')], [T`= 36`, w(6, 'thirty-six')]]} lastColor={OK} />
      <Chip x={1230} y={758} start={w(6, 'choice')} color={OK} size={58}>C  36 ✓</Chip>
      <Confetti x={1360} y={800} start={w(6, 'choice')} seed={4} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L4, L5, L7, L8, L9] = [1, 3, 4, 6, 7, 8].map((i) => at(scene, i));
  const blue = w(3, 'blue'), orange = w(3, 'orange');
  const vz = w(3, 'zero'), hz = w(7, 'zero'), hb = w(7, 'blue'), ho = w(7, 'orange');
  const nums = [0, 1, 2, 3, 4].map((i): NM => ({ i, start: vz + i * 4, cols: EVODD(i, blue, orange) }));
  const hnums = [0, 1, 2, 3].map((i): NM => ({ i, start: hz + i * 6, cols: EVODD(i, hb, ho) }));
  const vl = [0, 1, 2, 3, 4].map((i): VL => ({ i, cols: EVODD(i, blue, orange) }));
  const hl = [0, 1, 2, 3].map((i): VL => ({ i, cols: EVODD(i, hb, ho) }));
  const eg = w(5, 'blue'), og = w(5, 'orange');
  return (
    <>
      <Grid x={GX} y={GY} vl={vl} nums={nums} hl={hl} hnums={hnums}>
        <Brk c={GC} a={0} b={3} start={w(4, 'like')} end={L8} />
        <Dot cx={0} cy={-6} color={BLU} r={22} start={eg} end={L8} />
        <Dot cx={3 * GC} cy={-6} color={ORG} r={22} start={og} end={L8} />
      </Grid>
      <Label x={900} y={190} w={960} start={w(0, 'count')} end={L2} size={56} weight={900} color={GRN}>Count the odd ones, then subtract</Label>
      <EqSplit x={900} y={190} parts={[[T`10 \times 6 =`, w(1, 'ten')], [T`60`, w(1, 'sixty')], [W('rectangles'), w(1, 'sixty', 0, 6)]]} />
      <Label x={900} y={300} start={w(2, 'odd')} end={L4} size={56}>Odd area needs</Label>
      <Label x={900} y={375} start={w(2, 'both')} end={L4} size={56}>width <span style={{ color: ORG }}>odd</span> AND height <span style={{ color: ORG }}>odd</span></Label>
      <Chip x={900} y={300} start={blue} end={L5} color={BLU} size={52}>even lines: blue</Chip>
      <Chip x={900} y={395} start={orange} end={L5} color={ORG} size={52}>odd lines: orange</Chip>
      <EqSplit x={900} y={300} parts={[[T`3 - 0 =`, w(4, 'three')], [T`3`, w(4, 'zero', 0, 10)]]} end={L7} />
      <Chip x={GX + 2 * GC} y={GY + GH + 82} start={og} end={L9} color={VIO} soft size={52} center>blue + orange → odd</Chip>
      {[0, 1, 2].map((k) => <BDot key={`b${k}`} x={1020} y={330 + k * 90} color={BLU} start={w(6, 'three') + k * 6} end={L8} />)}
      {[0, 1].map((k) => <BDot key={`o${k}`} x={1400} y={375 + k * 90} color={ORG} start={w(6, 'two') + k * 6} end={L8} />)}
      {[0, 1, 2].flatMap((a) => [0, 1].map((b) => <Fan key={`${a}${b}`} y1={330 + a * 90} y2={375 + b * 90} start={w(6, 'six') + (a * 2 + b) * 4} end={L8} />))}
      <Label x={1020} y={542} center start={w(6, 'blue')} end={L8} size={50} color={BLU}>3 blue</Label>
      <Label x={1400} y={542} center start={w(6, 'orange')} end={L8} size={50} color={ORG}>2 orange</Label>
      <EqSplit x={900} y={620} parts={[[T`3 \times 2 =`, w(6, 'times')], [T`6`, w(6, 'six')], [W('odd widths'), w(6, 'odd')]]} end={L8} />
      <Chip x={900} y={715} start={w(6, 'just')} end={L8} color={OK} soft size={50}>✓ same as before</Chip>
      {[0, 1].map((k) => <BDot key={`hb${k}`} x={1020} y={375 + k * 90} color={BLU} start={w(7, 'two') + k * 6} end={L9} />)}
      {[0, 1].map((k) => <BDot key={`ho${k}`} x={1400} y={375 + k * 90} color={ORG} start={w(7, 'two', 0, 0, 1) + k * 6} end={L9} />)}
      {[0, 1].flatMap((a) => [0, 1].map((b) => <Fan key={`h${a}${b}`} y1={375 + a * 90} y2={375 + b * 90} start={w(7, 'four') + (a * 2 + b) * 4} end={L9} />))}
      <Label x={1020} y={542} center start={hb} end={L9} size={50} color={BLU}>2 blue</Label>
      <Label x={1400} y={542} center start={ho} end={L9} size={50} color={ORG}>2 orange</Label>
      <EqSplit x={900} y={620} parts={[[T`2 \times 2 =`, w(7, 'times')], [T`4`, w(7, 'four')], [W('odd heights'), w(7, 'odd')]]} end={w(8, 'twenty-four')} />
      <EqSplit x={900} y={300} parts={[[T`6 \times 4 =`, w(8, 'six')], [T`24`, w(8, 'twenty-four')], [W('odd rectangles'), w(8, 'odd', 0, 0, 2)]]} />
      <EqSplit x={900} y={410} parts={[[T`60 - 24 =`, w(9, 'take')], [T`36`, w(9, 'thirty-six')]]} lastColor={OK} />
      <Chip x={900} y={515} start={w(9, 'thirty-six')} color={OK} size={54}>C  36 ✓</Chip>
      <Chip x={900} y={615} start={w(10, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={900} y={705} w={960} start={w(10, 'when', 0, 0, 1)} size={52}>The odd case is one narrow case: count it and subtract</Label>
    </>
  );
};
const BDot: React.FC<{ x: number; y: number; color: string; start: number; end: number }> = ({ x, y, color, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, borderRadius: '50%', background: color, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Fan: React.FC<{ y1: number; y2: number; start: number; end: number }> = ({ y1, y2, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const x1 = 1046, x2 = 1374;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={VIO} strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    </svg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L3, L4, L5] = [2, 3, 4].map((i) => at(scene, i));
  return (
    <>
      <Box x={60} y={128} w={870} h={355} color={RED} start={0} dim={[[L3, INF]]}>
        <Chip x={22} y={14} start={0} color={RED} size={50}>A  24</Chip>
        <Chip x={300} y={14} start={w(0, 'even')} color={GRN} soft>we want EVEN</Chip>
        <EqSplit x={24} y={92} size={60} parts={[[T`6 \times 4 = 24`, w(0, 'counts')], [W('the ODD ones'), w(0, 'odd-area')]]} />
        <EqSplit x={24} y={168} size={60} parts={[[W('Case 1 alone:'), w(1, 'case')], [T`4 \times 6 = 24`, w(1, 'twenty-four')]]} />
        <Chip x={22} y={246} start={w(1, 'miss')} color={RED} soft>+ 12 missing</Chip>
      </Box>
      <Box x={990} y={128} w={870} h={355} color={RED} start={L3} dim={[[L4, INF]]}>
        <Chip x={22} y={14} start={L3} color={RED} size={50}>B  30</Chip>
        <EqSplit x={24} y={92} size={60} parts={[[T`60 \div 2 = 30`, w(2, 'guessed')]]} />
        <Label x={24} y={182} start={w(2, 'half')} color={C.muted}>half even, half odd?</Label>
        <Strike x={18} y={212} w={480} start={w(2, 'but')} />
        <EqSplit x={24} y={250} size={60} parts={[[T`24`, w(2, 'twenty-four')], [W('of the'), w(2, 'of')], [T`60`, w(2, 'sixty')], [W('are odd'), w(2, 'are', 0, 0, 1)]]} />
      </Box>
      <Box x={60} y={495} w={870} h={342} color={RED} start={L4} dim={[[L5, INF]]}>
        <Chip x={22} y={14} start={L4} color={RED} size={50}>D  40</Chip>
        <EqSplit x={24} y={110} size={60} parts={[[T`60 - 40 =`, w(3, 'leave')]]} />
        <Chip x={370} y={108} start={w(3, 'twenty')} color={RED} soft>20 odd?</Chip>
        <Strike x={360} y={146} w={270} start={w(3, 'but')} />
        <EqSplit x={24} y={220} size={60} parts={[[W('odd:'), w(3, 'exactly')], [T`24`, w(3, 'twenty-four')], [T`= 6 \times 4`, w(3, 'six')]]} color={OK} />
      </Box>
      <Box x={990} y={495} w={870} h={342} color={RED} start={L5}>
        <Chip x={22} y={14} start={L5} color={RED} size={50}>E  60</Chip>
        <EqSplit x={24} y={92} size={60} parts={[[T`10 \times 6 = 60`, w(4, 'every')]]} />
        <Label x={24} y={176} start={w(4, 'every')}>every rectangle</Label>
        <Grid x={570} y={40} c={64} rects={[{ l: 0, r: 1, b: 0, t: 3, color: RED, fill: true, start: w(4, 'includes'), draw: 14 }]} />
        <EqSplit x={24} y={242} size={60} parts={[[T`1 \times 3 = 3`, w(4, 'odd')], [W('an odd area!'), w(4, 'odd', 0, 4)]]} color={RED} />
      </Box>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; mark?: number }> = ({ x, y, w, sz, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In a grid of 2 rows and 5 columns of unit squares, how many rectangles have {mk(mark, 'an even area')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Grid x={100} y={340} c={125} cols={5} rows={2} start={wf(scene, 0, 'this')} draw={30} />
    <Win from={wf(scene, 0, 'two')}><VarCard x={800} y={320} w={1060} sz={54} mark={wf(scene, 1, 'even')} /></Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard x={60} y={290} w={1240} sz={50} />
    <Grid x={100} y={550} c={120} cols={5} rows={2} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const z = w(0, 'zero'), bl = w(0, 'blue'), og = w(0, 'orange'), ans = w(4, 'twenty-seven');
  const six = [0, 1, 2, 3, 4, 5];
  const spots = ['one', 'two', 'three', 'four', 'five'].map((p) => w(2, p, 0, 0, p === 'one' || p === 'five' ? 1 : 0));
  return (
    <>
      <Grid x={160} y={250} c={120} cols={5} rows={2} vl={six.map((i): VL => ({ i, cols: EVODD(i, bl, og) }))} nums={six.map((i): NM => ({ i, start: z + i * 4, cols: EVODD(i, bl, og) }))}>
        {spots.map((s, j) => <HopBr key={j} c={120} w={5 - j} k={j + 1} t0={s} step={j === 4 ? 9 : 5} hold={j === 4 ? 14 : 2} />)}
        <Side h={240}><HopBr c={120} w={1} k={2} t0={w(1, 'fits')} step={24} color={ORG} /></Side>
      </Grid>
      <Chip x={900} y={185} start={w(0, 'six')} color={VIO} soft size={50}>6 lines</Chip>
      <Chip x={1170} y={185} start={w(0, 'three')} color={BLU} size={50}>3 blue</Chip>
      <Chip x={1430} y={185} start={w(0, 'three', 0, 0, 1)} color={ORG} size={50}>3 orange</Chip>
      <EqSplit x={900} y={285} size={60} parts={[[T`3 \times 3 =`, w(0, 'times')], [T`9`, w(0, 'nine')], [W('odd widths'), w(0, 'odd')]]} />
      <EqSplit x={900} y={363} size={60} parts={[[W('odd height 1:'), w(1, 'one')], [T`2`, w(1, 'two')], [W('ways'), w(1, 'ways')]]} />
      <EqSplit x={900} y={441} size={60} parts={[[T`9 \times 2 =`, w(1, 'nine')], [T`18`, w(1, 'eighteen')], [W('odd rectangles'), w(1, 'odd', 0, 0, 1)]]} />
      <EqSplit x={900} y={530} size={60} parts={[
        [T`1 +{}`, spots[0]], [T`2 +{}`, spots[1]], [T`3 +{}`, spots[2]], [T`4 +{}`, spots[3]], [T`5`, spots[4]], [T`= 15`, w(2, 'fifteen')], [W('widths'), w(2, 'fifteen', 0, 6)],
      ]} />
      <EqSplit x={900} y={608} size={60} parts={[[T`1 +{}`, w(3, 'one')], [T`2`, w(3, 'two')], [T`= 3`, w(3, 'three')], [W('heights'), w(3, 'ways')]]} />
      <EqSplit x={900} y={686} size={60} parts={[[T`15 \times 3 =`, w(3, 'fifteen')], [T`45`, w(3, 'forty-five')], [W('in all'), w(3, 'forty-five', 0, 6)]]} />
      <EqSplit x={900} y={770} size={64} parts={[[T`45 -{}`, w(3, 'forty-five', 0, 0, 1)], [T`18 =`, w(3, 'eighteen')], [T`27`, ans]]} lastColor={OK} />
      <VBadge x={460} y={680} start={ans} />
      <Label x={460} y={797} center start={w(4, 'even')} color={OK}>even areas</Label>
      <Confetti x={460} y={680} start={ans} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
const VBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>27</div>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} w={1500} center start={wf(scene, 0, 'a')} end={L2} size={72} weight={900}>A product of whole numbers is odd only when EVERY factor is odd</Label>
      <Chip x={960} y={500} center start={wf(scene, 0, 'every')} end={L2} color={VIO} soft size={64}>odd × odd = odd</Chip>
      <Label x={960} y={240} w={1500} center start={wf(scene, 1, 'count')} end={L3 + 400} size={72} weight={900} color={GRN}>Count the small odd case, then subtract it from the total</Label>
      <Chip x={960} y={500} center start={wf(scene, 1, 'subtract')} end={L3 + 400} color={GRN} size={64}>total − odd = even</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy rectangle hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-widths': Widths,
  'sol1-parity': Parity,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3-row, 4-column grid with two traced rectangles and "?" tags. No numbers, no answer.
export const Thumb: React.FC = () => {
  const c = 145, wd = 4 * c, ht = 3 * c;
  const rect = (c0: number, r0: number, c1: number, r1: number, color: string) => (
    <rect x={c0 * c} y={r0 * c} width={(c1 - c0) * c} height={(r1 - r0) * c} fill={color} fillOpacity={0.14} stroke={color} strokeWidth={13} strokeLinejoin="round" />
  );
  const tag = (cx: number, cy: number, color: string) => (
    <g>
      <circle cx={cx} cy={cy} r={42} fill="#fff" stroke={color} strokeWidth={8} />
      <text x={cx} y={cy + 24} fontSize={68} fontWeight={900} textAnchor="middle" fill={color}>?</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="u" style={{ color: RED, fontSize: 90 }}>Rectangles?</span>]}>
      <svg width={wd + 40} height={ht + 40} viewBox={`-20 -20 ${wd + 40} ${ht + 40}`} style={{ overflow: 'visible' }}>
        <rect width={wd} height={ht} fill="#fff" rx={6} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke={INK} strokeWidth={6} strokeLinecap="round">
            {i < 4 && <line x1={0} y1={i * c} x2={wd} y2={i * c} />}
            <line x1={i * c} y1={0} x2={i * c} y2={ht} />
          </g>
        ))}
        {rect(0, 0, 2, 3, VIO)}
        {rect(3, 0, 4, 3, AMB)}
        {tag(c, 1.5 * c, VIO)}
        {tag(3.5 * c, 1.5 * c, AMB)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
