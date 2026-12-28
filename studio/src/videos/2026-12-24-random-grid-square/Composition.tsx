import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-random-grid-square';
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A fraction whose top and bottom each fade in when spoken. */
const Fr: React.FC<{ n: string; d: string; tn?: number; td?: number; size?: number; color?: string }> = ({ n, d, tn = -99, td = tn, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', margin: '0 12px', lineHeight: 1.1, color }}>
      <span style={{ opacity: ease(f, tn, 8) }}><Tex tex={n} size={size} /></span>
      <span style={{ alignSelf: 'stretch', height: 5, borderRadius: 3, margin: '4px -8px', background: color, opacity: ease(f, tn, 8) }} />
      <span style={{ opacity: ease(f, td, 8) }}><Tex tex={d} size={size} /></span>
    </span>
  );
};
const Panel: React.FC<{ x: number; y: number; w: number; h: number; color: string }> = ({ x, y, w, h, color }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);

// ---------- the grid ----------
type R = { c0: number; r0: number; c1: number; r1: number; color: string; start: number; end?: number; draw?: number; dash?: boolean };
type VL = { i: number; color: string; start: number; end?: number };

/** cols × rows grid of unit squares at (x, y), cell c px, with upright-line highlights and outlined rectangles. Children are SVG, in grid px. */
const Grid: React.FC<{ x: number; y: number; c?: number; cols?: number; rows?: number; rects?: R[]; vl?: VL[]; children?: React.ReactNode }> = ({
  x, y, c = 90, cols = 6, rows = 6, rects = [], vl = [], children,
}) => {
  const f = useCurrentFrame();
  const L = cols * c, H = rows * c;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={L} height={H}>
      <rect width={L} height={H} fill="#fff" />
      <g stroke={INK} strokeWidth={4} strokeLinecap="round">
        {range(rows + 1).map((i) => <line key={`h${i}`} x1={0} y1={i * c} x2={L} y2={i * c} />)}
        {range(cols + 1).map((i) => <line key={`v${i}`} x1={i * c} y1={0} x2={i * c} y2={H} />)}
      </g>
      {vl.map((v, k) => f >= v.start && f < (v.end ?? INF) && (
        <line key={k} x1={v.i * c} y1={-6} x2={v.i * c} y2={H + 6} stroke={v.color} strokeWidth={11} strokeLinecap="round" opacity={ease(f, v.start, 8) * (1 - ease(f, (v.end ?? INF) - 6, 6))} />
      ))}
      {rects.map((r, k) => f >= r.start && f < (r.end ?? INF) && (
        <g key={k} opacity={1 - ease(f, (r.end ?? INF) - 6, 6)}>
          <rect x={r.c0 * c} y={r.r0 * c} width={(r.c1 - r.c0) * c} height={(r.r1 - r.r0) * c} fill={r.color} opacity={0.18 * ease(f, r.start, 10)} />
          <rect x={r.c0 * c} y={r.r0 * c} width={(r.c1 - r.c0) * c} height={(r.r1 - r.r0) * c} fill="none" stroke={r.color} strokeWidth={10} strokeLinejoin="round"
            {...(r.dash ? { strokeDasharray: '22 18', opacity: ease(f, r.start, 10) } : { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - ease(f, r.start, r.draw ?? 16) })} />
        </g>
      ))}
      {children}
    </svg>
  );
};

/** A bracket from line a to line b along the top edge (or the left edge), in grid px. */
const Brk: React.FC<{ c: number; a: number; b: number; start: number; end?: number; color?: string; left?: boolean }> = ({ c, a, b, start, end = INF, color = BLU, left = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = a * c + 6, q = b * c - 6;
  return <path d={left ? `M-8,${p} L-34,${p} L-34,${q} L-8,${q}` : `M${p},-8 L${p},-34 L${q},-34 L${q},-8`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 6) * (1 - ease(f, end - 4, 4))} />;
};
/** A bracket of w cells that hops through its k spots, one every `step` frames, and stays on the last until `end`. */
const HopBr: React.FC<{ c: number; w: number; k: number; t0: number; end: number; step: number }> = ({ c, w, k, t0, end, step }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const i = Math.min(k - 1, Math.floor((f - t0) / step));
  return <Brk c={c} a={i} b={i + w} start={t0} end={end} />;
};

