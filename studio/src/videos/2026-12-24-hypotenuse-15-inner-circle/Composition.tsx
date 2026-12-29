import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hypotenuse-15-inner-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const W = (t: string) => <span>{t}</span>;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const ORG = '#e8780c';
const RED = C.red;
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(' ');

/** Frames to add where words.json is off, read from the waveform (key: scene:line:phrase#nth). */
const SHIFT: Record<string, number> = {
  'question:3:thirty-three#0': -13, 'question:3:thirty-six#0': -14,
  'sol1-add:0:x#0': 12, 'sol1-add:0:y#0': 8, 'sol1-add:2:y#0': 7, 'sol1-add:2:three#1': 7, 'sol1-add:2:fifteen#0': 6,
  'sol2:0:fifteen#0': -9, 'sol2:1:four#0': -5, 'sol2:1:five#0': -6, 'sol2:1:fifteen#0': -7, 'sol2:4:twelve#0': 9, 'sol2:4:fifteen#0': 6, 'sol2:4:thirty-six#0': 6,
  'traps:3:thirty#0': -7,
  'variant-answer:0:x#0': 9, 'variant-answer:1:ten#0': 8, 'variant-answer:3:fifty#0': 11,
};
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json); hyphenated numbers stay one word. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1] + (SHIFT[`${s.id}:${i}:${phrase}#${nth}`] ?? 0);
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color: INK }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- svg figure ----------
type P = { x: number; y: number };
const p_ = (x: number, y: number): P => ({ x, y });
type G = { C: P; B: P; A: P; O: P; r: number; TB: P; TA: P; TH: P };
const mkG = (C_: P, B_: P, A_: P, O: P, r: number): G => {
  const dx = B_.x - A_.x, dy = B_.y - A_.y;
  const t = ((O.x - A_.x) * dx + (O.y - A_.y) * dy) / (dx * dx + dy * dy);
  return { C: C_, B: B_, A: A_, O, r, TB: p_(O.x, C_.y), TA: p_(C_.x, O.y), TH: p_(A_.x + t * dx, A_.y + t * dy) };
};
const G0 = mkG(p_(200, 700), p_(860, 700), p_(200, 480), p_(292.2, 607.8), 92.2); // OFF-scale (3 : 1 legs), circle tangent to the drawn triangle
const big = (p: P) => p_(330 + (p.x - 200) * 1.8, 770 + (p.y - 700) * 1.8);
const GI = mkG(big(G0.C), big(G0.B), big(G0.A), big(G0.O), G0.r * 1.8); // same drawing, bigger (intro)
const GS = mkG(p_(200, 760), p_(800, 760), p_(200, 310), p_(350, 610), 150); // to scale: 50 px per unit (variant: 15 px per unit)
const add = (a: P, b: P, k = 1) => p_(a.x + b.x * k, a.y + b.y * k);
const mid = (a: P, b: P) => p_((a.x + b.x) / 2, (a.y + b.y) / 2);
const unit = (a: P, b: P) => { const d = Math.hypot(b.x - a.x, b.y - a.y); return p_((b.x - a.x) / d, (b.y - a.y) / d); };

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const fo = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Ln: React.FC<{ a: P; b: P; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number }> = ({ a, b, start = 0, end = INF, color = INK, w = 6, dash, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * p} y2={a.y + (b.y - a.y) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, end - 7, 7)} />;
};
const Dot: React.FC<{ p: P; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = 0, end = INF, color = INK, r = 13 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p.x} cy={p.y} r={r * Math.min(1.25, pop(f, start))} fill={color} opacity={1 - ease(f, end - 7, 7)} />;
};
const Rect: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; fill: string; stroke?: string }> = ({ x, y, w, h, start = 0, end = INF, fill, stroke }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <rect x={x} y={y} width={w} height={h} fill={fill} stroke={stroke} strokeWidth={stroke ? 4 : 0} opacity={fo(f, start, end)} />;
};
const RA: React.FC<{ p: P; u: P; v: P; s?: number; start?: number; end?: number; color?: string }> = ({ p, u, v, s = 24, start = 0, end = INF, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = add(p, u, s), b = add(add(p, u, s), v, s), c = add(p, v, s);
  return <polyline points={`${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y}`} fill="none" stroke={color} strokeWidth={4} opacity={fo(f, start, end)} />;
};
const Pulse: React.FC<{ p: P; start: number; r?: number; color?: string }> = ({ p, start, r = 44, color = ORG }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 28;
  if (t < 0 || t > 1) return null;
  return <circle cx={p.x} cy={p.y} r={r * (1 + 0.7 * t)} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
};
const Tx: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, color = INK, size = 56, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={fo(f, start, end)}>{children}</text>;
};
/** Tick marks across a segment's midpoint (equal-piece marks). */
const Ticks: React.FC<{ a: P; b: P; n: number; start?: number; end?: number; color?: string }> = ({ a, b, n, start = 0, end = INF, color = INK }) => {
  const u = unit(a, b), nv = p_(-u.y, u.x), m = mid(a, b);
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, u, (i - (n - 1) / 2) * 16);
        return <Ln key={i} a={add(c, nv, -16)} b={add(c, nv, 16)} start={start} end={end} color={color} w={7} dur={6} />;
      })}
    </>
  );
};

