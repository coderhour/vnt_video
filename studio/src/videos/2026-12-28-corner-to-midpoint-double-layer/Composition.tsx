import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-corner-to-midpoint-double-layer';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const PUR = '#7b61ff';
const SHEET = '#e8eef6';
const STAY = '#cfdaec';
const EDGE = '#333333';
const AMBR = '#f5a524';
const TEAL = '#14b8a6';
const ORG = '#fb923c';
const GRY = '#8a91a0';
const BG = '#f6f7fb';
const SLATE = '#6f87ad';

type Words = Record<string, [string, number][]>;
// hyphenated words split ("forty-five" -> forty, five), so cues can name either part
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (math coordinates, y up): sheet w x h, A=(0,0), M=(d,h) on CD, fold A onto M ----------
type Pt = [number, number];
type M = (p: Pt) => Pt;
const mkM = (k: number, ox: number, oy: number): M => (p) => [ox + k * p[0], oy - k * p[1]];
const geom = (w: number, h: number, d: number) => {
  const n = d * d + h * h;
  const c = n / 2;
  const kk = (d * w - c) / n;
  const Kx = w - 2 * kk * d;
  const Ky = -2 * kk * h;
  const t = (w - d) / (Kx - d);
  return {
    w, h, d,
    A: [0, 0] as Pt, B: [w, 0] as Pt, C: [w, h] as Pt, D: [0, h] as Pt, M: [d, h] as Pt,
    P: [0, c / h] as Pt, Q: [w, (c - d * w) / h] as Pt, K: [Kx, Ky] as Pt, R: [w, h + t * (Ky - h)] as Pt,
  };
};
type G = ReturnType<typeof geom>;
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Point X of the lower quad while the flap is flipped by fraction u (0 flat ... 1 folded over the crease). */
const flip = (g: G, X: Pt, u: number): Pt => {
  const vx = g.Q[0] - g.P[0], vy = g.Q[1] - g.P[1];
  const n = Math.hypot(vx, vy);
  const ux = vx / n, uy = vy / n;
  const dd = (X[0] - g.P[0]) * ux + (X[1] - g.P[1]) * uy;
  const fx = g.P[0] + ux * dd, fy = g.P[1] + uy * dd;
  const cs = Math.cos(Math.PI * u);
  return [fx + (X[0] - fx) * cs, fy + (X[1] - fy) * cs];
};
const sp = (m: M, a: Pt[]) => a.map((p) => m(p).join(',')).join(' ');
const pathOpen = (m: M, a: Pt[]) => 'M' + a.map((p) => m(p).join(' ')).join(' L');

const EX = geom(12, 12, 6);
const GV = geom(24, 36, 12);
const m45 = mkM(45, 220, 770);
const mV = mkM(15, 220, 770);

// ---------- svg building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
    </defs>
    {children}
  </svg>
);

const Tx: React.FC<{ x: number; y: number; t: React.ReactNode; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; bump?: number }> = ({
  x, y, t, start = 0, end = INF, size = 48, color = C.ink, anchor = 'middle', weight = 900, bump,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 6, 6));
  const b = bump === undefined ? 1 : 1 + 0.3 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - bump) / 24)));
  return (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o}
      transform={`translate(${x} ${y}) scale(${b}) translate(${-x} ${-y})`} stroke={BG} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">
      {t}
    </text>
  );
};

/** Straight or curved arrow with a head at the end. */
const Arrow: React.FC<{ a: Pt; b: Pt; c?: Pt; color: string; start: number; end?: number; w?: number; grow?: number }> = ({ a, b, c, color, start, end = INF, w = 9, grow = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, grow);
  const cc = c ?? mid(a, b);
  const q = (t: number): Pt => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * cc[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * cc[1] + t * t * b[1]];
  const e = q(p);
  const pr = q(Math.max(0, p - 0.05));
  const ang = Math.atan2(e[1] - pr[1], e[0] - pr[0]);
  const steps = 24;
  const hl = 28;
  const base: Pt = [e[0] - 0.8 * hl * Math.cos(ang), e[1] - 0.8 * hl * Math.sin(ang)];
  const shaft = Array.from({ length: steps }, (_, i) => q((p * i) / steps)).filter((pt) => Math.hypot(pt[0] - e[0], pt[1] - e[1]) > hl);
  const path = 'M' + [a, ...shaft, ...(p > 0.08 ? [base] : [])].map((pt) => pt.join(' ')).join(' L');
  const h1: Pt = [e[0] - hl * Math.cos(ang - 0.45), e[1] - hl * Math.sin(ang - 0.45)];
  const h2: Pt = [e[0] - hl * Math.cos(ang + 0.45), e[1] - hl * Math.sin(ang + 0.45)];
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.08 && <polygon points={`${e.join(',')} ${h1.join(',')} ${h2.join(',')}`} fill={color} />}
    </g>
  );
};

