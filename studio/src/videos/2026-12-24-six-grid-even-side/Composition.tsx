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

export const SLUG = '2026-12-24-six-grid-even-side';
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
type R = { c0: number; r0: number; c1: number; r1: number; color: string; start: number; end?: number; draw?: number; fill?: boolean };
type VL = { i: number; cols: [number, string][]; end?: number };
type NM = { i: number; start: number; cols?: [number, string][]; end?: number };
const colAt = (cols: [number, string][] | undefined, f: number, base: string) => {
  let c = base;
  for (const [a, b] of cols ?? []) if (f >= a) c = b;
  return c;
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Grid of n columns × m rows of unit squares at (x, y), cell c px. Grid lines are numbered from 0, left to right (vl, nums)
 *  and bottom to top (hl, hnums); rects count rows from the top. Children are SVG, in grid px. */
const Grid: React.FC<{ x: number; y: number; c: number; n?: number; m?: number; start?: number; draw?: number; rects?: R[]; vl?: VL[]; hl?: VL[]; nums?: NM[]; hnums?: NM[]; children?: React.ReactNode }> = ({
  x, y, c, n = 6, m = n, start = 0, draw = 0, rects = [], vl = [], hl = [], nums = [], hnums = [], children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const L = n * c, H = m * c;
  const p = draw ? ease(f, start, draw) : 1;
  const bar = (v: VL, up: boolean) => {
    const s = v.cols[0][0];
    if (f < s || (v.end !== undefined && f >= v.end)) return null;
    const o = ease(f, s, 8) * (v.end !== undefined ? 1 - ease(f, v.end - 6, 6) : 1);
    const q = up ? { x1: v.i * c, y1: -6, x2: v.i * c, y2: H + 6 } : { x1: -6, y1: H - v.i * c, x2: L + 6, y2: H - v.i * c };
    return <line key={`${up}${v.i}-${s}`} {...q} stroke={colAt(v.cols, f, INK)} strokeWidth={11} strokeLinecap="round" opacity={o} />;
  };
  const num = (k: NM, up: boolean) => (f < k.start || (k.end !== undefined && f >= k.end) ? null : (
    <text key={`${up}${k.i}`} x={up ? k.i * c : -40} y={up ? H + 62 : H - k.i * c + 19} fontSize={56} fontWeight={900} textAnchor="middle" fill={colAt(k.cols, f, INK)} opacity={ease(f, k.start, 8)}>{k.i}</text>
  ));
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={L} height={H} viewBox={`0 0 ${L} ${H}`}>
      <rect width={L} height={H} fill="#fff" opacity={p} rx={4} />
      <g stroke={INK} strokeWidth={4} strokeLinecap="round">
        {range(m + 1).map((i) => <line key={`h${i}`} x1={0} y1={i * c} x2={L * p} y2={i * c} />)}
        {range(n + 1).map((i) => <line key={`v${i}`} x1={i * c} y1={0} x2={i * c} y2={H * p} />)}
      </g>
      {hl.map((v) => bar(v, false))}
      {vl.map((v) => bar(v, true))}
      {rects.map((r, k) => {
        if (f < r.start || (r.end !== undefined && f >= r.end)) return null;
        const pr = r.draw ? ease(f, r.start, r.draw) : 1;
        const o = r.end !== undefined ? 1 - ease(f, r.end - 6, 6) : 1;
        const q = { x: r.c0 * c, y: r.r0 * c, width: (r.c1 - r.c0) * c, height: (r.r1 - r.r0) * c };
        return (
          <g key={k} opacity={o}>
            {r.fill && <rect {...q} fill={r.color} opacity={0.18 * ease(f, r.start, 8)} />}
            <rect {...q} fill="none" stroke={r.color} strokeWidth={11} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
          </g>
        );
      })}
      {nums.map((k) => num(k, true))}
      {hnums.map((k) => num(k, false))}
      {children}
    </svg>
  );
};

/** A bracket above the grid from line a to line b (grid px). */
const Brk: React.FC<{ c: number; a: number; b: number; start: number; end?: number; color?: string }> = ({ c, a, b, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = a * c + 6, x2 = b * c - 6;
  return <path d={`M${x1},-6 L${x1},-34 L${x2},-34 L${x2},-6`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};
/** A block w cells wide steps through its k spots, one row lower each time so the spots stay countable. The last spot lands by t1. */
const Spots: React.FC<{ c: number; w: number; t0: number; t1: number; end: number; color?: string }> = ({ c, w, t0, t1, end, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const k = 7 - w;
  const cur = Math.min(k - 1, Math.floor(((f - t0) * k) / Math.max(1, t1 - t0)));
  return (
    <g opacity={1 - ease(f, end - 6, 6)}>
      {range(cur + 1).map((j) => <rect key={j} x={j * c + 7} y={j * c + 16} width={w * c - 14} height={c - 32} rx={14} fill={color} opacity={j === cur ? 1 : 0.5} />)}
    </g>
  );
};
const Dot: React.FC<{ cx: number; cy: number; r?: number; color: string; start: number; end?: number }> = ({ cx, cy, r = 20, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={cx} cy={cy} r={r * pop(f, start)} fill={color} opacity={1 - ease(f, end - 6, 6)} />;
};

// ---------- question card and choice chips ----------
const CHOICES = ['144', '225', '288', '297', '441'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (x: number, y: number, w: number, sz: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 });
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w, sz), ...fadeUp(f, 0, 8) }}>
      How many rectangles in a {mk(m1, '6 by 6 grid')} of unit squares have {mk(m2, 'at least one side of even length')}? {mk(m3, '(Squares count as rectangles.)')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: C.muted, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// grid slot used by most solution scenes
const GX = 250, GY = 240, GC = 80;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'rectangles'), t2 = wf(scene, 0, 'have');
  const c = 116;
  return (
    <>
      <Grid x={340} y={130} c={c} draw={26} rects={[
        { c0: 0, r0: 3, c1: 2, r1: 6, color: VIO, start: t1, draw: 24 },
        { c0: 3, r0: 1, c1: 6, r1: 2, color: AMB, start: t2, draw: 24 },
      ]} />
      <Chip x={340 + c} y={130 + 4.5 * c - 40} center start={t1 + 24} color={VIO} soft>even?</Chip>
      <Chip x={340 + 4.5 * c} y={130 + 1.5 * c - 40} center start={t2 + 24} color={AMB} soft>even?</Chip>
      <Label x={1140} y={250} start={wf(scene, 0, 'six')} size={72} weight={900}>6 rows</Label>
      <Label x={1140} y={345} start={wf(scene, 0, 'six columns')} size={72} weight={900}>6 columns</Label>
      <Label x={1140} y={490} w={700} size={72} weight={900} color={VIO} start={wf(scene, 0, 'which')}>Which ones have an even side?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['one hundred', 'two hundred twenty-five', 'two hundred eighty-eight', 'two hundred ninety-seven', 'four hundred'].map((p) => wf(scene, 3, p));
  const sq = wf(scene, 2, 'squares');
  return (
    <>
      <Grid x={340 + 440 * k} y={130 + 360 * k} c={116 - 58 * k} rects={[
        { c0: 0, r0: 5, c1: 1, r1: 6, color: VIO, fill: true, start: sq, end: sq + 22 },
        { c0: 2, r0: 1, c1: 5, r1: 4, color: AMB, fill: true, start: sq + 22 },
      ]} />
      <QCard y={128} w={1800} sz={50} m1={wf(scene, 1, 'six by six')} m2={wf(scene, 2, 'at least one side')} m3={sq} />
      <ChoiceRow x={396} y={350} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const one = w(0, 'one little'), up = w(0, 'up'), whole = w(0, 'whole');
  const block = { c0: 1, r0: 3, c1: 4, r1: 5, color: VIO, fill: true };
  const t1 = w(1, 'from one', 1), t6 = w(1, 'six');
  const we = w(2, 'even'), he = w(2, 'height'), bo = w(2, 'both');
  return (
    <>
      <QCard y={128} w={1800} sz={50} />
      <ChoiceRow x={436} y={312} size={48} />
      <Grid x={140} y={424} c={54} nums={range(6).map((i) => ({ i: i + 1, start: t1 + Math.round(((t6 - t1) * i) / 5) }))} rects={[
        { ...block, start: w(0, 'sides'), end: one, draw: 20 },
        { c0: 2, r0: 3, c1: 3, r1: 4, color: VIO, fill: true, start: one, end: up },
        { ...block, start: up, end: whole },
        { c0: 0, r0: 0, c1: 6, r1: 6, color: VIO, fill: true, start: whole, end: L2 },
        { c0: 0, r0: 5, c1: 1, r1: 6, color: AMB, fill: true, start: w(1, 'one by one'), end: L3 },
        { c0: 1, r0: 2, c1: 3, r1: 5, color: VIO, fill: true, start: w(2, 'width'), end: he },
        { c0: 2, r0: 2, c1: 5, r1: 4, color: GRN, fill: true, start: he, end: bo },
        { c0: 1, r0: 1, c1: 3, r1: 5, color: AMB, fill: true, start: bo },
      ]} />
      <Label x={580} y={430} start={w(0, 'sides')} size={56} weight={900}>Sides lie on the grid lines</Label>
      <Label x={580} y={525} start={w(1, 'one by one')} size={52} color={AMB}>Small square: 1 by 1</Label>
      <Label x={1200} y={525} start={w(1, 'whole')} size={52}>Side lengths: 1 to 6</Label>
      <Label x={580} y={655} start={w(2, 'want')} size={52} weight={900}>We want:</Label>
      <Chip x={840} y={640} start={we} color={VIO} size={52}>width even</Chip>
      <Chip x={1210} y={640} start={w(2, 'even', 0, 0, 1)} color={GRN} size={52}>height even</Chip>
      <Chip x={1610} y={640} start={bo} color={AMB} size={52}>both</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={412} size={48} />
    <Grid x={60} y={522} c={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: widths ----------
const Widths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const up = w(1, 'upright');
  const glow = range(7).map((i) => ({ i, cols: [[up + i * 3, AMB]] as [number, string][], end: up + i * 3 + 22 }));
  // width, words: when the block starts stepping, its width is said, its count is said, when it leaves
  const rows: { w: number; t0: number; a: number; v: number; end: number }[] = [
    { w: 6, t0: w(2, 'width'), a: w(2, 'six'), v: w(2, 'one way'), end: w(2, 'width', 0, 0, 1) },
    { w: 5, t0: w(2, 'width', 0, 0, 1), a: w(2, 'five'), v: w(2, 'two ways'), end: w(2, 'width', 0, 0, 2) },
    { w: 4, t0: w(2, 'width', 0, 0, 2), a: w(2, 'four'), v: w(2, 'three ways'), end: L4 },
    { w: 3, t0: w(3, 'width'), a: w(3, 'three'), v: w(3, 'four ways'), end: w(3, 'width', 0, 0, 1) },
    { w: 2, t0: w(3, 'width', 0, 0, 1), a: w(3, 'two'), v: w(3, 'five ways'), end: w(3, 'width', 0, 0, 2) },
    { w: 1, t0: w(3, 'width', 0, 0, 2), a: w(3, 'one'), v: w(3, 'six ways'), end: L5 },
  ];
  const hs = w(4, 'heights'), h21 = w(4, 'twenty-one', 0, 0, 1);
  return (
    <>
      <Grid x={GX} y={GY} c={GC} vl={[{ i: 1, cols: [[w(1, 'left'), VIO]], end: L3 }, { i: 3, cols: [[w(1, 'right'), VIO]], end: L3 }, ...glow]}
        rects={[{ c0: 1, r0: 1, c1: 3, r1: 4, color: VIO, fill: true, start: L2, end: L3, draw: 14 }]}>
        <g transform={`translate(0 ${Math.sin(f / 7) * 8})`}><Brk c={GC} a={1} b={3} start={0} end={L2} /></g>
        {rows.map((r) => <Spots key={r.w} c={GC} w={r.w} t0={r.t0} t1={r.v} end={r.end} />)}
        <g transform={`rotate(-90 ${3 * GC} ${3 * GC})`}><Spots c={GC} w={2} t0={hs} t1={h21} end={INF} color={GRN} /></g>
      </Grid>
      <Label x={GX + 2 * GC} y={GY - 110} center start={0} end={L2} color={VIO}>width</Label>
      <Chip x={900} y={300} start={w(1, 'two of')} end={L3} color={VIO} soft size={52}>2 of the 7 upright lines</Chip>
      {rows.map((r, k) => (
        <EqSplit key={k} x={900} y={175 + k * 78} parts={[[W(`width ${r.w}:`), r.a], [T`${7 - r.w}`, r.v], [W(r.w === 6 ? 'way' : 'ways'), r.v]]} />
      ))}
      <EqSplit x={900} y={665} size={60} parts={[
        ...(['one', 'two', 'three', 'four', 'five'].map((p, i) => [T`${i + 1} + {}`, w(4, p)]) as Part[]), [T`6`, w(4, 'six')], [T`= 21`, w(4, 'twenty-one')],
      ]} />
      <Chip x={900} y={750} start={w(4, 'widths')} color={VIO} size={52}>21 widths</Chip>
      <Chip x={1260} y={750} start={h21} color={GRN} size={52}>21 heights</Chip>
    </>
  );
};

// ---------- solution 1: cases ----------
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ex = w(5, 'exactly');
  const pulse = f >= ex ? 0.55 + 0.45 * Math.sin((f - ex) / 5) : 0;
  const spot = (n: number, wd: number, i: number, a: string, b: string, nth = 0): Part[] => [[T`${n}`, w(i, a)], [W(n === 1 ? 'spot for' : 'spots for'), w(i, a, 1)], [W(`width ${wd}`), w(i, b, 0, 0, nth)]];
  return (
    <>
      <Box x={40} y={136} w={870} h={598} color={VIO} start={0}>
        <Chip x={22} y={14} start={w(0, 'case')} color={VIO} size={50}>Case 1: width even</Chip>
        <EqSplit x={26} y={96} size={60} parts={spot(5, 2, 0, 'five spots', 'width two')} />
        <EqSplit x={26} y={164} size={60} parts={spot(3, 4, 0, 'three for', 'width four')} />
        <EqSplit x={26} y={232} size={60} parts={spot(1, 6, 0, 'one for', 'width six')} />
        <EqSplit x={26} y={300} size={60} parts={[[T`5 + 3 + 1 =`, w(0, 'six', 0, 12)], [T`9`, w(0, 'nine')], [W('even widths'), w(0, 'nine')]]} />
        <Chip x={22} y={388} start={w(1, 'twenty-one')} color={VIO} soft size={50}>any of the 21 heights</Chip>
        <EqSplit x={26} y={494} parts={[[T`9 \times {}`, w(1, 'nine')], [T`21 =`, w(1, 'twenty-one', 0, 0, 1)], [T`189`, w(1, 'one hundred')]]} lastColor={VIO} />
      </Box>
      <Box x={1010} y={136} w={870} h={598} color={GRN} start={0}>
        <Chip x={22} y={14} start={w(2, 'case')} color={GRN} size={50}>Case 2: width odd</Chip>
        <Label x={26} y={95} start={w(2, 'height')} size={48} color={GRN}>so the height must be even</Label>
        <EqSplit x={26} y={148} size={58} parts={spot(6, 1, 3, 'six spots', 'width one')} />
        <EqSplit x={26} y={206} size={58} parts={spot(4, 3, 3, 'four for', 'width three')} />
        <EqSplit x={26} y={264} size={58} parts={spot(2, 5, 3, 'two for', 'width five')} />
        <EqSplit x={26} y={322} size={58} parts={[[T`6 + 4 + 2 =`, w(3, "that's")], [T`12`, w(3, 'twelve')], [W('odd widths'), w(3, 'twelve')]]} />
        <Chip x={22} y={400} start={w(4, 'nine')} color={GRN} soft size={48}>9 even heights</Chip>
        <EqSplit x={26} y={496} parts={[[T`12 \times {}`, w(4, 'twelve')], [T`9 =`, w(4, 'nine', 0, 0, 1)], [T`108`, w(4, 'one hundred')]]} lastColor={GRN} />
      </Box>
      {pulse > 0 && (
        <>
          <div style={{ position: 'absolute', left: 955, top: 148, width: 10, height: 575, borderRadius: 5, background: ORG, opacity: pulse }} />
          <div style={{ position: 'absolute', left: 960, top: 435, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 50, fontWeight: 900, color: ORG, whiteSpace: 'nowrap', background: C.bg, padding: '0 14px', opacity: ease(f, ex, 8) }}>no overlap</div>
        </>
      )}
      <EqSplit x={420} y={742} size={66} parts={[[T`189 + {}`, w(5, 'one hundred')], [T`108`, w(5, 'one hundred', 0, 0, 1)], [T`= 297`, at(scene, 6)]]} lastColor={f >= at(scene, 6) ? OK : C.ink} />
      <Chip x={1230} y={746} start={w(6, 'choice')} color={OK} size={56}>D  297 ✓</Chip>
      <Confetti x={1380} y={780} start={w(6, 'choice')} seed={4} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const evod = (i: number, blue: number, orange: number) => [[i % 2 ? orange : blue, i % 2 ? ORG : BLU]] as [number, string][];
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, , L4, L5, , L7, L8, L9] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const blue = w(3, 'blue'), orange = w(3, 'orange');
  const zero = w(3, 'zero');
  const lines = range(7);
  const og = w(5, 'orange'), lv = w(7, 'twelve', 0, 0, 1);
  return (
    <>
      <Grid x={GX} y={GY} c={GC} vl={lines.map((i) => ({ i, cols: evod(i, blue, orange) }))} nums={lines.map((i) => ({ i, start: zero + i * 4, cols: evod(i, blue, orange) }))}
        hl={lines.map((i) => ({ i, cols: evod(i, lv, lv) }))} hnums={lines.map((i) => ({ i, start: lv, cols: evod(i, lv, lv) }))}
        rects={[{ c0: 0, r0: 2, c1: 3, r1: 3, color: VIO, fill: true, start: w(7, 'both'), end: L9 }]}>
        <Brk c={GC} a={0} b={3} start={w(4, 'like')} end={L8} />
        <Dot cx={0} cy={-6} color={BLU} r={22} start={w(5, 'blue')} end={L8} />
        <Dot cx={3 * GC} cy={-6} color={ORG} r={22} start={og} end={L8} />
      </Grid>
      <Label x={900} y={185} start={w(0, 'count')} end={L2} size={60} weight={900} color={GRN}>Count the ones we DON'T want</Label>
      <Label x={900} y={275} start={w(0, 'take')} end={L2} size={60} weight={900} color={GRN}>and take them away</Label>
      <EqSplit x={900} y={185} parts={[[T`21 \times {}`, w(1, 'twenty-one')], [T`21 =`, w(1, 'twenty-one', 0, 0, 1)], [T`441`, w(1, 'four hundred')], [W('in all'), w(1, 'four hundred')]]} />
      <Label x={900} y={300} start={w(2, 'no')} end={L4} size={56}>No even side means</Label>
      <Label x={900} y={375} start={w(2, 'both')} end={L4} size={56}>width <span style={{ color: ORG }}>odd</span> AND height <span style={{ color: ORG }}>odd</span></Label>
      <Chip x={900} y={300} start={blue} end={L5} color={BLU} size={52}>even lines: blue</Chip>
      <Chip x={900} y={395} start={orange} end={L5} color={ORG} size={52}>odd lines: orange</Chip>
      <EqSplit x={900} y={300} parts={[[T`3 - 0 =`, w(4, 'three')], [T`3`, w(4, 'zero', 0, 10)]]} end={L7} />
      <Chip x={900} y={430} start={w(5, 'odd')} end={L7} color={VIO} soft size={52}>blue + orange → odd</Chip>
      {range(4).map((k) => <BDot key={`b${k}`} x={1020} y={310 + k * 70} color={BLU} start={w(6, 'four') + k * 5} end={L8} />)}
      {range(3).map((k) => <BDot key={`o${k}`} x={1400} y={345 + k * 70} color={ORG} start={w(6, 'three') + k * 5} end={L8} />)}
      {range(4).flatMap((a) => range(3).map((b) => <Fan key={`${a}${b}`} y1={310 + a * 70} y2={345 + b * 70} start={w(6, 'lines', 0, 0, 1) + (a * 3 + b) * 3} end={L8} />))}
      <Label x={1020} y={555} center start={w(6, 'blue')} end={L8} size={50} color={BLU}>4 blue</Label>
      <Label x={1400} y={555} center start={w(6, 'orange')} end={L8} size={50} color={ORG}>3 orange</Label>
      <EqSplit x={900} y={635} parts={[[T`4 \times {}`, w(6, 'times')], [T`3 =`, w(6, 'three')], [T`12`, w(6, 'twelve')], [W('odd widths'), w(6, 'odd')]]} end={L8} />
      <Chip x={900} y={730} start={w(6, 'just')} end={L8} color={OK} soft size={50}>✓ same as before</Chip>
      <EqSplit x={900} y={290} parts={[[T`12 \times {}`, w(7, 'twelve')], [T`12 =`, w(7, 'twelve', 0, 0, 1)], [T`144`, w(7, 'one hundred')], [W('both sides odd'), w(7, 'both')]]} />
      <EqSplit x={900} y={395} parts={[[T`441 - {}`, w(8, 'four hundred')], [T`144 =`, w(8, 'one hundred')], [T`297`, w(8, 'two hundred')]]} lastColor={OK} />
      <Chip x={900} y={495} start={w(8, 'two hundred')} color={OK} size={54}>D  297 ✓</Chip>
      <Chip x={900} y={625} start={w(9, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={900} y={725} start={w(9, 'at least')} size={56} weight={900}>“at least one”</Label>
      <Label x={1290} y={725} start={w(9, 'counting')} size={56} weight={900} color={VIO}>→ count “none”</Label>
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
const SevenLines: React.FC<{ x: number; y: number; c: number; start: number; t0: number; t1: number; ends: number }> = ({ x, y, c, start, t0, t1, ends }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: ease(f, start, 8) }} width={6 * c} height={c}>
      <path d={`M0,0 H${6 * c} M0,${c} H${6 * c}`} stroke={INK} strokeWidth={5} />
      {range(7).map((i) => {
        const s = t0 + Math.round(((t1 - t0) * i) / 6);
        return (
          <g key={i}>
            <line x1={i * c} y1={0} x2={i * c} y2={c} stroke={f >= s ? GRN : INK} strokeWidth={f >= s ? 10 : 5} strokeLinecap="round" />
            {f >= s && <text x={i * c} y={c + 56} fontSize={50} fontWeight={900} textAnchor="middle" fill={GRN}>{i + 1}</text>}
          </g>
        );
      })}
      {f >= ends && [0, 6].map((i) => <ellipse key={i} cx={i * c} cy={c / 2 + 26} rx={30} ry={c / 2 + 42} fill="none" stroke={ORG} strokeWidth={7} opacity={ease(f, ends, 8)} />)}
    </svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, , , L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const e = w(1, 'four hundred'), b = w(2, 'two hundred'), c = w(5, 'two hundred');
  return (
    <>
      <Box x={50} y={136} w={890} h={312} color={RED} start={0} dim={[[L2, INF]]}>
        <Chip x={22} y={14} start={0} color={RED} size={50}>A  144</Chip>
        <EqSplit x={26} y={108} size={60} parts={[[T`12 \times 12 = 144`, w(0, 'counts')], [W('both sides odd'), w(0, 'both')]]} />
        <Chip x={22} y={195} start={w(0, 'those')} color={RED} soft size={48}>the ones we DON'T want</Chip>
      </Box>
      <Box x={50} y={458} w={890} h={378} color={RED} start={e} dim={[[L3, INF]]}>
        <Chip x={22} y={14} start={e} color={RED} size={50}>E  441</Chip>
        <EqSplit x={26} y={108} size={60} parts={[[T`21 \times 21 = 441`, w(1, 'counts')]]} />
        <Label x={26} y={190} start={w(1, 'every')} size={48}>every rectangle</Label>
        <Chip x={22} y={262} start={w(1, 'still')} color={RED} soft size={48}>both odd: must go</Chip>
        <Grid x={570} y={40} c={46} start={w(1, 'every')} rects={[{ c0: 1, r0: 2, c1: 4, r1: 3, color: RED, fill: true, start: w(1, 'both') }]} />
      </Box>
      <Box x={980} y={136} w={890} h={434} color={RED} start={b} dim={[[L6, INF]]}>
        <Chip x={22} y={14} start={b} color={RED} size={50}>B  225</Chip>
        <Label x={330} y={24} start={w(2, 'six')} size={52}>6 lines each way?</Label>
        <Strike x={320} y={52} w={450} start={w(4, 'seven')} />
        <EqSplit x={26} y={98} size={56} parts={[[T`1 + 2 + 3 + 4 + 5`, w(3, 'six')], [T`= 15`, w(3, 'fifteen')], [W('widths'), w(3, 'fifteen')]]} />
        <EqSplit x={26} y={160} size={56} parts={[[T`15 \times {}`, w(3, 'fifteen', 0, 0, 1)], [T`15 =`, w(3, 'fifteen', 0, 0, 2)], [T`225`, w(3, 'two hundred')]]} />
        <SevenLines x={60} y={270} c={74} start={w(4, 'six')} t0={w(4, 'have')} t1={w(4, 'because')} ends={w(4, 'both')} />
        <Label x={590} y={276} start={w(4, 'seven')} size={52} color={GRN}>7 lines!</Label>
      </Box>
      <Box x={980} y={580} w={890} h={256} color={RED} start={c}>
        <Chip x={22} y={12} start={c} color={RED} size={48}>C  288</Chip>
        <Chip x={300} y={5} start={w(5, 'both')} color={RED} soft size={48}>153 both odd?</Chip>
        <Strike x={290} y={43} w={420} start={w(6, 'exactly')} />
        <EqSplit x={26} y={94} size={56} parts={[[T`441 - 288 =`, w(5, 'leave')], [T`153`, w(5, 'one hundred')]]} />
        <EqSplit x={26} y={153} size={56} parts={[[W('both odd:'), w(6, 'exactly')], [T`144`, w(6, 'one hundred')], [T`= 12 \times 12`, w(6, 'twelve')]]} color={OK} lastColor={OK} />
      </Box>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; mark?: number }> = ({ x, y, w, sz, start = 0, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w, sz), ...fadeUp(f, start, 8) }}>
      A grid of unit squares has 3 rows and 7 columns. How many rectangles have {mk(mark, 'at least one side of even length')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Grid x={190} y={390} c={92} n={7} m={3} start={wf(scene, 0, 'this')} draw={24} />
    <Label x={190 + 322} y={310} center start={wf(scene, 0, 'seven')} size={52} color={VIO}>7 columns</Label>
    <Label x={110} y={505} center start={wf(scene, 0, 'three')} size={52} color={VIO}>3</Label>
    <Label x={110} y={560} center start={wf(scene, 0, 'three')} size={48} color={VIO}>rows</Label>
    <VarCard x={900} y={320} w={960} sz={54} start={wf(scene, 0, 'three')} mark={wf(scene, 1, 'at least one')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard x={60} y={270} w={1240} sz={50} />
    <Grid x={100} y={555} c={90} n={7} m={3} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L6 = at(scene, 5);
  const b0 = w(0, 'blue'), o0 = w(0, 'orange'), b1 = w(1, 'blue'), o1 = w(1, 'orange');
  const z0 = w(0, 'zero'), z1 = w(1, 'zero');
  return (
    <>
      <Grid x={130} y={215} c={96} n={7} m={3} vl={range(8).map((i) => ({ i, cols: evod(i, b0, o0) }))} nums={range(8).map((i) => ({ i, start: z0 + i * 4, cols: evod(i, b0, o0) }))}
        hl={range(4).map((i) => ({ i, cols: evod(i, b1, o1) }))} hnums={range(4).map((i) => ({ i, start: z1 + i * 7, cols: evod(i, b1, o1) }))} />
      <Chip x={160} y={620} start={b0} end={L2} color={BLU} size={52}>4 blue</Chip>
      <Chip x={460} y={620} start={o0} end={L2} color={ORG} size={52}>4 orange</Chip>
      <Chip x={160} y={620} start={b1} end={L3} color={BLU} size={52}>2 blue</Chip>
      <Chip x={460} y={620} start={o1} end={L3} color={ORG} size={52}>2 orange</Chip>
      <EqSplit x={920} y={175} size={60} parts={[[T`\textcolor{#3b82f6}{4} \times {}`, w(0, 'four')], [T`\textcolor{#f59e0b}{4} =`, w(0, 'four', 0, 0, 1)], [T`16`, w(0, 'sixteen')], [W('odd widths'), w(0, 'odd')]]} />
      <EqSplit x={920} y={260} size={60} parts={[[T`\textcolor{#3b82f6}{2} \times {}`, w(1, 'two')], [T`\textcolor{#f59e0b}{2} =`, w(1, 'two', 0, 0, 1)], [T`4`, w(1, 'four', 0, 0, 1)], [W('odd heights'), w(1, 'odd')]]} />
      <EqSplit x={920} y={345} size={60} parts={[[T`16 \times {}`, w(2, 'sixteen')], [T`4 =`, w(2, 'four')], [T`64`, w(2, 'sixty-four')], [W('both sides odd'), w(2, 'both')]]} />
      <EqSplit x={920} y={455} size={60} parts={[[W('Widths:'), w(3, 'widths')], [T`1 + 2 + \cdots + 7`, w(3, 'one through')], [T`= 28`, w(3, 'twenty-eight')]]} />
      <EqSplit x={920} y={540} size={60} parts={[[W('Heights:'), w(3, 'heights')], [T`1 + {}`, w(3, 'one plus')], [T`2 + {}`, w(3, 'two')], [T`3`, w(3, 'three')], [T`= 6`, w(3, 'six')]]} />
      <EqSplit x={920} y={625} size={60} parts={[[T`28 \times {}`, w(4, 'twenty-eight')], [T`6 =`, w(4, 'six')], [T`168`, w(4, 'one hundred')], [W('in all'), w(4, 'one hundred')]]} />
      <EqSplit x={920} y={735} size={68} parts={[[T`168 - {}`, w(4, 'take')], [T`64 =`, w(4, 'sixty-four')], [T`104`, L6]]} lastColor={OK} />
      <VBadge x={330} y={735} start={L6} />
      <Label x={465} y={705} start={w(5, 'rectangles')} size={56} color={OK}>rectangles</Label>
      <Confetti x={330} y={735} start={L6} seed={7} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};
const VBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>104</div>;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ev = wf(scene, 1, 'even line'), od = wf(scene, 1, 'odd line'), odd = wf(scene, 1, 'odd length');
  const line = (i: number, on: number, col: string) => (
    <g key={i}>
      <line x1={i * 170} y1={0} x2={i * 170} y2={240} stroke={f >= on ? col : '#b9bfce'} strokeWidth={f >= on ? 16 : 8} strokeLinecap="round" />
      <text x={i * 170} y={320} fontSize={68} fontWeight={900} textAnchor="middle" fill={f >= on ? col : '#8a90a3'}>{i}</text>
    </g>
  );
  return (
    <>
      <Chip x={960} y={250} center start={wf(scene, 0, 'at least one')} end={L2} color={VIO} soft size={72}>at least one</Chip>
      <Label x={960} y={410} center start={wf(scene, 0, 'none')} end={L2} size={80} weight={900} color={GRN}>= all − none</Label>
      <Win from={L2} to={L3}>
        <svg style={{ position: 'absolute', left: 450, top: 390, overflow: 'visible' }} width={1020} height={330}>
          {range(7).map((i) => line(i, i === 2 ? ev : i === 5 ? od : INF, i === 2 ? BLU : ORG))}
          <path d="M340,-20 V-60 H850 V-20" fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, odd, 10)} />
        </svg>
        <Label x={1045} y={235} center start={odd} size={64} weight={900} color={VIO}>odd length</Label>
        <Label x={790} y={735} center start={ev} size={56} color={BLU}>even line</Label>
        <Label x={1300} y={735} center start={od} size={56} color={ORG}>odd line</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-widths': Widths,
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

// Thumbnail (`<slug>-thumb`): the 6×6 grid with one outlined rectangle and a "?" on its bottom and left sides. No counts, no answer.
export const Thumb: React.FC = () => {
  const c = 86, L = 6 * c;
  const tag = (cx: number, cy: number) => (
    <g>
      <circle cx={cx} cy={cy} r={40} fill="#fff" stroke={VIO} strokeWidth={8} />
      <text x={cx} y={cy + 23} fontSize={64} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Width', 'or', <span key="h" style={{ color: RED }}>Height?</span>]}>
      <svg width={L + 90} height={L + 90} viewBox={`-60 -30 ${L + 90} ${L + 90}`} style={{ overflow: 'visible' }}>
        <rect width={L} height={L} fill="#fff" rx={6} />
        {range(7).map((i) => (
          <g key={i} stroke={INK} strokeWidth={6} strokeLinecap="round">
            <line x1={0} y1={i * c} x2={L} y2={i * c} />
            <line x1={i * c} y1={0} x2={i * c} y2={L} />
          </g>
        ))}
        <rect x={0} y={3 * c} width={2 * c} height={3 * c} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={10} strokeLinejoin="round" />
        <path d={`M0,${3 * c} V${L} H${2 * c}`} fill="none" stroke={VIO} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        {tag(0, 4.5 * c)}
        {tag(c, L)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
