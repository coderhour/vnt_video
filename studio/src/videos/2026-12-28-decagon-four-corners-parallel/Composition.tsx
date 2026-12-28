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

export const SLUG = '2026-12-28-decagon-four-corners-parallel';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PUR = C.violet; // 4-chord (corner-mirror) families
const GRN = C.primary; // 5-chord (midpoint-mirror) families
const AMB = C.amber; // rectangles / double count
const RED = C.red; // traps
const OK = C.green;
const GREYL = '#b9c0d0';
const MIR = '#8d9ab3';
const BLU = C.blue;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((q): [string, number] => [q, f]));
const toks = (ph: string) => ph.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- geometry ----------
type Pt = [number, number];
type Gm = { n: number; s: number; ox: number; oy: number };
const R0 = 330;
const g10: Gm = { n: 10, s: 0.94, ox: 480, oy: 475 };
const g9: Gm = { n: 9, s: 0.94, ox: 480, oy: 475 };
const pa = (g: Gm, deg: number, r: number): Pt => [g.ox + g.s * r * Math.sin((deg * Math.PI) / 180), g.oy - g.s * r * Math.cos((deg * Math.PI) / 180)];
const pt = (g: Gm, k: number, extra = 0): Pt => pa(g, (k * 360) / g.n, R0 + extra / g.s);
const md = (n: number, k: number) => ((k % n) + n) % n;
/** corner-mirror family (mirror through corner m): chords m+j <-> m-j */
const cornerFam = (m: number, n: number): [number, number][] => range(n / 2 - 1).map((i) => [md(n, m + i + 1), md(n, m - i - 1)]);
/** midpoint-mirror family (mirror through the midpoint of side m, m+1): chords m-j <-> m+1+j */
const midFam = (m: number, n: number): [number, number][] => range(n / 2).map((j) => [md(n, m - j), md(n, m + 1 + j)]);
const cornerDeg = (m: number, n: number) => (m * 360) / n;
const midDeg = (m: number, n: number) => ((m + 0.5) * 360) / n;
const TR = [9, 1, 3, 7]; // example shape T: k9-k1 and k3-k7 are the only parallel pair
const RC = [0, 2, 5, 7]; // example rectangle R
const vis = (f: number, s: number, e = INF, d = 8) => ease(f, s, d) * (1 - ease(f, e - 7, 7));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Base: React.FC<{ g: Gm }> = ({ g }) => {
  const ps = range(g.n).map((k) => pt(g, k));
  return (
    <g>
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

const Mir: React.FC<{ g: Gm; deg: number; start: number; end?: number; color?: string; w?: number; dur?: number; r?: number }> = ({ g, deg, start, end = INF, color = MIR, w = 4, dur = 14, r = 1.14 }) => {
  const a = pa(g, deg, r * R0), b = pa(g, deg + 180, r * R0);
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
  const rad = g.s * R0 + r;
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
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size: size0 = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const size = Math.max(size0, 56);
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, textAlign: center ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 190, height: 96, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${on ? OK : '#9aa3b5'}`, background: on ? 'rgba(33,196,93,0.16)' : '#fff', color: OK, fontSize: 70, fontWeight: 900, transform: `scale(${on ? Math.min(1.1, pop(f, reveal)) : 1})` }}>
      {on ? label : ''}
    </span>
  );
};

// ---------- question card, choices ----------
const CH = ['50', '60', '70', '80', '100'];
const ANS = 2; // C = 70
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === ANS && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const cardStyle = (f: number, x: number, y: number, w: number, sz: number): React.CSSProperties => ({
  position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8),
});
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz)}>
      {mk(m1, 'Four of the 10 corners')} of a regular decagon are chosen as the corners of a quadrilateral. For how many of the {mk(m2, '210 possible choices')} does the quadrilateral have {mk(m3, 'at least one pair of parallel sides')}?
    </div>
  );
};
const QShort: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz)}>
      Four of the 10 corners of a regular decagon make a quadrilateral. How many of the 210 choices have at least one pair of parallel sides?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; sz: number }> = ({ x, y, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={cardStyle(f, x, y, w, sz)}>
      Four of the 9 corners of a regular nine-gon are chosen. How many choices give at least one pair of parallel sides?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cs = sq(scene, 0, 'pick any four corners');
  const jn = wf(scene, 0, 'join');
  const fade = L(1, 0.12);
  return (
    <>
      <Svg>
        <Base g={g10} />
        {TR.map((k, i) => <Ch key={i} g={g10} a={k} b={TR[(i + 1) % 4]} start={jn + i * 8} dur={12} color={GRN} w={8} />)}
        <Fill g={g10} ks={TR} start={jn + 34} end={fade} color={GRN} op={0.3} stroke={0.001} />
        <Hi g={g10} ks={TR} starts={cs} color={GRN} />
      </Svg>
      <Label x={480} y={320} size={170} weight={900} color={PUR} start={fade}>?</Label>
      <Label x={1400} y={300} size={88} weight={900} w={820} start={wf(scene, 1, 'how')}>How often are two sides parallel?</Label>
      <Chip x={1400} y={600} center soft start={wf(scene, 1, 'guess')} color={PUR} size={64}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const gQ: Gm = { n: 10, s: 0.72, ox: 420, oy: 520 };
const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 4, 'fifty sixty seventy eighty hundred');
  return (
    <>
      <Svg>
        <Base g={gQ} />
        <Fill g={gQ} ks={TR} start={0} color={GRN} op={0.3} stroke={4} />
      </Svg>
      <QCard x={800} y={100} w={1080} sz={48} m1={wf(scene, 1, 'four of the ten corners')} m2={wf(scene, 2, 'two hundred ten')} m3={wf(scene, 3, 'at least one pair')} />
      <ChoiceRow x={800} y={560} size={56} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const gA: Gm = { n: 10, s: 0.85, ox: 480, oy: 430 };
const gR: Gm = { n: 10, s: 0.36, ox: 1090, oy: 718 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const cs = [0.2, 0.36, 0.52, 0.68].map((t) => at(scene, 0, t));
  const sd = [0.4, 0.5, 0.6, 0.7].map((t) => at(scene, 0, t));
  const [pA, pB, pC, pD] = TR.map((k) => pt(gA, k));
  const [r0, r2, r5, r7] = RC.map((k) => pt(gR, k));
  const one = wf(scene, 1, 'at least one pair');
  const rect = wf(scene, 1, 'rectangles');
  return (
    <>
      <Svg>
        <Base g={gA} />
        <Fill g={gA} ks={TR} start={sd[3] + 6} color={GRN} op={0.22} stroke={0.001} />
        {TR.map((k, i) => <Ch key={i} g={gA} a={k} b={TR[(i + 1) % 4]} start={sd[i]} dur={14} color={GRN} w={7} />)}
        <Hi g={gA} ks={TR} starts={cs} color={GRN} />
        <Seg a={pA} b={pB} start={one} dur={10} color={AMB} w={11} />
        <Seg a={pD} b={pC} start={one} dur={10} color={AMB} w={11} />
        <Chev a={pA} b={pB} n={1} start={one + 10} color={AMB} />
        <Chev a={pD} b={pC} n={1} start={one + 10} color={AMB} />
        {f >= rect - 4 && <Base g={gR} />}
        <Fill g={gR} ks={RC} start={rect + 4} color={AMB} op={0.25} />
        <Chev a={r0} b={r2} n={1} start={rect + 10} color={AMB} />
        <Chev a={r7} b={r5} n={1} start={rect + 10} color={AMB} />
        <Chev a={r2} b={r5} n={2} start={rect + 18} color={AMB} />
        <Chev a={r7} b={r0} n={2} start={rect + 18} color={AMB} />
      </Svg>
      <QShort x={950} y={100} w={930} sz={48} />
      <ChoiceRow x={950} y={482} size={52} start={10} />
      <Label x={950} y={590} size={56} center={false} color={GRN} start={at(scene, 0, 0.3)} end={L2}>join them in order</Label>
      <Chip x={480} y={745} center start={one + 20} color={AMB} soft size={52}>1 pair: counts</Chip>
      <Chip x={1290} y={680} start={rect + 26} color={AMB} soft size={52}>2 pairs: counts too</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 10, s: 0.4, ox: 330, oy: 690 };
  return (
    <>
      <QShort x={60} y={130} w={1240} sz={48} />
      <ChoiceRow x={60} y={436} size={52} />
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
  const [pTop, pBot] = [pt(g10, 2), pt(g10, 8)];
  const flipT = ease(f, L(3, 0.35), 34);
  const fp: Pt = [pTop[0] + (pBot[0] - pTop[0]) * flipT, pTop[1] - 95 * Math.sin(Math.PI * flipT)];
  const ctrl: Pt = [480, pTop[1] - 190];
  const s5 = wf(scene, 5, 'five');
  const cornerStarts = range(5).map((i) => s5 + i * 10);
  const s6 = wf(scene, 6, 'five');
  const midStarts = range(5).map((i) => s6 + i * 10);
  const nc = cornerStarts.filter((s) => f >= s).length;
  const e45 = wf(scene, 2, 'forty');
  return (
    <>
      <Svg>
        <Base g={g10} />
        {/* L0: a diagonal and a side */}
        <Ch g={g10} a={2} b={9} start={wf(scene, 0, 'diagonal', 0, -20)} end={L(1)} color={BLU} w={8} />
        <Ch g={g10} a={0} b={1} start={wf(scene, 0, 'side', 0, -10)} end={L(1)} color={AMB} w={12} />
        {/* L1: a shape = two parallel chords */}
        <Fill g={g10} ks={TR} start={L(1)} end={L(2)} color={GRN} op={0.2} stroke={0.001} />
        <Ch g={g10} a={1} b={3} start={L(1)} dur={2} end={L(1, 0.3)} color={GREYL} w={4} />
        <Ch g={g10} a={7} b={9} start={L(1)} dur={2} end={L(1, 0.3)} color={GREYL} w={4} />
        <Ch g={g10} a={9} b={1} start={L(1, 0.2)} end={L(2)} color={GRN} w={12} />
        <Ch g={g10} a={3} b={7} start={L(1, 0.3)} end={L(2)} color={GRN} w={12} />
        {/* L2: all 45 chords */}
        {range(10).flatMap((a) => range(9 - a).map((j) => <Ch key={`${a}-${j}`} g={g10} a={a} b={a + 1 + j} start={wf(scene, 2, 'ten times nine') + a * 5} end={L(3)} color={BLU} w={3} op={0.5} />))}
        {/* L3: mirror of k2-k8 */}
        <Mir g={g10} deg={0} start={L(3, 0.05)} end={L(5)} color={MIR} />
        <Ch g={g10} a={2} b={8} start={L(3, 0.2)} end={L(5)} color={PUR} w={8} />
        {/* L4: the rest of the family */}
        <Ch g={g10} a={1} b={9} start={L(4, 0.1)} end={L(5)} color={PUR} w={8} />
        <Ch g={g10} a={3} b={7} start={L(4, 0.27)} end={L(5)} color={PUR} w={8} />
        <Ch g={g10} a={4} b={6} start={L(4, 0.44)} end={L(5)} color={PUR} w={8} />
        {/* L5 and L6: the 10 mirrors */}
        {range(5).map((m) => <Mir key={`c${m}`} g={g10} deg={cornerDeg(m, 10)} start={cornerStarts[m]} color={PUR} w={5} />)}
        {range(5).map((m) => <Mir key={`m${m}`} g={g10} deg={midDeg(m, 10)} start={midStarts[m]} color={GRN} w={5} />)}
        {f >= L(3, 0.1) && f < L(5) && <circle cx={g10.ox} cy={g10.oy} r={11} fill={AMB} stroke="#fff" strokeWidth={3} />}
        {f >= L(3, 0.3) && f < L(5) && (
          <>
            <path d={`M ${pTop[0]} ${pTop[1]} Q ${ctrl[0]} ${ctrl[1]} ${pBot[0]} ${pBot[1]}`} fill="none" stroke={AMB} strokeWidth={4} strokeDasharray="4 10" strokeLinecap="round" />
            <circle cx={fp[0]} cy={fp[1]} r={15} fill={AMB} stroke="#fff" strokeWidth={3} />
          </>
        )}
      </Svg>
      <Label x={690} y={120} size={52} start={wf(scene, 0, 'side')} end={L(1)} color={AMB}>side</Label>
      <Label x={400} y={310} size={52} start={wf(scene, 0, 'diagonal')} end={L(1)} color={BLU}>diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={wf(scene, 0, 'chord')} end={L(1)}>chord = side or diagonal</Label>
      <Label x={1000} y={300} size={70} center={false} w={880} start={wf(scene, 1, 'two parallel chords')} end={L(2)} color={GRN}>shape = 2 parallel chords</Label>
      <EqSplit x={1000} y={320} size={64} end={L(3)} parts={[[T`\dfrac{10\times9}{2}`, wf(scene, 2, 'ten times nine')], [T`=45`, e45]]} lastColor={OK} />
      <Label x={1000} y={520} size={56} center={false} color={C.muted} start={e45 + 10} end={L(3)}>45 chords in all</Label>
      <Label x={1000} y={620} size={52} center={false} color={C.muted} start={wf(scene, 2, 'over')} end={L(3)}>÷ 2: each chord has 2 ends</Label>
      <Label x={1000} y={280} size={64} center={false} w={880} start={wf(scene, 3, 'mirror')} end={L(5)}>mirror line through the center</Label>
      <Label x={1000} y={520} size={64} center={false} w={880} color={PUR} start={wf(scene, 4, 'one mirror')} end={L(5)}>1 mirror = 1 family</Label>
      <Chip x={1000} y={320} start={s5} end={L(6)} color={PUR} size={64}>{`${Math.max(1, nc)} corner ${nc > 1 ? 'mirrors' : 'mirror'}`}</Chip>
      <Chip x={1000} y={320} start={L(6)} color={GRN} size={60}>5 midpoint mirrors</Chip>
      <Label x={1000} y={450} size={80} weight={900} center={false} start={wf(scene, 6, 'sides')} end={INF}><Tex tex={T`5+5=10`} size={96} /></Label>
    </>
  );
};

// ---------- solution 1: counting ----------
const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const spread = (i: number, from: string, to: string, n: number) => {
    const a = wf(scene, i, from), b = wf(scene, i, to);
    return range(n).map((k) => Math.round(a + (k * (b - a)) / (n - 1)));
  };
  const f4 = spread(0, 'pair', 'four', 4);
  const f5 = spread(1, 'pair', 'five', 5);
  const n4 = f4.filter((s) => f >= s).length;
  const n5 = f5.filter((s) => f >= s).length;
  const F4 = cornerFam(0, 10);
  const F5 = midFam(0, 10);
  const c2 = sq(scene, 2, 'five four plus five five');
  const e45 = wf(scene, 2, 'forty');
  const c5 = sq(scene, 5, 'five five fifty eighty');
  const [k0, k5] = [pt(g10, 0), pt(g10, 5)];
  return (
    <>
      <Svg>
        <Base g={g10} />
        {/* L0: corner mirror k0-k5 */}
        <Mir g={g10} deg={0} start={L(0, 0.2)} end={L(1)} color={MIR} />
        {[k0, k5].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={26} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, L(0, 0.25), 8) * (1 - ease(f, L(1) - 7, 7))} />)}
        <Fam g={g10} pairs={F4} start={f4[0]} step={f4[1] - f4[0]} end={L(1)} color={PUR} />
        {/* L1: midpoint mirror */}
        <Mir g={g10} deg={18} start={L(1, 0.2)} end={L(2)} color={MIR} />
        <Fam g={g10} pairs={F5} start={f5[0]} step={f5[1] - f5[0]} end={L(2)} color={GRN} />
        {/* L2: all ten families = all 45 chords */}
        {range(5).map((m) => <Fam key={`c${m}`} g={g10} pairs={cornerFam(m, 10)} start={c2[0] + m * 5} step={1} end={L(3)} color={PUR} w={3} op={0.6} />)}
        {range(5).map((m) => <Fam key={`m${m}`} g={g10} pairs={midFam(m, 10)} start={c2[3] + m * 5} step={1} end={L(3)} color={GRN} w={3} op={0.6} />)}
        {/* L3: two chords of F5 and the shape between */}
        <Fam g={g10} pairs={F5} start={L(3)} step={1} end={L(4)} color={GRN} w={3} op={0.35} dur={2} />
        <Fill g={g10} ks={[9, 2, 5, 6]} start={wf(scene, 3, 'make a shape')} end={L(4)} color={GRN} op={0.3} />
        <Ch g={g10} a={9} b={2} start={wf(scene, 3, 'two of five')} end={L(4)} color={GRN} w={12} />
        <Ch g={g10} a={6} b={5} start={wf(scene, 3, 'two of five', 0, 8)} end={L(4)} color={GRN} w={12} />
        {/* L4: two chords of F4 = T */}
        <Fam g={g10} pairs={F4} start={L(4)} step={1} end={INF} color={PUR} w={3} op={0.35} dur={2} />
        <Fill g={g10} ks={TR} start={wf(scene, 4, 'two of four')} color={PUR} op={0.28} />
        <Ch g={g10} a={1} b={9} start={wf(scene, 4, 'two of four')} color={PUR} w={12} />
        <Ch g={g10} a={3} b={7} start={wf(scene, 4, 'two of four', 0, 8)} color={PUR} w={12} />
      </Svg>
      <Chip x={1000} y={250} start={f4[0]} end={L(1)} color={PUR} size={60}>{`${Math.max(1, n4)} ${n4 > 1 ? 'chords' : 'chord'}`}</Chip>
      <Label x={1000} y={380} size={52} center={false} color={C.muted} start={wf(scene, 0, 'the other')} end={L(1)}>8 other corners pair up</Label>
      <Label x={1000} y={470} size={52} center={false} color={AMB} start={L(0, 0.3)} end={L(1)}>2 corners on the mirror</Label>
      <Chip x={1000} y={250} start={f5[0]} end={L(2)} color={GRN} size={60}>{`${Math.max(1, n5)} ${n5 > 1 ? 'chords' : 'chord'}`}</Chip>
      <Label x={1000} y={380} size={52} center={false} color={C.muted} start={wf(scene, 1, 'all ten')} end={L(2)}>all 10 corners pair up</Label>
      <EqSplit x={1000} y={250} size={56} end={L(3)} parts={[[T`5\times4`, c2[0]], [T`{}+5\times5`, c2[3]], [T`=45`, e45], [T`\textcolor{#21c45d}{\checkmark}`, wf(scene, 2, 'every')]]} />
      <EqSplit x={1000} y={230} size={62} color={GRN} parts={[[T`\dfrac{5\times4}{2}`, wf(scene, 3, 'five times four')], [T`=10`, wf(scene, 3, 'ten ways')]]} />
      <EqSplit x={1000} y={420} size={62} color={PUR} parts={[[T`\dfrac{4\times3}{2}`, wf(scene, 4, 'four times three')], [T`=6`, wf(scene, 4, 'six')]]} />
      <EqSplit x={1000} y={640} size={56} parts={[[T`5\times10`, c5[0]], [T`{}+5\times6`, c5[1]], [T`=50+30`, c5[2]], [T`=80`, c5[3]]]} lastColor={C.ink} />
    </>
  );
};

// ---------- solution 1: the double count ----------
const rectOf = (a: number, b: number) => [a, b, a + 5, b + 5];
const Rect1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end6 = lineEnd(scene, 6);
  const [p0, p2, p5, p7] = RC.map((k) => pt(g10, k));
  const famA = cornerFam(1, 10);
  const famB = midFam(3, 10);
  const pairs: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 4]];
  const pairStart = (i: number) => L(4, 0.1 + i * 0.16);
  const twice = wf(scene, 1, 'twice');
  const five = wf(scene, 3, 'five');
  const ten = wf(scene, 4, 'ten');
  return (
    <>
      <Svg>
        <Base g={g10} />
        {/* L0: R with two pairs of ticks */}
        <Fill g={g10} ks={RC} start={L(0, 0.05)} end={L(2)} color={AMB} op={0.25} />
        <Chev a={p0} b={p2} n={1} start={wf(scene, 0, 'two pairs')} end={L(2)} color={AMB} />
        <Chev a={p7} b={p5} n={1} start={wf(scene, 0, 'two pairs')} end={L(2)} color={AMB} />
        <Chev a={p2} b={p5} n={2} start={wf(scene, 0, 'two pairs', 0, 14)} end={L(2)} color={AMB} />
        <Chev a={p7} b={p0} n={2} start={wf(scene, 0, 'two pairs', 0, 14)} end={L(2)} color={AMB} />
        {/* L1: R inside two families */}
        <Mir g={g10} deg={36} start={L(1, 0.02)} end={L(1, 0.47)} />
        <Fam g={g10} pairs={famA} start={L(1, 0.05)} step={1} end={L(1, 0.47)} color={PUR} w={4} op={0.5} dur={2} />
        <Ch g={g10} a={0} b={2} start={L(1, 0.12)} end={L(1, 0.47)} color={AMB} w={12} />
        <Ch g={g10} a={5} b={7} start={L(1, 0.12)} end={L(1, 0.47)} color={AMB} w={12} />
        <Mir g={g10} deg={126} start={L(1, 0.5)} end={L(2)} />
        <Fam g={g10} pairs={famB} start={L(1, 0.52)} step={1} end={L(2)} color={GRN} w={4} op={0.5} dur={2} />
        <Ch g={g10} a={2} b={5} start={L(1, 0.58)} end={L(2)} color={AMB} w={12} />
        <Ch g={g10} a={7} b={0} start={L(1, 0.58)} end={L(2)} color={AMB} w={12} />
        {/* L2: the centre and four radii */}
        <Fill g={g10} ks={RC} start={L(2, 0.02)} end={L(4)} color={AMB} op={0.18} />
        {RC.map((k, i) => <Seg key={k} a={[g10.ox, g10.oy]} b={pt(g10, k)} start={wf(scene, 2, 'same distance') + i * 8} end={L(3)} color={AMB} w={6} dash="12 8" />)}
        <circle cx={g10.ox} cy={g10.oy} r={12} fill={AMB} stroke="#fff" strokeWidth={3} />
        {/* L3: diagonals and all five diameters */}
        <Ch g={g10} a={0} b={5} start={L(3, 0.08)} end={L(4)} color={AMB} w={12} />
        <Ch g={g10} a={2} b={7} start={L(3, 0.18)} end={L(4)} color={AMB} w={12} />
        {range(5).map((j) => <Ch key={j} g={g10} a={j} b={j + 5} start={five + j * 6} end={L(5)} color={AMB} w={4} op={0.55} />)}
        {/* L4: pairs of diameters make rectangles */}
        {pairs.map(([a, b], i) => (
          <g key={i}>
            <Fill g={g10} ks={rectOf(a, b)} start={pairStart(i)} end={pairStart(i) + 28} color={AMB} op={0.3} stroke={5} />
          </g>
        ))}
      </Svg>
      <Label x={1000} y={280} size={62} center={false} w={880} start={wf(scene, 0, 'two pairs')} end={L(1)} color={AMB}>a rectangle: 2 pairs of parallel sides</Label>
      <Chip x={1000} y={300} start={twice} end={L(2)} color={RED} size={72}>counted twice!</Chip>
      <Label x={1000} y={300} size={60} center={false} w={880} start={wf(scene, 2, 'middle')} end={L(3)}>middle point = the circle's center</Label>
      <Label x={1000} y={470} size={60} center={false} color={AMB} start={wf(scene, 2, 'all four')} end={L(3)}>4 equal radii</Label>
      <Label x={1000} y={300} size={60} center={false} w={880} start={wf(scene, 3, 'both diagonals')} end={L(4)}>both diagonals are diameters</Label>
      <Chip x={1000} y={420} start={five} end={L(4)} color={AMB} size={68}>5 diameters</Chip>
      <Label x={1000} y={320} size={54} center={false} color={C.muted} start={wf(scene, 4, 'any two')} end={L(5)}>2 diameters = 1 rectangle</Label>
      <EqSplit x={1000} y={520} size={64} end={L(5)} parts={[[T`\dfrac{5\times4}{2}`, wf(scene, 4, 'five times four')], [T`=10`, ten]]} />
      <Label x={1000} y={710} size={56} center={false} color={AMB} start={ten} end={L(5)}>10 rectangles</Label>
      <EqSplit x={1000} y={330} size={96} parts={[[T`80`, wf(scene, 5, 'eighty')], [T`-`, wf(scene, 5, 'minus')], [T`10=`, wf(scene, 5, 'ten')], [<Box key="b" reveal={wf(scene, 6, 'seventy')} label="70" />, wf(scene, 5, 'ten')]]} />
      <ChoiceRow x={880} y={560} size={52} start={wf(scene, 5, 'count')} greenAt={wf(scene, 6, 'choice')} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2: count the gaps ----------
const gS: Gm = { n: 10, s: 0.82, ox: 520, oy: 482 };
const GAPC = [PUR, GRN, AMB, BLU];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [pA, pB, pC, pD] = TR.map((k) => pt(gS, k));
  const gaps: [number, number, number][] = [[9, 1, 2], [1, 3, 2], [3, 7, 4], [7, 9, 2]];
  const L7h = wf(scene, 6, 'gaps one');
  // L8: A steps around the circle, L9: relabel around the shape
  const aStart = wf(scene, 8, 'any');
  const aEnd = wf(scene, 8, 'ten times');
  const stepA = Math.min(9, Math.max(0, Math.floor(((f - aStart) / (aEnd - aStart)) * 10)));
  const relab = Math.min(3, Math.max(0, Math.floor(((f - L(9, 0.05)) / (L(9, 0.75) - L(9, 0.05))) * 4)));
  const inL8 = f >= L(8) && f < L(9);
  const inL9 = f >= L(9) && f < L(10);
  const cur = TR.map((k) => (inL8 ? md(10, k + stepA) : k)); // L8: the whole shape turns with A
  const ghosts = range(stepA).map((i) => md(10, 9 + i));
  const rowS = [
    [wf(scene, 4, 'both one'), wf(scene, 4, 'eight'), wf(scene, 4, 'seven')],
    [wf(scene, 5, 'both are two', 2), wf(scene, 5, 'six'), wf(scene, 5, 'five')],
    [wf(scene, 5, 'then three', 1), wf(scene, 5, 'then three', 1), wf(scene, 5, 'then three', 1, 10)],
    [wf(scene, 5, 'and one', 1), wf(scene, 5, 'and one', 1), wf(scene, 5, 'and one', 1, 10)],
  ];
  const lt = sq(scene, 0, 'corners a b c d').slice(1);
  const patS = sq(scene, 7, 'four patterns both pairs');
  return (
    <>
      <Svg>
        <circle cx={gS.ox} cy={gS.oy} r={gS.s * R0} fill="none" stroke={GREYL} strokeWidth={2} opacity={0.5} />
        <Base g={gS} />
        <Fill g={gS} ks={cur} start={2} color={GRN} op={0.18} stroke={0.001} />
        {cur.map((k, i) => <Ch key={i} g={gS} a={k} b={cur[(i + 1) % 4]} start={4 + i * 2} dur={8} color={GRN} w={6} op={0.8} />)}
        {gaps.map(([a, b], i) => <Arc key={i} g={gS} k1={a} k2={b} start={wf(scene, 0, 'count') + i * 14} end={L(2)} color={GAPC[i]} w={12} r={26} />)}
        {/* L2: AB, CD and the mirror; arc BC flips onto DA */}
        <Mir g={gS} deg={0} start={L(2, 0.05)} end={L(4)} />
        <Seg a={pA} b={pB} start={L(2, 0.05)} end={L(4)} color={AMB} w={12} />
        <Seg a={pD} b={pC} start={L(2, 0.05)} end={L(4)} color={AMB} w={12} />
        <Arc g={gS} k1={1} k2={3} start={L(2, 0.25)} end={L(4)} color={BLU} w={14} r={26} flip={[wf(scene, 2, 'swaps'), 40]} />
        <Arc g={gS} k1={7} k2={9} start={L(2, 0.25)} end={L(4)} color={BLU} w={14} r={26} />
        {/* L8: A steps around */}
        {inL8 && ghosts.map((k) => { const p = pt(gS, k); return <circle key={k} cx={p[0]} cy={p[1]} r={16} fill="none" stroke={PUR} strokeWidth={4} opacity={0.5} />; })}
        {inL8 && f >= aStart && <circle cx={pt(gS, cur[0])[0]} cy={pt(gS, cur[0])[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
        {inL9 && <circle cx={pt(gS, TR[relab])[0]} cy={pt(gS, TR[relab])[1]} r={19} fill={PUR} stroke="#fff" strokeWidth={3} />}
      </Svg>
      {/* letters */}
      {['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={gS} k={cur[i]} extra={62} start={lt[i]} end={L(9)} color={C.ink}>{c}</PL>
      ))}
      {inL9 && ['A', 'B', 'C', 'D'].map((c, i) => (
        <PL key={c} g={gS} k={TR[(relab + i) % 4]} extra={62} start={L(9, 0.02)} end={L(10)} color={i === 0 ? PUR : C.ink}>{c}</PL>
      ))}
      {/* gap labels */}
      {gaps.map(([, , n], i) => (
        <Chip key={i} x={1020} y={345 + i * 102} start={L(1, 0.12 + i * 0.15)} end={L(2)} color={GAPC[i]} size={52}>{`gap ${i + 1} = ${n}`}</Chip>
      ))}
      <EqSplit x={1020} y={250} size={64} end={L(2)} parts={[[T`2+2+4+2`, L(1, 0.6)], [T`=10`, wf(scene, 1, 'ten')]]} />
      <Label x={1020} y={160} size={52} center={false} color={C.muted} start={wf(scene, 0, 'steps')} end={L(2)}>steps between corners</Label>
      <Label x={1020} y={200} size={56} center={false} w={860} start={wf(scene, 2, 'equal arcs')} end={L(3)}>equal arcs between parallel chords</Label>
      {/* L3 */}
      <EqSplit x={930} y={200} size={56} parts={[[T`AB\parallel CD\iff \text{gap }2=\text{gap }4`, wf(scene, 3, 'exactly')]]} end={L(7)} />
      {/* table L4-L6 */}
      <Win from={L(4)} to={L7h}>
        <Label x={1030} y={310} size={48} center={false} color={C.muted} start={L(4, 0.1)}>gaps 2, 4</Label>
        <Label x={1330} y={310} size={48} center={false} color={C.muted} start={L(4, 0.1)}>gaps 1 + 3</Label>
        <Label x={1690} y={310} size={48} center={false} color={C.muted} start={L(4, 0.1)}>ways</Label>
        {[0, 1, 2, 3].map((v) => (
          <div key={v}>
            <EqSplit x={1080} y={368 + v * 68} size={58} parts={[[T`${v + 1}`, rowS[v][0]]]} />
            <EqSplit x={1400} y={368 + v * 68} size={58} parts={[[T`${8 - 2 * v}`, rowS[v][1]]]} />
            <EqSplit x={1730} y={368 + v * 68} size={58} parts={[[T`${7 - 2 * v}`, rowS[v][2]]]} lastColor={GRN} />
          </div>
        ))}
        <EqSplit x={1080} y={650} size={56} color={C.muted} end={L(5, 0.5)} parts={[[T`1+7,\ 2+6,\ \ldots,\ 7+1`, wf(scene, 4, 'seven')]]} />
        <EqSplit x={1000} y={650} size={60} parts={[[T`7+5+3+1`, L(6)], [T`=16`, wf(scene, 6, 'sixteen')]]} lastColor={OK} />
      </Win>
      <Win from={L7h} to={L(7)}>
        <Chip x={1000} y={300} start={L7h} color={GRN} soft size={56}>gap 2 = gap 4: 16</Chip>
        <Chip x={1000} y={420} start={wf(scene, 6, 'sixteen', 0, 0, 1)} color={PUR} soft size={56}>gap 1 = gap 3: 16</Chip>
      </Win>
      {/* L7: patterns */}
      <Win from={L(7)} to={L(8)}>
        <Label x={1000} y={170} size={48} center={false} color={C.muted} start={patS[3]}>both pairs equal (gap 1, 2, 3, 4)</Label>
        {[[1, 4, 1, 4], [2, 3, 2, 3], [3, 2, 3, 2], [4, 1, 4, 1]].map((q, i) => (
          <EqSplit key={i} x={1000} y={240 + i * 72} size={56} parts={[[`(${q.join(',\\;')})`, patS[0] + 8 + i * 8]]} />
        ))}
        <EqSplit x={1000} y={560} size={68} parts={[[T`16+16-4`, wf(scene, 7, 'take four')], [T`=28`, wf(scene, 7, 'twenty')]]} lastColor={OK} />
      </Win>
      {/* L8-L10 */}
      <Chip x={1000} y={160} start={aStart} end={L(9)} color={PUR} size={58}>{`A on corner ${stepA + 1} of 10`}</Chip>
      <EqSplit x={1000} y={300} size={72} parts={[[T`10\times28`, wf(scene, 8, 'ten times')], [T`=280`, wf(scene, 8, 'twenty', 0, 22)]]} end={L(10)} />
      <Chip x={1000} y={160} start={L(9, 0.05)} end={L(10)} color={PUR} soft size={56}>{`${relab + 1} of 4 start corners`}</Chip>
      <Label x={1000} y={430} size={56} center={false} start={wf(scene, 9, 'each shape')} end={L(10)} color={C.muted}>each shape: 4 choices for A</Label>
      <EqSplit x={1000} y={300} size={72} parts={[[T`\dfrac{280}{4}`, L(10)], [T`=70`, wf(scene, 10, 'seventy')]]} lastColor={OK} end={L(11)} />
      <Chip x={1000} y={520} start={wf(scene, 10, 'same')} end={L(11)} color={OK} size={56}>same answer ✓</Chip>
      <Chime start={lineEnd(scene, 10)} />
      <Win from={L(11)} to={INF}>
        <Card x={940} y={200} w={930} h={440} start={L(11)} color={PUR} />
        <Label x={1405} y={235} size={58} start={L(11, 0.15)} color={PUR} weight={900}>when to pick this</Label>
        <Label x={1405} y={340} size={60} start={wf(scene, 11, 'corners')} w={820}>corners on a circle</Label>
        <Label x={1405} y={430} size={60} start={wf(scene, 11, 'gaps')} color={GRN} weight={900}>↓</Label>
        <Label x={1405} y={510} size={60} start={wf(scene, 11, 'number')} w={820} color={AMB}>gap patterns</Label>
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
const gRs: Gm = { n: 10, s: 0.28, ox: 1740, oy: 640 };
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const labelAng = (j: number) => (j % 2 === 0 ? j * 18 : j * 18 + 180);
  const four = wf(scene, 4, 'four chords');
  return (
    <>
      <Card x={950} y={140} w={930} h={620} start={0} />
      <Head l="D" v="80" start={0} end={L(1)} />
      <Head l="B" v="60" start={L(1)} end={L(2)} />
      <Head l="A" v="50" start={L(2)} end={L(3)} />
      <Head l="E" v="100" start={L(3)} end={INF} />
      <Svg>
        <Base g={g10} />
        {/* L0: R doubled */}
        <Fill g={g10} ks={RC} start={wf(scene, 0, 'rectangle')} end={L(1)} color={AMB} op={0.3} />
        {/* L1: R taken away twice */}
        <Fill g={g10} ks={RC} start={wf(scene, 1, 'ten')} end={L(2)} color={GREYL} op={0.3} />
        {/* L2: only the five families of five chords */}
        <Fam g={g10} pairs={cornerFam(0, 10)} start={L(2, 0.5)} step={4} end={L(3)} color={GREYL} w={5} op={0.8} dur={6} />
        <Fam g={g10} pairs={midFam(0, 10)} start={wf(scene, 2, 'five families')} step={4} end={L(3)} color={GRN} w={5} op={0.8} dur={6} />
        {/* L3: all 10 mirrors */}
        {range(5).map((m) => <Mir key={`c${m}`} g={g10} deg={cornerDeg(m, 10)} start={wf(scene, 3, 'all') + m * 5} end={L(4)} color={PUR} w={4} dur={8} r={1.05} />)}
        {range(5).map((m) => <Mir key={`m${m}`} g={g10} deg={midDeg(m, 10)} start={wf(scene, 3, 'all') + 3 + m * 5} end={L(4)} color={GRN} w={4} dur={8} r={1.05} />)}
        {/* L4: corner mirror k0-k5 */}
        <Mir g={g10} deg={0} start={wf(scene, 4, 'corner mirror')} color={MIR} r={1.05} />
        <Fam g={g10} pairs={cornerFam(0, 10)} start={wf(scene, 4, 'eight corners')} step={6} color={PUR} w={5} op={0.7} dur={8} />
        {[0, 5].map((k) => {
          const p = pt(g10, k);
          return <circle key={k} cx={p[0]} cy={p[1]} r={26} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, wf(scene, 4, 'only'), 8)} />;
        })}
        {f >= L(4) && <Base g={gRs} />}
        <Fill g={gRs} ks={RC} start={wf(scene, 4, 'double')} color={AMB} op={0.3} />
      </Svg>
      {range(10).map((j) => {
        const p = pa(g10, labelAng(j), R0 + 54);
        const s = wf(scene, 3, 'all') + j * 3;
        const txt = j === 0 && f >= four ? '4' : '5';
        return <Label key={j} x={p[0]} y={p[1] - 30 - (j === 0 ? 16 : 0)} size={48} weight={900} color={j === 0 && f >= four ? RED : j % 2 === 0 ? PUR : GRN} start={s} end={j === 0 ? INF : L(4)}>{txt}</Label>;
      })}
      {/* D */}
      <EqSplit x={990} y={290} size={78} end={L(1)} parts={[[T`50+30=80`, wf(scene, 0, 'eighty')]]} />
      <Chip x={990} y={540} start={wf(scene, 0, 'twice')} end={L(1)} color={AMB} size={56}>rectangles ×2</Chip>
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={wf(scene, 0, 'forgets')} end={L(1)}>forgot the double count</Label>
      {/* B */}
      <EqSplit x={990} y={290} size={78} end={L(2)} parts={[[T`80-10-\textcolor{#ef4343}{10}=60`, wf(scene, 1, 'takes')]]} />
      <Chip x={990} y={540} start={wf(scene, 1, 'no rectangle')} end={L(2)} color={RED} soft size={56}>rectangles ×0</Chip>
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={wf(scene, 1, 'away')} end={L(2)}>took them away twice</Label>
      {/* A */}
      <EqSplit x={990} y={290} size={78} end={L(3)} parts={[[T`5\times10=50`, wf(scene, 2, 'five families')]]} />
      <Label x={990} y={430} size={54} center={false} color={RED} w={860} start={wf(scene, 2, 'only')} end={L(3)}>the 5 families of 4 chords are left out: +30 is missing</Label>
      {/* E */}
      <Label x={990} y={410} size={54} center={false} w={860} start={wf(scene, 3, 'all')} end={L(4)} color={RED}>all 10 families have 5 chords?</Label>
      <EqSplit x={990} y={290} size={78} parts={[[T`10\times10=100`, wf(scene, 3, 'ten times')]]} />
      <Label x={990} y={410} size={54} center={false} w={860} color={RED} start={wf(scene, 4, 'corner mirror')}>a corner mirror: only 4 chords</Label>
      <Chip x={990} y={640} start={wf(scene, 4, 'double')} color={AMB} size={52}>rectangles still ×2</Chip>
    </>
  );
};

// ---------- variant: the nine-gon ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Base g={g9} />
    </Svg>
    <Chip x={980} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={980} y={290} w={880} sz={52} />
    <Label x={1420} y={650} size={56} color={C.muted} start={wf(scene, 0, 'nine-gon')}>regular nine-gon</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => {
  const g: Gm = { n: 9, s: 0.55, ox: 340, oy: 620 };
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard x={510} y={130} w={800} sz={48} />
      <Svg>
        <Base g={g} />
      </Svg>
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const fam9: [number, number][] = range(4).map((i) => [i + 1, 8 - i]);
  const ms = range(9).map((m) => wf(scene, 0, 'nine', 0, 0, 1) + m * 8);
  const nm = ms.filter((s) => f >= s).length;
  const cs = sq(scene, 1, 'eight corners pair');
  const [pk0] = [pt(g9, 0)];
  const opp: Pt = pa(g9, 180, R0);
  const nd = wf(scene, 3, 'no diameters');
  return (
    <>
      <Svg>
        <Base g={g9} />
        {/* L0: the 9 mirrors */}
        {range(9).map((m) => <Mir key={m} g={g9} deg={cornerDeg(m, 9)} start={ms[m]} end={m === 0 ? L(3) : L(1)} color={m === 0 ? MIR : GRN} w={5} dur={8} />)}
        {/* L1: the four chords */}
        <Fam g={g9} pairs={fam9} start={cs[2]} step={Math.round(L(1, 0.1) - L(1, 0))} end={L(3)} color={PUR} />
        {/* L3: no corner straight across */}
        <Seg a={pk0} b={opp} start={wf(scene, 3, 'straight')} end={L(4)} color={AMB} w={6} dash="12 8" />
        {f >= nd && f < L(4) && (
          <g stroke={RED} strokeWidth={9} strokeLinecap="round">
            <line x1={opp[0] - 20} y1={opp[1] - 20} x2={opp[0] + 20} y2={opp[1] + 20} />
            <line x1={opp[0] + 20} y1={opp[1] - 20} x2={opp[0] - 20} y2={opp[1] + 20} />
          </g>
        )}
      </Svg>
      <Chip x={1000} y={200} start={ms[0]} end={L(1)} color={GRN} size={62}>{`${Math.max(1, nm)} ${nm > 1 ? 'mirrors' : 'mirror'}`}</Chip>
      <Chip x={1000} y={200} start={cs[0]} end={L(2)} color={PUR} size={60}>4 chords</Chip>
      <Label x={1000} y={330} size={52} color={C.muted} center={false} w={860} start={cs[0]} end={L(2)}>8 other corners pair up</Label>
      <EqSplit x={1000} y={230} size={72} parts={[[T`\dfrac{4\times3}{2}`, wf(scene, 2, 'two of four')], [T`=6`, wf(scene, 2, 'six')]]} end={L(3)} />
      <EqSplit x={1000} y={470} size={64} parts={[[T`9\times6`, wf(scene, 2, 'nine times')]]} end={L(3)} />
      <Label x={1000} y={200} size={56} center={false} w={860} start={wf(scene, 3, 'no corner')} end={L(4)} color={RED}>no corner straight across</Label>
      <Label x={1000} y={330} size={60} center={false} color={AMB} start={nd} end={L(4)}>no diameters</Label>
      <Chip x={1000} y={450} start={wf(scene, 3, 'rectangles')} end={L(4)} color={AMB} size={60}>0 rectangles</Chip>
      <EqSplit x={1000} y={330} size={110} parts={[[T`9\times6=`, L(4)], [<Box key="b" reveal={wf(scene, 4, 'fifty')} label="54" />, L(4)]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini: Gm = { n: 10, s: 0.42, ox: 270, oy: 430 };
  const mini2: Gm = { n: 10, s: 0.42, ox: 660, oy: 430 };
  return (
    <>
      <Win from={0} to={L(1)}>
        <Svg>
          <Base g={mini} />
          <Base g={mini2} />
          <Fam g={mini} pairs={cornerFam(0, 10)} start={8} step={6} color={PUR} w={6} op={0.85} dur={8} />
          <Fam g={mini2} pairs={midFam(0, 10)} start={38} step={6} color={GRN} w={6} op={0.85} dur={8} />
        </Svg>
        <Label x={270} y={610} size={52} color={PUR} start={12}>4 chords</Label>
        <Label x={660} y={610} size={52} color={GRN} start={42}>5 chords</Label>
        <Card x={940} y={260} w={930} h={340} start={4} color={PUR} />
        <Label x={1405} y={300} size={66} weight={900} start={wf(scene, 0, 'parallel')} w={820}>parallel families</Label>
        <Label x={1405} y={400} size={66} weight={900} color={PUR} start={wf(scene, 0, 'count')}>↓</Label>
        <Label x={1405} y={480} size={66} weight={900} start={wf(scene, 0, 'pairs')} w={820} color={GRN}>count pairs</Label>
      </Win>
      <Win from={L(1)} to={L(2) + 400}>
        <Svg>
          <Base g={g10} />
          <Fill g={g10} ks={RC} start={L(1) + 6} color={AMB} op={0.3} />
        </Svg>
        <Card x={940} y={230} w={930} h={400} start={L(1) + 4} color={AMB} />
        <Label x={1405} y={270} size={62} weight={900} start={wf(scene, 1, 'rectangle')} w={820} color={AMB}>a rectangle is in 2 families</Label>
        <Label x={1405} y={440} size={62} weight={900} start={wf(scene, 1, 'take')} w={820}>subtract it once</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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

// YouTube thumbnail (`<slug>-thumb`): the decagon with its dots and one shape filled. No mirrors, ticks or answer.
export const Thumb: React.FC = () => {
  const ps = range(10).map((k) => pt({ ...g10, s: 1, oy: 460 }, k));
  const pl = (ks: number[]) => ks.map((k) => ps[k].join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['210 Shapes.', 'Which', <span key="u" style={{ color: RED }}>Count?</span>]}>
      <svg width={680} height={680} viewBox="120 100 720 720">
        <polygon points={pl(range(10))} fill="#fff" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <polygon points={pl(TR)} fill={GRN} fillOpacity={0.5} stroke={GRN} strokeWidth={14} strokeLinejoin="round" />
        {ps.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={15} fill={C.ink} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