/** One k × k square walks its spots across the top (from `ta`), then down the left side (from `td`); a dot marks the centre of every spot. All spots get their dot at `tf`. */
const Spots: React.FC<{ c: number; k: number; cols?: number; rows?: number; t0: number; ta?: number; td?: number; tf: number; end?: number; step?: number }> = ({
  c, k, cols = 6, rows = 6, t0, ta = INF, td = INF, tf, end = INF, step = 6,
}) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const nx = cols - k + 1, ny = rows - k + 1;
  const i = f < ta ? -1 : Math.min(nx - 1, Math.floor((f - ta) / step));
  const j = f < td ? -1 : Math.min(ny - 1, Math.floor((f - td) / step));
  const [px, py] = f >= tf ? [0, 0] : j >= 0 ? [0, j] : [Math.max(0, i), 0];
  return (
    <g opacity={ease(f, t0, 6) * (1 - ease(f, end - 5, 5))}>
      <rect x={px * c} y={py * c} width={k * c} height={k * c} fill={AMB} fillOpacity={0.2} stroke={AMB} strokeWidth={10} strokeLinejoin="round" />
      {range(ny).flatMap((r) => range(nx).map((q) => {
        const on = (r === 0 && q <= i) || (q === 0 && r <= j) || f >= tf + r + q;
        return on && <circle key={`${r}-${q}`} cx={(q + k / 2) * c} cy={(r + k / 2) * c} r={c * 0.15} fill={AMB} stroke="#fff" strokeWidth={3} />;
      }))}
    </g>
  );
};
const Tag: React.FC<{ cx: number; cy: number; color: string; start?: number; r?: number }> = ({ cx, cy, color, start = -99, r = 40 }) => {
  const f = useCurrentFrame();
  return f < start ? null : (
    <g transform={`translate(${cx} ${cy}) scale(${start < 0 ? 1 : pop(f, start)})`}>
      <circle r={r} fill="#fff" stroke={color} strokeWidth={7} />
      <text y={r * 0.56} fontSize={r * 1.6} fontWeight={900} textAnchor="middle" fill={color}>?</text>
    </g>
  );
};