const unit = (c: Pt, p: Pt): Pt => {
  const n = Math.hypot(p[0] - c[0], p[1] - c[1]);
  return [(p[0] - c[0]) / n, (p[1] - c[1]) / n];
};
/** Right-angle mark at corner `c`, between directions to `a` and `b` (px coordinates). */
const RA: React.FC<{ c: Pt; a: Pt; b: Pt; size?: number; color?: string; start: number; end?: number }> = ({ c, a, b, size = 24, color = EDGE, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ua = unit(c, a), ub = unit(c, b);
  const p1: Pt = [c[0] + ua[0] * size, c[1] + ua[1] * size];
  const p3: Pt = [c[0] + ub[0] * size, c[1] + ub[1] * size];
  const p2: Pt = [p1[0] + ub[0] * size, p1[1] + ub[1] * size];
  return <polyline points={`${p1.join(',')} ${p2.join(',')} ${p3.join(',')}`} fill="none" stroke={color} strokeWidth={5} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};

/** Angle arc at c between directions to a and b (px). */
const Arc: React.FC<{ c: Pt; a: Pt; b: Pt; r: number; color: string; start: number; end?: number }> = ({ c, a, b, r, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ua = unit(c, a), ub = unit(c, b);
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const sw = cross > 0 ? 1 : 0;
  const d = `M${c[0] + ua[0] * r} ${c[1] + ua[1] * r} A${r} ${r} 0 0 ${sw} ${c[0] + ub[0] * r} ${c[1] + ub[1] * r}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; start: number; end?: number; dash?: string; op?: number; grow?: number }> = ({ a, b, color, w = 8, start, end = INF, dash, op = 1, grow = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = lerpP(a, b, ease(f, start, grow));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};

const Shape: React.FC<{ pts: string; fill: string; fillOp?: number; stroke?: string; sw?: number; start: number; end?: number; flash?: number }> = ({ pts, fill, fillOp = 0.3, stroke, sw = 5, start, end = INF, flash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fl = flash === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 34)));
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return <polygon points={pts} fill={fill} fillOpacity={(fillOp + 0.3 * fl) * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={o} />;
};

/** The sheet: faint original outline, the part that stayed, the lower quad flipped by u (the flap), the crease. */
const Fold: React.FC<{ g: G; m: M; u: number; quadOp?: number; tint?: number; stayedFill?: string; stayedOp?: number; outline?: boolean }> = ({
  g, m, u, quadOp = 1, tint = 0, stayedFill = SHEET, stayedOp = 1, outline = true,
}) => {
  const q: Pt[] = [g.P, g.A, g.B, g.Q].map((p) => flip(g, p, u));
  const stroke = interpolateColors(u, [0, 1], [EDGE, PUR]);
  const purOp = 0.25 * Math.max(u, tint);
  return (
    <g>
      {outline && <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill="none" stroke="#9aa3b5" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />}
      <polygon points={sp(m, [g.P, g.D, g.C, g.Q])} fill={stayedFill} opacity={stayedOp} />
      <polygon points={sp(m, q)} fill={SHEET} opacity={quadOp * (1 - u)} />
      <polygon points={sp(m, q)} fill={PUR} fillOpacity={purOp} opacity={quadOp} />
      <path d={pathOpen(m, [g.P, g.D, g.C, g.Q])} fill="none" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" strokeOpacity={stayedOp} />
      <path d={pathOpen(m, q)} fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" opacity={quadOp} />
      {u > 0.04 && <line x1={m(g.P)[0]} y1={m(g.P)[1]} x2={m(g.Q)[0]} y2={m(g.Q)[1]} stroke={EDGE} strokeWidth={4} strokeDasharray="14 10" opacity={quadOp * Math.min(1, u * 4)} />}
    </g>
  );
};

/** The part past BC (triangle Q R K), amber. */
const Over: React.FC<{ g: G; m: M; start: number; op?: number; end?: number }> = ({ g, m, start, op = 0.55, end }) => (
  <Shape pts={sp(m, [g.Q, g.R, g.K])} fill={AMBR} fillOp={op} stroke={AMBR} start={start} end={end} />
);

/** Corner letters. */
const Letters: React.FC<{ g: G; m: M; start?: number; mStart?: number; bDy?: number }> = ({ g, m, start = 0, mStart = start, bDy = 22 }) => (
  <>
    <Tx x={m(g.A)[0] - 36} y={m(g.A)[1] - 6} t="A" start={start} />
    <Tx x={m(g.B)[0] + 40} y={m(g.B)[1] + bDy} t="B" start={start} />
    <Tx x={m(g.C)[0] + 40} y={m(g.C)[1] - 6} t="C" start={start} />
    <Tx x={m(g.D)[0] - 36} y={m(g.D)[1] - 6} t="D" start={start} />
    <Tx x={m(g.M)[0]} y={m(g.M)[1] - 46} t="M" start={mStart} />
  </>
);

// ---------- text / rows ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({
  x, y, start, end = INF, tex, size = 58, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 58, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Trapezoid area row: "a + b" first, the fraction once "over two" is said, then times h, then the result. */
const TrapRow: React.FC<{ x: number; y: number; a: number; b: number; h: number; res: string; sAB: number; sOver: number; sTimes: number; sRes: number; end?: number; lastColor?: string }> = ({
  x, y, a, b, h, res, sAB, sOver, sTimes, sRes, end = INF, lastColor,
}) => (
  <>
    <EqSplit x={x} y={y} end={Math.min(sOver, end)} parts={[[`${a} + ${b}`, sAB]]} />
    <EqSplit x={x} y={y} end={end} lastColor={lastColor} parts={[[T`\dfrac{${a} + ${b}}{2}`, sOver], [T`{}\times ${h}`, sTimes], [T`= ${res}`, sRes]]} />
  </>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; op?: number }> = ({ x, y, w, h, start, color = RED, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * op }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; op?: number; children: React.ReactNode }> = ({ from = 0, to = INF, op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8)) * op;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five value chips (no letters: A, B, C... are the figure's points) ----------
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 900 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><b style={{ fontWeight: 800 }}>{children}</b></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 900, y = 110, w = 980, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Square sheet <I>ABCD</I> has {mk(m1, 'side length 12')}, and <I>M</I> is the {mk(m2, <>midpoint of side <I>CD</I></>)}. The sheet is folded once along a straight line so that {mk(m3, <>corner <I>A</I> lands on <I>M</I></>)}. What is the area of the part of the folded sheet that is {mk(m4, 'two layers thick')}?
    </div>
  );
};
const CHOICES: React.ReactNode[] = ['45', '51', <Tex key="c" tex={T`\dfrac{105}{2}`} size={56} />, '54', '72'];
const RIGHT = 2;
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', alignItems: 'center', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === RIGHT && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {green ? <Tex tex={T`\dfrac{105}{2}`} size={56} color="#fff" /> : c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Pill: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ display: 'inline-block', background: '#fff', color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</span>
);

/** Flat sheet at exact scale: corners, M with equal ticks, dashed AM; "12" under AB. */
const FlatSheet: React.FC<{ g: G; m: M; p12?: number; pM?: number; arrow?: number; side?: string; mStart?: number }> = ({ g, m, p12, pM, arrow = INF, side = '12', mStart = 0 }) => {
  const tick = (x: number) => <line x1={m([x, g.h])[0]} y1={m([x, g.h])[1] - 14} x2={m([x, g.h])[0]} y2={m([x, g.h])[1] + 14} stroke={OK} strokeWidth={7} />;
  const pa = m(g.A), pm = m(g.M);
  return (
    <>
      <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
      <line x1={pa[0]} y1={pa[1]} x2={pm[0]} y2={pm[1]} stroke={GRY} strokeWidth={5} strokeDasharray="10 8" />
      {tick(g.d / 2)}
      {tick((g.d + g.w) / 2)}
      <circle cx={pm[0]} cy={pm[1]} r={9} fill={PUR} />
      <Tx x={pa[0] - 36} y={pa[1] - 6} t="A" />
      <Tx x={m(g.B)[0] + 40} y={m(g.B)[1] - 6} t="B" />
      <Tx x={m(g.C)[0] + 40} y={m(g.C)[1] - 6} t="C" />
      <Tx x={m(g.D)[0] - 36} y={m(g.D)[1] - 6} t="D" />
      <Tx x={pm[0]} y={pm[1] - 46} t="M" start={mStart} bump={pM} />
      <Tx x={m([g.w / 2, 0])[0]} y={pa[1] + 38} t={side} bump={p12} />
      <Arrow a={[pa[0] + 30, pa[1] - 40]} b={[pm[0] - 12, pm[1] + 36]} c={[pa[0] + 30, pa[1] - 0.7 * (pa[1] - pm[1])]} color={PUR} start={arrow} w={9} grow={30} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pa = m45(EX.A);
  const s = wf(scene, 0, 'one');
  const lift = 26 * Math.sin(Math.PI * ease(f, s, 50));
  const cur = (dx: number, dy: number): string => `${pa[0] + dx},${pa[1] + dy} ${pa[0] + 80 + dx},${pa[1] + dy} ${pa[0] + dx},${pa[1] - 80 + dy}`;
  return (
    <Svg>
      <g transform="translate(470 -20)">
        <FlatSheet g={EX} m={m45} />
        <polygon points={cur(0, 0)} fill="#000" fillOpacity={0.14 * Math.min(1, lift / 8)} />
        <polygon points={cur(lift * 0.7, -lift * 0.7)} fill="#fff" stroke={EDGE} strokeWidth={4} strokeLinejoin="round" opacity={Math.min(1, lift / 6)} />
        <circle cx={pa[0] + 20 + lift * 0.7} cy={pa[1] - 20 - lift * 0.7} r={26} fill="#f3c9a0" stroke={EDGE} strokeWidth={4} opacity={ease(f, s - 6, 8) * (1 - ease(f, s + 44, 10))} />
      </g>
    </Svg>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string) => wf(scene, i, p);
  const pulses = [w(3, 'forty five'), w(3, 'fifty one'), w(3, 'one hundred five'), w(3, 'fifty four'), w(3, 'seventy two')];
  return (
    <>
      <Svg>
        <FlatSheet g={EX} m={m45} p12={w(0, 'twelve')} pM={w(0, 'm')} arrow={w(1, 'lands')} />
      </Svg>
      <QCard m1={w(0, 'side')} m2={w(0, 'midpoint')} m3={w(1, 'corner')} m4={w(2, 'two layers')} />
      <ChoiceRow x={900} y={570} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = wf(scene, 0, 'spots');
  const tag = wf(scene, 0, 'paper');
  return (
    <>
      <Svg>
        <FlatSheet g={EX} m={m45} arrow={0} />
        <g opacity={ease(f, on, 12)}>
          <rect x={920} y={790} width={250} height={26} rx={8} fill={SHEET} stroke={EDGE} strokeWidth={5} />
          <rect x={940} y={760} width={250} height={26} rx={8} fill="#d9d2ff" stroke={PUR} strokeWidth={5} />
        </g>
      </Svg>
      <QCard />
      <ChoiceRow x={900} y={570} />
      <Chip x={1240} y={742} start={tag} color={PUR} soft>2 layers</Chip>
    </>
  );
};

const mP = mkM(30, 90, 770);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><FlatSheet g={EX} m={mP} arrow={0} /></Svg>
    <QCard x={960} w={920} />
    <ChoiceRow x={960} y={630} />
    <Countdown scene={scene} seconds={5} x={730} y={290} tick={TICK} />
  </>
);

// ---------- shared labels ----------
const PL: React.FC<{ g: G; m: M; start?: number }> = ({ g, m, start = 0 }) => <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" anchor="end" start={start} />;
const QL: React.FC<{ g: G; m: M; start?: number }> = ({ g, m, start = 0 }) => <Tx x={m(g.Q)[0] - 26} y={m(g.Q)[1] + 34} t="Q" anchor="end" start={start} />;
const KL: React.FC<{ g: G; m: M; start?: number }> = ({ g, m, start = 0 }) => <Tx x={m(g.K)[0] + 22} y={m(g.K)[1]} t="K" anchor="start" start={start} />;
const Dbl: React.FC<{ g: G; m: M; start: number; op?: number; end?: number }> = ({ g, m, start, op = 0.45, end }) => (
  <Shape pts={sp(m, [g.P, g.M, g.R, g.Q])} fill={PUR} fillOp={op} start={start} end={end} />
);
const Half = (n: number) => T`${n}\dfrac{1}{2}`;

// ---------- solution 1: crease ----------
const Crease: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L4, L5, L7] = [1, 4, 5, 7].map((i) => at(scene, i));
  const dotStart = w(0, 'point');
  const dotEnd = L1 + 10;
  const tt = 0.12 + 0.76 * ease(f, dotStart, 100);
  const X = lerpP(g.P, g.Q, tt);
  const dotOn = f >= dotStart && f < dotEnd ? ease(f, dotStart, 8) * (1 - ease(f, dotEnd - 8, 8)) : 0;
  const pxX = m(X), pxA = m(g.A), pxM = m(g.M);
  const tick = (p: Pt, q: Pt): React.ReactElement => {
    const c = lerpP(p, q, 0.5);
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const n = Math.hypot(dx, dy);
    return <line x1={c[0] - (dy / n) * 14} y1={c[1] + (dx / n) * 14} x2={c[0] + (dy / n) * 14} y2={c[1] - (dx / n) * 14} stroke={OK} strokeWidth={7} />;
  };
  const xToVal = w(4, 'seven');
  const yToVal = w(7, 'one and a half');
  const RX = 900;
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  return (
    <>
      <Svg>
        <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
        <Seg a={m(g.P)} b={m(g.Q)} color={EDGE} w={5} dash="14 10" start={w(0, 'every')} />
        <Letters g={g} m={m} />
        <Tx x={m([6, 0])[0]} y={m([0, 0])[1] + 38} t="12" />
        {dotOn > 0 && (
          <g opacity={dotOn}>
            <line x1={pxX[0]} y1={pxX[1]} x2={pxA[0]} y2={pxA[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" opacity={0.7} />
            <line x1={pxX[0]} y1={pxX[1]} x2={pxM[0]} y2={pxM[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" />
            {tick(pxX, pxA)}
            {tick(pxX, pxM)}
            <circle cx={pxX[0]} cy={pxX[1]} r={13} fill={OK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {/* L1: P, AP = x, PM = x, PD = 12 - x */}
        <PL g={g} m={m} start={w(1, 'p')} />
        <Seg a={m(g.A)} b={m(g.P)} color={OK} w={10} start={w(1, 'a p be x')} />
        <Seg a={m(g.P)} b={m(g.M)} color={OK} w={10} start={w(1, 'p m is')} end={at(scene, 2)} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="x" start={w(1, 'be x', 1)} end={xToVal} anchor="end" color={OK} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="7½" start={xToVal} anchor="end" color={OK} />
        <Tx x={(m(g.P)[0] + m(g.M)[0]) / 2 + 34} y={(m(g.P)[1] + m(g.M)[1]) / 2 + 34} t="x" start={w(1, 'is x', 1)} end={at(scene, 2)} color={OK} />
        <Tx x={m(g.D)[0] - 24} y={leftMid(g.D, g.P)} t="12 − x" start={w(1, 'minus x')} end={L5} anchor="end" color={TEAL} />
        {/* L2: DM = 6, triangle PDM */}
        <Tx x={(m(g.D)[0] + m(g.M)[0]) / 2} y={m(g.D)[1] - 38} t="6" start={w(2, 'six')} />
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={w(2, 'triangle')} end={L5} />
        <RA c={m(g.D)} a={m(g.M)} b={m(g.P)} start={w(2, 'square')} end={L5} />
        {/* L5-L7: Q, y, QA, QM */}
        <QL g={g} m={m} start={w(5, 'q')} />
        <Seg a={m(g.B)} b={m(g.Q)} color={OK} w={10} start={w(5, 'call b q')} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q) - 4} t="y" start={w(5, 'q y', 1)} end={yToVal} anchor="start" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q) - 4} t="1½" start={yToVal} anchor="start" color={OK} />
        <Seg a={m(g.Q)} b={m(g.A)} color={GRY} w={5} dash="10 9" start={w(5, 'q a squared')} grow={14} />
        <Seg a={m(g.Q)} b={m(g.M)} color={GRY} w={5} dash="10 9" start={w(6, 'q m squared')} grow={14} />
        <Shape pts={sp(m, [g.M, g.C, g.Q])} fill={TEAL} fillOp={0.25} start={w(6, 'because')} end={L7} />
        <RA c={m(g.C)} a={m(g.M)} b={m(g.Q)} start={w(6, 'because')} end={L7} />
        <Tx x={(m(g.M)[0] + m(g.C)[0]) / 2} y={m(g.D)[1] - 38} t="6" start={w(6, 'six', 0, 0, 1)} />
        <Tx x={m(g.C)[0] - 24} y={380} t="12 − y" start={w(6, 'minus y')} anchor="end" color={TEAL} />
      </Svg>
      <EqSplit x={RX} y={190} end={L5} parts={[[T`AP = PM = x`, w(1, 'too')]]} />
      <EqSplit x={RX} y={280} end={L5} parts={[[T`PD = 12 - x`, w(1, 'minus x')]]} />
      <EqSplit x={RX} y={380} end={L5} parts={[[T`x^2 =`, w(3, 'x squared')], [T`(12 - x)^2`, w(3, 'twelve')], [T`{}+ 6^2`, w(3, 'plus')]]} />
      <Eq x={RX} y={480} start={L4} end={w(4, 'cancel')} tex={T`x^2 = 144 - 24x + x^2 + 36`} />
      <Eq x={RX} y={480} start={w(4, 'cancel')} end={L5} tex={T`\cancel{x^2} = 144 - 24x + \cancel{x^2} + 36`} />
      <EqSplit x={RX} y={570} end={L5} parts={[[T`24x =`, w(4, 'twenty four')], [T`180`, w(4, 'one hundred eighty')]]} />
      <EqSplit x={RX} y={660} end={L5} lastColor={OK} parts={[[T`AP =`, w(4, 'a p is')], [Half(7), xToVal]]} />
      <EqSplit x={RX} y={190} parts={[[T`QA^2 =`, w(5, 'q a squared')], [T`12^2`, w(5, 'twelve')], [T`{}+ y^2`, w(5, 'plus')]]} />
      <EqSplit x={RX} y={280} parts={[[T`QM^2 =`, w(6, 'q m squared')], [T`6^2`, w(6, 'six')], [T`{}+ (12 - y)^2`, w(6, 'plus')]]} />
      <Eq x={RX} y={380} start={w(7, 'set')} end={w(7, 'and')} size={56} tex={T`144 + y^2 = 36 + 144 - 24y + y^2`} />
      <Eq x={RX} y={380} start={w(7, 'and')} size={56} tex={T`\cancel{144} + \cancel{y^2} = 36 + \cancel{144} - 24y + \cancel{y^2}`} />
      <EqSplit x={RX} y={470} parts={[[T`24y =`, w(7, 'twenty four')], [T`36`, w(7, 'thirty six')]]} />
      <EqSplit x={RX} y={560} lastColor={OK} parts={[[T`BQ =`, w(7, 'b q is')], [Half(1), yToVal]]} />
    </>
  );
};

// ---------- solution 1: area ----------
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const flipAt = w(2, 'fold');
  const u = ease(f, flipAt, 34);
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  const up = (p: Pt): string => `${p[0]},${p[1] - 14} ${p[0] - 12},${p[1] + 10} ${p[0] + 12},${p[1] + 10}`;
  const mAP = m([0, 4.5]), mBQ = m([12, 0.75]);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} />
        <Shape pts={sp(m, [g.A, g.B, g.Q, g.P])} fill="#9db4d4" fillOp={0.45} start={w(0, 'moved')} end={flipAt} />
        <Letters g={g} m={m} />
        <PL g={g} m={m} />
        <QL g={g} m={m} />
        <Tx x={m([6, 0])[0]} y={m([0, 0])[1] + 38} t="12" start={0} bump={w(0, 'twelve')} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="7½" start={w(0, 'parallel')} end={flipAt} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q) - 4} t="1½" start={w(0, 'parallel')} end={flipAt} anchor="start" color={OK} />
        <polygon points={up([mAP[0] - 2, mAP[1]])} fill={OK} opacity={ease(f, w(0, 'parallel'), 8) * (1 - ease(f, flipAt, 8))} />
        <polygon points={up([mBQ[0] + 2, mBQ[1]])} fill={OK} opacity={ease(f, w(0, 'parallel'), 8) * (1 - ease(f, flipAt, 8))} />
        <Over g={g} m={m} start={w(2, 'outside')} />
        <KL g={g} m={m} start={w(2, 'k')} />
        <Dbl g={g} m={m} start={w(3, 'two layer')} />
      </Svg>
      <EqSplit x={940} y={250} parts={[[T`\dfrac{9}{2}`, w(1, 'nine')], [T`{}\times 12`, w(1, 'times')], [T`= 54`, w(1, 'fifty four')]]} />
      <EqSplit x={940} y={150} end={at(scene, 1)} parts={[[T`7\dfrac{1}{2} + 1\dfrac{1}{2} =`, w(0, 'parallel')], [T`9`, w(0, 'nine')]]} />
      <Chip x={1370} y={278} start={w(1, 'fifty four')} color={SLATE} soft>flap</Chip>
      <Chip x={930} y={660} start={w(2, 'one layer')} color={AMBR} soft>1 layer</Chip>
      <EqSplit x={940} y={500} parts={[[<Pill key="a" color={PUR}>two layers</Pill>, w(3, 'two layer')], [T`=`, w(3, 'is')], [<Pill key="b" color={SLATE}>flap</Pill>, w(3, 'flap')], [T`-`, w(3, 'minus')], [<Pill key="c" color={AMBR}>overhang</Pill>, w(3, 'piece')]]} />
    </>
  );
};

// ---------- solution 1: overhang (zoom on the right side from L4) ----------
const Overhang: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L5, L6, L7] = [2, 5, 6, 7].map((i) => at(scene, i));
  const pM = m(g.M), pP = m(g.P), pD = m(g.D), pK = m(g.K), pR = m(g.R), pC = m(g.C), pQ = m(g.Q), pA = m(g.A), pB = m(g.B);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - w(4, 'p d')) / 30)));
  const RX = 960;
  return (
    <>
      <Svg>
        <g>
          <Fold g={g} m={m} u={1} />
          <Dbl g={g} m={m} start={0} />
          <Over g={g} m={m} start={0} />
          <Letters g={g} m={m} />
          <PL g={g} m={m} />
          <QL g={g} m={m} />
          <KL g={g} m={m} />
          {/* L0: triangle PDM = 4½, 6, 7½ */}
          <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={0} end={L5} />
          <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="4½" start={w(0, 'four')} anchor="end" color={TEAL} />
          <Tx x={(pD[0] + pM[0]) / 2} y={pD[1] - 38} t="6" start={w(0, 'six')} color={TEAL} />
          <Tx x={(pP[0] + pM[0]) / 2 + 44} y={(pP[1] + pM[1]) / 2 + 36} t="7½" start={w(0, 'seven')} color={TEAL} end={L2} />
          <Seg a={pD} b={pP} color={TEAL} w={12} start={w(4, 'p d')} end={w(4, 'six') + 20} op={0.4 + 0.6 * pulse} />
          {/* L1: square corners */}
          <RA c={pA} a={pB} b={pP} size={26} color={GRY} start={w(1, 'square')} end={L2} />
          <RA c={pM} a={pP} b={pK} size={26} color={PUR} start={w(1, "flap's corner")} />
          {/* L2: R and the angles at M */}
          <Tx x={pR[0] - 28} y={pR[1] - 6} t="R" start={w(2, 'r')} anchor="end" />
          <Arc c={pM} a={pD} b={pP} r={56} color={TEAL} start={w(2, 'angles')} end={L5} />
          <Arc c={pM} a={pR} b={pC} r={70} color={ORG} start={w(2, 'angles', 0, 8)} end={L5} />
          {/* L3: same shape */}
          <Shape pts={sp(m, [g.M, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(3, 'm c r')} end={L6} />
          <Arc c={pP} a={pD} b={pM} r={48} color={ORG} start={w(3, 'sharp')} end={L5} />
          <Arc c={pR} a={pC} b={pM} r={48} color={TEAL} start={w(3, 'same')} end={L5} />
          {/* L4: scale 2 */}
          <Tx x={(pM[0] + pC[0]) / 2} y={pD[1] - 38} t="6" start={w(4, 'six')} color={ORG} />
          <Tx x={pC[0] + 24} y={(pC[1] + pR[1]) / 2} t="8" start={w(4, 'eight')} anchor="start" color={ORG} />
          <Tx x={(pM[0] + pR[0]) / 2 - 20} y={(pM[1] + pR[1]) / 2 + 44} t="10" start={w(4, 'ten')} color={ORG} />
          {/* L5: edge MK */}
          <Seg a={pM} b={pK} color={PUR} w={10} start={w(5, 'edge')} />
          <Tx x={(pM[0] + pK[0]) / 2 + 40} y={(pM[1] + pK[1]) / 2 - 30} t="12" start={w(5, 'twelve')} color={PUR} />
          <Tx x={(pR[0] + pK[0]) / 2 + 44} y={(pR[1] + pK[1]) / 2 - 20} t="2" start={w(5, 'two')} color={AMBR} anchor="start" />
          {/* L6: KQ and the square corner at K */}
          <Tx x={(pK[0] + pQ[0]) / 2 + 22} y={(pK[1] + pQ[1]) / 2 + 40} t="1½" start={w(6, 'one and a half')} color={AMBR} anchor="start" />
          <RA c={pK} a={pR} b={pQ} size={26} start={w(6, 'right')} />
        </g>
      </Svg>
      <EqSplit x={RX} y={190} end={L2} parts={[[T`(3, 4, 5) \times 1\dfrac{1}{2}`, w(0, 'three')]]} />
      <Chip x={RX} y={190} start={w(2, 'angles')} end={w(3, 'same shape')} color={PUR} soft><span style={{ color: TEAL }}>teal</span> + <span style={{ color: ORG }}>orange</span> = 90</Chip>
      <Chip x={RX} y={190} start={w(3, 'same shape')} end={w(4, 'three')} color={ORG} soft>same shape</Chip>
      <EqSplit x={RX} y={190} end={L5} parts={[[T`(3, 4, 5) \times 2`, w(4, 'three')]]} />
      <EqSplit x={RX} y={190} end={L7} parts={[[T`12 - 10 =`, w(5, 'twelve', 0, 0, 1)], [T`2`, w(5, 'two')]]} />
      <EqSplit x={RX} y={190} lastColor={AMBR} parts={[[T`2 \times 1\dfrac{1}{2} \div 2 =`, w(7, 'two')], [Half(1), w(7, 'one and a half', 0, 0, 1)]]} />
      <Chip x={RX} y={380} start={w(7, 'one and a half', 0, 0, 1)} color={AMBR}>overhang: 1½</Chip>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1);
  const cut = w(0, 'cut');
  const sn = ease(f, cut, 24);
  const green = w(1, 'one hundred five');
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Dbl g={g} m={m} start={0} />
        <g opacity={sn}>
          <polygon points={sp(m, [g.Q, g.R, g.K])} fill={BG} stroke={BG} strokeWidth={9} strokeLinejoin="round" />
          <polygon points={sp(m, [g.Q, g.R, g.K])} fill="none" stroke="#9aa3b5" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />
          <line x1={m(g.R)[0]} y1={m(g.R)[1]} x2={m(g.Q)[0]} y2={m(g.Q)[1]} stroke={PUR} strokeWidth={5} strokeLinecap="round" />
        </g>
        <g transform={`translate(${60 * sn} ${-40 * sn})`} opacity={1 - sn}>
          <Over g={g} m={m} start={0} />
        </g>
        <Letters g={g} m={m} />
        <PL g={g} m={m} />
        <QL g={g} m={m} />
        <KL g={g} m={m} />
        <Tx x={m([6, 0])[0]} y={m([0, 0])[1] + 38} t="12" />
      </Svg>
      <EqSplit x={960} y={150} end={L1} parts={[[T`54`, w(0, 'fifty four')], [T`{}- 1\dfrac{1}{2}`, w(0, 'one and a half')], [T`{}=\;?`, w(0, 'leaves')]]} />
      <EqSplit x={960} y={150} lastColor={OK} parts={[[T`54 - 1\dfrac{1}{2} =`, L1], [T`\textcolor{${OK}}{52\dfrac{1}{2}}`, w(1, 'fifty two')], [T`=`, green], [T`\dfrac{105}{2}`, green]]} />
      <Chip x={930} y={330} start={w(0, 'flap')} color={SLATE} soft>flap</Chip>
      <Chip x={1110} y={330} start={w(0, 'overhang')} color={AMBR} soft>overhang</Chip>
      <ChoiceRow x={960} y={500} greenAt={green} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: grid steps ----------
const Grid: React.FC<{ m: M; n: number }> = ({ m, n }) => (
  <g stroke="#cdd3e0" strokeWidth={1.5}>
    {Array.from({ length: n + 1 }, (_, i) => (
      <g key={i}>
        <line x1={m([i, 0])[0]} y1={m([i, 0])[1]} x2={m([i, n])[0]} y2={m([i, n])[1]} />
        <line x1={m([0, i])[0]} y1={m([0, i])[1]} x2={m([n, i])[0]} y2={m([n, i])[1]} />
      </g>
    ))}
  </g>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L1, L3, L4, L5, L6, L7, L8, L9] = [1, 3, 4, 5, 6, 7, 8, 9].map((i) => at(scene, i));
  const flipOn = L5;
  const mid: Pt = [3, 6];
  // quarter-turn diagram (panel)
  const o: Pt = [1200, 720], un = 66;
  const ang = (Math.PI / 2) * ease(f, w(2, 'quarter'), 30);
  const v1: Pt = [un, -2 * un];
  const rot: Pt = [v1[0] * Math.cos(ang) - v1[1] * Math.sin(ang), v1[0] * Math.sin(ang) + v1[1] * Math.cos(ang)];
  // the same quarter turn at M for the slant of PM (4 right, 3 up -> 3 right, 4 down)
  const a2 = (Math.PI / 2) * ease(f, w(5, 'quarter'), 30);
  const v2: Pt = [4 * 45, -3 * 45];
  const rot2: Pt = [v2[0] * Math.cos(a2) - v2[1] * Math.sin(a2), v2[0] * Math.sin(a2) + v2[1] * Math.cos(a2)];
  const pM = m(g.M), pP = m(g.P);
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  const RX = 940;
  const hole = sp(m, [g.A, g.B, g.Q, g.P]);
  return (
    <>
      <Svg>
        {f < flipOn && <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />}
        {f >= flipOn && <Fold g={g} m={m} u={ease(f, flipOn, 34)} />}
        <Shape pts={hole} fill="#9db4d4" fillOp={0.45} start={w(4, 'flap')} end={flipOn} />
        <Dbl g={g} m={m} start={w(9, 'fifty two')} />
        <Grid m={m} n={12} />
        <Letters g={g} m={m} />
        <Seg a={m(g.A)} b={m(g.M)} color={GRY} w={5} dash="10 8" start={0} />
        {/* L0: steps A -> M */}
        <Arrow a={m([0, 0])} b={m([6, 0])} color={OK} start={w(0, 'six')} end={L1 + 20} w={11} grow={16} />
        <Arrow a={m([6, 0])} b={m([6, 12])} color={OK} start={w(0, 'twelve')} end={L1 + 20} w={11} grow={26} />
        <Tx x={m([3, 0])[0]} y={m([3, 0])[1] - 40} t="6 right" start={w(0, 'six')} end={L1} color={OK} />
        <Tx x={m([6, 6])[0] + 22} y={m([6, 6])[1]} t="12 up" start={w(0, 'twelve')} end={L1} color={OK} anchor="start" />
        {/* L1: the middle and the right angle */}
        <circle cx={m(mid)[0]} cy={m(mid)[1]} r={14} fill={PUR} opacity={ease(f, w(1, 'middle'), 8)} stroke="#fff" strokeWidth={4} />
        <Tx x={m(mid)[0] + 50} y={m(mid)[1] - 24} t="(3, 6)" start={w(1, 'three')} end={at(scene, 2)} anchor="start" color={PUR} />
        <RA c={m(mid)} a={pM} b={[m(mid)[0] + 90, m(mid)[1] + 45]} size={26} start={w(1, 'right angle')} end={L5} color={PUR} />
        {/* L3 / L4: the crease grows from the middle */}
        <Seg a={m(mid)} b={pP} color={PUR} w={9} start={w(3, 'left')} />
        <Seg a={m(mid)} b={m(g.Q)} color={PUR} w={9} start={w(4, 'nine')} />
        <PL g={g} m={m} start={w(3, 'p', 0, 0, 0)} />
        <QL g={g} m={m} start={w(4, 'q')} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="7½" start={w(3, 'seven')} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q) - 4} t="1½" start={w(4, 'one and a half')} anchor="start" color={OK} />
        {/* L5: PM and its quarter turn */}
        <Arrow a={pP} b={[pP[0] + v2[0], pP[1] + v2[1]]} color={OK} start={w(5, 'four right')} end={L6 + 10} w={10} grow={16} />
        {f >= w(5, 'quarter') && <Arrow a={pM} b={[pM[0] + rot2[0], pM[1] + rot2[1]]} color={PUR} start={w(5, 'quarter')} end={L6} w={10} grow={2} />}
        {/* L6: two of those steps from M to R */}
        <Arrow a={pM} b={m([9, 8])} color={PUR} start={w(6, 'step')} w={10} grow={14} />
        <Arrow a={m([9, 8])} b={m(g.R)} color={PUR} start={w(6, 'twice')} w={10} grow={14} />
        <Tx x={m(g.R)[0] - 28} y={m(g.R)[1] - 6} t="R" start={w(6, 'c r')} anchor="end" />
        <Tx x={m(g.C)[0] + 24} y={leftMid(g.C, g.R)} t="8" start={w(6, 'eight', 0, 0, 1)} anchor="start" color={TEAL} />
        {/* L7: the empty hole */}
        <polygon points={hole} fill="none" stroke={GRY} strokeWidth={6} strokeDasharray="3 12" strokeLinecap="round" opacity={ease(f, w(7, 'empty'), 10)} />
        <Tx x={m([5, 1.7])[0]} y={m([5, 1.7])[1]} t="54" start={w(7, 'fifty four')} color={SLATE} />
        {/* L8: the two bare corners */}
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={w(8, 'corners')} />
        <Shape pts={sp(m, [g.M, g.C, g.R])} fill={ORG} fillOp={0.35} start={w(8, 'corners')} />
        {/* quarter-turn diagram */}
        <g opacity={ease(f, w(2, 'one right'), 8) * (1 - ease(f, L3 - 6, 6))}>
          <circle cx={o[0]} cy={o[1]} r={9} fill={EDGE} />
          <Arrow a={o} b={[o[0] + v1[0], o[1] + v1[1]]} color={OK} start={w(2, 'one right')} w={10} grow={14} />
          <Arrow a={o} b={[o[0] + rot[0], o[1] + rot[1]]} color={PUR} start={w(2, 'quarter')} w={10} grow={2} />
        </g>
      </Svg>
      <Label x={RX} y={200} start={w(2, 'one right')} end={L3 - 6} color={OK}>1 right, 2 up</Label>
      <Label x={RX} y={280} start={w(2, 'two right')} end={L3 - 6} color={PUR}>2 right, 1 down</Label>
      <Label x={RX} y={200} start={w(3, 'three left')} end={L4} color={PUR}>3 left, 1½ up</Label>
      <Label x={RX} y={200} start={w(4, 'nine right')} end={L5} color={PUR}>9 right, 4½ down</Label>
      <Chip x={RX} y={400} start={w(4, 'fifty four')} end={L6} color={SLATE} soft>flap 54</Chip>
      <Label x={RX} y={200} start={w(5, 'four right')} end={L6} color={OK}>4 right, 3 up</Label>
      <Label x={RX} y={280} start={w(5, 'three right')} end={L6} color={PUR}>3 right, 4 down</Label>
      <Label x={RX} y={200} start={w(6, 'six right')} end={L7} color={PUR}>6 right, 8 down</Label>
      <Chip x={RX} y={200} start={w(7, 'one hundred forty four')} end={L8} color={SLATE} soft>square: 144</Chip>
      <EqSplit x={RX} y={170} end={L9} parts={[[T`6 \times 4\dfrac{1}{2} \div 2 =`, w(8, 'areas')], [Half(13), w(8, 'thirteen')]]} />
      <EqSplit x={RX} y={360} end={L9} parts={[[T`6 \times 8 \div 2 =`, w(8, 'areas', 0, 14)], [T`24`, w(8, 'twenty four')]]} />
      <EqSplit x={RX} y={150} lastColor={OK} parts={[[T`144 - 54 - 13\dfrac{1}{2} - 24 =`, w(9, 'take')], [Half(52), w(9, 'fifty two')]]} />
      <Chip x={RX} y={350} start={w(10, 'points')} color={PUR} soft>points on a grid</Chip>
      <Chip x={RX} y={470} start={w(10, 'steps')} color={OK}>→ use steps</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const idx = f >= L[3] ? 3 : f >= L[2] ? 2 : f >= L[1] ? 1 : 0;
  const dim = (i: number) => (i < 3 && f >= L[i + 1] ? 0.4 : 1);
  const CX = 1060, CW = 800;
  const Y = [120, 256, 444, 660], H = [120, 172, 200, 130];
  const head = (i: number, v: string, s: number) => (
    <Label x={CX + 26} y={i === 2 ? Y[i] + 16 : Y[i] + H[i] / 2 - 44} start={s} size={72} weight={900} color={RED}>{v}</Label>
  );
  const pc = m([6, 6]);
  const pQ = m(g.Q), pK = m(g.K);
  return (
    <>
      <Svg>
        {idx <= 1 && (
          <>
            <Fold g={g} m={m} u={1} quadOp={0.35} />
            <Over g={g} m={m} start={0} />
            <Letters g={g} m={m} />
            <PL g={g} m={m} />
            <QL g={g} m={m} />
            <KL g={g} m={m} />
          </>
        )}
        {idx === 0 &&  <Tx x={m(g.K)[0] + 40} y={m(g.K)[1] - 70} t="forgot me" start={w(0, 'forgets')} end={L[1]} color={RED} anchor="start" />}
        {idx === 1 && (
          <g transform="translate(150 60)">
            <polygon points={sp(m, [g.Q, g.R, g.K])} fill={AMBR} fillOpacity={0.4} stroke={AMBR} strokeWidth={5} strokeDasharray="12 8" opacity={ease(f, w(1, 'twice'), 10)} />
            <Tx x={(pQ[0] + pK[0]) / 2} y={m(g.R)[1] - 34} t="twice" start={w(1, 'twice')} color={RED} />
          </g>
        )}
        {idx >= 2 && (
          <>
            <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
            <Letters g={g} m={m} />
            <PL g={g} m={m} />
            <Tx x={pQ[0] + 24} y={pQ[1]} t="Q" anchor="start" />
          </>
        )}
        {idx === 2 && (
          <>
            <line x1={m(g.P)[0]} y1={m(g.P)[1]} x2={pQ[0]} y2={pQ[1]} stroke={EDGE} strokeWidth={5} strokeDasharray="14 10" />
            <circle cx={pc[0]} cy={pc[1]} r={15} fill={RED} opacity={ease(f, w(2, 'center'), 8)} stroke="#fff" strokeWidth={4} />
            <Tx x={pc[0] + 30} y={pc[1] - 36} t="center" start={w(2, 'center')} color={RED} anchor="start" />
          </>
        )}
        {idx === 3 && (
          <>
            <line x1={m(g.P)[0]} y1={m(g.P)[1]} x2={pQ[0]} y2={pQ[1]} stroke={GRY} strokeWidth={5} strokeDasharray="14 10" />
            <Shape pts={sp(m, [g.A, g.B, g.P])} fill={RED} fillOp={0.25} stroke={RED} start={w(3, 'p')} />
            <Seg a={m(g.P)} b={m(g.B)} color={RED} w={8} start={w(3, 'ran')} />
            <Tx x={m(g.A)[0] - 24} y={(m(g.A)[1] + m(g.P)[1]) / 2} t="7½" start={w(3, 'seven')} anchor="end" color={OK} />
            <Tx x={m([6, 0])[0]} y={m([0, 0])[1] + 38} t="12" start={w(3, 'twelve')} />
          </>
        )}
      </Svg>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={CX} y={Y[i]} w={CW} h={H[i]} start={L[i]} op={dim(i)} />)}
      <Win from={L[0]} op={dim(0)}>
        {head(0, '54', w(0, 'fifty four'))}
        <Label x={CX + 200} y={Y[0] + 30} start={w(0, 'whole')} color={RED}>the whole flap</Label>
      </Win>
      <Win from={L[1]} op={dim(1)}>
        {head(1, '51', w(1, 'fifty one'))}
        <Label x={CX + 200} y={Y[1] + 14} start={w(1, 'twice')} size={56} weight={800}>1½ + 1½ = 3</Label>
        <Label x={CX + 200} y={Y[1] + 94} start={w(1, 'fifty four')} size={56} weight={800}>54 <span style={{ color: RED }}>− 3</span> = 51</Label>
      </Win>
      <Win from={L[2]} op={dim(2)}>
        {head(2, '72', w(2, 'seventy two'))}
        <Label x={CX + 200} y={Y[2] + 22} start={w(2, 'half')} size={56} weight={800}>144 ÷ 2 = 72</Label>
        <Label x={CX + 30} y={Y[2] + 118} start={w(2, 'misses')} color={RED}>the crease misses the center</Label>
      </Win>
      <Win from={L[3]} op={dim(3)}>
        {head(3, '45', w(3, 'forty five'))}
        <Label x={CX + 190} y={Y[3] + 30} start={w(3, 'twelve')} size={56} weight={800}>12 × 7½ ÷ 2 = 45</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = GV;
  const m = mV;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <FlatSheet g={g} m={m} side="24" p12={w(0, 'twenty four')} arrow={w(1, 'onto')} mStart={w(1, 'm')} />
        <Tx x={m(g.A)[0] - 24} y={m([0, 18])[1]} t="36" start={w(0, 'thirty six')} anchor="end" />
      </Svg>
      <Chip x={900} y={200} start={w(0, 'twenty four')} color={PUR} soft>24 wide, 36 tall</Chip>
      <Chip x={900} y={310} start={w(1, 'midpoint')} color={PUR} soft>M = middle of side CD</Chip>
      <Chip x={900} y={420} start={w(1, 'fold')} color={PUR} soft>fold corner A onto M</Chip>
      <Chip x={900} y={560} start={w(2, 'two layers')} color={OK}>Area of the two-layer part?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <FlatSheet g={GV} m={mV} side="24" arrow={0} />
      <Tx x={mV(GV.A)[0] - 24} y={mV([0, 18])[1]} t="36" anchor="end" />
    </Svg>
    <Chip x={1000} y={180} start={0} color={OK}>Area of the two-layer part?</Chip>
    <Countdown scene={scene} seconds={5} x={1350} y={530} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mV;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L2, L3, L4, L5] = [2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const u = f >= L3 ? ease(f, L3, 28) : 0;
  const RX = 920;
  const pM = m(g.M), pP = m(g.P), pD = m(g.D), pC = m(g.C), pR = m(g.R), pK = m(g.K), pQ = m(g.Q), pA = m(g.A), pB = m(g.B);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} />
        <Dbl g={g} m={m} start={L5} />
        <Letters g={g} m={m} bDy={12} />
        <Tx x={m([12, 0])[0]} y={pA[1] + 38} t="24" />
        <Seg a={pP} b={pQ} color={EDGE} w={4} dash="14 10" start={w(0, 'a p')} end={L3} />
        <PL g={g} m={m} start={w(0, 'a p')} />
        <Tx x={pQ[0] + 24} y={pQ[1]} t="Q" start={w(0, 'b q')} end={L3} anchor="start" />
        <QL g={g} m={m} start={L3} />
        <Tx x={pA[0] - 24} y={(pA[1] + pP[1]) / 2} t="20" start={w(0, 'twenty')} anchor="end" color={OK} />
        <Tx x={pB[0] + 24} y={(pB[1] + pQ[1]) / 2} t="12" start={w(0, 'twelve')} end={L3} anchor="start" color={OK} />
        {/* L2: the two bare corners */}
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={w(2, 'triangle')} end={L5} />
        <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="16" start={w(2, 'twelve', 0, 14)} anchor="end" color={TEAL} end={L5} />
        <Tx x={(pD[0] + pM[0]) / 2} y={pD[1] - 38} t="12" start={w(2, 'twelve')} color={TEAL} end={L5} />
        <Tx x={(pP[0] + pM[0]) / 2 + 40} y={(pP[1] + pM[1]) / 2 + 36} t="20" start={w(2, 'twelve', 0, 34)} color={TEAL} end={L5} />
        <Shape pts={sp(m, [g.M, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(2, 'm c r')} end={L5} />
        <Tx x={(pM[0] + pC[0]) / 2} y={pD[1] - 38} t="12" start={w(2, 'm c is twelve', 3)} color={ORG} end={L5} />
        <Tx x={pC[0] + 24} y={(pC[1] + pR[1]) / 2} t="9" start={w(2, 'nine')} color={ORG} anchor="start" end={L5} />
        <Tx x={(pM[0] + pR[0]) / 2 - 10} y={(pM[1] + pR[1]) / 2 + 44} t="15" start={w(2, 'fifteen')} color={ORG} end={L5} />
        <Tx x={pR[0] - 28} y={pR[1] - 6} t="R" start={w(2, 'm c r')} anchor="end" />
        {/* L3 / L4: the overhang */}
        <Over g={g} m={m} start={L3 + 14} />
        <KL g={g} m={m} start={w(3, 'k')} />
        <Seg a={pM} b={pK} color={PUR} w={8} start={w(3, 'm k')} />
        <Tx x={pM[0] + 110} y={pM[1] + 42} t="24" start={w(3, 'twenty four')} color={PUR} end={L5} />
        <Tx x={(pR[0] + pK[0]) / 2 + 44} y={(pR[1] + pK[1]) / 2 - 20} t="9" start={w(3, 'nine')} color={AMBR} anchor="start" end={L5} />
        <Tx x={(pK[0] + pQ[0]) / 2 + 50} y={(pK[1] + pQ[1]) / 2 + 30} t="12" start={w(4, 'twelve')} color={AMBR} anchor="start" end={L5} />
        <RA c={pK} a={pR} b={pQ} size={22} start={w(4, 'overhang')} end={L5} />
      </Svg>
      <EqSplit x={RX} y={150} end={L2} size={56} parts={[[T`x^2 = (36 - x)^2 + 12^2`, w(0, 'same')]]} />
      <EqSplit x={RX} y={230} end={L2} size={56} parts={[[T`24^2 + y^2 = 12^2 + (36 - y)^2`, w(0, 'steps')]]} />
      <TrapRow x={RX} y={350} a={20} b={12} h={24} res="384" sAB={w(1, 'twenty')} sOver={w(1, 'over')} sTimes={w(1, 'times')} sRes={w(1, 'three hundred eighty four')} end={L4} />
      <EqSplit x={RX} y={520} end={L3} lastColor={ORG} parts={[[T`12 \div 16 =`, w(2, 'so')], [T`\dfrac{3}{4}`, w(2, 'so', 0, 10)]]} />
      <EqSplit x={RX} y={150} end={L5} parts={[[T`24 - 15 =`, w(3, 'so')], [T`9`, w(3, 'nine')]]} />
      <EqSplit x={RX} y={330} end={L5} parts={[[T`\dfrac{9 \times 12}{2} =`, w(4, 'nine')], [T`54`, w(4, 'fifty four')]]} />
      <Chip x={1330} y={340} start={w(4, 'fifty four')} end={L5} color={AMBR} soft>overhang</Chip>
      <EqSplit x={RX} y={520} end={L5} parts={[[T`384 - 54 =`, w(4, 'minus')], [T`?`, w(4, 'overhang', 0, 0, 1)]]} />
      <EqSplit x={RX} y={520} lastColor={OK} parts={[[T`384 - 54 =`, L5], [T`330`, L5 + 2]]} />
      <Confetti x={1500} y={700} start={L5 + 2} seed={14} />
      <Badge x={1580} y={700} value="330" start={L5 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m45;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Dbl g={g} m={m} start={w(0, 'two layer')} />
        <Over g={g} m={m} start={w(0, 'hangs')} />
        <Letters g={g} m={m} />
        <PL g={g} m={m} />
        <QL g={g} m={m} />
        <Tx x={m(g.K)[0] + 22} y={m(g.K)[1]} t="K" anchor="start" bump={w(1, 'every')} />
      </Svg>
      <EqSplit x={940} y={250} parts={[[<Pill key="a" color={PUR}>two layers</Pill>, w(0, 'two layer')], [T`=`, w(0, 'is')], [<Pill key="b" color={SLATE}>flap</Pill>, w(0, 'flap')], [T`-`, w(0, 'minus')], [<Pill key="c" color={AMBR}>overhang</Pill>, w(0, 'hangs')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-crease': Crease,
  'sol1-area': Area,
  'sol1-overhang': Overhang,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the flat square, 12, M with ticks, the arrow from A to M. No crease, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Corner to', <span key="m" style={{ color: RED }}>Midpoint</span>]}>
    <svg width={660} height={620} viewBox="0 0 660 620">
      <Sequence from={-60} layout="none"><FlatSheet g={EX} m={mkM(40, 80, 560)} arrow={0} /></Sequence>
    </svg>
  </ThumbFrame>
);

export type { Scene };