const Base: React.FC<{ g: G; op?: number }> = ({ g, op = 1 }) => (
  <g opacity={op}>
    <polygon points={`${g.C.x},${g.C.y} ${g.B.x},${g.B.y} ${g.A.x},${g.A.y}`} fill="rgba(60,80,140,0.05)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={g.O.x} cy={g.O.y} r={g.r} fill={C.primarySoft} stroke={GRN} strokeWidth={7} />
    <polyline points={`${g.C.x},${g.C.y - 26} ${g.C.x + 26},${g.C.y - 26} ${g.C.x + 26},${g.C.y}`} fill="none" stroke={INK} strokeWidth={4} />
  </g>
);
/** Text beside the segment a-b, pushed `off` px outside the triangle. */
const Side: React.FC<{ g: G; a: P; b: P; off?: number; start?: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ g, a, b, off = 46, children, ...rest }) => {
  const q = add(mid(a, b), out(g, a, b), off);
  return <Tx x={q.x} y={q.y + 20} {...rest}>{children}</Tx>;
};
/** Unit normal of a-b that points away from the circle's center. */
const out = (g: G, a: P, b: P) => {
  const u = unit(a, b), n = p_(-u.y, u.x);
  return (g.O.x - a.x) * n.x + (g.O.y - a.y) * n.y > 0 ? p_(-n.x, -n.y) : n;
};
/** Dimension line for the whole long side. */
const LongDim: React.FC<{ g: G; start?: number; end?: number; color?: string; children: React.ReactNode }> = ({ g, start = 0, end = INF, color = INK, children }) => {
  const n = out(g, g.A, g.B), a = add(g.A, n, 92), b = add(g.B, n, 92);
  return (
    <>
      <Ln a={a} b={b} start={start} end={end} color={color} w={5} />
      <Ln a={add(a, n, -14)} b={add(a, n, 14)} start={start} end={end} color={color} w={5} />
      <Ln a={add(b, n, -14)} b={add(b, n, 14)} start={start} end={end} color={color} w={5} />
      <Side g={g} a={g.A} b={g.B} off={140} start={start} end={end} color={color} size={64}>{children}</Side>
    </>
  );
};

// the six pieces: k = corner + 1 or 2; the "1" pieces and the "2" pieces are equal pairs
type K = 'c1' | 'c2' | 'x1' | 'x2' | 'y1' | 'y2';
const ALL: K[] = ['c1', 'x1', 'x2', 'y2', 'y1', 'c2']; // once around the triangle
const seg = (g: G, k: K): [P, P] => ({ c1: [g.C, g.TA], c2: [g.C, g.TB], x1: [g.TA, g.A], x2: [g.A, g.TH], y2: [g.TH, g.B], y1: [g.B, g.TB] } as Record<K, [P, P]>)[k];
const COL = (k: K) => (k[0] === 'c' ? GRN : k[0] === 'x' ? VIO : ORG);
const TXT = (k: K) => (k[0] === 'c' ? '#089a66' : COL(k));
const Pc: React.FC<{ g?: G; k: K; start?: number; end?: number; color?: string; w?: number; dash?: string }> = ({ g = GS, k, start = 0, end = INF, color, w = 18, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b] = seg(g, k), t = ease(f, start, 10);
  return <line x1={a.x} y1={a.y} x2={a.x + (b.x - a.x) * t} y2={a.y + (b.y - a.y) * t} stroke={color ?? COL(k)} strokeWidth={w} strokeDasharray={dash} />;
};
const PcLabel: React.FC<{ g?: G; k: K; start?: number; end?: number; off?: number; color?: string; children: React.ReactNode }> = ({ g = GS, k, color, ...rest }) => {
  const [a, b] = seg(g, k);
  return <Side g={g} a={a} b={b} color={color ?? TXT(k)} {...rest} />;
};
const Dots: React.FC<{ starts?: number[] }> = ({ starts = [-99, -99, -99] }) => (
  <>{[GS.TA, GS.TH, GS.TB].map((p, i) => <Dot key={i} p={p} start={starts[i]} />)}</>
);
/** Two radii to the legs and the little square. */
const Radii: React.FC<{ start?: number; end?: number; fill?: number; color?: string }> = ({ start = 0, end = INF, fill = 0, color = '#089a66' }) => (
  <>
    <Rect x={GS.C.x} y={GS.O.y} w={GS.r} h={GS.r} start={fill} end={end} fill="rgba(12,194,129,0.28)" />
    <Ln a={GS.O} b={GS.TA} start={start} end={end} color={color} w={7} />
    <Ln a={GS.O} b={GS.TB} start={start} end={end} color={color} w={7} />
    <Dot p={GS.O} start={start} color={color} r={9} />
  </>
);

/** Pre-pause labels: long side, radius (never to a touch point), "?" on both legs, "not to scale". Each from its own frame. */
const OffLabels: React.FC<{ g?: G; hyp: string; rad: string; hypAt?: number; radAt?: number; numAt?: number; qAt?: number; tag?: boolean }> = ({ g = G0, hyp, rad, hypAt = -99, radAt = -99, numAt = -99, qAt = INF, tag = true }) => {
  const d = p_(Math.cos(Math.PI / 9), -Math.sin(Math.PI / 9));
  const m = add(g.O, d, g.r / 2);
  return (
    <>
      <Side g={g} a={g.A} b={g.B} start={hypAt} size={64}>{hyp}</Side>
      <Ln a={g.O} b={add(g.O, d, g.r)} start={radAt} color="#089a66" w={6} />
      <Dot p={g.O} start={radAt} color="#089a66" r={9} />
      <Tx x={m.x - 2} y={m.y + 58} start={numAt} color="#089a66" size={56}>{rad}</Tx>
      <Tx x={g.C.x - 44} y={(g.A.y + g.C.y) / 2 + 26} start={qAt} color={VIO} size={76}>?</Tx>
      <Tx x={(g.C.x + g.B.x) / 2 - 60} y={g.C.y + 70} start={qAt} color={VIO} size={76}>?</Tx>
      {tag && <Tx x={g.B.x + 20} y={g.C.y + 62} color={C.muted} size={48} anchor="end">not to scale</Tx>}
    </>
  );
};

