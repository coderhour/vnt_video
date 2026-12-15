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

export const SLUG = '2026-12-14-fold-a-onto-m';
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
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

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

// ---------- geometry (math coordinates, y up) ----------
type Pt = [number, number];
type M = (p: Pt) => Pt;
const mkM = (k: number, ox: number, oy: number): M => (p) => [ox + k * p[0], oy - k * p[1]];
const geom = (s: number, d: number) => {
  const c = (d * d + s * s) / 2;
  const AP = c / s;
  const BQ = (c - d * s) / s;
  const kk = (d * s - c) / (d * d + s * s);
  const Kx = s - 2 * kk * d;
  const Ky = -2 * kk * s;
  const t = (s - d) / (Kx - d);
  const Ry = s + t * (Ky - s);
  return {
    s, d,
    A: [0, 0] as Pt, B: [s, 0] as Pt, C: [s, s] as Pt, D: [0, s] as Pt, M: [d, s] as Pt,
    P: [0, AP] as Pt, Q: [s, BQ] as Pt, K: [Kx, Ky] as Pt, R: [s, Ry] as Pt,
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

const PRE = geom(18, 4); // pre-pause, drawn off-scale on purpose (the label still says 6)
const EX = geom(18, 6);
const GV = geom(24, 12);
const m30 = mkM(30, 220, 800);
const mV = mkM(22.5, 220, 800);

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
  const path = 'M' + Array.from({ length: steps + 1 }, (_, i) => q((p * i) / steps).join(' ')).join(' L');
  const hl = 28;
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
const Letters: React.FC<{ g: G; m: M; start?: number; mStart?: number; bDy?: number }> = ({ g, m, start = 0, mStart = start, bDy = -6 }) => (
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
    <EqSplit x={x} y={y} end={end} lastColor={lastColor} parts={[[T`\dfrac{${a} + ${b}}{2}`, sOver], [T`\times ${h}`, sTimes], [T`= ${res}`, sRes]]} />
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
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 920, y = 130, w = 920, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Square <I>ABCD</I> has {mk(m1, 'side 18')}, and <I>M</I> is on side <I>CD</I> with {mk(m2, <><I>DM</I> = 6</>)}. The square is folded so that {mk(m3, <>corner <I>A</I> lands on <I>M</I></>)}, as shown. What is the {mk(m4, 'area of the folded shape')}?
    </div>
  );
};
const CHOICES = ['180', '192', '198', '204', '216'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** "18" inside the square above AB (pulses on request), "6" above DM. */
const Sides: React.FC<{ g: G; m: M; p18?: number; p6?: number; start?: number; s24?: boolean }> = ({ g, m, p18, p6, start = 0, s24 = false }) => (
  <>
    <Tx x={m([g.s / 2, 0])[0]} y={m([0, 0])[1] - 36} t={s24 ? '24' : '18'} start={start} bump={p18} />
    {!s24 && <Tx x={(m(g.D)[0] + m(g.M)[0]) / 2} y={m(g.D)[1] - 38} t="6" start={start} bump={p6} />}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = PRE;
  const pk = wf(scene, 0, 'pokes');
  const ed = wf(scene, 0, 'edge') + 14;
  const glow = ease(f, pk, 10) * (1 - ease(f, ed, 14)) * (0.65 + 0.35 * Math.sin(f / 3.5));
  const tri = sp(m30, [g.Q, g.R, g.K]);
  return (
    <>
      <Svg>
        <g transform="translate(356 -110) scale(1.15)">
          <Fold g={g} m={m30} u={1} />
          <polygon points={tri} fill="none" stroke={PUR} strokeWidth={22} strokeLinejoin="round" opacity={0.55 * glow} filter="url(#glow)" />
          <polygon points={tri} fill="none" stroke={PUR} strokeWidth={9} strokeLinejoin="round" opacity={glow} />
          <Sides g={g} m={m30} />
        </g>
      </Svg>
      <Chip x={330} y={230} start={0} color={PUR} soft>Flint</Chip>
    </>
  );
};

// ---------- question / asked / pause (pre-pause figure, off-scale) ----------
const PreFig: React.FC<{ u: number; m?: M; p18?: number; p6?: number; mStart?: number }> = ({ u, m = m30, p18, p6, mStart = 0 }) => (
  <>
    <Fold g={PRE} m={m} u={u} />
    <Letters g={PRE} m={m} mStart={mStart} />
    <Sides g={PRE} m={m} p18={p18} p6={p6} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const unfold = 1 - ease(f, 0, 16);
  const fold = ease(f, wf(scene, 1, 'lands', 0, -10), 34);
  const u = f < l1 ? unfold : fold;
  const pulses = [wf(scene, 2, 'eighty'), wf(scene, 2, 'ninety-two'), wf(scene, 2, 'ninety-eight'), wf(scene, 2, 'two hundred four'), wf(scene, 2, 'sixteen')];
  return (
    <>
      <Svg>
        <PreFig u={u} p18={wf(scene, 0, 'eighteen')} p6={wf(scene, 0, 'six')} mStart={wf(scene, 0, 'm')} />
      </Svg>
      <QCard m1={wf(scene, 0, 'side')} m2={wf(scene, 0, 'with')} m3={wf(scene, 1, 'corner')} m4={wf(scene, 2, 'area')} />
      <ChoiceRow x={920} y={560} pulses={pulses} />
    </>
  );
};

const Eye: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <g opacity={ease(f, start, 10)} transform={`translate(${x} ${y})`}>
      <path d="M-62 0 Q0 -58 62 0 Q0 58 -62 0 Z" fill="#fff" stroke={EDGE} strokeWidth={6} strokeLinejoin="round" />
      <circle r={22} fill={PUR} />
      <circle r={9} fill={EDGE} />
    </g>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = PRE;
  const on = wf(scene, 0, 'seen');
  const o = ease(f, wf(scene, 0, 'shape'), 14);
  const union = sp(m30, [g.P, g.D, g.C, g.R, g.K, g.Q]);
  return (
    <>
      <Svg>
        <PreFig u={1} />
        <polygon points={union} fill="#cfd4de" fillOpacity={0.6 * o} stroke={EDGE} strokeWidth={9} strokeLinejoin="round" strokeOpacity={o} />
        <Eye x={m30(mid(g.D, g.C))[0] + 110} y={m30(g.D)[1] - 72} start={on - 10} />
      </Svg>
      <QCard />
      <ChoiceRow x={920} y={560} />
      <Chip x={920} y={690} start={on} color={PUR} soft>area seen from above = ?</Chip>
    </>
  );
};

const mP = mkM(24, 90, 760);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><PreFig u={1} m={mP} /></Svg>
    <QCard x={1090} w={780} />
    <ChoiceRow x={1090} y={700} />
    <Countdown scene={scene} seconds={5} x={850} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: crease ----------
const Crease: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = 4 + 2 * ease(f, 0, 18);
  const g = geom(18, d);
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [, L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  // a dot slides along the crease, with equal distances to A and M
  const dotStart = w(0, 'every');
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
  const xTo10 = w(3, 'ten');
  const yTo4 = w(6, 'four');
  const RX = 960;
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
        {dotOn > 0 && (
          <g opacity={dotOn}>
            <line x1={pxX[0]} y1={pxX[1]} x2={pxA[0]} y2={pxA[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" opacity={0.7} />
            <line x1={pxX[0]} y1={pxX[1]} x2={pxM[0]} y2={pxM[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" />
            {tick(pxX, pxA)}
            {tick(pxX, pxM)}
            <circle cx={pxX[0]} cy={pxX[1]} r={13} fill={OK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {/* L2: P, AP = x, PM = x, PD = 18 - x */}
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" start={w(1, 'p')} anchor="end" />
        <Seg a={m(g.A)} b={m(g.P)} color={OK} w={10} start={w(1, 'a p be x')} />
        <Seg a={m(g.P)} b={m(g.M)} color={OK} w={10} start={w(1, 'p m is')} end={L2} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="x" start={w(1, 'be x', 1)} end={xTo10} anchor="end" color={OK} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="10" start={xTo10} anchor="end" color={OK} />
        <Tx x={(m(g.P)[0] + m(g.M)[0]) / 2 + 36} y={(m(g.P)[1] + m(g.M)[1]) / 2 - 20} t="x" start={w(1, 'is x', 1)} end={L2} color={OK} />
        <Tx x={m(g.D)[0] - 24} y={leftMid(g.D, g.P)} t="18 − x" start={w(1, 'minus x')} end={L4} anchor="end" color={TEAL} />
        {/* L3: triangle P D M */}
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={w(2, 'triangle')} end={L4} />
        <RA c={m(g.D)} a={m(g.M)} b={m(g.P)} start={w(2, 'square')} end={L4} />
        {/* L5-L7: Q, y, QA, QM */}
        <Tx x={m(g.Q)[0] + 26} y={m(g.Q)[1] - 6} t="Q" start={w(4, 'q')} anchor="start" />
        <Seg a={m(g.B)} b={m(g.Q)} color={OK} w={10} start={w(4, 'call b q')} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="y" start={w(4, 'q y', 1)} end={yTo4} anchor="start" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="4" start={yTo4} anchor="start" color={OK} />
        <Seg a={m(g.Q)} b={m(g.A)} color={GRY} w={5} dash="10 9" start={w(4, 'q a squared')} grow={14} />
        <Seg a={m(g.Q)} b={m(g.M)} color={GRY} w={5} dash="10 9" start={w(5, 'q m', 0, 4)} grow={14} />
        <Tx x={(m(g.M)[0] + m(g.C)[0]) / 2} y={m(g.D)[1] - 38} t="12" start={w(5, 'twelve', 0, 0, 1)} />
        <Tx x={m(g.C)[0] + 24} y={leftMid(g.C, g.Q)} t="18 − y" start={w(5, 'minus y', 1)} anchor="start" color={TEAL} />
      </Svg>
      {/* rows */}
      <EqSplit x={RX} y={190} end={L4} parts={[[T`AP = PM = x`, w(1, 'too')]]} />
      <EqSplit x={RX} y={280} end={L4} parts={[[T`PD = 18 - x`, w(1, 'minus x')]]} />
      <EqSplit x={RX} y={380} end={L4} parts={[[T`x^2 =`, w(2, 'x squared')], [T`(18 - x)^2`, w(2, 'eighteen')], [T`{}+ 6^2`, w(2, 'plus')]]} />
      <Eq x={RX} y={480} start={L3} end={w(3, 'cancel')} tex={T`x^2 = 324 - 36x + x^2 + 36`} />
      <Eq x={RX} y={480} start={w(3, 'cancel')} end={L4} tex={T`\cancel{x^2} = 324 - 36x + \cancel{x^2} + 36`} />
      <EqSplit x={RX} y={570} end={L4} parts={[[T`36x =`, w(3, 'thirty-six')], [T`360`, w(3, 'three hundred sixty')]]} />
      <EqSplit x={RX} y={660} end={L4} lastColor={OK} parts={[[T`AP =`, w(3, 'a p is')], [T`10`, w(3, 'ten')]]} />
      <EqSplit x={RX} y={190} parts={[[T`QA^2 =`, w(4, 'q a squared')], [T`18^2`, w(4, 'eighteen')], [T`{}+ y^2`, w(4, 'plus')]]} />
      <EqSplit x={RX} y={280} parts={[[T`QM^2 =`, w(5, 'q m squared')], [T`12^2`, w(5, 'twelve')], [T`{}+ (18 - y)^2`, w(5, 'plus')]]} />
      <EqSplit x={RX} y={380} parts={[[T`18 - 6 =`, w(5, 'because')], [T`12`, w(5, 'twelve', 0, 0, 1)]]} />
      <Eq x={RX} y={480} start={L6 + 14} tex={T`QA^2 = QM^2`} />
      <EqSplit x={RX} y={570} parts={[[T`36y =`, w(6, 'thirty-six')], [T`144`, w(6, 'one hundred forty-four')]]} />
      <EqSplit x={RX} y={660} lastColor={OK} parts={[[T`BQ =`, w(6, 'b q is')], [T`4`, w(6, 'four')]]} />
      <span style={{ display: 'none' }}>{L5}</span>
    </>
  );
};

// ---------- solution 1: area ----------
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  let u = 1 - ease(f, w(0, 'moved'), 30);
  let quadOp = 1;
  if (f >= L3) quadOp = 1 - ease(f, L3, 14);
  if (f >= L4) { quadOp = ease(f, L4, 8); u = ease(f, L4, 34); }
  const tint = f >= L3 ? 0 : 1;
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} quadOp={quadOp} tint={tint} />
        <Shape pts={sp(m, [g.P, g.D, g.C, g.Q])} fill="#9db4d4" fillOp={0.45} start={L3 + 4} end={L4} />
        <Letters g={g} m={m} />
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" anchor="end" />
        <Tx x={m(g.Q)[0] + 26} y={m(g.Q)[1] - 6} t="Q" anchor="start" />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="10" start={w(0, 'ten')} end={L3} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="4" start={w(0, 'four')} end={L3} anchor="start" color={OK} />
        <Tx x={m([9, 0])[0]} y={m([0, 0])[1] - 36} t="18" start={w(0, 'eighteen')} end={L3} />
        <Tx x={(m(g.D)[0] + m(g.M)[0]) / 2} y={m(g.D)[1] - 38} t="6" />
        <Shape pts={sp(m, [g.P, g.M, g.R, g.Q])} fill={PUR} fillOp={0} flash={w(3, 'already')} start={L4} />
        <Over g={g} m={m} start={w(3, 'outside')} />
        <Tx x={m(g.K)[0] + 22} y={m(g.K)[1]} t="K" start={w(3, 'k')} anchor="start" />
      </Svg>
      <TrapRow x={960} y={250} a={10} b={4} h={18} res="126" sAB={w(1, 'ten')} sOver={w(1, 'over')} sTimes={w(1, 'times')} sRes={w(1, 'one hundred twenty-six')} end={L3} />
      <EqSplit x={960} y={380} end={L4} parts={[[T`18 \times 18 = 324`, w(2, 'three hundred twenty-four')]]} />
      <EqSplit x={960} y={480} end={L4} lastColor={OK} parts={[[T`324 - 126 =`, w(2, 'minus')], [T`198`, w(2, 'one hundred ninety-eight')]]} />
      <Chip x={960} y={590} start={w(2, 'one hundred ninety-eight')} end={L4} color={SLATE} soft>stayed: 198</Chip>
      <Label x={960} y={300} start={w(3, 'already')} end={w(3, 'but')} color={PUR} weight={900}>already covered</Label>
    </>
  );
};

// ---------- solution 1: overhang (zoomed in) ----------
const mZ = mkM(36, 100, 830);
const Overhang: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = mZ;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const pM = m(g.M), pP = m(g.P), pD = m(g.D), pK = m(g.K), pR = m(g.R), pC = m(g.C), pQ = m(g.Q);
  const e = ease(f, w(2, 'same'), 34); // a copy of P D M slides over to M C R
  const copyT = `translate(${pC[0]} ${pC[1]}) rotate(${90 * e}) scale(${1 + 0.5 * e}) translate(${-pD[0]} ${-pD[1]})`;
  const RX = 1000;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Letters g={g} m={m} />
        <Tx x={pP[0] - 30} y={pP[1]} t="P" anchor="end" />
        <Tx x={pQ[0] + 28} y={pQ[1] + 4} t="Q" anchor="start" />
        <Sides g={g} m={m} />
        <Over g={g} m={m} start={0} />
        <Tx x={pK[0] + 22} y={pK[1]} t="K" anchor="start" />
        {/* L1 */}
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={0} end={L3} />
        <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="8" start={w(0, 'eight')} anchor="end" color={TEAL} end={L4} />
        <Tx x={(pP[0] + pM[0]) / 2 - 8} y={(pP[1] + pM[1]) / 2 + 40} t="10" start={w(0, 'ten')} color={TEAL} end={L4} />
        <RA c={pM} a={pP} b={pK} start={w(0, 'corner')} end={L4} color={PUR} />
        {/* L2 */}
        <Tx x={pR[0] - 28} y={pR[1] - 6} t="R" start={w(1, 'r')} anchor="end" />
        <Arc c={pM} a={pD} b={pP} r={56} color={TEAL} start={w(1, 'beside')} end={L3} />
        <Arc c={pM} a={pK} b={pC} r={56} color={ORG} start={w(1, 'beside', 0, 8)} end={L3} />
        <RA c={pM} a={pP} b={pK} size={30} start={w(1, 'beside')} end={L3} color={PUR} />
        {/* L3 */}
        <Shape pts={sp(m, [g.M, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(2, 'triangle')} end={L5} />
        {f >= w(2, 'same') && (
          <g transform={copyT} opacity={ease(f, w(2, 'same'), 6) * (1 - ease(f, L3 - 8, 8))}>
            <polygon points={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOpacity={0.22} stroke={TEAL} strokeWidth={6 / (1 + 0.5 * e)} />
            <Arc c={pP} a={pD} b={pM} r={48} color={TEAL} start={0} />
          </g>
        )}
        <Arc c={pM} a={pC} b={pR} r={56} color={ORG} start={w(2, 'same')} end={L3} />
        <Arc c={pP} a={pD} b={pM} r={48} color={TEAL} start={w(2, 'sharp')} end={L3} />
        {/* L4 */}
        <Tx x={(pM[0] + pC[0]) / 2} y={pD[1] - 38} t="12" start={w(3, 'twelve')} />
        <Tx x={pC[0] + 26} y={(pC[1] + pR[1]) / 2} t="9" start={w(3, 'nine')} anchor="start" color={ORG} />
        <Tx x={(pM[0] + pR[0]) / 2 - 10} y={(pM[1] + pR[1]) / 2 + 44} t="15" start={w(3, 'fifteen')} color={ORG} end={L5} />
        {/* L5 */}
        <Seg a={pM} b={pK} color={PUR} w={10} start={w(4, 'edge')} />
        <Tx x={(pM[0] + pK[0]) / 2 + 24} y={(pM[1] + pK[1]) / 2 - 38} t="18" start={w(4, 'eighteen')} end={L5} color={PUR} />
        <Tx x={(pR[0] + pK[0]) / 2 + 44} y={(pR[1] + pK[1]) / 2 - 34} t="3" start={w(4, 'three')} color={AMBR} anchor="start" />
        {/* L6 */}
        <Tx x={(pK[0] + pQ[0]) / 2 + 34} y={(pK[1] + pQ[1]) / 2 + 12} t="4" start={w(5, 'four')} color={AMBR} anchor="start" />
        <RA c={pK} a={pR} b={pQ} size={26} start={w(5, 'right')} color={EDGE} />
      </Svg>
      <Win from={L1} to={L2}>
        <Chip x={RX} y={190} start={w(1, 'angles')} color={PUR} soft><span style={{ color: TEAL }}>teal</span> + corner + <span style={{ color: ORG }}>orange</span></Chip>
        <Chip x={RX} y={300} start={w(1, 'add')} color={PUR} soft>= a straight line</Chip>
        <Chip x={RX} y={410} start={w(1, 'ninety')} color={PUR}>teal + orange = 90</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={RX} y={200} start={w(2, 'sharp')} color={TEAL} soft>angle P + <span style={{ color: TEAL }}>teal</span> = 90</Chip>
        <Chip x={RX} y={310} start={w(2, 'same')} color={ORG} soft>so angle P = <span style={{ color: ORG }}>orange</span></Chip>
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: RX, top: 150, padding: 24, borderRadius: 40, background: '#fff', border: `4px solid ${ORG}`, opacity: ease(f, w(3, 'one and a half'), 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
          <Tex tex={T`\times\, 1\dfrac{1}{2}`} size={56} color={ORG} />
        </div>
        <EqSplit x={RX} y={400} parts={[[T`6 \times 1\dfrac{1}{2} =`, w(3, 'so')], [T`9`, w(3, 'nine')]]} />
        <EqSplit x={RX} y={600} parts={[[T`10 \times 1\dfrac{1}{2} =`, w(3, 'and m r', 1)], [T`15`, w(3, 'fifteen')]]} />
      </Win>
      <Win from={L4} to={L5}>
        <EqSplit x={RX} y={250} parts={[[T`18 - 15 =`, w(4, 'eighteen', 0, 0, 1)], [T`3`, w(4, 'three')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={RX} y={250} parts={[[T`\dfrac{3 \times 4}{2} =`, w(5, 'three')], [T`6`, w(5, 'six')]]} lastColor={AMBR} />
        <Chip x={RX} y={400} start={w(5, 'six')} color={AMBR}>overhang: 6</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
      </Svg>
      <EqSplit x={960} y={200} end={L2} parts={[[T`198`, w(0, 'one hundred ninety-eight')], [T`{}+ 6`, w(0, 'plus')], [T`= ?`, w(0, 'makes')]]} />
      <EqSplit x={960} y={200} lastColor={OK} parts={[[T`198 + 6 =`, L2], [T`204`, L2 + 2]]} />
      <Chip x={960} y={310} start={w(0, 'one hundred ninety-eight')} color={SLATE} soft>stayed</Chip>
      <Chip x={1230} y={310} start={w(0, 'overhang')} color={AMBR} soft>overhang</Chip>
      <ChoiceRow x={920} y={560} greenAt={L2 + 2} />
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
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L1 = at(scene, 1);
  const flipOn = w(5, 'plus');
  const midP: Pt = [3, 9];
  // quarter-turn diagram
  const o: Pt = [1180, 700], un = 66;
  const ang = (Math.PI / 2) * ease(f, w(2, 'quarter'), 30);
  const v1: Pt = [un, -3 * un];
  const rot: Pt = [v1[0] * Math.cos(ang) - v1[1] * Math.sin(ang), v1[0] * Math.sin(ang) + v1[1] * Math.cos(ang)];
  // the crease grows right in staircase steps (3 right, 1 down, five times)
  const stairStart = w(3, 'fifteen');
  const prog = ease(f, stairStart, w(3, 'five') - stairStart + 6) * 5;
  const stairPts: Pt[] = [midP];
  for (let i = 0; i < 5; i++) { stairPts.push([midP[0] + 3 * i + 3, midP[1] - i]); stairPts.push([midP[0] + 3 * i + 3, midP[1] - i - 1]); }
  const shown = Math.min(stairPts.length - 1, Math.floor(prog * 2));
  const stairPath = 'M' + stairPts.slice(0, shown + 1).map((p) => m(p).join(' ')).join(' L');
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  return (
    <>
      <Svg>
        <Grid m={m} n={18} />
        <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill="none" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
        <Fold g={g} m={m} u={f >= flipOn ? ease(f, flipOn, 34) : 0} quadOp={f >= flipOn ? 1 : 0} stayedOp={f >= L4 + 20 ? 1 : 0} outline={false} stayedFill={f >= L4 + 20 ? STAY : SHEET} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
        {/* L1: steps A -> M */}
        <Arrow a={m([0, 0])} b={m([6, 0])} color={OK} start={w(0, 'six')} end={L1 + 20} w={11} grow={16} />
        <Arrow a={m([6, 0])} b={m([6, 18])} color={OK} start={w(0, 'eighteen')} end={L1 + 20} w={11} grow={26} />
        <Tx x={m([3, 0])[0]} y={m([3, 0])[1] - 80} t="6 right" start={w(0, 'six')} end={L1} color={OK} />
        <Tx x={m([6, 9])[0] + 22} y={m([6, 9])[1]} t="18 up" start={w(0, 'eighteen')} end={L1} color={OK} anchor="start" />
        {/* L2: midpoint, right angle */}
        <Seg a={m([0, 0])} b={m([6, 18])} color={GRY} w={5} dash="10 8" start={w(1, 'crosses')} />
        <circle cx={m(midP)[0]} cy={m(midP)[1]} r={14} fill={PUR} opacity={ease(f, w(1, 'middle'), 8)} stroke="#fff" strokeWidth={4} />
        <Tx x={m(midP)[0] + 30} y={m(midP)[1] - 52} t="3 right, 9 up" start={w(1, 'three')} end={L2} anchor="start" color={PUR} />
        <RA c={m(midP)} a={m([6, 18])} b={m([6, 8])} size={26} start={w(1, 'right', 0, 0, 1)} end={L4} color={PUR} />
        {/* L4: the crease grows left (one step) and right (stairs) */}
        <Seg a={m(midP)} b={m(g.P)} color={PUR} w={9} start={w(3, 'left')} />
        <path d={stairPath} fill="none" stroke={PUR} strokeWidth={9} strokeLinejoin="round" opacity={prog > 0 ? 1 : 0} />
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="10" start={w(3, 'ten')} anchor="end" color={OK} />
        <Tx x={m(g.Q)[0] + 28} y={m(g.Q)[1] + 4} t="4" start={w(3, 'four')} anchor="start" color={OK} />
        {/* L5 */}
        <Shape pts={sp(m, [g.P, g.D, g.C, g.Q])} fill="#9db4d4" fillOp={0.45} start={L5} end={flipOn} />
        <Tx x={m(g.D)[0] - 24} y={leftMid(g.D, g.P)} t="8" start={w(4, 'eight')} anchor="end" color={TEAL} />
        <Tx x={m(g.C)[0] + 26} y={leftMid(g.C, g.Q)} t="14" start={w(4, 'fourteen')} anchor="start" color={TEAL} />
        {/* L6 */}
        <Over g={g} m={m} start={w(5, 'six')} />
        <Tx x={m(g.K)[0] + 20} y={m(g.K)[1]} t="6" start={w(5, 'six')} anchor="start" color={AMBR} />
        {/* L3: quarter-turn diagram */}
        <g opacity={ease(f, w(2, 'one right'), 8) * (1 - ease(f, L3 - 6, 6))}>
          <circle cx={o[0]} cy={o[1]} r={9} fill={EDGE} />
          <Arrow a={o} b={[o[0] + v1[0], o[1] + v1[1]]} color={OK} start={w(2, 'one right')} w={10} grow={14} />
          <Arrow a={o} b={[o[0] + rot[0], o[1] + rot[1]]} color={PUR} start={w(2, 'quarter')} w={10} grow={2} />
        </g>
      </Svg>
      <Label x={1000} y={200} start={w(2, 'one right')} end={L3 - 6} color={OK}>1 right, 3 up</Label>
      <Label x={1000} y={280} start={w(2, 'three right')} end={L3 - 6} color={PUR}>3 right, 1 down</Label>
      <Label x={960} y={200} start={w(3, 'left')} end={L4} color={PUR}>3 left, up 1</Label>
      <Label x={960} y={290} start={w(3, 'fifteen')} end={L4} color={PUR}>15 right, down 5</Label>
      <TrapRow x={960} y={250} a={8} b={14} h={18} res="198" sAB={w(4, 'eight')} sOver={w(4, 'over')} sTimes={w(4, 'times')} sRes={w(5, 'ninety-eight')} end={L6} />
      <EqSplit x={960} y={400} end={L6} lastColor={OK} parts={[[T`198 + 6 =`, w(5, 'plus')], [T`204`, w(5, 'over')]]} />
      <Chip x={960} y={200} start={w(6, 'when')} color={PUR} soft>When to use it</Chip>
      <Chip x={960} y={310} start={w(6, 'points')} color={OK} soft>points on a grid</Chip>
      <Chip x={960} y={420} start={w(6, 'steps')} color={OK}>→ steps beat squaring</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dim = (i: number) => (i < 3 && f >= L[i + 1] ? 0.4 : 1);
  const CX = 1060, CW = 800;
  const Y = [100, 255, 445, 680], H = [140, 175, 220, 140];
  const head = (i: number, v: string, s: number) => (
    <Label x={CX + 26} y={Y[i] + H[i] / 2 - 44} start={s} size={72} weight={900} color={RED}>{v}</Label>
  );
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} quadOp={0.35} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Tx x={m(g.K)[0] + 20} y={m(g.K)[1]} t="6" anchor="start" color={AMBR} start={w(3, 'only')} />
        <Tx x={m(g.B)[0] + 40} y={m(g.Q)[1] + 60} t="forgot me" start={w(0, 'forgets')} end={L[1]} color={RED} anchor="start" />
      </Svg>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={CX} y={Y[i]} w={CW} h={H[i]} start={L[i]} op={dim(i)} />)}
      <Win from={L[0]} op={dim(0)}>
        {head(0, '198', w(0, 'one hundred ninety-eight'))}
        <EqSplit x={CX + 200} y={Y[0] + 34} size={56} parts={[[T`324 - 126 = 198`, w(0, 'stayed')]]} />
      </Win>
      <Win from={L[1]} op={dim(1)}>
        {head(1, '192', w(1, 'one hundred ninety-two'))}
        <EqSplit x={CX + 200} y={Y[1] + 10} size={56} parts={[[T`198 \textcolor{#ef4343}{-} 6 = 192`, w(1, 'away')]]} />
        <EqSplit x={CX + 200} y={Y[1] + 90} size={56} parts={[[T`\textcolor{#21c45d}{198 + 6}`, w(1, 'adding')]]} />
      </Win>
      <Win from={L[2]} op={dim(2)}>
        {head(2, '180', w(2, 'one hundred eighty'))}
        <div style={{ position: 'absolute', left: CX + 200, top: Y[2] + 20, width: 396, height: 56, borderRadius: 12, background: STAY, border: `4px solid ${EDGE}`, boxSizing: 'border-box', fontSize: 48, fontWeight: 900, paddingLeft: 14, lineHeight: '46px', opacity: ease(f, w(2, 'never'), 10) }}>198</div>
        <div style={{ position: 'absolute', left: CX + 200, top: Y[2] + 84, width: 360, height: 56, borderRadius: 12, background: '#f7c1c1', border: `4px solid ${RED}`, boxSizing: 'border-box', fontSize: 48, fontWeight: 900, paddingLeft: 14, lineHeight: '46px', opacity: ease(f, w(2, 'less'), 10) }}>180</div>
        <Label x={CX + 30} y={Y[2] + 152} start={w(2, 'never')} color={RED}>smaller than what never moved</Label>
      </Win>
      <Win from={L[3]} op={dim(3)}>
        {head(3, '216', w(3, 'two hundred sixteen'))}
        <EqSplit x={CX + 200} y={Y[3] + 8} size={56} parts={[[T`216 - 198 =`, w(3, 'would')], [T`18`, w(3, 'eighteen')]]} />
        <Label x={CX + 200} y={Y[3] + 74} start={w(3, 'hanging')} color={RED}>needs 18 hanging over</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ m: M; arrow?: number; mText?: number }> = ({ m, arrow = INF, mText = 0 }) => {
  const g = GV;
  return (
    <>
      <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
      <Tx x={m(g.A)[0] - 36} y={m(g.A)[1] - 6} t="A" />
      <Tx x={m(g.B)[0] + 40} y={m(g.B)[1] - 6} t="B" />
      <Tx x={m(g.C)[0] + 40} y={m(g.C)[1] - 6} t="C" />
      <Tx x={m(g.D)[0] - 36} y={m(g.D)[1] - 6} t="D" />
      <circle cx={m(g.M)[0]} cy={m(g.M)[1]} r={9} fill={PUR} />
      <Tx x={m(g.M)[0]} y={m(g.M)[1] - 46} t="M" start={mText} />
      <Arrow a={[m(g.A)[0] + 30, m(g.A)[1] - 40]} b={[m(g.M)[0] - 12, m(g.M)[1] + 36]} c={[m(g.A)[0] + 200, m(g.A)[1] - 360]} color={PUR} start={arrow} w={9} grow={30} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Svg>
        <VarFig m={mV} arrow={w(1, 'onto')} mText={w(0, 'm')} />
        <Tx x={mV([12, 0])[0]} y={mV([0, 0])[1] - 36} t="24" start={w(0, 'twenty-four')} />
        <Tx x={mV(GV.M)[0] + 36} y={mV(GV.M)[1] - 46} t="= middle" start={w(0, 'middle')} anchor="start" color={PUR} />
      </Svg>
      <Chip x={960} y={200} start={w(0, 'twenty-four')} color={PUR} soft>square side 24</Chip>
      <Chip x={960} y={310} start={w(0, 'middle')} color={PUR} soft>M = middle of side CD</Chip>
      <Chip x={960} y={420} start={w(1, 'fold')} color={PUR} soft>fold corner A onto M</Chip>
      <Chip x={960} y={560} start={w(1, 'area')} color={OK}>Area of the folded shape?</Chip>
    </>
  );
};
const mVs = mkM(16.5, 90, 740);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <VarFig m={mVs} arrow={0} />
      <Tx x={mVs([12, 0])[0]} y={mVs([0, 0])[1] - 30} t="24" />
    </Svg>
    <Chip x={1040} y={250} start={0} color={OK}>Area of the folded shape?</Chip>
    <Countdown scene={scene} seconds={5} x={780} y={400} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mV;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const u = f >= L3 ? ease(f, L3, 28) : 0;
  const RX = 960;
  const pM = m(g.M), pP = m(g.P), pD = m(g.D), pC = m(g.C), pR = m(g.R), pK = m(g.K), pQ = m(g.Q);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} quadOp={f >= w(0, 'a p') ? 1 : 0} tint={f < L3 ? 1 : 0} stayedFill={f >= L2 ? STAY : SHEET} />
        <Letters g={g} m={m} bDy={12} />
        <Tx x={m([12, 0])[0]} y={m([0, 0])[1] - 36} t="24" />
        <Seg a={pP} b={pQ} color={EDGE} w={4} dash="14 10" start={w(0, 'a p')} end={L3} />
        <Tx x={pP[0] - 30} y={pP[1]} t="P" start={w(0, 'a p')} anchor="end" />
        <Tx x={pQ[0] - 22} y={pQ[1] - 34} t="Q" start={w(0, 'b q')} anchor="end" />
        <Tx x={m(g.A)[0] - 24} y={(m(g.A)[1] + pP[1]) / 2} t="15" start={w(0, 'fifteen')} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={(m(g.B)[1] + pQ[1]) / 2 - 8} t="3" start={w(0, 'three')} end={L3} anchor="start" color={OK} />
        {/* L4: triangles */}
        <Shape pts={sp(m, [g.P, g.D, g.M])} fill={TEAL} fillOp={0.3} start={L3} end={L5} />
        <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="9" start={w(3, 'nine')} anchor="end" color={TEAL} end={L5} />
        <Tx x={(pD[0] + pM[0]) / 2} y={pD[1] - 38} t="12" start={w(3, 'twelve')} color={TEAL} end={L5} />
        <Tx x={(pP[0] + pM[0]) / 2 + 40} y={(pP[1] + pM[1]) / 2 + 36} t="15" start={w(3, 'fifteen')} color={TEAL} end={L5} />
        <Shape pts={sp(m, [g.M, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(3, 'm c r')} end={L5} />
        <Tx x={(pM[0] + pC[0]) / 2} y={pD[1] - 38} t="12" start={w(3, 'twelve', 0, 0, 1)} color={ORG} end={L5} />
        <Tx x={pC[0] + 26} y={(pC[1] + pR[1]) / 2} t="16" start={w(3, 'sixteen')} color={ORG} anchor="start" end={L5} />
        <Tx x={(pM[0] + pR[0]) / 2 - 10} y={(pM[1] + pR[1]) / 2 + 44} t="20" start={w(3, 'twenty')} color={ORG} end={L5} />
        <Tx x={pR[0] - 28} y={pR[1] - 6} t="R" start={w(3, 'm c r')} anchor="end" />
        <Tx x={pK[0] + 22} y={pK[1]} t="K" start={w(3, 'leaves')} anchor="start" />
        {/* L5: the overhang */}
        <Over g={g} m={m} start={w(3, 'leaves')} />
        <Tx x={(pR[0] + pK[0]) / 2 + 40} y={(pR[1] + pK[1]) / 2 - 30} t="4" start={w(3, 'four')} color={AMBR} anchor="start" />
        <Tx x={(pK[0] + pQ[0]) / 2 + 40} y={(pK[1] + pQ[1]) / 2 + 24} t="3" start={w(4, 'three')} color={AMBR} anchor="start" />
      </Svg>
      <EqSplit x={RX} y={170} end={L3} size={56} parts={[[T`15^2 = 9^2 + 12^2`, w(0, 'fifteen')]]} />
      <EqSplit x={RX} y={250} end={L3} size={56} parts={[[T`24^2 + 3^2 = 12^2 + 21^2`, w(0, 'three')]]} />
      <TrapRow x={RX} y={350} a={15} b={3} h={24} res="216" sAB={w(1, 'fifteen')} sOver={w(1, 'over')} sTimes={w(1, 'times')} sRes={w(1, 'two hundred sixteen')} end={L2} />
      <EqSplit x={RX} y={350} end={L3} parts={[[T`24 \times 24 =`, w(2, 'five hundred seventy-six', 0, -6)], [T`576`, w(2, 'five hundred seventy-six')]]} />
      <EqSplit x={RX} y={450} end={L3} parts={[[T`576 - 216 =`, w(2, 'minus')], [T`360`, w(2, 'three hundred sixty')]]} />
      <EqSplit x={RX} y={200} parts={[[T`24 - 20 =`, w(3, 'leaves')], [T`4`, w(3, 'four')]]} />
      <EqSplit x={RX} y={330} lastColor={AMBR} parts={[[T`\dfrac{4 \times 3}{2} =`, w(4, 'four')], [T`6`, w(4, 'six')]]} />
      <EqSplit x={RX} y={500} end={L5} parts={[[T`360 + 6 =`, w(4, 'three hundred sixty')], [T`?`, w(4, 'is', 0, 0, 1)]]} />
      <EqSplit x={RX} y={500} lastColor={OK} parts={[[T`360 + 6 =`, L5], [T`366`, L5 + 2]]} />
      <Confetti x={1500} y={700} start={L5 + 2} seed={14} />
      <Badge x={1500} y={700} value="366" start={L5 + 2} />
      <span style={{ display: 'none' }}>{L4}</span>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Over g={g} m={m} start={w(0, 'only')} />
      </Svg>
      <Chip x={500} y={276} start={w(0, 'stayed')} color={SLATE} soft>stayed</Chip>
      <Chip x={860} y={620} start={w(0, 'hanging')} color={AMBR} soft>hangs over</Chip>
      <Label x={1000} y={230} w={820} start={w(0, 'take')} size={56} weight={900}>
        Folded area = <span style={{ color: SLATE }}>the part that stayed</span> + only <span style={{ color: AMBR }}>the part hanging over</span>
      </Label>
      <SignOff start={at(scene, 1, 0.1)} text="Keep folding!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale folded square, the corner past BC glowing. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = PRE;
  const m = mkM(27, 40, 560);
  const tri = sp(m, [g.Q, g.R, g.K]);
  const num = { fontSize: 58, fontWeight: 900, fill: C.ink, stroke: BG, strokeWidth: 8, paintOrder: 'stroke', textAnchor: 'middle' } as const;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Corner', 'Pokes', <span key="o" style={{ color: RED }}>Out!</span>]}>
      <svg width={660} height={620} viewBox="0 0 660 620">
        <defs><filter id="tg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter></defs>
        <Fold g={g} m={m} u={1} />
        <polygon points={tri} fill={AMBR} fillOpacity={0.4} />
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={26} strokeLinejoin="round" opacity={0.6} filter="url(#tg)" />
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={10} strokeLinejoin="round" />
        <text x={m([9, 0])[0]} y={m([0, 0])[1] - 34} {...num}>18</text>
        <text x={(m(g.D)[0] + m(g.M)[0]) / 2} y={m(g.D)[1] - 30} {...num}>6</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