// ---------- question card and choice chips ----------
const CHOICES: [string, string][] = [['4', '49'], ['1', '6'], ['13', '63'], ['11', '45'], ['91', '225']];
const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.4 };
const QCard: React.FC<{ m1?: number; m2?: number; w?: number; sz?: number }> = ({ m1 = INF, m2 = INF, w = 1800, sz = 50 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, t: string) => (f < on ? t : <Mark on={on}>{t}</Mark>);
  return (
  <div style={{ ...card, left: 60, top: 125, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
    A 6 by 6 grid of small squares is drawn. One rectangle with sides on the grid lines is picked at random, with {mk(m1, 'every such rectangle equally likely')}. What is the probability that {mk(m2, 'it is a square')}?
  </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; tight?: boolean; sweep?: number; greenAt?: number }> = ({ x, y, w = 1300, tight = false, sweep = INF, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map(([n, d], i) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - sweep - i * 6) / 22)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: tight ? 6 : 24, background: green ? OK : C.card, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: tight ? '8px 14px' : '8px 30px', fontSize: 52, fontWeight: 800, color: green ? '#fff' : C.muted, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * p) * (green ? Math.min(1.1, pop(f, greenAt)) : 1)})` }}>
            {'ABCDE'[i]}<Fr n={n} d={d} size={48} color={green ? '#fff' : C.ink} />{green ? '✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const SMALL = { x: 90, y: 400, c: 70 };

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'rectangle'), b = wf(scene, 0, 'this');
  return (
    <>
      <Grid x={240} y={140} c={112} rects={[
        { c0: 0, r0: 1, c1: 3, r1: 3, color: VIO, start: a, draw: 22 },
        { c0: 4, r0: 3, c1: 6, r1: 5, color: AMB, start: b, draw: 22 },
      ]}>
        <Tag cx={1.5 * 112} cy={2 * 112} color={VIO} start={a + 18} />
        <Tag cx={5 * 112} cy={4 * 112} color={AMB} start={b + 18} />
      </Grid>
      <Label x={1060} y={350} w={780} size={88} weight={900} start={wf(scene, 0, 'how')}>How often is it a square?</Label>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 24);
  const g = wf(scene, 1, 'grid');
  return (
    <>
      <Grid x={240 + (SMALL.x - 240) * k} y={140 + (SMALL.y - 140) * k} c={112 + (SMALL.c - 112) * k} rects={[{ c0: 0, r0: 0, c1: 6, r1: 6, color: VIO, start: g, end: g + 50 }]} />
      <QCard m1={wf(scene, 2, 'each one')} m2={wf(scene, 3, 'square')} />
      <ChoiceRow x={600} y={430} sweep={wf(scene, 3, 'here')} />
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const any = wf(scene, 0, 'any'), one = wf(scene, 0, 'one'), to = wf(scene, 0, 'to'), whole = wf(scene, 0, 'whole'), sq = wf(scene, 0, 'squares'), L1 = at(scene, 1);
  return (
    <>
      <Grid {...SMALL} rects={[
        { c0: 1, r0: 1, c1: 2, r1: 2, color: AMB, start: one, end: to + 6, draw: 10 },
        { c0: 1, r0: 2, c1: 5, r1: 4, color: VIO, start: any, end: one, draw: 14 },
        { c0: 2, r0: 1, c1: 5, r1: 4, color: AMB, start: to + 6, end: whole, draw: 8 },
        { c0: 0, r0: 0, c1: 6, r1: 6, color: AMB, start: whole, end: sq, draw: 14 },
        { c0: 2, r0: 1, c1: 5, r1: 4, color: AMB, start: sq, end: L1, draw: 14 },
      ]} />
      <QCard />
      <ChoiceRow x={600} y={430} />
      <Chip x={600} y={680} start={sq} end={L1} color={AMB} soft size={52}>a square is a rectangle too</Chip>
      <EqSplit x={600} y={650} parts={[
        [W('We want'), L1], [<Fr key="f" n={T`\text{squares}`} d={T`\text{all rectangles}`} tn={wf(scene, 1, 'fraction')} />, wf(scene, 1, 'fraction')],
      ]} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Grid x={80} y={515} c={53} />
    <QCard w={1300} sz={48} />
    <ChoiceRow x={440} y={590} tight />
    <Countdown scene={scene} seconds={5} x={1650} y={500} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const GX = 180, GY = 250, GC = 90;
const Widths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const [L2, L3, L4, L5] = [2, 3, 4, 5].map((i) => at(scene, i));
  const step = w(2, 'step');
  const lab = [w(2, 'six'), w(2, 'five'), step, step + 12, step + 24, step + 36];
  const val = [w(2, 'one'), w(2, 'two'), step + 6, step + 18, step + 30, step + 42];
  const said = ['one', 'two', 'three', 'four', 'five', 'six'].map((p) => w(3, p));
  const sum = w(3, 'twenty-one');
  const ends = [...said.slice(1), L4];
  const seven = w(1, 'seven');
  const inL4 = f >= L4;
  return (
    <>
      <Grid x={GX} y={GY} c={GC}
        vl={[
          ...range(7).filter((i) => i !== 1 && i !== 4).map((i): VL => ({ i, color: AMB, start: seven + i * 3, end: L2 })),
          { i: 1, color: VIO, start: w(1, 'left'), end: L2 }, { i: 4, color: VIO, start: w(1, 'right'), end: L2 },
        ]}
        rects={[
          { c0: 1, r0: 2, c1: 4, r1: 4, color: VIO, start: w(0, "rectangle's"), end: L2 },
          { c0: 1, r0: 1, c1: 5, r1: 4, color: VIO, start: w(4, 'any'), draw: 20 },
        ]}>
        <Brk c={GC} a={1} b={4} start={w(0, 'width')} end={L2} />
        <Brk c={GC} a={0} b={6} start={lab[0]} end={lab[1]} />
        <HopBr c={GC} w={5} k={2} t0={lab[1]} end={step} step={22} />
        {said.map((t, k) => <HopBr key={k} c={GC} w={6 - k} k={k + 1} t0={t} end={ends[k]} step={Math.max(4, Math.floor(((said[k + 1] ?? sum + 24) - t) / (k + 1.3)))} />)}
        <Brk c={GC} a={1} b={5} start={w(4, 'any')} />
        <Brk c={GC} a={1} b={4} start={w(4, 'heights')} color={GRN} left />
      </Grid>
      <Label x={GX + 2.5 * GC} y={GY - 100} center start={w(0, 'width')} end={L2} color={BLU}>width</Label>
      <Chip x={900} y={400} start={seven} end={L2} color={VIO} soft size={56}>2 of the 7 lines</Chip>
      <Win from={L2} to={L5}>
        {range(6).map((k) => f >= said[k] && f < ends[k] && (
          <div key={`h${k}`} style={{ position: 'absolute', left: 880, top: 137 + k * 76, width: 480, height: 74, borderRadius: 16, background: 'rgba(60,131,246,0.14)' }} />
        ))}
        {range(6).map((k) => (
          <EqSplit key={k} x={900} y={138 + k * 76} size={58} lastColor={C.ink}
            parts={[[<span key="l" style={{ fontSize: 52, fontWeight: 800, color: inL4 ? GRN : BLU }}>{inL4 ? 'height' : 'width'} {6 - k}:</span>, lab[k]], [W(`${k + 1} ${k ? 'ways' : 'way'}`), val[k]]]} />
        ))}
        <EqSplit x={900} y={608} size={62} parts={[...range(6).map((k): Part => [k ? T`+\,${k + 1}` : '1', said[k]]), [T`= 21`, sum]]} />
        <Chip x={900} y={715} start={w(3, 'places')} color={BLU} soft size={50}>21 widths</Chip>
        <Chip x={1260} y={715} start={w(4, 'same way')} color={GRN} soft size={50}>21 heights</Chip>
      </Win>
      <EqSplit x={900} y={370} size={104} parts={[[T`21`, L5], [T`\times\;21`, w(5, 'times')], [T`= 441`, w(5, 'four')]]} />
      <Label x={900} y={530} start={w(5, 'rectangles')} size={72} weight={900} color={VIO}>rectangles in all</Label>
    </>
  );
};

const Squares: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const res = [w(0, 'thirty-six'), w(1, 'twenty-five'), w(2, 'sixteen'), w(2, 'nine'), w(2, 'four'), w(2, 'one', 0, 1)];
  const row = [w(0, 'one'), w(1, 'two'), w(2, 'loses'), res[3] - 14, res[4] - 14, res[5] - 14];
  const across = [w(0, 'six'), w(1, 'five'), w(2, 'one'), ...row.slice(3)];
  const down = [w(0, 'six', 0, 1), w(1, 'five', 0, 1), w(2, 'each', 0, 1), ...row.slice(3)];
  const show = [row[0], L1 + 4, L2 + 10, ...row.slice(3)];
  return (
    <>
      <Grid x={GX} y={GY - 20} c={GC}>
        {range(6).map((k) => <Spots key={k} c={GC} k={k + 1} t0={show[k]} end={k < 5 ? show[k + 1] : INF} ta={k < 2 ? across[k] : INF} td={k < 2 ? down[k] : INF} tf={res[k]} step={k === 0 ? 7 : 6} />)}
      </Grid>
      {range(6).map((k) => (
        <EqSplit key={k} x={900} y={150 + k * 88} size={60} lastColor={AMB} parts={[
          [W(`${k + 1} by ${k + 1}:`), row[k]], [T`${6 - k}`, across[k]], [T`\times\;${6 - k}`, down[k]], [T`= ${(6 - k) ** 2}`, res[k]],
        ]} />
      ))}
      <EqSplit x={900} y={705} size={60} parts={[[T`36 + 25 + 16 + 9 + 4 + 1`, w(3, 'all six')], [T`= 91`, w(3, 'ninety-one')]]} lastColor={AMB} />
      <Label x={900} y={790} start={w(3, 'squares')} size={56} weight={900} color={AMB}>91 squares</Label>
    </>
  );
};

/** squares / all rectangles = n/d, ÷ by on both, = rn/rd at `rev`. */
const AnswerRow: React.FC<{ n: string; d: string; by: number; rn: string; rd: string; t0: number; tn: number; td: number; tby: number; rev: number }> = ({ n, d, by, rn, rd, t0, tn, td, tby, rev }) => {
  const f = useCurrentFrame();
  const Y = 380, X1 = 1110, X2 = 1600;
  const slot = (x: number, node: React.ReactNode) => <div style={{ position: 'absolute', left: x, top: Y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap' }}>{node}</div>;
  const p = ease(f, tby, 18);
  return (
    <>
      <div style={{ opacity: ease(f, t0, 8) }}>{slot(520, <Fr n={T`\text{squares}`} d={T`\text{all rectangles}`} size={64} />)}</div>
      <div style={{ opacity: ease(f, tn, 8) }}>{slot(870, <Tex tex="=" size={90} />)}</div>
      {slot(X1, <Fr n={n} d={d} tn={tn} td={td} size={104} />)}
      <div style={{ opacity: ease(f, tby, 8) }}>{slot((X1 + X2) / 2, <Tex tex="=" size={90} />)}</div>
      {f >= tby && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M${X1 + 110},${Y + s * 95} Q${(X1 + X2) / 2},${Y + s * 185} ${X2 - 100},${Y + s * 95}`} pathLength={1} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />
              {p > 0.95 && <polygon points="0,0 -30,-13 -30,13" fill={VIO} transform={`translate(${X2 - 92} ${Y + s * 90}) rotate(${s * -27})`} />}
            </g>
          ))}
        </svg>
      )}
      <Label x={(X1 + X2) / 2} y={Y - 215} center start={tby} size={60} weight={900} color={VIO}>÷ {by}</Label>
      <Label x={(X1 + X2) / 2} y={Y + 150} center start={tby} size={60} weight={900} color={VIO}>÷ {by}</Label>
      {f < rev
        ? <div style={{ opacity: ease(f, tby, 8) }}>{slot(X2, <span style={{ fontSize: 130, fontWeight: 900, color: C.muted }}>?</span>)}</div>
        : slot(X2, <div style={{ transform: `scale(${pop(f, rev)})` }}><Fr n={rn} d={rd} size={116} color={OK} /></div>)}
      <Confetti x={X2} y={Y} start={rev} seed={4} />
    </>
  );
};
const Answer1: SceneComponent = ({ scene }) => (
  <>
    <AnswerRow n="91" d="441" by={7} rn="13" rd="63" t0={wf(scene, 0, 'probability')} tn={wf(scene, 0, 'ninety-one')} td={wf(scene, 0, 'four')} tby={wf(scene, 1, 'seven')} rev={at(scene, 2)} />
    <ChoiceRow x={400} y={640} w={1400} greenAt={wf(scene, 2, 'choice')} />
    <Chime start={lineEnd(scene, 2)} />
  </>
);