// ---------- question card and choices ----------
const CARD: React.CSSProperties = { position: 'absolute', left: 60, top: 128, width: 1290, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 600, lineHeight: 1.36, whiteSpace: 'nowrap' };
const QCard: React.FC<{ m1?: number; m2?: number; m3?: number; m4?: number }> = ({ m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => (
  <div style={CARD}>
    A right triangle has <Mark on={m1}>hypotenuse <Tex tex="15" size={50} /></Mark>. The circle inside<br />
    the triangle that <Mark on={m2}>touches all three sides</Mark> has<br />
    <Mark on={m3}>radius <Tex tex="3" size={50} /></Mark>. What is the <Mark on={m4}>perimeter</Mark> of the triangle?
  </div>
);
const VCard: React.FC<{ a1?: number; a2?: number; a3?: number }> = ({ a1 = -99, a2 = -99, a3 = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={CARD}>
      Another right triangle has <span style={{ opacity: ease(f, a1, 8) }}>hypotenuse <Tex tex="50" size={50} />.</span>
      <span style={{ opacity: ease(f, a2, 8) }}> The circle<br />inside the triangle that touches all three sides<br />has radius </span>
      <span style={{ opacity: ease(f, a3, 8) }}><Tex tex="10" size={50} />. </span>
      <span style={{ opacity: ease(f, a3 + 20, 8) }}>What is the perimeter?</span>
    </div>
  );
};
const CHOICES = [18, 30, 33, 36, 42];
/** Fixed-width chips, so nothing shifts. `bad` = the trap chip (red), struck from strikeAt. */
const ChoiceRow: React.FC<{ x?: number; y: number; start?: number; pulses?: number[]; greenAt?: number; bad?: number; strikeAt?: number }> = ({ x = 950, y, start = -99, pulses = [], greenAt = INF, bad = -1, strikeAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const line = green ? OK : i === bad ? RED : p > 0.01 ? VIO : 'transparent';
        return (
          <div key={c} style={{ position: 'relative', boxSizing: 'border-box', width: 164, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : i === bad ? RED : INK, border: `5px solid ${line}`, borderRadius: 18, fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p + (green ? 0.08 * Math.min(1.2, pop(f, greenAt)) : 0)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{green ? '✓' : 'ABCDE'[i]}</span>
            {c}
            {i === bad && f >= strikeAt && <div style={{ position: 'absolute', left: 10, top: 38, height: 9, width: 134 * ease(f, strikeAt, 10), background: RED, borderRadius: 5, transform: 'rotate(-14deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};
/** Empty answer box that fills at `at`. */
const Box: React.FC<{ at: number; w: number; children: React.ReactNode }> = ({ at, w, children }) => {
  const f = useCurrentFrame();
  const on = f >= at;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', width: w, height: 92, borderRadius: 18, border: `5px ${on ? 'solid' : 'dashed'} ${on ? OK : VIO}`, background: on ? OK : '#fff', color: '#fff', fontSize: 68, fontWeight: 900, transform: `scale(${on ? 0.8 + 0.2 * pop(f, at) : 1})` }}>
      {on ? children : ''}
    </span>
  );
};
/** A copy of piece k travels from the figure into a bar row (starts at bar x, height y). */
const Fly: React.FC<{ k: K; x: number; y: number; start: number; label: string }> = ({ k, x, y, start, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [a, b] = seg(GS, k), len = Math.hypot(b.x - a.x, b.y - a.y), t = ease(f, start, 22);
  const flip = b.x < a.x; // keep the bar from turning over on the way
  const [s, e] = flip ? [b, a] : [a, b];
  const m = (u: number, v: number) => u + (v - u) * t;
  return (
    <>
      <line x1={m(s.x, x + 3)} y1={m(s.y, y)} x2={m(e.x, x + len - 3)} y2={m(e.y, y)} stroke={COL(k)} strokeWidth={m(18, 64)} />
      <Tx x={x + len / 2} y={y + 18} start={start + 16} color="#fff" size={52}>{label}</Tx>
    </>
  );
};
const BX = 940;
const ROW1: [K, number][] = [['c2', BX], ['x1', BX + 150], ['y2', BX + 450]];
const ROW2: [K, number][] = [['c1', BX], ['x2', BX + 150], ['y1', BX + 450]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GI;
  const q = wf(scene, 0, 'mystery');
  const blink = (o: number) => 0.45 + 0.4 * Math.sin((f - o) / 5);
  return (
    <>
      <Svg>
        <Base g={g} />
        <line x1={g.C.x} y1={g.C.y} x2={g.A.x} y2={g.A.y} stroke={VIO} strokeWidth={18} opacity={blink(0)} />
        <line x1={g.C.x} y1={g.C.y} x2={g.B.x} y2={g.B.y} stroke={VIO} strokeWidth={18} opacity={blink(8)} />
        <Tx x={g.C.x - 62} y={(g.A.y + g.C.y) / 2 + 36} start={q} color={VIO} size={110}>?</Tx>
        <Tx x={(g.C.x + g.B.x) / 2} y={g.C.y - 30} start={q + 6} color={VIO} size={110}>?</Tx>
      </Svg>
      <Chip x={1050} y={300} start={wf(scene, 0, 'perimeter')} color={GRN} size={84}>Perimeter?</Chip>
    </>
  );
};

// ---------- question, asked, pause ----------
const Question: SceneComponent = ({ scene }) => {
  const hyp = wf(scene, 1, 'hypotenuse'), n15 = wf(scene, 1, 'fifteen');
  const touch = wf(scene, 2, 'touches'), rad = wf(scene, 2, 'radius'), n3 = wf(scene, 2, 'three', 1), per = wf(scene, 3, 'perimeter');
  return (
    <>
      <QCard m1={hyp} m2={touch} m3={rad} m4={per} />
      <Svg>
        <Base g={G0} />
        <Ln a={G0.A} b={G0.B} start={hyp} end={wf(scene, 2, 'circle')} color={ORG} w={14} />
        {[[G0.TA, 0], [G0.TB, 10], [G0.TH, 20]].map(([p, d], i) => <Pulse key={i} p={p as P} start={touch + (d as number)} r={26} />)}
        <OffLabels hyp="15" rad="3" hypAt={n15} radAt={rad} numAt={n3} />
        <Pulse p={p_(546, 541)} start={n15} r={44} />
        <Pulse p={p_(334, 630)} start={n3} r={34} />
      </Svg>
      <ChoiceRow y={560} start={20} pulses={['eighteen', 'thirty', 'thirty-three', 'thirty-six', 'forty-two'].map((w) => wf(scene, 3, w))} />
    </>
  );
};

const around = (g: G, t: number) => {
  const pts = [g.C, g.A, g.B, g.C], L = [0, 1, 2].map((i) => Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y));
  let d = t * (L[0] + L[1] + L[2]), i = 0;
  while (i < 2 && d > L[i]) d -= L[i++];
  return { p: add(pts[i], unit(pts[i], pts[i + 1]), d), path: [...pts.slice(0, i + 1)] };
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = wf(scene, 1, 'all');
  const t = ease(f, wf(scene, 0, 'perimeter'), 72);
  const { p, path } = around(G0, t);
  const dim = 1 - 0.75 * ease(f, all, 14);
  return (
    <>
      <QCard />
      <Svg>
        <g opacity={dim}>
          <Base g={G0} />
          <polyline points={[...path, p].map((q) => `${q.x},${q.y}`).join(' ')} fill="none" stroke={ORG} strokeWidth={14} strokeLinejoin="round" />
          <circle cx={p.x} cy={p.y} r={18} fill={ORG} />
        </g>
        <OffLabels hyp="15" rad="3" qAt={wf(scene, 0, "don't")} />
        <Pulse p={p_(546, 541)} start={wf(scene, 1, 'fifteen')} r={44} />
        <Pulse p={p_(334, 630)} start={wf(scene, 1, 'three')} r={34} />
      </Svg>
      <ChoiceRow y={560} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Svg><Base g={G0} /><OffLabels hyp="15" rad="3" qAt={-99} /></Svg>
    <ChoiceRow y={735} />
    <Countdown scene={scene} seconds={5} x={1620} y={440} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Label = (p: { x?: number; y: number; start?: number; end?: number; size?: number; color?: string; children: React.ReactNode }) => {
  const f = useCurrentFrame();
  const { x = BX, y, start = -99, end = INF, size = 60, color = INK, children } = p;
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, lineHeight: 1.2, color, opacity: fo(f, start, end) }}>{children}</div>;
};
const Rule: React.FC<{ start?: number; end?: number }> = ({ start = -99, end = INF }) => (
  <>
    <Card x={BX - 20} y={190} w={900} h={250} start={start} end={end} color={GRN} />
    <Label x={BX + 20} y={225} start={start} end={end} color="#089a66">From any corner,</Label>
    <Label x={BX + 20} y={320} start={start} end={end}>the two pieces are equal</Label>
  </>
);
const PairTicks: React.FC<{ starts: number[] }> = ({ starts }) => (
  <>
    {(['c', 'x', 'y'] as const).map((l, i) => ([`${l}1`, `${l}2`] as K[]).map((k) => {
      const [a, b] = seg(GS, k);
      return <Ticks key={k} a={a} b={b} n={i + 1} start={starts[i]} color={INK} />;
    }))}
  </>
);
const S1Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const L = scene.lines.map((l) => l.from);
  const d = [wf(scene, 0, 'three'), wf(scene, 0, 'spots'), wf(scene, 0, 'where')];
  const cut = wf(scene, 1, 'cut'), six = wf(scene, 1, 'six');
  const pAt = (i: number) => Math.round(cut + ((six - cut) * i) / 5);
  const n = ALL.filter((_, i) => f >= pAt(i)).length;
  const eq = wf(scene, 2, 'two');
  const mir = wf(scene, 3, 'line'), fold = wf(scene, 3, 'center');
  const rad = wf(scene, 4, 'draw'), ang = wf(scene, 5, 'right'), sq = wf(scene, 5, 'little'), both = wf(scene, 5, 'both'), n3 = wf(scene, 5, 'three');
  // fold the lower half of the kite at the right corner over the mirror line
  const u = unit(g.B, g.O), h = (g.TB.x - g.B.x) * u.x + (g.TB.y - g.B.y) * u.y, foot = add(g.B, u, h);
  const c = Math.cos(Math.PI * ease(f, fold, 44));
  const flap = p_(foot.x + (g.TB.x - foot.x) * c, foot.y + (g.TB.y - foot.y) * c);
  return (
    <>
      <Svg>
        <Base g={g} />
        <Radii start={rad} fill={sq} />
        {ALL.map((k, i) => <Pc key={k} k={k} start={pAt(i)} />)}
        {f >= fold && f < L[4] + 8 && <polygon points={[g.B, g.O, flap].map((q) => `${q.x},${q.y}`).join(' ')} fill="rgba(232,120,12,0.32)" stroke={ORG} strokeWidth={5} opacity={fo(f, fold, L[4] + 8)} />}
        <Ln a={g.B} b={add(g.O, u, 70)} start={mir} end={L[4] + 8} dash="16 14" w={6} />
        <Dots starts={d} />
        {d.map((s, i) => <Pulse key={i} p={[g.TA, g.TH, g.TB][i]} start={s} r={30} />)}
        <PairTicks starts={[eq, eq + 14, eq + 28]} />
        <Pulse p={g.C} start={wf(scene, 4, 'square')} r={50} color={GRN} />
        <RA p={g.TA} u={p_(1, 0)} v={p_(0, -1)} start={ang} />
        <RA p={g.TB} u={p_(1, 0)} v={p_(0, -1)} start={ang + 8} />
        <Tx x={272} y={592} start={sq + 10} color="#089a66">3</Tx>
        <Tx x={380} y={706} start={sq + 10} color="#089a66">3</Tx>
        <PcLabel k="c1" start={n3}>3</PcLabel>
        <PcLabel k="c2" start={n3}>3</PcLabel>
      </Svg>
      <Label y={220} end={L[1]}>Where does it touch?</Label>
      <Chip x={BX} y={330} start={d[2] + 6} end={L[1]} color={INK} size={60}>3 touch points</Chip>
      <Label y={220} start={L[1]} end={L[2]}>Count the pieces:</Label>
      {f >= cut && f < L[2] && <div style={{ position: 'absolute', left: BX + 550, top: 170, fontSize: 130, fontWeight: 900, lineHeight: 1.2, color: VIO, opacity: 1 - ease(f, L[2] - 7, 7) }}>{n}</div>}
      <Chip x={BX} y={480} start={wf(scene, 1, 'two')} end={L[2] + 24} color={VIO} size={60}>2 at each corner</Chip>
      <Rule start={L[2]} />
      <Chip x={BX} y={490} start={mir} end={L[4] + 8} color={ORG} size={60}>Why? A mirror line!</Chip>
      <Label y={500} start={L[4]} end={L[5]} color="#089a66">Now the square corner</Label>
      <Label y={500} start={L[5]} color="#089a66">Radius meets leg: right angle</Label>
      <Label y={600} start={sq}>So this is a little square</Label>
      <EqSplit x={BX} y={690} size={64} parts={[[W('Both pieces'), both], [T`= 3`, n3]]} />
    </>
  );
};

const S1Add: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((l) => l.from);
  const x0 = wf(scene, 0, 'x'), y0 = wf(scene, 0, 'y');
  const x1 = wf(scene, 1, 'x'), y1 = wf(scene, 1, 'y'), n15 = wf(scene, 1, 'fifteen');
  const t = [wf(scene, 2, 'three'), wf(scene, 2, 'x'), wf(scene, 2, 'y')];
  const sec = wf(scene, 3, 'second'), ans = wf(scene, 4, 'thirty-six');
  const hide = wf(scene, 5, 'x');
  const lab = (k: K, s: number) => (
    <g key={k}>
      <PcLabel k={k} start={s} end={hide}>{k[0]}</PcLabel>
      <PcLabel k={k} start={hide - 7}>?</PcLabel>
    </g>
  );
  return (
    <>
      <Svg>
        <Base g={GS} />
        <Radii start={-99} fill={-99} />
        {ALL.map((k) => <Pc key={k} k={k} start={-99} />)}
        <Ln a={GS.A} b={GS.B} start={wf(scene, 1, 'long')} end={L[2]} color="rgba(51,51,51,0.18)" w={40} />
        <Dots />
        <PcLabel k="c1" start={-99}>3</PcLabel>
        <PcLabel k="c2" start={-99}>3</PcLabel>
        {lab('x1', x0)}{lab('x2', x0 + 8)}{lab('y2', y0)}{lab('y1', y0 + 8)}
        <LongDim g={GS} start={n15}>15</LongDim>
        {ROW1.map(([k, x], i) => <Fly key={k} k={k} x={x} y={292} start={t[i]} label={i ? k[0] : '3'} />)}
        {ROW2.map(([k, x], i) => <Fly key={k} k={k} x={x} y={492} start={sec + i * 12} label={i ? k[0] : '3'} />)}
      </Svg>
      <Label y={150} end={L[1]}>Name the other pairs:</Label>
      <Chip x={BX} y={270} start={x0} end={t[0]} color={VIO} size={60}>top pair: x and x</Chip>
      <Chip x={BX} y={400} start={y0} end={t[0]} color={ORG} size={60}>right pair: y and y</Chip>
      <EqSplit x={BX} y={140} size={64} parts={[[W('Long side:'), L[1]], [T`\textcolor{#7b61ff}{x}`, x1], [T`+\;\textcolor{#e8780c}{y}`, y1], [T`= 15`, n15]]} />
      <EqSplit x={BX} y={340} size={64} parts={[[T`3`, t[0]], [T`+\;x`, t[1]], [T`+\;y`, t[2]], [T`= 3`, wf(scene, 2, 'three', 1)], [T`+\;15`, wf(scene, 2, 'fifteen')], [T`= 18`, wf(scene, 2, 'eighteen')]]} />
      <EqSplit x={BX} y={550} size={64} parts={[[W('Perimeter'), wf(scene, 3, 'perimeter')], [T`= 2`, wf(scene, 3, 'two')], [T`\times\;18`, wf(scene, 3, 'eighteen')], [T`=`, wf(scene, 3, 'eighteen') + 10], [<Box key="b" at={ans} w={130}>36</Box>, wf(scene, 3, 'eighteen') + 10]]} />
      <ChoiceRow x={BX} y={705} start={L[3]} greenAt={ans + 4} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GS;
  const L = scene.lines.map((l) => l.from);
  const five = wf(scene, 0, 'five');
  const s3 = wf(scene, 1, 'three'), s4 = wf(scene, 1, 'four'), s5 = wf(scene, 1, 'five');
  const grow = wf(scene, 1, 'times'); // the 3, 4, 5 labels stay up >= 2 s
  const n9 = wf(scene, 1, 'nine'), n12 = wf(scene, 1, 'twelve'), n15 = wf(scene, 1, 'fifteen');
  const k = 1 / 3 + (2 / 3) * ease(f, grow, 36);
  const a = p_(200, 760 - 450 * k), b = p_(200 + 600 * k, 760);
  const circ = wf(scene, 2, 'circle'), take = wf(scene, 2, 'take'), off = wf(scene, 2, 'three', 1), l6 = wf(scene, 2, 'six'), l9 = wf(scene, 2, 'nine');
  const sw = wf(scene, 3, 'cover'), h6 = wf(scene, 3, 'six'), h9 = wf(scene, 3, 'nine');
  const t = ease(f, sw, 42), th = Math.atan2(450, 600);
  const angA = Math.PI / 2 + (th - Math.PI / 2) * t, angB = Math.PI + th * t;
  const endA = p_(g.A.x + 300 * Math.cos(angA), g.A.y + 300 * Math.sin(angA)), endB = p_(g.B.x + 450 * Math.cos(angB), g.B.y + 450 * Math.sin(angB));
  const cu = p_(0.8, 0.6);
  return (
    <>
      <Svg>
        {f < n15 && (
          <g opacity={1 - ease(f, n15 - 8, 8)}>
            <polygon points="200,760 800,760 200,310" fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 14" />
            <Side g={g} a={g.A} b={g.C} end={grow} color={VIO} size={76}>?</Side>
            <Side g={g} a={g.C} b={g.B} end={grow} color={VIO} size={76}>?</Side>
          </g>
        )}
        <LongDim g={g} start={-99} color={INK}>15</LongDim>
        {[0, 1, 2].map((i) => {
          const p = add(g.A, cu, 250 * i), q = add(g.A, cu, 250 * (i + 1));
          return (
            <g key={i}>
              <Ln a={p} b={add(q, cu, -14)} start={five - 21 + i * 7} end={grow} color={ORG} w={16} />
              <Side g={g} a={p} b={q} start={five} end={grow} color={ORG}>5</Side>
            </g>
          );
        })}
        {f >= s3 && (
          <g opacity={ease(f, s3, 10)}>
            <polygon points={`200,760 ${b.x},${b.y} ${a.x},${a.y}`} fill="rgba(60,130,246,0.12)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <polyline points="200,734 226,734 226,760" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        )}
        <Side g={g} a={p_(200, 610)} b={g.C} start={s3} end={grow}>3</Side>
        <Side g={g} a={g.C} b={p_(400, 760)} start={s4} end={grow}>4</Side>
        <Side g={g} a={p_(200, 610)} b={p_(400, 760)} off={-46} start={s5} end={grow}>5</Side>
        <Side g={g} a={g.A} b={g.C} start={n9} end={take}>9</Side>
        <Side g={g} a={g.C} b={g.B} start={n12} end={take}>12</Side>
        {f >= circ && <circle cx={g.O.x} cy={g.O.y} r={g.r} fill={C.primarySoft} stroke={GRN} strokeWidth={7} opacity={ease(f, circ, 10)} />}
        <Radii start={wf(scene, 2, 'radius')} fill={off} />
        <Tx x={380} y={706} start={wf(scene, 2, 'three')} color="#089a66">3</Tx>
        <Pc k="c1" start={off} /><Pc k="c2" start={off + 6} />
        <PcLabel k="c1" start={off}>3</PcLabel><PcLabel k="c2" start={off + 6}>3</PcLabel>
        <Pc k="x1" start={l6} color={f >= sw ? 'rgba(123,97,255,0.3)' : undefined} />
        <Pc k="y1" start={l9} color={f >= sw ? 'rgba(232,120,12,0.3)' : undefined} />
        <PcLabel k="x1" start={l6}>6</PcLabel><PcLabel k="y1" start={l9}>9</PcLabel>
        {f >= sw && (
          <>
            <line x1={g.A.x} y1={g.A.y} x2={endA.x} y2={endA.y} stroke={VIO} strokeWidth={18} />
            <line x1={g.B.x} y1={g.B.y} x2={endB.x} y2={endB.y} stroke={ORG} strokeWidth={18} />
          </>
        )}
        <Dot p={g.TH} start={sw + 42} />
        <PcLabel k="x2" start={h6}>6</PcLabel><PcLabel k="y2" start={h9}>9</PcLabel>
      </Svg>
      <Label y={140} end={wf(scene, 0, 'fifteen')}>Which triangle is it?</Label>
      <EqSplit x={BX} y={135} parts={[[T`15`, wf(scene, 0, 'fifteen')], [T`= 3`, wf(scene, 0, 'three')], [T`\times\;5`, five]]} />
      <EqSplit x={BX} y={230} parts={[[T`(3,`, s3], [T`4,`, s4], [T`5)`, s5], [T`\times\;3`, wf(scene, 1, 'three', 1)], [T`\;\to\; 9,`, n9], [T`12,`, n12], [T`15`, n15]]} />
      <Eq x={BX} y={335} start={l6} tex={T`9 - 3 = \textcolor{#7b61ff}{6}`} />
      <Eq x={BX} y={430} start={l9} tex={T`12 - 3 = \textcolor{#e8780c}{9}`} />
      <EqSplit x={BX} y={530} parts={[[T`\textcolor{#7b61ff}{6}`, h6], [T`+\;\textcolor{#e8780c}{9}`, h9], [T`= 15`, wf(scene, 3, 'fifteen')], [<span key="v" style={{ color: OK, fontWeight: 900, fontSize: 60 }}>✓ It fits!</span>, wf(scene, 3, 'fits')]]} />
      <EqSplit x={BX} y={630} parts={[[T`9`, wf(scene, 4, 'nine')], [T`+\;12`, wf(scene, 4, 'twelve')], [T`+\;15`, wf(scene, 4, 'fifteen')], [T`= \textcolor{#17a34a}{36}`, wf(scene, 4, 'thirty-six')]]} />
      <Chip x={BX} y={742} start={wf(scene, 5, 'solution')} end={L[6] + 7} color={GRN} size={52}>Same perimeter for every fit</Chip>
      <Chip x={BX} y={742} start={L[6]} color={VIO} size={52}>Looks like one you know? Try it</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((l) => l.from);
  const cur = L.filter((s) => f >= s).length - 1;
  const own = wf(scene, 0, 'each');
  const strike = [wf(scene, 0, 'but'), wf(scene, 1, 'forgot'), wf(scene, 2, 'half'), INF, wf(scene, 4, "aren't")][cur];
  const gray = '#c9cedb';
  const miss = (k: K) => (cur === 0 && k === 'c2' && f < own) || (cur === 1 && k[0] === 'c');
  const sq = cur === 3 || (cur === 4 && f < wf(scene, 4, "aren't") + 10); // all four square sides red, until the two radii leave
  const col = (k: K) => (miss(k) ? RED : cur === 2 && ['c1', 'x2', 'y1'].includes(k) ? gray : sq && k[0] === 'c' ? RED : COL(k));
  const inside = wf(scene, 4, 'radii');
  const fade = cur === 4 ? 1 - ease(f, wf(scene, 4, "aren't"), 20) : 1;
  const row = 300;
  return (
    <>
      <Svg>
        <Base g={GS} />
        {cur === 3 || cur === 4 ? (
          <g opacity={fade}>
            <rect x={200} y={610} width={150} height={150} fill="rgba(239,67,67,0.14)" />
            <Ln a={GS.O} b={GS.TA} start={-99} color={RED} w={16} />
            <Ln a={GS.O} b={GS.TB} start={-99} color={RED} w={16} />
            <Tx x={272} y={592} start={-99} color={RED}>3</Tx>
            <Tx x={384} y={706} start={-99} color={RED}>3</Tx>
            <Pulse p={mid(GS.O, GS.TA)} start={inside} r={40} color={RED} />
            <Pulse p={mid(GS.O, GS.TB)} start={inside + 8} r={40} color={RED} />
          </g>
        ) : null}
        {ALL.map((k) => (
          <g key={k}>
            {miss(k) && <Pc k={k} start={-99} color="#fff" w={20} />}
            <Pc k={k} start={-99} color={col(k)} dash={miss(k) ? '14 12' : undefined} w={miss(k) ? 12 : 18} />
            <PcLabel k={k} start={-99} color={miss(k) ? RED : cur === 2 && col(k) === gray ? C.muted : sq && k[0] === 'c' ? RED : undefined}>{miss(k) ? '✗' : k[0] === 'c' ? '3' : k[0]}</PcLabel>
          </g>
        ))}
        <Dots />
        <LongDim g={GS} start={-99}>15</LongDim>
      </Svg>
      <ChoiceRow x={BX} y={140} bad={[2, 1, 0, 4, 4][cur]} strikeAt={strike} />
      <Card x={BX - 10} y={270} w={910} h={400} start={-99} />
      <Label x={BX + 30} y={row} size={56} color={RED}>{["The corner's 3, just once", 'Only the long side, doubled', 'One piece per corner', 'All four sides of the square', 'All four sides of the square'][cur]}</Label>
      <Eq x={BX + 30} y={row + 110} start={wf(scene, 0, 'counts')} end={L[1]} tex={T`2 \times 15 + 3 = 33`} size={72} />
      <Label x={BX + 30} y={row + 240} start={own} end={L[1]} size={56} color="#089a66">Each leg has its own 3</Label>
      <Eq x={BX + 30} y={row + 110} start={wf(scene, 1, 'doubled')} end={L[2]} tex={T`2 \times 15 = 30`} size={72} />
      <Label x={BX + 30} y={row + 240} start={wf(scene, 1, 'forgot')} end={L[2]} size={56}>Square corner forgotten</Label>
      <Eq x={BX + 30} y={row + 110} start={wf(scene, 2, 'took')} end={L[3]} tex={T`3 + 15 = 18`} size={72} />
      <Label x={BX + 30} y={row + 240} start={wf(scene, 2, 'each')} end={L[3]} size={56}>Only half the trip</Label>
      <EqSplit x={BX + 30} y={row + 110} size={72} parts={[[T`30`, wf(scene, 3, 'thirty')], [T`+\,12 = 42`, wf(scene, 3, 'twelve')]]} />
      <Label x={BX + 30} y={row + 240} start={wf(scene, 4, 'two')} size={56}>Two of them are inside!</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const n50 = wf(scene, 0, 'fifty'), c = wf(scene, 1, 'circle'), r = wf(scene, 1, 'radius'), n10 = wf(scene, 1, 'ten'), w = wf(scene, 1, 'what');
  return (
    <>
      <VCard a1={wf(scene, 0, 'hypotenuse')} a2={c} a3={n10} />
      <Svg>
        <Base g={G0} />
        <OffLabels hyp="50" rad="10" hypAt={n50} radAt={r} numAt={n10} qAt={w} />
        <Pulse p={p_(546, 541)} start={n50} r={44} />
      </Svg>
      <Chip x={1040} y={560} start={0} end={w + 7} color={GRN} size={76}>Your turn!</Chip>
      <Chip x={1040} y={560} start={w} color={VIO} soft size={76}>Perimeter = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Svg><Base g={G0} /><OffLabels hyp="50" rad="10" qAt={-99} /></Svg>
    <Countdown scene={scene} seconds={5} x={1620} y={440} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = scene.lines.map((l) => l.from);
  const n10 = wf(scene, 0, 'ten'), x = wf(scene, 0, 'x'), y = wf(scene, 0, 'y'), n50 = wf(scene, 0, 'fifty');
  const t = [wf(scene, 1, 'one'), wf(scene, 1, 'piece'), wf(scene, 1, 'each')];
  const sixty = wf(scene, 1, 'sixty'), dbl = wf(scene, 1, 'double'), ans = wf(scene, 2, 'one');
  const s30 = wf(scene, 3, 'thirty'), s40 = wf(scene, 3, 'forty'), s50 = wf(scene, 3, 'fifty'), sum = wf(scene, 3, 'add'), tot = wf(scene, 3, 'one');
  const g = GS;
  return (
    <>
      <Svg>
        <Base g={g} />
        <Radii start={n10 - 20} fill={n10 - 20} />
        {ALL.map((k) => <Pc key={k} k={k} start={k[0] === 'c' ? 0 : k[0] === 'x' ? x : y} />)}
        <Dots />
        <PcLabel k="c1" off={58} start={n10} end={L[3]}>10</PcLabel>
        <PcLabel k="c2" start={n10} end={L[3]}>10</PcLabel>
        <PcLabel k="x1" start={x} end={L[3]}>x</PcLabel><PcLabel k="x2" start={x} end={L[3]}>x</PcLabel>
        <PcLabel k="y1" start={y} end={L[3]}>y</PcLabel><PcLabel k="y2" start={y} end={L[3]}>y</PcLabel>
        <LongDim g={g} start={n50}>50</LongDim>
        <Side g={g} a={g.A} b={g.C} off={62} start={s30} size={64}>30</Side>
        <Side g={g} a={g.C} b={g.B} off={50} start={s40} size={64}>40</Side>
        <Pulse p={p_(584, 423)} start={s50} r={50} />
        {ROW1.map(([k, bx], i) => <Fly key={k} k={k} x={bx} y={292} start={t[i]} label={i ? k[0] : '10'} />)}
      </Svg>
      <EqSplit x={BX} y={250} size={64} end={t[0]} parts={[[W('At the square corner:'), -99], [T`10`, n10]]} />
      <EqSplit x={BX} y={140} size={64} parts={[[W('Long side:'), x], [T`\textcolor{#7b61ff}{x}`, x], [T`+\;\textcolor{#e8780c}{y}`, y], [T`= 50`, n50]]} />
      <EqSplit x={BX} y={340} size={64} parts={[[T`10`, wf(scene, 1, 'ten')], [T`+\;50`, wf(scene, 1, 'fifty')], [T`= 60`, sixty]]} />
      <EqSplit x={BX} y={460} size={64} parts={[[W('Perimeter'), dbl - 20], [T`= 2 \times 60`, dbl], [T`=`, dbl + 8], [<Box key="b" at={ans} w={170}>120</Box>, dbl + 8]]} />
      <Chime start={lineEnd(scene, 2)} />
      <Label y={600} start={L[3]} color="#089a66">Check:</Label>
      <EqSplit x={BX} y={690} size={64} parts={[[T`30`, sum], [T`+\;40`, sum + 5], [T`+\;50`, sum + 10], [T`= 120`, tot]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = scene.lines[1].from;
  const eq = wf(scene, 0, 'two'), match = wf(scene, 2, 'matching');
  return (
    <>
      <Svg>
        <Base g={GS} />
        {ALL.map((k) => <Pc key={k} k={k} start={-99} />)}
        {(['c', 'x', 'y'] as const).flatMap((l, i) => ([`${l}1`, `${l}2`] as K[]).flatMap((k) => [eq, match].map((s) => <Pulse key={k + s} p={mid(...seg(GS, k))} start={s + i * 14} r={36} color={COL(k)} />)))}
        <Dots />
        <PairTicks starts={[eq, eq + 14, eq + 28]} />
      </Svg>
      <Rule />
      <Card x={BX - 20} y={480} w={900} h={340} start={L1} color={VIO} />
      <Label x={BX + 20} y={505} start={L1} color={VIO}>In a right triangle:</Label>
      <Label x={BX + 20} y={600} start={wf(scene, 1, 'long')} size={56}>perimeter =</Label>
      <Label x={BX + 20} y={700} start={wf(scene, 1, 'long')} size={56}><Tex tex={T`2 \times (`} size={62} />long side + radius<Tex tex=")" size={62} /></Label>
      <SignOff start={wf(scene, 2, 'happy')} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-pieces': S1Pieces, 'sol1-add': S1Add, sol2: Sol2,
  traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle, 15, 3 and "?" on both legs. No touch points, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Both Legs', <span key="b" style={{ color: RED }}>Missing</span>]}>
    <svg width={680} height={400} viewBox="116 420 770 370">
      <Base g={G0} />
      <OffLabels hyp="15" rad="3" qAt={-99} tag={false} />
    </svg>
  </ThumbFrame>
);
