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

export const SLUG = '2026-11-29-even-area-rectangles';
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
type NM = { i: number; start: number; cols?: [number, string][] };
const colAt = (cols: [number, string][] | undefined, f: number, base: string) => {
  let c = base;
  for (const [a, b] of cols ?? []) if (f >= a) c = b;
  return c;
};

/** n × n grid of unit squares at (x, y), cell c px. Upright-line highlights, line numbers and outlined rectangles on top. Children are SVG, in grid px. */
const Grid: React.FC<{ x: number; y: number; c?: number; n?: number; start?: number; draw?: number; rects?: R[]; vl?: VL[]; nums?: NM[]; children?: React.ReactNode }> = ({
  x, y, c = 120, n = 4, start = 0, draw = 0, rects = [], vl = [], nums = [], children,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const L = n * c;
  const p = draw ? ease(f, start, draw) : 1;
  const idx = Array.from({ length: n + 1 }, (_, i) => i);
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={L} height={L} viewBox={`0 0 ${L} ${L}`}>
      <rect width={L} height={L} fill="#fff" opacity={p} rx={4} />
      {idx.map((i) => (
        <g key={i} stroke={INK} strokeWidth={4} strokeLinecap="round">
          <line x1={0} y1={i * c} x2={L * p} y2={i * c} />
          <line x1={i * c} y1={0} x2={i * c} y2={L * p} />
        </g>
      ))}
      {vl.map((v, k) => {
        const s = v.cols[0][0];
        if (f < s || (v.end !== undefined && f >= v.end)) return null;
        const o = ease(f, s, 8) * (v.end !== undefined ? 1 - ease(f, v.end - 6, 6) : 1);
        return <line key={k} x1={v.i * c} y1={-6} x2={v.i * c} y2={L + 6} stroke={colAt(v.cols, f, INK)} strokeWidth={11} strokeLinecap="round" opacity={o} />;
      })}
      {rects.map((r, k) => {
        if (f < r.start || (r.end !== undefined && f >= r.end)) return null;
        const pr = r.draw ? ease(f, r.start, r.draw) : 1;
        const o = r.end !== undefined ? 1 - ease(f, r.end - 6, 6) : 1;
        return (
          <g key={k} opacity={o}>
            {r.fill && <rect x={r.c0 * c} y={r.r0 * c} width={(r.c1 - r.c0) * c} height={(r.r1 - r.r0) * c} fill={r.color} opacity={0.18 * ease(f, r.start, 8)} />}
            <rect x={r.c0 * c} y={r.r0 * c} width={(r.c1 - r.c0) * c} height={(r.r1 - r.r0) * c} fill="none" stroke={r.color} strokeWidth={11} strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pr} />
          </g>
        );
      })}
      {nums.map((m, k) => (f < m.start ? null : (
        <text key={k} x={m.i * c} y={L + 62} fontSize={56} fontWeight={900} textAnchor="middle" fill={colAt(m.cols, f, INK)} opacity={ease(f, m.start, 8)}>{m.i}</text>
      )))}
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
/** A bracket of w cells that hops through its k spots, one every `step` frames. */
const HopBr: React.FC<{ c: number; w: number; k: number; t0: number; color?: string; step?: number }> = ({ c, w, k, t0, color = VIO, step = 10 }) => {
  const f = useCurrentFrame();
  const endF = t0 + k * step + 14;
  if (f < t0 || f >= endF) return null;
  const idx = Math.min(k - 1, Math.floor((f - t0) / step));
  const x1 = idx * c + 6, x2 = (idx + w) * c - 6;
  return (
    <g opacity={ease(f, t0, 6) * (1 - ease(f, endF - 7, 7))}>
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
const CHOICES = ['36', '50', '60', '64', '70'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; h?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A {mk(m1, '4 by 4 grid of small squares')} is drawn. How many rectangles {mk(m4, '(squares count)')} {mk(m2, 'with sides on the grid lines')} have {mk(m3, 'an area that is an even number')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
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
const GX = 250, GY = 240, GC = 120;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'traces'), t2 = wf(scene, 0, 'along');
  return (
    <>
      <Grid x={340} y={120} c={145} draw={26} rects={[
        { c0: 1, r0: 0, c1: 3, r1: 3, color: VIO, start: t1, draw: 30 },
        { c0: 3, r0: 1, c1: 4, r1: 4, color: AMB, start: t2, draw: 30 },
      ]} />
      <Chip x={630 + 5} y={310} center start={t1 + 32} color={VIO} soft size={48}>even?</Chip>
      <Chip x={340 + 3.5 * 145} y={715} center start={t2 + 32} color={AMB} soft size={48}>even?</Chip>
      <Label x={1060} y={240} w={780} size={84} weight={900} start={wf(scene, 0, 'how')}>How many have an even area?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'thirty-six'), wf(scene, 3, 'fifty'), wf(scene, 3, 'sixty'), wf(scene, 3, 'sixty-four'), wf(scene, 3, 'seventy')];
  const sq1 = wf(scene, 2, 'squares'), sq2 = wf(scene, 2, 'count');
  const c = 145 - 65 * k;
  return (
    <>
      <Grid x={340 - 240 * k} y={120 + 395 * k} c={c} rects={[
        { c0: 0, r0: 3, c1: 1, r1: 4, color: VIO, fill: true, start: sq1, end: sq1 + 26 },
        { c0: 1, r0: 1, c1: 3, r1: 3, color: AMB, fill: true, start: sq2, end: sq2 + 30 },
      ]} />
      <QCard y={118} w={1800} sz={50} m1={wf(scene, 1, 'four by four')} m2={wf(scene, 2, 'sides on the grid lines')} m3={wf(scene, 2, 'even area')} m4={wf(scene, 2, 'squares count')} />
      <ChoiceRow x={60} y={395} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const one = wf(scene, 0, 'one by one'), wid = wf(scene, 0, 'width'), hei = wf(scene, 0, 'height');
  return (
    <>
      <Grid x={GX} y={GY} c={GC} rects={[
        { c0: 0, r0: 1, c1: 3, r1: 3, color: VIO, fill: true, start: wf(scene, 0, 'so'), draw: 20 },
        { c0: 3, r0: 3, c1: 4, r1: 4, color: AMB, start: one, draw: 16 },
      ]}>
        <Brk c={GC} a={0} b={3} start={wid} />
        <path d={`M-6,${GC + 6} L-34,${GC + 6} L-34,${3 * GC - 6} L-6,${3 * GC - 6}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(useCurrentFrame(), hei, 8)} />
      </Grid>
      <Label x={GX + 180} y={GY - 100} center start={wid} size={48} color={VIO}>width</Label>
      <div style={{ position: 'absolute', left: GX - 108, top: GY + 2 * GC, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 48, fontWeight: 800, color: VIO, opacity: ease(useCurrentFrame(), hei, 10) }}>height</div>
      <Chip x={GX + 4 * GC + 24} y={GY + 3 * GC + 22} start={one} color={AMB} soft size={48}>1 by 1</Chip>
      <Label x={900} y={185} start={0} size={60} weight={900}>What we know</Label>
      <EqSplit x={900} y={290} parts={[[T`\text{area} = \text{width} \times \text{height}`, wf(scene, 0, 'area')]]} size={60} />
      <Label x={900} y={430} start={at(scene, 1)} size={56}>Want: width × height is even</Label>
      <EqSplit x={900} y={520} parts={[[T`2,`, wf(scene, 1, 'two')], [T`4,`, wf(scene, 1, 'four')], [T`6, \ldots`, wf(scene, 1, 'six')]]} size={64} />
    </>
  );
};

const SmallGrid: React.FC<{ n: number; x: number; y: number; c: number }> = ({ n, x, y, c }) => <Grid x={x} y={y} c={c} n={n} />;

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <SmallGrid n={4} x={60} y={600} c={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: widths ----------
const Widths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = [wf(scene, 1, 'upright')];
  const glow = [0, 1, 2, 3, 4].map((i) => ({ i, cols: [[g[0] + i * 4, AMB]] as [number, string][], end: g[0] + i * 4 + 16 }));
  const keep = wf(scene, 1, 'grid', 0, 4);
  const rows = [
    { w: 4, k: 1, a: wf(scene, 2, 'four'), v: wf(scene, 2, 'one', 0, 0, 0), h: wf(scene, 2, 'four') },
    { w: 3, k: 2, a: wf(scene, 2, 'three'), v: wf(scene, 2, 'two', 0, 0, 0), h: wf(scene, 2, 'three') },
    { w: 2, k: 3, a: wf(scene, 2, 'two', 0, 0, 1), v: wf(scene, 2, 'three', 0, 0, 1), h: wf(scene, 2, 'two', 0, 0, 1) },
    { w: 1, k: 4, a: wf(scene, 2, 'one', 0, 0, 1), v: wf(scene, 2, 'four', 0, 0, 1), h: wf(scene, 2, 'one', 0, 0, 1) },
  ];
  const bob = Math.sin(f / 7) * 8;
  return (
    <>
      <Grid x={GX} y={GY} c={GC} vl={[...glow, { i: 1, cols: [[keep, VIO]], end: L3 }, { i: 3, cols: [[keep, VIO]], end: L3 }]}
        rects={[{ c0: 1, r0: 1, c1: 3, r1: 3, color: VIO, start: keep + 2, end: L3, draw: 14 }]}>
        <g transform={`translate(0 ${bob})`}><Brk c={GC} a={1} b={3} start={0} end={L2} /></g>
        {rows.map((r, k) => <HopBr key={k} c={GC} w={r.w} k={r.k} t0={r.h} step={9} />)}
      </Grid>
      <Label x={GX + 240} y={GY - 105} center start={0} end={L2} color={VIO}>width</Label>
      <Chip x={900} y={300} start={wf(scene, 1, 'five')} end={L3} color={VIO} soft size={52}>2 of the 5 lines</Chip>
      {rows.map((r, k) => (
        <EqSplit key={k} x={900} y={240 + k * 95} parts={[[W(`width ${r.w}:`), r.a], [T`${r.k}`, r.v]]} lastColor={GRN} />
      ))}
      <EqSplit x={900} y={650} size={64} parts={[
        [T`1 +`, wf(scene, 3, 'one')], [T`2 +`, wf(scene, 3, 'two')], [T`3 +`, wf(scene, 3, 'three')], [T`4`, wf(scene, 3, 'four')],
        [T`= 10`, wf(scene, 3, 'ten')], [W('widths'), wf(scene, 3, 'widths')],
      ]} />
      <div style={{ position: 'absolute', left: GX - 110, top: GY + 2 * GC, transform: 'translate(-50%,-50%) rotate(-90deg)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: GRN, opacity: ease(f, wf(scene, 3, 'heights', 0, 0, 1), 10) }}>10 heights</div>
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
        <EqSplit x={26} y={100} parts={[[W('width 2:'), w(0, 'two')], [T`3`, w(0, 'three')]]} />
        <EqSplit x={26} y={180} parts={[[W('width 4:'), w(0, 'four')], [T`1`, w(0, 'one', 0, 0, 1)]]} />
        <EqSplit x={26} y={262} parts={[[T`3 + 1 =`, w(0, 'four', 0, -8, 1)], [T`4`, w(0, 'four', 0, 0, 1)], [W('even widths'), w(0, 'even', 0, 0, 1)]]} lastColor={VIO} />
        <Chip x={22} y={355} start={w(1, 'ten')} color={VIO} soft size={50}>any of the 10 heights</Chip>
        <EqSplit x={26} y={445} parts={[[T`4 \times 10 =`, w(1, 'four')], [T`40`, w(1, 'forty')]]} lastColor={VIO} />
      </Box>
      <Box x={1020} y={160} w={860} h={590} color={GRN} start={0}>
        <Chip x={22} y={16} start={w(2, 'case')} color={GRN} size={50}>Case 2: width odd</Chip>
        <Label x={26} y={104} start={w(2, 'height')} size={48}>so the height must be even</Label>
        <EqSplit x={26} y={160} parts={[[W('width 1:'), w(3, 'width')], [T`4`, w(3, 'width', 0, 4)]]} />
        <EqSplit x={26} y={237} parts={[[W('width 3:'), w(3, 'two')], [T`2`, w(3, 'two', 0, 4)]]} />
        <Chip x={22} y={318} start={w(3, 'six')} color={GRN} soft size={50}>6 odd widths</Chip>
        <Chip x={22} y={404} start={w(4, 'four')} color={GRN} soft size={50}>4 even heights</Chip>
        <EqSplit x={26} y={484} parts={[[T`6 \times 4 =`, w(4, 'six')], [T`24`, w(4, 'twenty-four')]]} lastColor={GRN} />
      </Box>
      {pulse > 0 && (
        <>
          <div style={{ position: 'absolute', left: 955, top: 165, width: 10, height: 580, borderRadius: 5, background: ORG, opacity: pulse }} />
          <div style={{ position: 'absolute', left: 960, top: 450, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 50, fontWeight: 900, color: ORG, whiteSpace: 'nowrap', background: C.bg, padding: '0 14px', opacity: ease(f, w(5, 'exactly'), 8) }}>no overlap</div>
        </>
      )}
      <EqSplit x={380} y={758} size={72} parts={[[T`40 +`, w(5, 'forty')], [T`24`, w(5, 'twenty-four')], [T`= 64`, at(scene, 6)]]} lastColor={OK} />
      <Chip x={1230} y={758} start={w(6, 'choice')} color={OK} size={58}>D  64 ✓</Chip>
      <Confetti x={1360} y={800} start={w(6, 'choice')} seed={4} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const blue = w(3, 'blue'), orange = w(3, 'orange');
  const numT = [w(3, 'zero'), w(3, 'zero', 0, 8), w(3, 'to'), w(3, 'to', 0, 8), w(3, 'four')];
  const nums: NM[] = numT.map((s, i) => ({ i, start: s, cols: [[i % 2 === 0 ? blue : orange, i % 2 === 0 ? BLU : ORG]] as [number, string][] }));
  const vl: VL[] = [0, 1, 2, 3, 4].map((i) => ({ i, cols: [[i % 2 === 0 ? blue : orange, i % 2 === 0 ? BLU : ORG]] as [number, string][] }));
  const eg = w(5, 'blue'), og = w(5, 'orange');
  return (
    <>
      <Grid x={GX} y={GY} c={GC} vl={vl} nums={nums}>
        <Brk c={GC} a={0} b={3} start={w(4, 'like')} end={L7} />
        <Dot cx={0} cy={-6} color={BLU} r={22} start={eg} end={L7} />
        <Dot cx={3 * GC} cy={-6} color={ORG} r={22} start={og} end={L7} />
      </Grid>
      <Label x={900} y={190} w={960} start={w(0, 'count')} end={L2} size={56} weight={900} color={GRN}>Count the odd ones, then subtract</Label>
      <EqSplit x={900} y={190} parts={[[T`10 \times 10 = 100`, w(1, 'ten')], [W('rectangles'), w(1, 'hundred')]]} />
      <Label x={900} y={300} start={w(2, 'odd')} end={L4} size={56}>Odd area needs</Label>
      <Label x={900} y={375} start={w(2, 'both')} end={L4} size={56}>width <span style={{ color: ORG }}>odd</span> AND height <span style={{ color: ORG }}>odd</span></Label>
      <Chip x={900} y={300} start={blue} end={L5} color={BLU} size={52}>even lines: blue</Chip>
      <Chip x={900} y={395} start={orange} end={L5} color={ORG} size={52}>odd lines: orange</Chip>
      <EqSplit x={900} y={300} parts={[[T`3 - 0 =`, w(4, 'three')], [T`3`, w(4, 'zero', 0, 10)]]} end={L7} />
      <Chip x={900} y={430} start={og} end={L7} color={VIO} soft size={52}>blue + orange → odd</Chip>
      {[0, 1, 2].map((k) => <BDot key={`b${k}`} x={1020} y={330 + k * 90} color={BLU} start={w(6, 'three') + k * 6} end={L8} />)}
      {[0, 1].map((k) => <BDot key={`o${k}`} x={1400} y={375 + k * 90} color={ORG} start={w(6, 'two') + k * 6} end={L8} />)}
      {[0, 1, 2].flatMap((a) => [0, 1].map((b) => <Fan key={`${a}${b}`} y1={330 + a * 90} y2={375 + b * 90} start={w(6, 'six') + (a * 2 + b) * 4} end={L8} />))}
      <Label x={1020} y={530} center start={w(6, 'blue')} end={L8} size={50} color={BLU}>3 blue</Label>
      <Label x={1400} y={530} center start={w(6, 'orange')} end={L8} size={50} color={ORG}>2 orange</Label>
      <EqSplit x={900} y={620} parts={[[T`3 \times 2 =`, w(6, 'times')], [T`6`, w(6, 'six')], [W('odd widths'), w(6, 'odd')]]} end={L8} />
      <Chip x={900} y={715} start={w(6, 'just')} end={L8} color={OK} soft size={50}>✓ same as before</Chip>
      <EqSplit x={900} y={300} parts={[[T`6 \times 6 = 36`, w(7, 'six', 0, 0, 1)], [W('odd rectangles'), w(7, 'odd', 0, 0, 1)]]} />
      <EqSplit x={900} y={410} parts={[[T`100 - 36 =`, w(8, 'take')], [T`64`, w(8, 'sixty-four')]]} lastColor={OK} />
      <Chip x={900} y={515} start={w(8, 'sixty-four')} color={OK} size={54}>D  64 ✓</Chip>
      <Chip x={900} y={615} start={w(9, 'when')} color={VIO} size={52}>When to use it</Chip>
      <Label x={900} y={705} w={960} start={w(9, 'when', 0, 0, 1)} size={52}>The odd case is one narrow case: count it and subtract</Label>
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
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const odd = w(2, 'both');
  const evenS = w(2, 'while');
  return (
    <>
      {/* A */}
      <Box x={60} y={150} w={870} h={268} color={RED} start={0} dim={[[L2, INF]]}>
        <Chip x={22} y={14} start={0} color={RED} size={50}>A  36</Chip>
        <Label x={24} y={100} w={820} start={w(0, 'counts')} size={48}>36 = the ODD-area rectangles</Label>
        <Chip x={22} y={165} start={w(0, 'wrong')} color={RED} soft size={48}>reread: we want EVEN</Chip>
      </Box>
      {/* B */}
      <Box x={990} y={150} w={870} h={515} color={RED} start={w(1, 'fifty')} dim={[[L4, INF]]}>
        <Chip x={22} y={14} start={w(1, 'fifty')} color={RED} size={50}>B  50</Chip>
        <EqSplit x={24} y={96} size={60} parts={[[T`100 \div 2 =`, w(1, 'half')], [T`50`, w(1, 'half', 0, 8)]]} />
        <Label x={24} y={178} start={w(1, 'half')} size={48} color={C.muted}>half even, half odd?</Label>
        {[0, 1, 2, 3].map((k) => {
          const isOdd = k === 3;
          return <Cell key={k} x={24 + (k % 2) * 140} y={256 + Math.floor(k / 2) * 106} color={isOdd ? ORG : BLU} start={isOdd ? odd : evenS + k * 8}>{isOdd ? 'odd' : 'even'}</Cell>;
        })}
        <Label x={320} y={362} w={520} start={odd} size={48}>odd needs both sides odd</Label>
        <Label x={320} y={246} w={520} start={evenS} size={48}>even needs just one even side</Label>
        <Strike x={14} y={132} w={520} start={w(2, 'wins')} />
      </Box>
      {/* C */}
      <Box x={60} y={432} w={870} h={200} color={RED} start={w(3, 'sixty')} dim={[[L3, w(3, 'seventy')], [L2, L3]]}>
        <Chip x={22} y={12} start={w(3, 'sixty')} color={RED} size={50}>C  60</Chip>
        <EqSplit x={24} y={92} size={56} parts={[[T`100 - 60 =`, w(3, 'sixty')]]} />
        <Chip x={420} y={90} start={w(3, 'forty')} color={RED} soft size={48}>40 odd?</Chip>
        <Strike x={406} y={134} w={250} start={w(4, 'neither')} />
      </Box>
      {/* E */}
      <Box x={60} y={648} w={870} h={200} color={RED} start={w(3, 'seventy')}>
        <Chip x={22} y={12} start={w(3, 'seventy')} color={RED} size={50}>E  70</Chip>
        <EqSplit x={24} y={92} size={56} parts={[[T`100 - 70 =`, w(3, 'seventy')]]} />
        <Chip x={420} y={90} start={w(3, 'thirty')} color={RED} soft size={48}>30 odd?</Chip>
        <Strike x={406} y={134} w={250} start={w(4, 'neither', 0, 8)} />
      </Box>
      <EqSplit x={1000} y={705} size={64} parts={[[T`\text{odd} = 6 \times 6 =`, w(4, 'six')], [T`36`, w(4, 'thirty-six')]]} lastColor={OK} />
    </>
  );
};
const Cell: React.FC<{ x: number; y: number; color: string; start: number; children: React.ReactNode }> = ({ x, y, color, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 130, height: 96, boxSizing: 'border-box', borderRadius: 18, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number; mark?: number }> = ({ x, y, w, sz, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      5 by 5 grid: how many rectangles with sides on the grid lines have {mk(mark, 'an even area')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Grid x={140} y={300} c={100} n={5} start={wf(scene, 0, 'grow')} draw={34} />
    <Win from={wf(scene, 0, 'five')} to={INF}><VarCard x={800} y={320} w={1060} sz={54} mark={wf(scene, 1, 'even')} /></Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard x={60} y={270} w={1240} sz={50} />
    <Grid x={100} y={500} c={64} n={5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const nt = [w(0, 'zero'), w(0, 'zero', 0, 6), w(0, 'to', 0, -4), w(0, 'to', 0, 4), w(0, 'to', 0, 12), w(0, 'five')];
  const ev = w(0, 'even'), od = w(0, 'odd');
  const nums: NM[] = nt.map((s, i) => ({ i, start: s, cols: [[i % 2 === 0 ? ev : od, i % 2 === 0 ? BLU : ORG]] as [number, string][] }));
  const vl: VL[] = [0, 1, 2, 3, 4, 5].map((i) => ({ i, cols: [[i % 2 === 0 ? ev : od, i % 2 === 0 ? BLU : ORG]] as [number, string][] }));
  return (
    <>
      <Grid x={200} y={200} c={100} n={5} vl={vl} nums={nums} />
      <Chip x={900} y={185} start={w(0, 'six')} color={VIO} soft size={50}>6 lines</Chip>
      <Chip x={1190} y={185} start={w(0, 'three')} color={BLU} size={50}>3 even</Chip>
      <Chip x={1470} y={185} start={w(0, 'three', 0, 0, 1)} color={ORG} size={50}>3 odd</Chip>
      <EqSplit x={900} y={290} size={60} parts={[[T`3 \times 3 =`, w(1, 'three')], [T`9`, w(1, 'nine')], [W('odd widths'), w(1, 'odd')]]} />
      <EqSplit x={900} y={372} size={60} parts={[[T`9`, w(1, 'nine', 0, 0, 1)], [W('odd heights'), w(1, 'odd', 0, 0, 1)]]} />
      <EqSplit x={900} y={454} size={60} parts={[[T`9 \times 9 =`, w(1, 'nine', 0, 0, 2)], [T`81`, w(1, 'eighty-one')], [W('odd rectangles'), w(1, 'rectangles')]]} />
      <EqSplit x={900} y={548} size={60} parts={[
        [T`1 +`, w(2, 'one', 0, 0, 1)], [T`2 +`, w(2, 'two')], [T`3 +`, w(2, 'three')], [T`4 +`, w(2, 'four')], [T`5 =`, w(2, 'five', 0, 0, 1)], [T`15`, w(2, 'fifteen')],
      ]} />
      <EqSplit x={900} y={630} size={60} parts={[[T`15 \times 15 =`, w(2, 'fifteen', 0, 0, 1)], [T`225`, w(2, 'twenty-five')]]} />
      <EqSplit x={900} y={730} size={64} parts={[[T`225 - 81 =`, w(3, 'two')], [T`144`, end - 18]]} lastColor={OK} />
      <VBadge x={1700} y={600} start={end - 18} />
      <Label x={1700} y={725} w={300} center start={end - 12} size={48} color={OK}>even-area rectangles</Label>
      <Confetti x={1700} y={600} start={end - 18} seed={7} />
      <Chime start={end} />
    </>
  );
};
const VBadge: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>144</div>;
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

// YouTube thumbnail (`<slug>-thumb`): the 4×4 grid with two traced rectangles and "?" tags. No numbers, no answer.
export const Thumb: React.FC = () => {
  const c = 118, L = 4 * c;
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
    <ThumbFrame chip="AMC 8 Practice" lines={['Divisible', <span key="u" style={{ color: RED }}>by 2?</span>]}>
      <svg width={L + 40} height={L + 40} viewBox={`-20 -20 ${L + 40} ${L + 40}`} style={{ overflow: 'visible' }}>
        <rect width={L} height={L} fill="#fff" rx={6} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} stroke={INK} strokeWidth={6} strokeLinecap="round">
            <line x1={0} y1={i * c} x2={L} y2={i * c} />
            <line x1={i * c} y1={0} x2={i * c} y2={L} />
          </g>
        ))}
        {rect(1, 0, 3, 3, VIO)}
        {rect(3, 1, 4, 4, AMB)}
        {tag(2 * c, 1.5 * c, VIO)}
        {tag(3.5 * c, 2.5 * c, AMB)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