// ---------- solution 2 ----------
const S2 = { x: 160, y: 330, c: 80 };
/** An arc above the grid joining upright lines a and b. */
const Arc: React.FC<{ a: number; b: number; start: number; end?: number; color?: string; wd?: number; o?: number }> = ({ a, b, start, end = INF, color = BLU, wd = 8, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = a * S2.c, x2 = b * S2.c, H = 50 + 34 * Math.abs(b - a);
  return <path d={`M${x1},-78 Q${(x1 + x2) / 2},${-78 - H} ${x2},-78`} pathLength={1} fill="none" stroke={color} strokeWidth={wd} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 10)} opacity={o * (1 - ease(f, end - 6, 6))} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const [L1, L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const c = S2.c;
  const seven = w(1, 'seven'), pairs = w(2, 'pairs'), all = w(2, 'twenty-one');
  const tops: [string, number][] = [['36', w(6, 'thirty-six')], ['25', w(6, 'twenty-five')], ['16', w(6, 'sixteen')], ['9', w(6, 'nine')], ['4', w(6, 'four')], ['1', w(6, 'one')]];
  const last = w(6, 'ninety-one'), first = tops[0][1], E3 = w(3, 'width');
  // which gap (distance between lines) is lit when
  const lit: [number, number, number][] = [[1, w(3, 'six'), L5], [2, L5, first], ...tops.map(([, t], k): [number, number, number] => [k + 1, t, k < 5 ? tops[k + 1][1] : last + 20])];
  const sqs: [number, number, number][] = [[1, w(4, 'one'), L5], [2, w(5, 'two', 0, 1), first], ...lit.slice(2)];
  const prod = (y: number, i: number, lab: string, tl: number, n: string, wn: string, res: string, wr: string) => (
    <EqSplit x={900} y={y} end={first} size={56} parts={[
      [W(lab), tl], [<Fr key="a" n={n} d="21" tn={w(i, wn)} td={w(i, 'twenty-one')} />, w(i, wn)], [T`\times`, w(i, 'times')],
      [<Fr key="b" n={n} d="21" />, w(i, 'times')], [T`=`, w(i, wr)], [<Fr key="c" n={res} d="441" tn={w(i, wr)} td={w(i, 'four')} color={AMB} />, w(i, wr)],
    ]} />
  );
  return (
    <>
      <Grid x={S2.x} y={S2.y} c={c}
        vl={range(7).map((i): VL => ({ i, color: BLU, start: seven + i * 4, end: L3 }))}
        rects={[{ c0: 1, r0: 1, c1: 4, r1: 5, color: VIO, start: w(0, 'height'), end: L1 }, ...sqs.map(([k, a, b]): R => ({ c0: 0, r0: 0, c1: k, r1: k, color: AMB, start: a, end: b, draw: 10 }))]}>
        <Brk c={c} a={1} b={4} start={w(0, 'width')} end={L1} />
        <Brk c={c} a={1} b={5} left start={w(0, 'height')} end={L1} color={GRN} />
        {range(6).map((k) => <Arc key={k} a={0} b={k + 1} start={pairs + k * 4} end={all} />)}
        {range(7).flatMap((a) => range(a).map((b) => <Arc key={`${a}${b}`} a={b} b={a} start={all} color={C.muted} wd={4} o={0.45} />))}
        {lit.map(([k, a, b], n) => range(7 - k).map((i) => <Arc key={`l${n}-${i}`} a={i} b={i + k} start={a + i * 2} end={b} />))}
        {range(7).map((i) => f >= seven + i * 4 && (
          <g key={i} transform={`translate(${i * c} -44) scale(${pop(f, seven + i * 4)})`}>
            <circle r={33} fill={BLU} /><text y={17} fontSize={48} fontWeight={900} textAnchor="middle" fill="#fff">{i + 1}</text>
          </g>
        ))}
      </Grid>
      <Chip x={900} y={330} start={w(0, 'pick')} end={L1} color={BLU} size={56}>1. Pick the width</Chip>
      <Chip x={900} y={450} start={w(0, 'then')} end={L1} color={GRN} size={56}>2. Does the height match?</Chip>
      <Label x={900} y={170} start={w(1, 'how')} end={E3} size={60} weight={900}>How often is the width 1?</Label>
      <EqSplit x={900} y={290} end={E3} size={64} parts={[[T`7 \times 6`, w(2, 'seven')], [T`= 42`, w(2, 'forty-two')]]} />
      <Chip x={900} y={410} start={w(2, 'every')} end={E3} color={VIO} soft size={50}>1 and 3, 3 and 1: same pair</Chip>
      <EqSplit x={900} y={530} end={E3} size={64} parts={[[T`42 \div 2`, w(2, 'twice')], [T`= 21`, all], [W('pairs of lines'), w(2, 'pairs', 0, 1)]]} />
      <EqSplit x={900} y={165} end={first} size={56} parts={[[W('chance of width 1:'), w(3, 'width')], [<Fr key="a" n="6" d="21" tn={w(3, 'six', 0, 1)} td={w(3, 'twenty-one')} color={BLU} />, w(3, 'six', 0, 1)]]} />
      {prod(345, 4, '1 by 1:', w(4, 'one'), '6', 'six', '36', 'thirty-six')}
      {prod(525, 5, '2 by 2:', w(5, 'two', 0, 1), '5', 'five', '25', 'twenty-five')}
      <Win from={first}>
        <div style={{ position: 'absolute', left: 900, top: 180, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 14 }}>{tops.map(([t, s], k) => <span key={k} style={{ opacity: ease(f, s, 8) }}><Tex tex={k ? `+\\,${t}` : t} size={62} /></span>)}</div>
          <div style={{ alignSelf: 'stretch', height: 5, background: C.ink, margin: '6px 0', opacity: ease(f, tops[0][1], 8) }} />
          <span style={{ opacity: ease(f, tops[0][1], 8) }}><Tex tex="441" size={62} /></span>
        </div>
        <EqSplit x={900} y={390} size={64} parts={[[T`=`, last], [<Fr key="a" n="91" d="441" size={64} />, last], [T`=`, last + 16], [<Fr key="b" n="13" d="63" size={64} color={OK} />, last + 16], [<span key="c" style={{ fontSize: 64, fontWeight: 900, color: OK }}>✓</span>, last + 16]]} />
        <Chip x={900} y={600} start={w(7, 'when')} color={VIO} size={52}>When to use it</Chip>
        <Label x={900} y={700} w={960} start={w(7, 'when', 0, 1)} size={52}>Two random picks must match: take one value at a time</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ i: number }> = ({ i }) => (
  <>
    <Panel x={60} y={130} w={1800} h={710} color={RED} />
    <div style={{ position: 'absolute', left: 105, top: 165, display: 'flex', alignItems: 'center', gap: 28, background: RED, color: '#fff', borderRadius: 30, padding: '8px 36px', fontSize: 60, fontWeight: 900 }}>
      {'ABCDE'[i]}<Fr n={CHOICES[i][0]} d={CHOICES[i][1]} size={52} color="#fff" />
    </div>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const [L2, L4, L6] = [2, 4, 6].map((i) => at(scene, i));
  const big = w(1, 'bigger');
  const real = ease(f, w(3, 'width'), 24);
  return (
    <>
      <Win to={L2}>
        <TrapHead i={0} />
        <Chip x={105} y={400} start={w(0, 'only')} color={RED} soft size={52}>only 1 by 1?</Chip>
        <Strike x={105} y={446} w={360} start={w(1, 'but')} />
        <EqSplit x={115} y={570} size={62} parts={[[<Fr key="a" n="36" d="441" size={62} tn={w(1, 'thirty-six')} td={w(1, 'four')} />, w(1, 'thirty-six')], [T`=`, w(1, 'four', 14)], [<Fr key="b" n="4" d="49" size={62} color={RED} />, w(1, 'four', 14)]]} />
        {range(6).map((k) => {
          const s = k ? w(1, 'but', k * 3) : w(0, 'one');
          return f >= s && <div key={k} style={{ position: 'absolute', left: 640, top: 172 + k * 90, width: 470, opacity: ease(f, s, 8), borderRadius: 16, padding: '4px 24px', background: k ? 'rgba(239,67,67,0.10)' : 'rgba(245,159,10,0.18)', color: k ? RED : C.ink, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap' }}>{k + 1} by {k + 1}: {(6 - k) ** 2}</div>;
        })}
        <Chip x={640} y={730} start={w(1, 'but', 12)} color={RED} size={50}>forgot these five</Chip>
        <Grid x={1240} y={210} c={90}>
          <Spots c={90} k={1} t0={w(0, 'one')} tf={w(0, 'only')} end={big} />
          <Spots c={90} k={3} t0={big} tf={INF} />
        </Grid>
      </Win>
      <Win from={L2} to={L4}>
        <TrapHead i={1} />
        <Chip x={105} y={400} start={w(2, 'equally')} color={RED} soft size={52}>all equally likely?</Chip>
        <Strike x={105} y={446} w={510} start={w(3, 'but')} />
        <EqSplit x={115} y={570} size={62} parts={[[<Fr key="a" n={T`6 \text{ square sizes}`} d={T`6 \times 6 \text{ sizes}`} size={56} />, w(2, 'six', 0, 1)], [T`=`, w(2, 'likely', 8)], [<Fr key="b" n="1" d="6" size={62} color={RED} />, w(2, 'likely', 8)]]} />
        <Label x={1290} y={165} center start={w(2, 'if')} end={w(3, 'width')} size={52}>if every width had the same chance</Label>
        <Label x={1290} y={165} center start={w(3, 'width')} size={52}>places for each width</Label>
        {range(6).map((k) => {
          const h = 160 + ((6 - k) * 62 - 160) * real;
          const s = w(2, 'if', k * 4);
          const tv = k === 0 ? w(3, 'six') : k === 5 ? w(3, 'six', 0, 1) : w(3, 'places', k * 5);
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: 890 + k * 145, top: 725 - h, width: 115, height: h, borderRadius: 14, background: BLU, display: 'flex', justifyContent: 'center', fontSize: 50, lineHeight: '62px', fontWeight: 900, color: '#fff', opacity: ease(f, s, 8) }}><span style={{ opacity: ease(f, tv, 8) }}>{6 - k}</span></div>
              <div style={{ position: 'absolute', left: 890 + k * 145, top: 735, width: 115, textAlign: 'center', fontSize: 52, fontWeight: 800 }}>{k + 1}</div>
            </div>
          );
        })}
        <Label x={730} y={735} start={L2} size={50} color={BLU}>width</Label>
      </Win>
      <Win from={L4} to={L6}>
        <TrapHead i={3} />
        <Chip x={105} y={400} start={w(4, 'six')} color={RED} soft size={52}>6 lines each way?</Chip>
        <Strike x={105} y={446} w={500} start={w(4, 'instead')} />
        <Chip x={680} y={400} start={w(4, 'seven')} color={OK} size={52}>7 lines ✓</Chip>
        <EqSplit x={115} y={545} size={62} parts={[
          [<Fr key="a" n={T`55 \text{ squares}`} d={T`225 \text{ rectangles}`} size={60} tn={w(5, 'fifty-five')} td={w(5, 'two')} />, w(5, 'fifty-five')], [T`=`, w(5, 'rectangles')], [<Fr key="b" n="11" d="45" size={62} color={RED} />, w(5, 'rectangles')],
        ]} />
        <EqSplit x={115} y={748} size={50} parts={[[T`25 + 16 + 9 + 4 + 1 = 55`, w(5, 'fifty-five')]]} />
        <EqSplit x={840} y={748} size={50} parts={[[T`15 \times 15 = 225`, w(5, 'two')]]} />
        <Grid x={1240} y={210} c={100} cols={5} rows={5} vl={range(6).map((i): VL => ({ i, color: AMB, start: w(4, 'six') + i * 4 }))}>
          {range(6).map((j) => <HL key={j} y={j * 100} w={500} color={AMB} start={w(4, 'each') + j * 4} />)}
        </Grid>
        <Label x={1490} y={735} center start={w(5, 'five')} size={52}>only a 5 by 5 grid</Label>
      </Win>
      <Win from={L6}>
        <TrapHead i={4} />
        <Chip x={105} y={400} start={w(6, 'mixes')} color={RED} soft size={52}>two grids mixed up</Chip>
        <EqSplit x={115} y={570} size={62} parts={[[<Fr key="a" n={T`91 \text{ squares}`} d={T`225 \text{ rectangles}`} size={62} tn={w(7, 'squares')} td={w(7, 'rectangles')} />, w(7, 'squares')]]} />
        <Grid x={880} y={175} c={50} rects={[{ c0: 1, r0: 1, c1: 4, r1: 4, color: AMB, start: w(7, 'squares') }]} />
        <Label x={1230} y={225} w={600} start={w(7, 'six')} size={54}>91 squares from the 6 by 6 grid</Label>
        <Grid x={880} y={535} c={54} cols={5} rows={5} rects={[{ c0: 1, r0: 1, c1: 4, r1: 3, color: VIO, start: w(7, 'rectangles') }]} />
        <Label x={1230} y={580} w={600} start={w(7, 'five')} size={54}>225 rectangles from the 5 by 5 grid</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => (
  <div style={{ ...card, left: x, top: y, width: w, fontSize: sz }}>
    This grid is 5 squares across and 4 down. One rectangle is picked at random, each one equally likely. What is the chance it is a square?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'five'), d = wf(scene, 0, 'four');
  return (
    <>
      <Chip x={60} y={136} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Grid x={200} y={350} c={100} cols={5} rows={4}>
        <Brk c={100} a={0} b={5} start={a} /><Brk c={100} a={0} b={4} left start={d} color={GRN} />
      </Grid>
      <Label x={450} y={245} center start={a} size={56} color={BLU}>5</Label>
      <Label x={130} y={515} center start={d} size={56} color={GRN}>4</Label>
      <Win from={at(scene, 1)}><VarCard x={800} y={320} w={1060} sz={56} /></Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={136} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard x={60} y={235} w={1240} sz={50} />
    <Grid x={90} y={510} c={80} cols={5} rows={4} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L5 = at(scene, 5), ghost = w(4, 'five');
  const gone = at(scene, 4);
  // [size, line, label word n-th, across, down, result]
  const rows: [number, number, number, number, number][] = [
    [w(2, 'one'), w(2, 'five'), w(2, 'four'), w(2, 'twenty'), 20],
    [w(2, 'two'), w(2, 'four', 0, 1), w(2, 'three'), w(2, 'twelve'), 12],
    [w(3, 'three'), w(3, 'three', 0, 2), w(3, 'two'), w(3, 'six'), 6],
    [w(3, 'four'), w(3, 'two', 0, 1), w(3, 'one'), w(3, 'two', 0, 2), 2],
  ];
  const sum = (y: number, lab: string, tl: number, from: number, n: number, tot: string, tt: number, color: string) => (
    <EqSplit x={800} y={y} size={58} parts={[
      [<span key="l" style={{ fontSize: 52, fontWeight: 800, color }}>{lab}</span>, tl],
      ...['one', 'two', 'three', 'four', 'five'].slice(0, n).map((p, k): Part => [k ? T`+\,${k + 1}` : '1', w(0, p, 0, from)]), [T`= ${tot}`, tt],
    ]} />
  );
  return (
    <>
      <Win to={L5}>
        <Grid x={180} y={210} c={100} cols={5} rows={4} rects={[{ c0: 0, r0: 0, c1: 5, r1: 5, color: RED, start: ghost, dash: true }]}>
          <Brk c={100} a={0} b={5} start={0} end={w(0, 'heights')} />
          <Brk c={100} a={0} b={4} left start={w(0, 'heights')} end={at(scene, 1)} color={GRN} />
          {rows.map((r, k) => <Spots key={k} c={100} k={k + 1} cols={5} rows={4} t0={r[0]} ta={r[1]} td={r[2]} tf={r[3]} end={k < 3 ? rows[k + 1][0] : gone} step={6} />)}
        </Grid>
        <Chip x={430} y={735} center start={w(4, "won't")} color={RED} size={50}>5 by 5: too tall</Chip>
        {sum(140, 'Widths:', 0, 0, 5, '15', w(0, 'fifteen'), BLU)}
        {sum(225, 'Heights:', w(0, 'heights'), 1, 4, '10', w(0, 'ten'), GRN)}
        <EqSplit x={800} y={310} size={62} parts={[[T`15`, w(1, 'fifteen')], [T`\times\;10`, w(1, 'times')], [T`= 150`, w(1, 'one')], [W('rectangles'), w(1, 'rectangles')]]} />
        {rows.map((r, k) => (
          <EqSplit key={k} x={800} y={420 + k * 80} size={58} lastColor={AMB} parts={[[W(`${k + 1} by ${k + 1}:`), r[0]], [T`${5 - k}`, r[1]], [T`\times\;${4 - k}`, r[2]], [T`= ${r[4]}`, r[3]]]} />
        ))}
        <EqSplit x={800} y={752} size={60} parts={[[T`20 + 12 + 6 + 2`, w(4, 'so')], [T`= 40`, w(4, 'forty')], [W('squares'), w(4, 'squares')]]} />
      </Win>
      <Win from={L5}>
        <AnswerRow n="40" d="150" by={10} rn="4" rd="15" t0={L5} tn={L5} td={w(5, 'one')} tby={w(5, 'divide')} rev={at(scene, 6)} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, off = 0, nth = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1), sq = w(1, 'squares');
  return (
    <>
      <Win to={L1}>
        <div style={{ position: 'absolute', left: 960, top: 420, transform: 'translate(-50%,-50%)' }}>
          <Fr n={T`\text{count the squares}`} d={T`\text{count all rectangles}`} tn={w(0, 'count')} td={w(0, 'count', 0, 1)} size={100} />
        </div>
      </Win>
      <Win from={L1}>
        <Panel x={60} y={140} w={880} h={700} color={VIO} />
        <Label x={500} y={165} center start={L1} size={56} weight={900} color={VIO}>Rectangles: pairs of lines</Label>
        <Grid x={260} y={280} c={80} vl={[{ i: 1, color: VIO, start: w(1, 'pairs') }, { i: 5, color: VIO, start: w(1, 'pairs') }]} rects={[{ c0: 1, r0: 2, c1: 5, r1: 4, color: VIO, start: w(1, 'lines') }]}>
          {[2, 4].map((j) => <HL key={j} y={j * 80} start={w(1, 'pairs')} />)}
        </Grid>
      </Win>
      <Win from={sq}>
        <Panel x={980} y={140} w={880} h={700} color={AMB} />
        <Label x={1420} y={165} center start={sq} size={56} weight={900} color={AMB}>Squares: size by size</Label>
        <Grid x={1180} y={250} c={76}>
          <Spots c={76} k={1} t0={sq} tf={w(1, 'size')} end={w(1, 'losing')} />
          <Spots c={76} k={2} t0={w(1, 'losing')} tf={w(1, 'losing')} end={w(1, 'each')} />
          <Spots c={76} k={3} t0={w(1, 'each')} tf={w(1, 'each')} />
        </Grid>
        <EqSplit x={1420} y={735} center size={56} parts={[[T`6 \times 6,`, w(1, 'size')], [T`5 \times 5,`, w(1, 'losing')], [T`4 \times 4, \ldots`, w(1, 'each')]]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy square spotting!" />
    </>
  );
};
const HL: React.FC<{ y: number; start: number; w?: number; color?: string }> = ({ y, start, w = 480, color = VIO }) => (
  <line x1={-6} y1={y} x2={w + 6} y2={y} stroke={color} strokeWidth={11} strokeLinecap="round" opacity={ease(useCurrentFrame(), start, 8)} />
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-widths': Widths,
  'sol1-squares': Squares,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the 6 by 6 grid with one long rectangle and one square, each tagged "?". No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['All Sides', <span key="u" style={{ color: RED }}>Equal?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 600 }}>
      <Grid x={0} y={0} c={100} rects={[
        { c0: 0, r0: 0, c1: 4, r1: 2, color: VIO, start: -99 },
        { c0: 3, r0: 3, c1: 6, r1: 6, color: AMB, start: -99 },
      ]}>
        <Tag cx={200} cy={100} color={VIO} r={52} />
        <Tag cx={450} cy={450} color={AMB} r={52} />
      </Grid>
    </div>
  </ThumbFrame>
);
