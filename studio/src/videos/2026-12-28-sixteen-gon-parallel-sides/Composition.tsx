import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-sixteen-gon-parallel-sides';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet; // corner-mirror families (7 chords)
const GRN = C.primary; // midpoint-mirror families (8 chords)
const AMB = C.amber; // rectangles / double count
const RED = C.red; // traps
const OK = C.green;
const GREYL = '#b9c0d0';
const MIR = '#8d9ab3';
const BLU = C.blue;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; a missing phrase throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const mkW = (s: Scene) => (i: number, phrase: string, skip = 0, off = 0, nth = 0) => wf(s, i, phrase, skip, off, nth);

// ---------- geometry ----------
type Pt = [number, number];
type Gm = { n: number; s: number; ox: number; oy: number };
const R0 = 330;
const g16: Gm = { n: 16, s: 0.93, ox: 480, oy: 475 };
const g9: Gm = { n: 9, s: 0.93, ox: 480, oy: 475 };
const pa = (g: Gm, deg: number, r: number): Pt => [g.ox + g.s * r * Math.sin((deg * Math.PI) / 180), g.oy - g.s * r * Math.cos((deg * Math.PI) / 180)];
const pt = (g: Gm, k: number, extra = 0): Pt => pa(g, (k * 360) / g.n, R0 + extra / g.s);
const md = (n: number, k: number) => ((k % n) + n) % n;
/** corner-mirror family (mirror through corner m): chords m+j <-> m-j */
const cornerFam = (m: number, n: number): [number, number][] => range(n / 2 - 1).map((i) => [md(n, m + i + 1), md(n, m - i - 1)]);
/** midpoint-mirror family (mirror through the midpoint of side m, m+1): chords m-j <-> m+1+j */
const midFam = (m: number, n: number): [number, number][] => range(n / 2).map((j) => [md(n, m - j), md(n, m + 1 + j)]);
const cornerDeg = (m: number, n: number) => (m * 360) / n;
const midDeg = (m: number, n: number) => ((m + 0.5) * 360) / n;
const TR = [14, 2, 5, 11]; // example shape T: only k14-k2 || k5-k11
const T2 = [0, 1, 5, 10]; // a second choice, no parallel sides
const RC = [0, 3, 8, 11]; // example rectangle R (not a square)
const F7 = cornerFam(0, 16);
const F8 = midFam(0, 16);
const NINE_FAM: [number, number][] = [[1, 8], [2, 7], [3, 6], [4, 5]];
const vis = (f: number, s: number, e = INF, d = 8) => ease(f, s, d) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Base: React.FC<{ g: Gm }> = ({ g }) => {
  const ps = range(g.n).map((k) => pt(g, k));
  return (
    <g>
      <circle cx={g.ox} cy={g.oy} r={g.s * R0} fill="none" stroke={GREYL} strokeWidth={2} opacity={0.5} />
      <polygon points={ps.map((p) => p.join(',')).join(' ')} fill="none" stroke={GREYL} strokeWidth={3} />
      {ps.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={7} fill="#333" />)}
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number }> = ({
  a, b, start, dur = 14, end = INF, color, w = 5, dash, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};
type CP = { g: Gm; a: number; b: number; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number };
const Ch: React.FC<CP> = ({ g, a, b, ...r }) => <Seg a={pt(g, a)} b={pt(g, b)} {...r} />;

/** A family of chords drawn one after another. */
const Fam: React.FC<{ g: Gm; pairs: [number, number][]; start: number; step: number; end?: number; color: string; w?: number; op?: number; dur?: number }> = ({ g, pairs, start, step, end = INF, color, w = 6, op = 1, dur = 12 }) => (
  <g>{pairs.map(([a, b], i) => <Ch key={i} g={g} a={a} b={b} start={start + i * step} dur={dur} end={end} color={color} w={w} op={op} />)}</g>
);

const Fill: React.FC<{ g: Gm; ks: number[]; start: number; end?: number; color: string; op?: number; stroke?: number }> = ({ g, ks, start, end = INF, color, op = 0.3, stroke = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const v = vis(f, start, end, 12);
  return <polygon points={ks.map((k) => pt(g, k).join(',')).join(' ')} fill={color} fillOpacity={op * v} stroke={color} strokeOpacity={v} strokeWidth={stroke} strokeLinejoin="round" />;
};

const Hi: React.FC<{ g: Gm; ks: number[]; starts: number[]; end?: number; color: string; r?: number }> = ({ g, ks, starts, end = INF, color, r = 14 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {ks.map((k, i) => {
        if (f < starts[i] || f >= end) return null;
        const p = pt(g, k);
        return <circle key={k} cx={p[0]} cy={p[1]} r={r * Math.min(1.15, pop(f, starts[i]))} fill={color} stroke="#fff" strokeWidth={3} opacity={1 - ease(f, end - 7, 7)} />;
      })}
    </g>
  );
};

const Mir: React.FC<{ g: Gm; deg: number; start: number; end?: number; color?: string; w?: number; dur?: number; ext?: number }> = ({ g, deg, start, end = INF, color = MIR, w = 4, dur = 14, ext = 1.14 }) => {
  const a = pa(g, deg, ext * R0), b = pa(g, deg + 180, ext * R0);
  return <Seg a={a} b={b} start={start} dur={dur} end={end} color={color} w={w} dash="14 10" />;
};

const Chev: React.FC<{ a: Pt; b: Pt; n: number; start: number; end?: number; color: string }> = ({ a, b, n, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const nr: Pt = [-d[1], d[0]];
  return (
    <g opacity={vis(f, start, end)}>
      {range(n).map((i) => {
        const o = (i - (n - 1) / 2) * 26;
        const tip: Pt = [m[0] + d[0] * (o + 11), m[1] + d[1] * (o + 11)];
        const t1: Pt = [m[0] + d[0] * (o - 11) + nr[0] * 17, m[1] + d[1] * (o - 11) + nr[1] * 17];
        const t2: Pt = [m[0] + d[0] * (o - 11) - nr[0] * 17, m[1] + d[1] * (o - 11) - nr[1] * 17];
        return <polyline key={i} points={`${t1.join(',')} ${tip.join(',')} ${t2.join(',')}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** Arc along the circle from corner k1 clockwise to k2. `flip`: a ghost copy mirrored across the vertical axis. */
const Arc: React.FC<{ g: Gm; k1: number; k2: number; start: number; end?: number; color: string; w?: number; r?: number; dur?: number; flip?: [number, number] }> = ({
  g, k1, k2, start, end = INF, color, w = 14, r = 0, dur = 16, flip,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const rad = g.s * (R0 + r);
  const a = pt(g, k1, r), b = pt(g, k2, r);
  const large = md(g.n, k2 - k1) > g.n / 2 ? 1 : 0;
  const d = `M ${a[0]} ${a[1]} A ${rad} ${rad} 0 ${large} 1 ${b[0]} ${b[1]}`;
  const p = ease(f, start, dur);
  let ghost = null;
  if (flip && f >= flip[0]) {
    const t = ease(f, flip[0], flip[1]);
    const sx = Math.cos(Math.PI * t);
    ghost = (
      <g transform={`translate(${g.ox},0) scale(${sx},1) translate(${-g.ox},0)`}>
        <path d={d} fill="none" stroke={AMB} strokeWidth={w * 0.6} strokeLinecap="round" opacity={0.9} />
      </g>
    );
  }
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} opacity={ghost ? 0.5 : 1} />
      {ghost}
    </g>
  );
};

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const sz = Math.max(56, size);
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, sz * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={sz} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A point label at a figure corner, pushed `extra` px out from the circle. */
const PL: React.FC<{ g: Gm; k: number; extra?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ g, k, extra = 52, start, end = INF, color = C.ink, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pt(g, k, extra);
  return <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(-50%,-50%) scale(${Math.min(1.1, pop(f, start))})`, fontSize: size, fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7), fontStyle: 'italic' }}>{children}</div>;
};

/** Empty answer box that fills at `reveal`. */
const Box: React.FC<{ reveal: number; label: string }> = ({ reveal, label }) => {
  const f = useCurrentFrame();
  const on = f >= reveal;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 230, height: 96, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? OK : '#9aa3b5'}`, background: on ? 'rgba(33,196,93,0.16)' : '#fff', color: OK, fontSize: 70, fontWeight: 900, transform: `scale(${on ? Math.min(1.1, pop(f, reveal)) : 1})` }}>
      {on ? label : '\u00a0'}
    </span>
  );
};

// ---------- question card, choices ----------
const CH = ['336', '364', '392', '420', '448'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span style={{ padding: '0 4px' }}>{children}</span> : <Mark on={on}><span style={{ fontWeight: 800 }}>{children}</span></Mark>);
const cardStyle = (x: number, y: number, w: number, sz: number, f: number, start: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, start, 8),
});
/** The full question. `start` far in the past = already on screen (the intro hands it over to the question scene). */
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; m1?: number; m2?: number }> = ({ x, y, w, start = -50, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(x, y, w, 48, f, start)}>
      Four of the 16 corners of a regular 16-sided polygon are chosen. For how many of the {mk(m1, <Tex tex={T`\binom{16}{4}=1820`} size={56} />)} choices does the quadrilateral with these corners have {mk(m2, 'at least one pair of parallel sides')}?
    </div>
  );
};
const QShort: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(x, y, w, 48, f, 0)}>
      Four of the 16 corners of a regular 16-sided polygon are chosen. For how many of the 1820 choices does the quadrilateral have at least one pair of parallel sides?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(x, y, w, sz, f, 0)}>
      Four corners of a regular 9-gon are chosen. How many choices give at least one pair of parallel sides?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const t0 = W(0, 'join');
  const dotS = [t0, t0 + 11, t0 + 22, t0 + 33];
  const j0 = W(0, 'regular');
  const join = (i: number) => j0 + i * 5;
  const L1 = at(scene, 1);
  const swapA = L1 + 4; // second choice (no parallel sides), stepped dot to dot
  const swapB = W(1, 'parallel') - 2;
  const backT = W(1, 'parallel');
  return (
    <>
      <Svg>
        <Base g={g16} />
        <Hi g={g16} ks={TR} starts={dotS} end={swapA} color={GRN} />
        {TR.map((k, i) => <Ch key={i} g={g16} a={k} b={TR[(i + 1) % 4]} start={join(i)} dur={8} end={swapA} color={GRN} w={7} />)}
        <Hi g={g16} ks={T2} starts={T2.map(() => swapA)} end={swapB} color={BLU} />
        {T2.map((k, i) => <Ch key={i} g={g16} a={k} b={T2[(i + 1) % 4]} start={swapA} dur={1} end={swapB} color={BLU} w={7} />)}
        <Hi g={g16} ks={TR} starts={TR.map(() => backT)} color={GRN} />
        {TR.map((k, i) => <Ch key={i} g={g16} a={k} b={TR[(i + 1) % 4]} start={backT} dur={6} color={GRN} w={7} />)}
        <Fill g={g16} ks={TR} start={backT + 8} color={GRN} op={0.22} stroke={0.001} />
      </Svg>
      <Label x={480} y={340} size={170} weight={900} color={PUR} start={W(1, 'parallel sides', 1)} end={INF}>?</Label>
      <QCard x={900} y={100} w={980} start={backT} />
      <ChoiceRow x={900} y={650} size={48} start={backT + 6} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const W = mkW(scene);
  const pulses = [W(3, 'three'), W(3, 'b'), W(3, 'c'), W(4, 'd'), W(4, 'e')];
  return (
    <>
      <Svg>
        <Base g={g16} />
        <Fill g={g16} ks={TR} start={-30} color={GRN} op={0.22} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={g16} a={k} b={TR[(i + 1) % 4]} start={-30} dur={1} color={GRN} w={7} />)}
        <Hi g={g16} ks={TR} starts={TR.map(() => -30)} color={GRN} />
      </Svg>
      <QCard x={900} y={100} w={980} m1={W(1, 'thousand')} m2={W(2, 'at least')} />
      <ChoiceRow x={900} y={650} size={48} start={-50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = mkW(scene);
  const L1 = at(scene, 1);
  const cs = [W(0, 'four'), W(0, 'chosen'), W(0, 'corners'), W(0, 'in')];
  const sd = [W(0, 'order'), W(0, 'around'), W(0, 'circle'), W(0, 'circle', 0, 14)];
  const [pA, pB, pC, pD] = TR.map((k) => pt(g16, k));
  const opp = W(0, 'opposite');
  const sides = W(0, 'sides');
  const one = W(1, 'one pair', 0, 0, 1);
  const two = W(1, 'two pairs');
  const [ok1, ok2, ok3] = [W(1, 'so'), W(1, 'so', 0, 14), W(1, 'squares')];
  const icon = (x: number, kind: number, on: number, ok: number, label: string) => (
    <div style={{ position: 'absolute', left: x, top: 480, width: 270, opacity: ease(f, on, 10), textAlign: 'center' }}>
      <svg width={170} height={120} viewBox="0 0 170 120" style={{ display: 'block', margin: '0 auto' }}>
        {kind === 0 && <polygon points="40,12 130,12 160,108 10,108" fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={7} strokeLinejoin="round" />}
        {kind === 1 && <polygon points="10,18 160,18 160,102 10,102" fill={AMB} fillOpacity={0.3} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />}
        {kind === 2 && <polygon points="25,6 145,6 145,114 25,114" fill={PUR} fillOpacity={0.3} stroke={PUR} strokeWidth={7} strokeLinejoin="round" />}
      </svg>
      <div style={{ fontSize: 52, fontWeight: 800 }}>{label}</div>
      <div style={{ fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, ok, 8), transform: `scale(${f >= ok ? Math.min(1.15, pop(f, ok)) : 1})` }}>✓ counts</div>
    </div>
  );
  return (
    <>
      <Svg>
        <Base g={g16} />
        <Fill g={g16} ks={TR} start={sd[3] + 8} color={GRN} op={0.2} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={g16} a={k} b={TR[(i + 1) % 4]} start={sd[i]} dur={14} color={GRN} w={7} />)}
        <Hi g={g16} ks={TR} starts={cs} color={GRN} />
        <Seg a={pA} b={pB} start={opp} dur={10} color={AMB} w={11} />
        <Seg a={pD} b={pC} start={opp} dur={10} color={AMB} w={11} />
        <Seg a={pB} b={pC} start={sides} dur={10} color={BLU} w={11} />
        <Seg a={pD} b={pA} start={sides} dur={10} color={BLU} w={11} />
        <Chev a={pA} b={pB} n={1} start={one} color={AMB} />
        <Chev a={pD} b={pC} n={1} start={one} color={AMB} />
      </Svg>
      <Label x={1000} y={260} size={66} center={false} start={W(0, 'four')} end={L1}>pick 4 of the 16 corners</Label>
      <Label x={1000} y={380} size={56} center={false} color={GRN} start={W(0, 'join')} end={L1}>join them in order</Label>
      <Label x={1000} y={500} size={56} center={false} color={AMB} start={opp} end={L1}>look at opposite sides</Label>
      <Label x={1000} y={260} size={62} center={false} w={860} start={W(1, 'at least')}>at least 1 parallel pair</Label>
      {icon(980, 0, one, ok1, '1 pair')}
      {icon(1290, 1, two, ok2, '2 pairs')}
      {icon(1600, 2, ok3 - 30, ok3, 'square')}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 16, s: 0.4, ox: 330, oy: 700 };
  return (
    <>
      <QShort x={60} y={128} w={1240} />
      <ChoiceRow x={60} y={456} size={48} start={-50} />
      <Svg>
        <Base g={g} />
        <Fill g={g} ks={TR} start={0} color={GRN} op={0.3} stroke={4} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: families ----------
const Fam1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const [pTop, pBot] = [pt(g16, 2), pt(g16, 14)];
  const fs = W(3, 'flips');
  const flipT = ease(f, fs, W(3, 'other') - fs);
  const fp: Pt = [pTop[0] + (pBot[0] - pTop[0]) * flipT, pTop[1] - 55 * Math.sin(Math.PI * flipT)];
  const ctrl: Pt = [480, pTop[1] - 110];
  const fam4 = range(6).map((i) => L(4, 0.1 + i * 0.09));
  const e0 = W(5, 'eight');
  const cornerStarts = range(8).map((i) => e0 + i * 7);
  const m0 = W(6, 'midpoints');
  const midStarts = range(8).map((i) => m0 + i * 6);
  const nCorner = cornerStarts.filter((s) => f >= s).length;
  const nMid = midStarts.filter((s) => f >= s).length;
  const rest: [number, number][] = [[1, 15], [3, 13], [4, 12], [5, 11], [6, 10], [7, 9]];
  const glow = W(1, 'parallel');
  return (
    <>
      <Svg>
        <Base g={g16} />
        {/* L0: a chord, a side and a diagonal */}
        <Ch g={g16} a={2} b={9} start={W(0, 'join')} end={L(1)} color={BLU} w={8} />
        <Ch g={g16} a={0} b={1} start={W(0, 'side')} end={L(1)} color={AMB} w={12} />
        {/* L1: the shape is two parallel chords */}
        <Fill g={g16} ks={TR} start={L(1, 0.1)} end={L(2)} color={GRN} op={0.2} stroke={0.001} />
        <Ch g={g16} a={2} b={5} start={L(1, 0.1)} dur={4} end={W(1, 'parallel')} color={GREYL} w={4} />
        <Ch g={g16} a={11} b={14} start={L(1, 0.1)} dur={4} end={W(1, 'parallel')} color={GREYL} w={4} />
        {[[2, 5], [11, 14]].map(([a, b]) => <Ch key={a} g={g16} a={a} b={b} start={W(1, 'joined')} end={L(2)} color={GRN} w={6} />)}
        <Ch g={g16} a={14} b={2} start={glow} end={L(2)} color={GRN} w={12} />
        <Ch g={g16} a={5} b={11} start={glow + 8} end={L(2)} color={GRN} w={12} />
        {/* L3: mirror of k2-k14 */}
        <Mir g={g16} deg={0} start={W(3, 'mirror')} end={L(5)} color={MIR} />
        <Ch g={g16} a={2} b={14} start={W(3, 'chord')} end={L(5)} color={PUR} w={8} />
        {/* L4: the rest of the family */}
        {rest.map(([a, b], i) => <Ch key={i} g={g16} a={a} b={b} start={fam4[i]} end={L(5)} color={PUR} w={8} />)}
        {/* L5 and L6: the 16 mirrors */}
        {range(8).map((m) => <Mir key={m} g={g16} deg={cornerDeg(m, 16)} start={cornerStarts[m]} color={PUR} w={5} />)}
        {range(8).map((m) => <Mir key={`m${m}`} g={g16} deg={midDeg(m, 16)} start={midStarts[m]} color={GRN} w={5} />)}
        {f >= W(3, 'center') && f < L(5) && <circle cx={g16.ox} cy={g16.oy} r={11} fill={AMB} stroke="#fff" strokeWidth={3} />}
        {f >= fs - 20 && f < L(5) && (
          <>
            <path d={`M ${pTop[0]} ${pTop[1]} Q ${ctrl[0]} ${ctrl[1]} ${pBot[0]} ${pBot[1]}`} fill="none" stroke={AMB} strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" opacity={ease(f, fs - 20, 10)} />
            <circle cx={fp[0]} cy={fp[1]} r={15} fill={AMB} stroke="#fff" strokeWidth={3} />
          </>
        )}
      </Svg>
      <Label x={700} y={120} size={52} start={W(0, 'side')} end={L(1)} color={AMB}>side</Label>
      <Label x={520} y={270} size={52} start={W(0, 'diagonal')} end={L(1)} color={BLU}>diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={W(0, 'chord')} end={L(1)}>chord = side or diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={W(1, 'two')} end={L(2)} color={GRN}>2 parallel chords</Label>
      <Label x={1000} y={420} size={56} center={false} w={880} color={C.muted} start={W(1, 'joined')} end={L(2)}>joined at their ends</Label>
      <EqSplit x={1000} y={300} size={64} end={L(3)} parts={[[T`\dbinom{16}{2}`, W(2, 'chords')], [T`=\dfrac{16\times15}{2}`, W(2, 'sixteen')], [T`=120`, W(2, 'one hundred twenty')]]} lastColor={OK} />
      <Label x={1000} y={520} size={52} center={false} color={C.muted} start={W(2, 'over')} end={L(3)}>÷ 2: each chord has 2 ends</Label>
      <Label x={1000} y={280} size={64} center={false} w={880} start={W(3, 'mirror')} end={L(5)}>mirror line through the center</Label>
      <Label x={1000} y={520} size={64} center={false} w={880} color={PUR} start={W(4, 'one mirror')} end={L(5)}>1 mirror = 1 family</Label>
      <Label x={1000} y={250} size={64} center={false} start={W(5, 'sixteen mirror')} end={e0} weight={900}>16 mirror lines</Label>
      <Chip x={1000} y={320} start={e0} end={L(6)} color={PUR} size={64}>{`${Math.max(1, nCorner)} corner mirrors`}</Chip>
      <Chip x={1000} y={320} start={W(6, 'eight')} color={GRN} size={60}>{`${Math.max(1, Math.min(8, nMid))} midpoint mirrors`}</Chip>
      <Label x={1000} y={450} size={80} weight={900} center={false} start={W(6, 'opposite')}><Tex tex={T`8+8=16`} size={96} /></Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const p0 = W(0, 'pair up');
  const p1 = W(1, 'pair up');
  const s7 = W(0, 'seven');
  const s8 = W(1, 'eight');
  const mid = (k: number): Pt => pa(g16, (k + 0.5) * 22.5, R0 * Math.cos((11.25 * Math.PI) / 180));
  return (
    <>
      <Svg>
        <Base g={g16} />
        {/* L1: corner mirror k0-k8 */}
        <Mir g={g16} deg={0} start={W(0, 'mirror')} end={L(1)} color={MIR} />
        <Hi g={g16} ks={[0, 8]} starts={[W(0, 'corners'), W(0, 'corners')]} end={L(1)} color={AMB} />
        <Fam g={g16} pairs={F7} start={p0} step={6} end={L(1)} color={PUR} />
        {/* L2: midpoint mirror */}
        <Mir g={g16} deg={11.25} start={W(1, 'mirror')} end={L(2)} color={MIR} />
        {[0, 8].map((k) => {
          const p = mid(k);
          return f >= W(1, 'midpoints') && f < L(2) ? <circle key={k} cx={p[0]} cy={p[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} /> : null;
        })}
        <Fam g={g16} pairs={F8} start={p1} step={6} end={L(2)} color={GRN} />
        {/* L3: both kinds of family for the check */}
        <Fam g={g16} pairs={F7} start={W(2, 'eight')} step={2} end={L(3)} color={PUR} w={5} op={0.8} />
        <Fam g={g16} pairs={F8} start={W(2, 'plus')} step={2} end={L(3)} color={GRN} w={5} op={0.8} />
        {/* L4: two chords of F8 and the shape between */}
        <Fam g={g16} pairs={F8} start={L(3)} step={1} end={L(4)} color={GRN} w={3} op={0.35} dur={2} />
        <Fill g={g16} ks={[2, 5, 12, 15]} start={W(3, 'shape')} end={L(4)} color={GRN} op={0.3} />
        <Ch g={g16} a={15} b={2} start={W(3, 'two chords', 0, 8)} end={L(4)} color={GRN} w={12} />
        <Ch g={g16} a={12} b={5} start={W(3, 'two chords', 0, 16)} end={L(4)} color={GRN} w={12} />
        {/* L5: two chords of F7 = T */}
        <Fam g={g16} pairs={F7} start={L(4)} step={1} end={INF} color={PUR} w={3} op={0.35} dur={2} />
        <Fill g={g16} ks={TR} start={W(4, 'two of seven', 0, 8)} color={PUR} op={0.28} />
        <Ch g={g16} a={14} b={2} start={W(4, 'two of seven', 0, 8)} color={PUR} w={12} />
        <Ch g={g16} a={5} b={11} start={W(4, 'two of seven', 0, 16)} color={PUR} w={12} />
      </Svg>
      <EqSplit x={1000} y={250} size={64} end={L(1)} parts={[[T`16-2`, W(0, 'two')], [T`=14`, W(0, 'fourteen')]]} />
      <Chip x={1000} y={470} start={s7} end={L(3)} color={PUR} size={64}>7 chords</Chip>
      <Label x={1000} y={250} size={52} center={false} color={C.muted} start={W(1, 'all')} end={L(2)}>all 16 corners pair up</Label>
      <Chip x={1000} y={610} start={s8} end={L(3)} color={GRN} size={64}>8 chords</Chip>
      <EqSplit x={1000} y={230} size={56} end={L(3)} parts={[[T`8\times7`, W(2, 'eight')], [T`{}+8\times8`, W(2, 'plus')]]} />
      <EqSplit x={1000} y={330} size={56} end={L(3)} parts={[[T`=56+64`, W(2, 'make')], [T`=120`, W(2, 'one hundred twenty', 0, 18)], [T`\textcolor{#21c45d}{\checkmark}`, W(2, 'every')]]} />
      <EqSplit x={1000} y={200} size={62} color={GRN} end={L(5)} parts={[[T`\dbinom{8}{2}`, W(3, 'two of eight')], [T`=\dfrac{8\times7}{2}`, W(3, 'eight times')], [T`=28`, W(3, 'twenty eight')]]} />
      <EqSplit x={1000} y={420} size={62} color={PUR} end={L(5)} parts={[[T`\dbinom{7}{2}`, W(4, 'two of seven')], [T`=\dfrac{7\times6}{2}`, W(4, 'seven times')], [T`=21`, W(4, 'twenty one')]]} />
      <EqSplit x={1000} y={300} size={60} parts={[[T`8\times28`, W(5, 'eight times')], [T`{}+8\times21`, W(5, 'plus')]]} />
      <EqSplit x={1000} y={400} size={60} parts={[[T`=224+168`, W(5, 'is')]]} />
      <EqSplit x={1000} y={500} size={60} parts={[[T`=392`, W(5, 'three hundred ninety two', 0, 12)]]} lastColor={C.ink} />
    </>
  );
};

// ---------- solution 1: the double count ----------
const rectOf = (a: number, b: number) => [a, b, a + 8, b + 8];
const Rect1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const end6 = lineEnd(scene, 6);
  const [p0, p3, p8, p11] = RC.map((k) => pt(g16, k));
  const famA = midFam(1, 16);
  const famB = midFam(5, 16);
  const pairs: [number, number][] = [[0, 2], [1, 3], [2, 5], [4, 7]];
  const pairStart = (i: number) => W(4, 'any two') + 36 + i * 22;
  const [one, two] = [W(0, 'two pairs'), W(0, 'pairs')];
  const f1 = W(1, 'two families');
  const f2 = W(1, 'we counted') - 14;
  return (
    <>
      <Svg>
        <Base g={g16} />
        {/* L0: R with single and double ticks */}
        <Fill g={g16} ks={RC} start={W(0, 'rectangle')} end={L(2)} color={AMB} op={0.25} />
        <Chev a={p0} b={p3} n={1} start={one} end={L(2)} color={AMB} />
        <Chev a={p11} b={p8} n={1} start={one} end={L(2)} color={AMB} />
        <Chev a={p3} b={p8} n={2} start={two + 6} end={L(2)} color={AMB} />
        <Chev a={p0} b={p11} n={2} start={two + 6} end={L(2)} color={AMB} />
        {/* L1: R inside two families */}
        <Mir g={g16} deg={midDeg(1, 16)} start={f1} end={f2} />
        <Fam g={g16} pairs={famA} start={f1 + 2} step={1} end={f2} color={GRN} w={4} op={0.5} dur={2} />
        <Ch g={g16} a={0} b={3} start={f1 + 8} end={f2} color={AMB} w={12} />
        <Ch g={g16} a={8} b={11} start={f1 + 8} end={f2} color={AMB} w={12} />
        <Mir g={g16} deg={midDeg(5, 16)} start={f2} end={L(2)} />
        <Fam g={g16} pairs={famB} start={f2 + 2} step={1} end={L(2)} color={GRN} w={4} op={0.5} dur={2} />
        <Ch g={g16} a={3} b={8} start={f2 + 8} end={L(2)} color={AMB} w={12} />
        <Ch g={g16} a={0} b={11} start={f2 + 8} end={L(2)} color={AMB} w={12} />
        {/* L2: the centre and four radii */}
        <Fill g={g16} ks={RC} start={L(2, 0.02)} end={L(4)} color={AMB} op={0.18} />
        {RC.map((k, i) => <Seg key={k} a={[g16.ox, g16.oy]} b={pt(g16, k)} start={W(2, 'same distance') + i * 8} end={L(3)} color={AMB} w={6} dash="12 8" />)}
        <Fill g={g16} ks={RC} start={L(5)} color={AMB} op={0.25} />
        {/* L3: diagonals and all eight diameters */}
        <Ch g={g16} a={0} b={8} start={W(3, 'diagonals')} end={L(4)} color={AMB} w={12} />
        <Ch g={g16} a={3} b={11} start={W(3, 'diagonals', 0, 10)} end={L(4)} color={AMB} w={12} />
        {range(8).map((j) => <Ch key={j} g={g16} a={j} b={j + 8} start={W(3, 'eight', 0, j * 6)} end={L(5)} color={AMB} w={4} op={0.55} />)}
        {/* L4: pairs of diameters make rectangles */}
        {pairs.map(([a, b], i) => (
          <g key={i}>
            <Fill g={g16} ks={rectOf(a, b)} start={pairStart(i)} end={pairStart(i) + 24} color={AMB} op={0.3} stroke={5} />
          </g>
        ))}
        <circle cx={g16.ox} cy={g16.oy} r={12} fill={AMB} stroke="#fff" strokeWidth={3} opacity={vis(f, W(2, 'middle'), L(5))} />
      </Svg>
      <Label x={1000} y={280} size={62} center={false} w={880} start={W(0, 'rectangle')} end={L(1)} color={AMB}>a rectangle: 2 pairs of parallel sides</Label>
      <Chip x={1000} y={300} start={W(1, 'twice')} end={L(2)} color={RED} size={72}>counted twice!</Chip>
      <Label x={1000} y={300} size={60} center={false} w={880} start={W(2, 'so')} end={L(3)}>middle point = the circle's center</Label>
      <Label x={1000} y={470} size={60} center={false} color={AMB} start={W(2, 'distance')} end={L(3)}>4 equal radii</Label>
      <Label x={1000} y={300} size={60} center={false} w={880} start={W(3, 'diagonals')} end={L(4)}>both diagonals are diameters</Label>
      <Chip x={1000} y={450} start={W(3, 'eight')} end={L(4)} color={AMB} size={68}>8 diameters</Chip>
      <Label x={1000} y={300} size={54} center={false} color={C.muted} start={W(4, 'any two')} end={L(5)}>2 diameters = 1 rectangle</Label>
      <EqSplit x={1000} y={420} size={64} end={L(5)} parts={[[T`\dfrac{8\times7}{2}`, W(4, 'eight times')], [T`=28`, W(4, 'twenty eight')]]} />
      <EqSplit x={1000} y={250} size={96} parts={[[T`392-28=`, W(5, 'three hundred')], [<Box key="b" reveal={L(6, 0.12)} label="364" />, W(5, 'three hundred')]]} />
      <ChoiceRow x={850} y={650} size={48} start={W(5, 'minus')} greenAt={W(6, 'choice')} />
      <EqSplit x={1000} y={430} size={72} parts={[[T`\dfrac{364}{1820}`, W(7, 'thousand')], [T`=\dfrac{1}{5}`, W(7, 'five')]]} lastColor={OK} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: count the gaps ----------
const GAPC = [PUR, GRN, AMB, BLU];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const [pA, pB, pC, pD] = TR.map((k) => pt(g16, k));
  const gaps: [number, number, number][] = [[14, 2, 4], [2, 5, 3], [5, 11, 6], [11, 14, 3]];
  const [wa, wb, wc, wd] = sq(scene, 0, 'a b c d', 'label the corners');
  const tickS = W(0, 'steps');
  const tickE = L(1);
  // L8: A steps around the 16 dots, L9: relabel the start corner
  const a0 = W(8, 'sit');
  const a1 = W(8, 'points');
  const stepA = Math.min(15, Math.max(0, Math.floor(((f - a0) / (a1 - a0)) * 16)));
  const aK = md(16, 14 + stepA);
  const r0 = W(9, 'once');
  const r1 = W(9, 'a');
  const relab = Math.min(3, Math.max(0, Math.floor(((f - r0) / (r1 - r0)) * 4)));
  const inL8 = f >= a0 && f < L(9);
  const inL9 = f >= L(9) && f < L(10);
  const ghosts = range(stepA).map((i) => md(16, 14 + i));
  const l7h = W(6, 'gaps one');
  // table
  const hdr = W(4, 'if', 0, 6);
  const w4 = sq(scene, 4, 'one fourteen thirteen', 'both');
  const w5a = sq(scene, 5, 'two twelve eleven');
  const w5r = sq(scene, 5, 'nine seven five three one', 'then');
  const cell = (v: number, col: number): number => {
    if (v === 0) return [w4[0], w4[1], w4[2]][col];
    if (v === 1) return [w5a[0], w5a[1], w5a[2]][col];
    return w5r[v - 2];
  };
  const rowY = (v: number) => 275 + v * 64;
  const pats = range(7).map((i) => [i + 1, 7 - i, i + 1, 7 - i]);
  return (
    <>
      <Svg>
        <Base g={g16} />
        <Fill g={g16} ks={TR} start={wd + 6} color={GRN} op={0.18} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={g16} a={k} b={TR[(i + 1) % 4]} start={[wa, wb, wc, wd][i] + 4} dur={8} color={GRN} w={6} op={0.8} />)}
        {f >= tickS && f < tickE && range(16).map((k) => {
          const p1 = pa(g16, (k + 0.5) * 22.5, R0 + 12), p2 = pa(g16, (k + 0.5) * 22.5, R0 + 32);
          return <line key={k} x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={MIR} strokeWidth={5} strokeLinecap="round" opacity={ease(f, tickS + k * 2.4, 6) * (1 - ease(f, tickE - 7, 7))} />;
        })}
        {gaps.map(([a, b], i) => <Arc key={i} g={g16} k1={a} k2={b} start={W(1, 'gap') + i * 20} end={L(2)} color={GAPC[i]} w={12} r={26} />)}
        {/* L2: AB, CD and the mirror; arc BC flips onto DA */}
        <Mir g={g16} deg={0} start={W(2, 'mirror')} end={L(4)} />
        <Seg a={pA} b={pB} start={W(2, 'chords')} end={L(4)} color={AMB} w={12} />
        <Seg a={pD} b={pC} start={W(2, 'chords')} end={L(4)} color={AMB} w={12} />
        <Arc g={g16} k1={2} k2={5} start={W(2, 'equal')} end={L(4)} color={BLU} w={14} r={26} flip={[W(2, 'swaps'), 40]} />
        <Arc g={g16} k1={11} k2={14} start={W(2, 'equal')} end={L(4)} color={BLU} w={14} r={26} />
        {/* L8: A steps around */}
        {inL8 && f < L(9) && ghosts.map((k) => { const p = pt(g16, k); return <circle key={k} cx={p[0]} cy={p[1]} r={16} fill="none" stroke={PUR} strokeWidth={4} opacity={0.5} />; })}
        {inL8 && <circle cx={pt(g16, aK)[0]} cy={pt(g16, aK)[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
        {inL9 && <circle cx={pt(g16, TR[relab])[0]} cy={pt(g16, TR[relab])[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
      </Svg>
      {/* letters */}
      {['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={g16} k={TR[i]} extra={74} start={[wa, wb, wc, wd][i]} end={L(8)} color={C.ink} size={56}>{c}</PL>
      ))}
      {inL9 && ['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={g16} k={TR[(relab + i) % 4]} extra={74} start={L(9, 0.02)} end={L(10)} color={i === 0 ? PUR : C.ink} size={56}>{c}</PL>
      ))}
      {/* gap labels */}
      {gaps.map(([, , n], i) => (
        <Chip key={i} x={1020} y={340 + i * 104} start={W(1, 'gap') + i * 20} end={L(2)} color={GAPC[i]} size={52}>{`gap ${i + 1} = ${n}`}</Chip>
      ))}
      <EqSplit x={1020} y={230} size={64} end={L(2)} parts={[[T`4+3+6+3`, W(1, 'add up')], [T`=16`, W(1, 'sixteen')]]} />
      <Label x={1020} y={200} size={56} center={false} w={860} start={W(2, 'equal')} end={L(3)}>equal arcs between parallel chords</Label>
      {/* L3 */}
      <EqSplit x={950} y={200} size={56} parts={[[T`AB\parallel CD`, W(3, 'parallel')], [T`\iff \text{gap }2=\text{gap }4`, W(3, 'exactly')]]} end={L(4)} />
      {/* table L4-L6 */}
      <Win from={hdr} to={l7h}>
        <Label x={1030} y={205} size={48} center={false} color={C.muted} start={hdr}>gaps 2, 4</Label>
        <Label x={1310} y={205} size={48} center={false} color={C.muted} start={hdr}>gaps 1 + 3</Label>
        <Label x={1700} y={205} size={48} center={false} color={C.muted} start={hdr}>ways</Label>
        {range(7).map((v) => (
          <div key={v}>
            <EqSplit x={1133} center y={rowY(v)} size={56} parts={[[T`${v + 1}`, cell(v, 0)]]} />
            <EqSplit x={1428} center y={rowY(v)} size={56} parts={[[T`${14 - 2 * v}`, cell(v, v < 2 ? 1 : 0)]]} />
            <EqSplit x={1758} center y={rowY(v)} size={56} parts={[[T`${13 - 2 * v}`, cell(v, v < 2 ? 2 : 0)]]} lastColor={GRN} />
          </div>
        ))}
        <EqSplit x={1000} y={745} size={60} parts={[[T`13+11+9+\cdots+1=49`, W(6, 'forty nine')]]} lastColor={OK} />
      </Win>
      <Win from={l7h} to={L(7)}>
        <Chip x={1000} y={300} start={l7h} color={GRN} soft size={56}>gap 2 = gap 4: 49</Chip>
        <Chip x={1000} y={420} start={W(6, 'forty nine', 0, 0, 1)} color={PUR} soft size={56}>gap 1 = gap 3: 49</Chip>
      </Win>
      {/* L7: patterns */}
      <Win from={L(7)} to={L(8)}>
        <Label x={1000} y={165} size={48} center={false} color={C.muted} start={W(7, 'seven patterns')}>both pairs equal: gaps 1, 2, 3, 4</Label>
        {pats.map((q, i) => (
          <EqSplit key={i} x={1000} y={225 + i * 62} size={56} parts={[[q.join(',\\;\\;'), W(7, 'patterns') + i * 6]]} />
        ))}
        <EqSplit x={1000} y={680} size={68} parts={[[T`49+49`, W(7, 'so')], [T`{}-7`, W(7, 'seven', 0, 0, 1)], [T`=91`, W(7, 'ninety one')]]} lastColor={OK} />
      </Win>
      {/* L8-L10 */}
      <Chip x={1000} y={160} start={a0} end={L(9)} color={PUR} size={58}>{`A on corner ${stepA + 1}${f >= W(8, 'sixteen') ? ' of 16' : ''}`}</Chip>
      <EqSplit x={1000} y={300} size={72} parts={[[T`16\times91`, W(8, 'sixteen times')], [T`=1456`, W(8, 'ninety one', 0, 24)]]} end={L(10)} />
      <Chip x={1000} y={160} start={r0} end={L(10)} color={PUR} soft size={56}>{`${relab + 1} of 4 start corners`}</Chip>
      <Label x={1000} y={430} size={56} center={false} start={W(9, 'four times')} end={L(10)} color={C.muted}>each shape counted 4 times</Label>
      <EqSplit x={1000} y={300} size={72} parts={[[T`\dfrac{1456}{4}`, W(10, 'over')], [T`=364`, W(10, 'three hundred sixty four')]]} lastColor={OK} end={L(11)} />
      <Chip x={1000} y={520} start={W(10, 'same')} end={L(11)} color={OK} size={56}>same answer ✓</Chip>
      <Win from={L(11)} to={INF}>
        <Card x={940} y={200} w={930} h={440} start={L(11)} color={PUR} />
        <Label x={1405} y={235} size={58} start={W(11, 'when')} color={PUR} weight={900}>when to pick this</Label>
        <Label x={1405} y={340} size={60} start={W(11, 'corners', 0, 0, 0)} w={820}>corners on a circle</Label>
        <Label x={1405} y={430} size={60} start={W(11, 'gaps')} color={GRN} weight={900}>↓</Label>
        <Label x={1405} y={510} size={60} start={W(11, 'gaps', 0, 14)} w={820} color={AMB}>gap patterns</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Head: React.FC<{ v: string; l: string; start: number; end: number }> = ({ v, l, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 990, top: 170, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap' }}>{l}  {v}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const labelAng = (j: number) => (j % 2 === 0 ? j * 11.25 : j * 11.25 + 180);
  const chip8 = W(2, 'eight chords');
  const noP = W(3, 'corners', 0, 0, 0);
  return (
    <>
      <Card x={950} y={140} w={930} h={640} start={0} />
      <Head l="C" v="392" start={0} end={L(1)} />
      <Head l="A" v="336" start={L(1)} end={L(2)} />
      <Head l="E" v="448" start={L(2)} end={L(4)} />
      <Head l="D" v="420" start={L(4)} end={INF} />
      <Svg>
        <Base g={g16} />
        {/* L0: R doubled */}
        <Fill g={g16} ks={RC} start={W(0, 'every')} end={L(1)} color={AMB} op={0.3} />
        {/* L1: R crossed out, then ticked */}
        <Fill g={g16} ks={RC} start={W(1, 'throws')} end={L(2)} color={AMB} op={0.3} />
        {/* L2: all 16 mirrors */}
        {range(8).map((m) => <Mir key={`c${m}`} g={g16} deg={cornerDeg(m, 16)} start={W(2, 'sixteen') + m * 3} end={L(3, 0.4)} color={PUR} w={4} dur={8} ext={1.04} />)}
        {range(8).map((m) => <Mir key={`m${m}`} g={g16} deg={midDeg(m, 16)} start={W(2, 'sixteen') + 2 + m * 3} end={L(3, 0.4)} color={GRN} w={4} dur={8} ext={1.04} />)}
        {/* L3: corner mirror k0-k8 */}
        <Mir g={g16} deg={0} start={W(3, 'mirror')} end={L(4)} color={MIR} />
        <Fam g={g16} pairs={F7} start={W(3, 'leaves')} step={5} end={L(4)} color={PUR} w={5} op={0.7} dur={8} />
        {[0, 8].map((k) => {
          const p = pt(g16, k);
          return <circle key={k} cx={p[0]} cy={p[1]} r={26} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, W(3, 'two corners') + 6, 8) * (1 - ease(f, L(4) - 7, 7))} />;
        })}
        {/* L4: D */}
        {f >= L(4) && <Fill g={g16} ks={RC} start={W(4, 'rectangles')} color={AMB} op={0.3} />}
      </Svg>
      {range(16).map((j) => {
        const p = pa(g16, labelAng(j), R0 + 46);
        return <Label key={j} x={p[0]} y={p[1] - 30} size={48} weight={900} color={j % 2 === 0 ? PUR : GRN} start={chip8 + j * 2} end={L(3, 0.4)}>8</Label>;
      })}
      {/* C */}
      <Chip x={990} y={540} start={W(0, 'every')} end={L(1)} color={AMB} size={56}>rectangles counted ×2</Chip>
      <EqSplit x={990} y={290} size={78} end={L(1)} parts={[[T`224+168=392`, W(0, 'three hundred ninety two')]]} />
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={W(0, 'forgets')} end={L(1)}>forgot the double count</Label>
      {/* A */}
      <EqSplit x={990} y={290} size={78} end={L(2)} parts={[[T`392-28-\textcolor{#ef4343}{28}=336`, W(1, 'three hundred thirty six')]]} />
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={W(1, 'throws')} end={W(1, 'but')}>rectangles taken away twice</Label>
      <Label x={480} y={380} size={150} weight={900} color={RED} start={W(1, 'completely')} end={W(1, 'but')}>✕</Label>
      <Label x={480} y={380} size={150} weight={900} color={OK} start={W(1, 'do count')} end={L(2)}>✓</Label>
      <Label x={990} y={430} size={54} center={false} color={OK} w={860} start={W(1, 'do count')} end={L(2)}>counts once</Label>
      {/* E */}
      <Label x={990} y={290} size={56} center={false} w={860} start={W(2, 'assumes')} end={L(3)} color={RED}>all 16 families have 8 chords?</Label>
      <EqSplit x={990} y={290} size={78} end={L(4)} parts={[[T`16\times28=448`, W(3, 'sixteen')]]} />
      <Label x={990} y={420} size={54} center={false} w={860} color={RED} start={W(3, 'fourteen')} end={L(4)}>corner mirror: only 14 corners</Label>
      <Chip x={990} y={540} start={W(3, 'seven chords')} end={W(4, 'same')} color={PUR} size={56}>7 chords, not 8</Chip>
      <Label x={650} y={106} size={48} color={RED} start={noP + 4} end={L(4)}>no partner</Label>
      {/* D */}
      <EqSplit x={990} y={290} size={78} parts={[[T`16\times28=448`, W(4, 'same')]]} />
      <EqSplit x={990} y={400} size={78} parts={[[T`448-28=420`, W(4, 'taken')]]} />
      <Label x={990} y={540} size={54} center={false} color={RED} w={860} start={W(4, 'same')}>same slip, then rectangles removed once</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <Svg>
      <Base g={g9} />
    </Svg>
    <Chip x={980} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={980} y={290} w={880} sz={52} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 9, s: 0.55, ox: 340, oy: 620 };
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard x={560} y={110} w={760} sz={48} />
      <Svg>
        <Base g={g} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  const end = lineEnd(scene, 4);
  const m0 = W(0, 'nine mirror');
  const mid0: Pt = pa(g9, 180, R0 * Math.cos((20 * Math.PI) / 180)); // midpoint of k4-k5
  const c0 = W(1, 'pair');
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Base g={g9} />
        {/* L0: 9 mirrors, each corner to the opposite side's midpoint */}
        {range(9).map((m) => <Mir key={m} g={g9} deg={cornerDeg(m, 9)} start={m0 + m * 4} end={L(1)} color={PUR} w={5} dur={10} />)}
        <Hi g={g9} ks={[0]} starts={[W(0, 'one corner')]} end={L(1)} color={AMB} />
        {f >= W(0, 'midpoint') && f < L(1) && <circle cx={mid0[0]} cy={mid0[1]} r={12} fill={AMB} stroke="#fff" strokeWidth={3} />}
        {/* L1: one family */}
        <Mir g={g9} deg={0} start={L(1)} end={L(3)} color={MIR} />
        <Hi g={g9} ks={[0]} starts={[L(1)]} end={L(3)} color={AMB} />
        <Fam g={g9} pairs={NINE_FAM} start={c0} step={7} end={L(3)} color={PUR} />
        <Fam g={g9} pairs={NINE_FAM} start={L(4)} step={3} color={PUR} />
        {/* L3: no diameters */}
        <Seg a={pt(g9, 0)} b={mid0} start={W(3, 'diameters')} dur={24} end={L(4)} color={AMB} w={8} />
        <circle cx={mid0[0]} cy={mid0[1]} r={26} fill="none" stroke={RED} strokeWidth={7} opacity={vis(f, W(3, 'no opposite'), L(4))} />
      </Svg>
      <Chip x={1000} y={200} start={m0} end={L(1)} color={PUR} size={62}>9 mirrors</Chip>
      <Label x={1000} y={330} size={56} center={false} w={860} color={C.muted} start={W(0, 'goes')} end={L(1)}>each through 1 corner and 1 side's midpoint</Label>
      <EqSplit x={1000} y={200} size={64} end={L(2)} parts={[[T`9-1`, W(1, 'leaves')], [T`=8`, W(1, 'eight')]]} />
      <Label x={1000} y={320} size={52} color={C.muted} center={false} w={860} start={W(1, 'pair')} end={L(2)}>8 corners pair up</Label>
      <Chip x={1000} y={440} start={W(1, 'four')} end={L(2)} color={PUR} size={60}>4 chords</Chip>
      <EqSplit x={1000} y={230} size={72} parts={[[T`\dbinom{4}{2}`, W(2, 'two')], [T`=6`, W(2, 'six')]]} end={L(3)} />
      <EqSplit x={1000} y={480} size={64} parts={[[T`9\times6`, W(2, 'nine families')], [T`=54\text{ pairs}`, W(2, 'fifty four')]]} end={L(3)} />
      <Label x={1000} y={250} size={56} center={false} w={860} start={W(3, 'they')} end={L(4)}>a rectangle needs 2 diameters</Label>
      <Label x={1000} y={380} size={56} center={false} w={860} color={RED} start={W(3, 'no opposite')} end={L(4)}>no corner at the other end</Label>
      <Chip x={1000} y={560} start={W(3, 'none')} color={AMB} size={56}>0 diameters, 0 rectangles</Chip>
      <EqSplit x={1000} y={300} size={110} parts={[[T`54-0=`, W(4, 'nothing')], [<Box key="b" reveal={W(4, 'fifty four')} label="54" />, W(4, 'nothing')]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = mkW(scene);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Svg>
          <Base g={g16} />
          <Fam g={g16} pairs={F7} start={8} step={6} color={PUR} w={6} op={0.8} dur={8} />
          <Fam g={g16} pairs={F8} start={52} step={6} color={GRN} w={6} op={0.8} dur={8} />
        </Svg>
        <Card x={940} y={260} w={930} h={340} start={4} color={PUR} />
        <Label x={1405} y={300} size={66} weight={900} start={W(0, 'families')} w={820}>parallel families</Label>
        <Label x={1405} y={400} size={66} weight={900} color={PUR} start={W(0, 'and')}>↓</Label>
        <Label x={1405} y={480} size={66} weight={900} start={W(0, 'count')} w={820} color={GRN}>count pairs</Label>
      </Win>
      <Win from={L(1)} to={L(2) + 400}>
        <Svg>
          <Base g={g16} />
          <Fill g={g16} ks={RC} start={L(1) + 6} color={AMB} op={0.3} />
        </Svg>
        <Card x={940} y={230} w={930} h={400} start={L(1) + 4} color={AMB} />
        <Label x={1405} y={270} size={62} weight={900} start={W(1, 'rectangle')} w={820} color={AMB}>a rectangle is in 2 families</Label>
        <Label x={1405} y={440} size={62} weight={900} start={W(1, 'take')} w={820}>subtract it once</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-families': Fam1,
  'sol1-count': Count1,
  'sol1-rect': Rect1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 16-gon, T filled green. No mirrors, no families, no numbers, no answer.
export const Thumb: React.FC = () => {
  const ps = range(16).map((k) => pt(g16, k));
  const pl = (ks: number[]) => ks.map((k) => ps[k].join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Count?</span>]}>
      <svg width={680} height={680} viewBox="120 100 720 720">
        <polygon points={pl(range(16))} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <polygon points={pl(TR)} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        {ps.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={14} fill={C.ink} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
