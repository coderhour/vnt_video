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

export const SLUG = '2026-12-28-two-layers-corner-to-top-edge';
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
// Fold corner A = (0,0) onto T = (d, h) on the top edge of an s-wide, h-tall sheet.
const geom = (s: number, h: number, d: number) => {
  const nn = d * d + h * h;
  const c = nn / 2;
  const refl = (p: Pt): Pt => {
    const k = (d * p[0] + h * p[1] - c) / nn;
    return [p[0] - 2 * k * d, p[1] - 2 * k * h];
  };
  const K = refl([s, 0]);
  const t = (s - d) / (K[0] - d);
  return {
    s, h, d,
    A: [0, 0] as Pt, B: [s, 0] as Pt, C: [s, h] as Pt, D: [0, h] as Pt, T: [d, h] as Pt,
    P: [0, c / h] as Pt, Q: [s, (c - d * s) / h] as Pt, K, R: [s, h + t * (K[1] - h)] as Pt,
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

const EX = geom(18, 18, 6);
const GV = geom(14, 16, 8);
const m30 = mkM(30, 220, 800);
const mV = mkM(32, 220, 800);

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
  const pe = Math.max(0, p - 18 / Math.hypot(b[0] - a[0], b[1] - a[1])); // the line stops inside the head
  const path = 'M' + Array.from({ length: steps + 1 }, (_, i) => q((pe * i) / steps).join(' ')).join(' L');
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

/** The overhang gone (o = 1): its piece of the flap becomes table again, side BC stays. */
const Gone: React.FC<{ g: G; m: M; o: number }> = ({ g, m, o }) => (
  <g opacity={o}>
    <polygon points={sp(m, [g.Q, g.R, g.K])} fill={BG} stroke={BG} strokeWidth={8} strokeLinejoin="round" />
    <line x1={m(g.R)[0]} y1={m(g.R)[1]} x2={m(g.Q)[0]} y2={m(g.Q)[1]} stroke={EDGE} strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** Corner letters, and the point T. */
const Letters: React.FC<{ g: G; m: M; start?: number; tStart?: number; bDy?: number }> = ({ g, m, start = 0, tStart = start, bDy = -6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tx x={m(g.A)[0] - 36} y={m(g.A)[1] - 6} t="A" start={start} />
      <Tx x={m(g.B)[0] + 40} y={m(g.B)[1] + bDy} t="B" start={start} />
      <Tx x={m(g.C)[0] + 40} y={m(g.C)[1] - 6} t="C" start={start} />
      <Tx x={m(g.D)[0] - 36} y={m(g.D)[1] - 6} t="D" start={start} />
      <circle cx={m(g.T)[0]} cy={m(g.T)[1]} r={9} fill={PUR} opacity={ease(f, tStart, 8)} />
      <Tx x={m(g.T)[0]} y={m(g.T)[1] - 46} t="T" start={tStart} />
    </>
  );
};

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

// ---------- question card and the five value chips (no letters: A, B, C, D are the figure's points) ----------
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 900 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 920, y = 110, w = 920, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Square <I>ABCD</I> has {mk(m1, 'side length 18')}. Point <I>T</I> is on side <I>CD</I> with {mk(m2, <><I>DT</I> = 6</>)}. The paper is folded so that {mk(m3, <>corner <I>A</I> lands on <I>T</I></>)}. What is the {mk(m4, 'area of the region where the paper is two layers thick')}?
    </div>
  );
};
const CHOICES = ['120', '126', '132', '144', '162'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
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

/** The side labels: the sheet's width inside above AB (pulses on request), DT above the top edge. */
const Sides: React.FC<{ g: G; m: M; p18?: number; p6?: number; start?: number; x18?: number }> = ({ g, m, p18, p6, start = 0, x18 }) => (
  <>
    <Tx x={m([x18 ?? g.s / 2, 0])[0]} y={m([0, 0])[1] - 36} t={String(g.s)} start={start} bump={p18} />
    <Tx x={(m(g.D)[0] + m(g.T)[0]) / 2} y={m(g.D)[1] - 38} t={String(g.d)} start={start} bump={p6} />
  </>
);

/** The flat sheet at exact scale: corners, T, the two given lengths. No crease. */
const Flat: React.FC<{ g: G; m: M; p18?: number; p6?: number; x18?: number }> = ({ g, m, p18, p6, x18 }) => (
  <>
    <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
    <Letters g={g} m={m} />
    <Sides g={g} m={m} p18={p18} p6={p6} x18={x18} />
  </>
);

/** The doubled part P T R Q, deep purple. */
const Dbl: React.FC<{ g: G; m: M; start: number; end?: number; op?: number }> = ({ g, m, start, end, op = 0.45 }) => (
  <Shape pts={sp(m, [g.P, g.T, g.R, g.Q])} fill={PUR} fillOp={op} start={start} end={end} />
);

/** Side view of two sheets lying on each other. */
const Layers: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10)}>
      <rect x={x} y={y + 34} width={280} height={26} rx={6} fill={SHEET} stroke={EDGE} strokeWidth={4} />
      <rect x={x + 30} y={y} width={280} height={26} rx={6} fill="#dcd5ff" stroke={PUR} strokeWidth={4} />
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = mkM(34, 560, 805);
  const L = 80 * ease(f, 8, 22); // the corner A curls up a little (no crease)
  const [ax, ay] = m(g.A);
  const two = wf(scene, 0, 'two');
  return (
    <>
      <Svg>
        <Flat g={g} m={m} />
        {L > 1 && (
          <>
            <polygon points={`${ax},${ay} ${ax + L},${ay} ${ax},${ay - L}`} fill={BG} />
            <path d={`M${ax} ${ay - L} L${ax} ${ay} L${ax + L} ${ay}`} fill="none" stroke="#9aa3b5" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />
            <polygon points={`${ax + L},${ay} ${ax},${ay - L} ${ax + L},${ay - L}`} fill="#fff" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
          </>
        )}
        <Layers x={1320} y={500} start={two} />
      </Svg>
      <Chip x={1320} y={400} start={two} color={PUR} soft>2 layers</Chip>
    </>
  );
};

// ---------- question / asked / pause (flat sheet at exact scale) ----------
const Question: SceneComponent = ({ scene }) => {
  const g = EX;
  const pulses = ['one hundred twenty', 'one hundred twenty-six', 'one hundred thirty-two', 'one hundred forty-four', 'one hundred sixty-two'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Svg>
        <Flat g={g} m={m30} p18={wf(scene, 0, 'eighteen')} p6={wf(scene, 0, 'six')} />
        <Arrow a={[m30(g.A)[0] + 34, m30(g.A)[1] - 44]} b={[m30(g.T)[0] - 14, m30(g.T)[1] + 40]} c={[m30(g.A)[0] + 260, m30(g.A)[1] - 340]} color={PUR} start={wf(scene, 1, 'lands')} w={9} grow={30} />
      </Svg>
      <QCard m1={wf(scene, 0, 'side')} m2={wf(scene, 0, 'with')} m3={wf(scene, 1, 'corner')} m4={wf(scene, 2, 'area')} />
      <ChoiceRow x={920} y={580} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const on = wf(scene, 0, 'lies');
  return (
    <>
      <Svg>
        <Flat g={EX} m={m30} />
        <Layers x={1000} y={760} start={on} />
      </Svg>
      <QCard />
      <ChoiceRow x={920} y={580} />
      <Chip x={1350} y={742} start={on} color={PUR} soft>2 layers</Chip>
    </>
  );
};

const mP = mkM(24, 90, 760);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Flat g={EX} m={mP} /></Svg>
    <QCard x={1110} w={760} />
    <ChoiceRow x={1110} y={700} />
    <Countdown scene={scene} seconds={5} x={840} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: crease ----------
const Crease: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [, L1, L2, , L4, L5] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  // a dot slides along the crease, with equal distances to A and T
  const dotStart = w(0, 'every');
  const dotEnd = L1 + 10;
  const tt = 0.12 + 0.76 * ease(f, dotStart, 100);
  const X = lerpP(g.P, g.Q, tt);
  const dotOn = f >= dotStart && f < dotEnd ? ease(f, dotStart, 8) * (1 - ease(f, dotEnd - 8, 8)) : 0;
  const pxX = m(X), pxA = m(g.A), pxT = m(g.T);
  const tick = (p: Pt, q: Pt): React.ReactElement => {
    const c = lerpP(p, q, 0.5);
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const n = Math.hypot(dx, dy);
    return <line x1={c[0] - (dy / n) * 14} y1={c[1] + (dx / n) * 14} x2={c[0] + (dy / n) * 14} y2={c[1] - (dx / n) * 14} stroke={OK} strokeWidth={7} />;
  };
  const xTo10 = w(4, 'ten');
  const yTo4 = w(7, 'four');
  const RX = 960;
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  const cancel1 = w(4, 'cancel');
  const cancel2 = w(7, 'thirty-six', 0, -14);
  return (
    <>
      <Svg>
        <Flat g={g} m={m} x18={13} />
        <Seg a={m(g.P)} b={m(g.Q)} color={EDGE} w={5} dash="14 10" start={w(0, 'crease')} grow={20} />
        {dotOn > 0 && (
          <g opacity={dotOn}>
            <line x1={pxX[0]} y1={pxX[1]} x2={pxA[0]} y2={pxA[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" opacity={0.7} />
            <line x1={pxX[0]} y1={pxX[1]} x2={pxT[0]} y2={pxT[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" />
            {tick(pxX, pxA)}
            {tick(pxX, pxT)}
            <circle cx={pxX[0]} cy={pxX[1]} r={13} fill={OK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {/* L1: P, AP = x, PT = x, PD = 18 - x */}
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" start={w(1, 'p')} anchor="end" />
        <Seg a={m(g.A)} b={m(g.P)} color={OK} w={10} start={w(1, 'a p be x')} />
        <Seg a={m(g.P)} b={m(g.T)} color={OK} w={10} start={w(1, 'p t is')} end={L2} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="x" start={w(1, 'be x', 1)} end={xTo10} anchor="end" color={OK} />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="10" start={xTo10} anchor="end" color={OK} />
        <Tx x={(m(g.P)[0] + m(g.T)[0]) / 2 + 50} y={(m(g.P)[1] + m(g.T)[1]) / 2 + 6} t="x" start={w(1, 'is x', 1)} end={L2} color={OK} />
        <Tx x={m(g.D)[0] - 24} y={leftMid(g.D, g.P)} t="18 − x" start={w(1, 'minus x')} end={L5} anchor="end" color={TEAL} />
        {/* L2: triangle P D T */}
        <Shape pts={sp(m, [g.P, g.D, g.T])} fill={TEAL} fillOp={0.3} start={w(2, 'triangle')} end={L5} />
        <RA c={m(g.D)} a={m(g.T)} b={m(g.P)} start={w(2, 'square')} end={L5} />
        {/* L5-L7: Q, y, QA, QT */}
        <Tx x={m(g.Q)[0] + 26} y={m(g.Q)[1] - 6} t="Q" start={w(5, 'q')} anchor="start" />
        <Seg a={m(g.B)} b={m(g.Q)} color={OK} w={10} start={w(5, 'call b q')} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="y" start={w(5, 'q y', 1)} end={yTo4} anchor="start" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="4" start={yTo4} anchor="start" color={OK} />
        <Seg a={m(g.Q)} b={m(g.A)} color={GRY} w={5} dash="10 9" start={w(5, 'q a squared')} grow={14} />
        <Seg a={m(g.Q)} b={m(g.T)} color={GRY} w={5} dash="10 9" start={w(6, 'q t', 0, 4)} grow={14} />
        <Tx x={(m(g.T)[0] + m(g.C)[0]) / 2} y={m(g.D)[1] - 38} t="12" start={w(6, 'twelve', 0, 0, 1)} />
        <Tx x={m(g.C)[0] + 24} y={leftMid(g.C, g.Q)} t="18 − y" start={w(6, 'minus y', 1)} anchor="start" color={TEAL} />
      </Svg>
      {/* rows: x */}
      <EqSplit x={RX} y={190} end={L5} parts={[[T`AP = PT = x`, w(1, 'too')]]} />
      <EqSplit x={RX} y={280} end={L5} parts={[[T`PD = 18 - x`, w(1, 'minus x')]]} />
      <EqSplit x={RX} y={380} end={L5} parts={[[T`x^2 =`, w(3, 'x squared')], [T`(18 - x)^2`, w(3, 'eighteen')], [T`{}+ 6^2`, w(3, 'plus')]]} />
      <Eq x={RX} y={480} start={L4} end={cancel1} tex={T`x^2 = 324 - 36x + x^2 + 36`} />
      <Eq x={RX} y={480} start={cancel1} end={L5} tex={T`\cancel{x^2} = 324 - 36x + \cancel{x^2} + 36`} />
      <EqSplit x={RX} y={570} end={L5} parts={[[T`36x =`, w(4, 'thirty-six')], [T`360`, w(4, 'three hundred sixty')]]} />
      <EqSplit x={RX} y={660} end={L5} lastColor={OK} parts={[[T`AP =`, w(4, 'a p is')], [T`10`, w(4, 'ten')]]} />
      {/* rows: y */}
      <EqSplit x={RX} y={190} parts={[[T`QA^2 =`, w(5, 'q a squared')], [T`18^2`, w(5, 'eighteen')], [T`{}+ y^2`, w(5, 'plus')]]} />
      <EqSplit x={RX} y={280} parts={[[T`QT^2 =`, w(6, 'q t squared')], [T`12^2`, w(6, 'twelve')], [T`{}+ (18 - y)^2`, w(6, 'plus')]]} />
      <EqSplit x={RX} y={380} parts={[[T`18 - 6 =`, w(6, 'because')], [T`12`, w(6, 'twelve', 0, 0, 1)]]} />
      <Eq x={RX} y={470} start={w(7, 'set')} end={cancel2} tex={T`324 + y^2 =`} />
      <Eq x={RX} y={470} start={cancel2} tex={T`\cancel{324} + \cancel{y^2} =`} />
      <Eq x={RX} y={545} start={w(7, 'set')} end={cancel2} tex={T`144 + 324 - 36y + y^2`} />
      <Eq x={RX} y={545} start={cancel2} tex={T`144 + \cancel{324} - 36y + \cancel{y^2}`} />
      <EqSplit x={RX} y={630} parts={[[T`36y =`, w(7, 'thirty-six')], [T`144`, w(7, 'one hundred forty-four')]]} />
      <EqSplit x={RX} y={715} lastColor={OK} parts={[[T`BQ =`, w(7, 'b q is')], [T`4`, w(7, 'four')]]} />
    </>
  );
};

// ---------- solution 1: area ----------
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const L3 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const foldAt = w(2, 'fold');
  const u = f >= foldAt ? ease(f, foldAt, 34) : 0;
  const leftMid = (a: Pt, b: Pt): number => (m(a)[1] + m(b)[1]) / 2;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} outline={f >= foldAt} />
        <Shape pts={sp(m, [g.A, g.B, g.Q, g.P])} fill="#9db4d4" fillOp={0.45} start={w(0, 'moved')} end={foldAt} />
        <Letters g={g} m={m} />
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" anchor="end" />
        <Tx x={m(g.Q)[0] + 26} y={m(g.Q)[1] - 6} t="Q" anchor="start" />
        <Tx x={m(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="10" start={w(0, 'ten')} end={foldAt} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="4" start={w(0, 'four')} end={foldAt} anchor="start" color={OK} />
        <Tx x={m([9, 0])[0]} y={m([0, 0])[1] - 36} t="18" start={w(0, 'eighteen')} end={foldAt} />
        <Tx x={(m(g.D)[0] + m(g.T)[0]) / 2} y={m(g.D)[1] - 38} t="6" />
        <Over g={g} m={m} start={w(2, 'outside')} />
        <Tx x={m(g.K)[0] + 22} y={m(g.K)[1]} t="K" start={w(2, 'k')} anchor="start" />
        <Dbl g={g} m={m} start={w(3, 'two-layer')} />
      </Svg>
      <TrapRow x={960} y={250} a={10} b={4} h={18} res="126" sAB={w(1, 'ten')} sOver={w(1, 'over')} sTimes={w(1, 'times')} sRes={w(1, 'one hundred twenty-six')} end={L3} />
      <Chip x={960} y={420} start={w(1, 'one hundred twenty-six')} end={L3} color={SLATE} soft>flap</Chip>
      <Chip x={960} y={530} start={w(2, 'only')} color={AMBR} soft>1 layer</Chip>
      <EqSplit x={960} y={250} parts={[[T`\text{two layers} =`, w(3, 'two-layer')], [T`\text{flap}`, w(3, 'flap')], [T`{}- \text{overhang}`, w(3, 'minus')]]} />
    </>
  );
};

// ---------- solution 1: overhang (zoomed in) ----------
const mZ = mkM(35, 100, 830);
const Overhang: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = mZ;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const pT = m(g.T), pP = m(g.P), pD = m(g.D), pK = m(g.K), pR = m(g.R), pC = m(g.C), pQ = m(g.Q);
  const e = ease(f, w(2, 'same'), 34); // a copy of P D T slides over to T C R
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
        {/* L0 */}
        <Shape pts={sp(m, [g.P, g.D, g.T])} fill={TEAL} fillOp={0.3} start={0} end={L3} />
        <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="8" start={w(0, 'eight')} anchor="end" color={TEAL} end={L4} />
        <Tx x={(pP[0] + pT[0]) / 2 + 42} y={(pP[1] + pT[1]) / 2 + 36} t="10" start={w(0, 'ten')} color={TEAL} end={L4} />
        <RA c={pT} a={pP} b={pK} start={w(0, "flap's")} end={L4} color={PUR} />
        {/* L1 */}
        <Tx x={pR[0] - 20} y={pR[1] + 34} t="R" start={w(1, 'r')} anchor="end" />
        <Arc c={pT} a={pD} b={pP} r={56} color={TEAL} start={w(1, 'beside')} end={L3} />
        <Arc c={pT} a={pK} b={pC} r={56} color={ORG} start={w(1, 'beside', 0, 8)} end={L3} />
        <RA c={pT} a={pP} b={pK} size={30} start={w(1, 'beside')} end={L3} color={PUR} />
        {/* L2 */}
        <Shape pts={sp(m, [g.T, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(2, 't c r')} end={L5} />
        {f >= w(2, 'same') && (
          <g transform={copyT} opacity={ease(f, w(2, 'same'), 6) * (1 - ease(f, L3 - 8, 8))}>
            <polygon points={sp(m, [g.P, g.D, g.T])} fill={TEAL} fillOpacity={0.22} stroke={TEAL} strokeWidth={6 / (1 + 0.5 * e)} />
            <Arc c={pP} a={pD} b={pT} r={56 / 1.5} color={ORG} start={0} />
          </g>
        )}
        <Arc c={pT} a={pC} b={pR} r={56} color={ORG} start={w(2, 'same')} end={L3} />
        <Arc c={pP} a={pD} b={pT} r={48} color={EDGE} start={w(2, 'sharp')} end={w(2, 'same')} />
        <Arc c={pP} a={pD} b={pT} r={48} color={ORG} start={w(2, 'same')} end={L3} />
        {/* L3 */}
        <Tx x={(pT[0] + pC[0]) / 2} y={pD[1] - 38} t="12" start={w(3, 'twelve')} />
        <Tx x={pC[0] + 26} y={(pC[1] + pR[1]) / 2} t="9" start={w(3, 'nine')} anchor="start" color={ORG} />
        <Tx x={(pT[0] + pR[0]) / 2 - 10} y={(pT[1] + pR[1]) / 2 + 44} t="15" start={w(3, 'fifteen')} color={ORG} end={L5} />
        {/* L4 */}
        <Seg a={pT} b={pK} color={PUR} w={10} start={w(4, 'edge')} />
        <Tx x={(pT[0] + pK[0]) / 2 + 24} y={(pT[1] + pK[1]) / 2 - 38} t="18" start={w(4, 'eighteen')} end={L5} color={PUR} />
        <Tx x={(pR[0] + pK[0]) / 2 + 44} y={(pR[1] + pK[1]) / 2 - 34} t="3" start={w(4, 'three')} color={AMBR} anchor="start" />
        {/* L5 */}
        <Tx x={(pK[0] + pQ[0]) / 2 + 34} y={(pK[1] + pQ[1]) / 2 + 12} t="4" start={w(5, 'four')} color={AMBR} anchor="start" />
        <RA c={pK} a={pR} b={pQ} size={26} start={w(5, 'right')} color={EDGE} />
      </Svg>
      <Win from={L1} to={L2}>
        <Chip x={RX} y={190} start={w(1, 'angles')} color={PUR} soft><span style={{ color: TEAL }}>teal</span> + corner + <span style={{ color: ORG }}>orange</span> = 180</Chip>
        <Chip x={RX} y={330} start={w(1, 'ninety')} color={PUR}>teal + orange = 90</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Chip x={RX} y={200} start={w(2, 'sharp')} color={EDGE} soft>angle P + <span style={{ color: TEAL }}>teal</span> = 90</Chip>
        <Chip x={RX} y={310} start={w(2, 'same')} color={ORG} soft>so angle P = <span style={{ color: ORG }}>orange</span></Chip>
      </Win>
      <Win from={L3} to={L4}>
        <div style={{ position: 'absolute', left: RX, top: 150, padding: 24, borderRadius: 40, background: '#fff', border: `4px solid ${ORG}`, opacity: ease(f, w(3, 'one and a half'), 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
          <Tex tex={T`\times\, 1\dfrac{1}{2}`} size={56} color={ORG} />
        </div>
        <EqSplit x={RX} y={400} parts={[[T`6 \times 1\dfrac{1}{2} =`, w(3, 'so')], [T`9`, w(3, 'nine')]]} />
        <EqSplit x={RX} y={600} parts={[[T`10 \times 1\dfrac{1}{2} =`, w(3, 'and t r', 1)], [T`15`, w(3, 'fifteen')]]} />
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
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L1 = at(scene, 1);
  const snip = ease(f, w(0, 'cut'), 16);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Dbl g={g} m={m} start={0} />
        <Gone g={g} m={m} o={snip} />
        <g transform={`translate(${70 * snip} ${-70 * snip})`} opacity={1 - snip}><Over g={g} m={m} start={0} /></g>
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
      </Svg>
      <EqSplit x={960} y={200} end={L1} parts={[[T`126`, w(0, 'one hundred twenty-six')], [T`{}- 6`, w(0, 'six')], [T`{}= \,?`, w(0, 'leaves')]]} />
      <EqSplit x={960} y={200} lastColor={OK} parts={[[T`126 - 6 =`, L1], [T`120`, L1 + 2]]} />
      <Chip x={960} y={310} start={w(0, 'flap')} color={SLATE} soft>flap</Chip>
      <Chip x={1230} y={310} start={w(0, 'overhang')} color={AMBR} soft>overhang</Chip>
      <ChoiceRow x={920} y={560} greenAt={L1 + 2} />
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
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L10 = at(scene, 10);
  const flipOn = w(5, 'flap');
  const u = f >= flipOn ? ease(f, flipOn, 34) : 0;
  const midP: Pt = [3, 9];
  const px = (p: Pt) => m(p);
  // quarter-turn diagram
  const o: Pt = [1200, 750], un = 66;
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
  const s3 = w(7, 'three times');
  const steps: [Pt, Pt][] = [[[6, 18], [10, 15]], [[10, 15], [14, 12]], [[14, 12], [18, 9]]];
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} outline={f >= flipOn} />
        <Shape pts={sp(m, [g.P, g.D, g.C, g.Q])} fill="#9db4d4" fillOp={0.45} start={L4} end={flipOn} />
        <Grid m={m} n={18} />
        <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill="none" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" opacity={1 - u} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
        {/* L0: steps A -> T */}
        <Arrow a={px([0, 0])} b={px([6, 0])} color={OK} start={w(0, 'six')} end={L1 + 20} w={11} grow={16} />
        <Arrow a={px([6, 0])} b={px([6, 18])} color={OK} start={w(0, 'eighteen')} end={L1 + 20} w={11} grow={26} />
        <Tx x={px([3, 0])[0]} y={px([3, 0])[1] - 80} t="6 right" start={w(0, 'six')} end={L1} color={OK} />
        <Tx x={px([6, 9])[0] + 22} y={px([6, 9])[1]} t="18 up" start={w(0, 'eighteen')} end={L1} color={OK} anchor="start" />
        {/* L1: midpoint, right angle */}
        <Seg a={px([0, 0])} b={px([6, 18])} color={GRY} w={5} dash="10 8" start={w(1, 'crosses')} />
        <circle cx={px(midP)[0]} cy={px(midP)[1]} r={14} fill={PUR} opacity={ease(f, w(1, 'middle'), 8)} stroke="#fff" strokeWidth={4} />
        <Tx x={px(midP)[0] + 30} y={px(midP)[1] - 52} t="3 right, 9 up" start={w(1, 'three')} end={L2} anchor="start" color={PUR} />
        <RA c={px(midP)} a={px([6, 18])} b={px([6, 8])} size={26} start={w(1, 'right', 0, 0, 1)} end={L4} color={PUR} />
        {/* L3: the crease grows left (one step) and right (stairs) */}
        <Seg a={px(midP)} b={px(g.P)} color={PUR} w={9} start={w(3, 'left')} />
        <path d={stairPath} fill="none" stroke={PUR} strokeWidth={9} strokeLinejoin="round" opacity={prog > 0 ? 1 - ease(f, L4 - 14, 14) : 0} />
        <Seg a={px(midP)} b={px(g.Q)} color={PUR} w={9} start={w(3, 'q')} />
        <Tx x={px(g.P)[0] - 30} y={px(g.P)[1]} t="P" start={w(3, 'p')} anchor="end" />
        <Tx x={px(g.Q)[0] + 28} y={px(g.Q)[1] - 6} t="Q" start={w(3, 'q')} anchor="start" />
        <Tx x={px(g.A)[0] - 24} y={leftMid(g.A, g.P)} t="10" start={w(3, 'ten')} anchor="end" color={OK} />
        <Tx x={px(g.B)[0] + 24} y={leftMid(g.B, g.Q)} t="4" start={w(3, 'four')} anchor="start" color={OK} />
        {/* L4: stayed trapezoid */}
        <Tx x={px(g.D)[0] - 24} y={leftMid(g.D, g.P)} t="8" start={w(4, 'eight')} anchor="end" color={TEAL} />
        <Tx x={px(g.C)[0] + 26} y={leftMid(g.C, g.Q)} t="14" start={w(4, 'fourteen')} end={L6} anchor="start" color={TEAL} />
        {/* L5: the flap lies on it, two bare corners */}
        <Over g={g} m={m} start={flipOn + 30} op={0.35} />
        <Shape pts={sp(m, [g.P, g.D, g.T])} fill={TEAL} fillOp={0.25} flash={w(5, 'bare')} start={w(5, 'bare')} />
        <Shape pts={sp(m, [g.T, g.C, g.R])} fill={ORG} fillOp={0.25} flash={w(5, 'bare')} start={w(5, 'bare')} />
        {/* L6: P to T in two steps of (3, 4), one step turned a quarter */}
        <Arrow a={px([0, 10])} b={px([3, 14])} color={OK} start={w(6, 'three right')} end={L7} w={10} grow={14} />
        <Arrow a={px([3, 14])} b={px([6, 18])} color={OK} start={w(6, 'twice')} end={L7} w={10} grow={14} />
        <Arrow a={px([6, 18])} b={px([10, 15])} color={PUR} start={w(6, 'four right')} end={L7} w={10} grow={14} />
        <RA c={px([6, 18])} a={px([0, 10])} b={px([10, 15])} size={26} start={w(6, 'quarter')} end={L7} color={PUR} />
        {/* L7: three steps from T */}
        {steps.map(([a, b], i) => <Arrow key={i} a={px(a)} b={px(b)} color={PUR} start={s3 + 16 * i} end={L8} w={10} grow={14} />)}
        <Tx x={(px(g.T)[0] + px(g.C)[0]) / 2} y={px(g.D)[1] - 38} t="12" start={w(7, 'twelve')} color={ORG} />
        <Tx x={px(g.R)[0] + 26} y={px(g.R)[1] - 18} t="R" start={w(7, 'so')} anchor="start" />
        <Tx x={px(g.C)[0] + 26} y={(px(g.C)[1] + px(g.R)[1]) / 2} t="9" start={w(7, 'nine', 0, 0, 1)} anchor="start" color={ORG} />
        {/* L2: quarter-turn diagram */}
        <g opacity={ease(f, w(2, 'one right'), 8) * (1 - ease(f, L3 - 6, 6))}>
          <circle cx={o[0]} cy={o[1]} r={9} fill={EDGE} />
          <Arrow a={o} b={[o[0] + v1[0], o[1] + v1[1]]} color={OK} start={w(2, 'one right')} w={10} grow={14} />
          <Arrow a={o} b={[o[0] + rot[0], o[1] + rot[1]]} color={PUR} start={w(2, 'quarter')} w={10} grow={2} />
        </g>
      </Svg>
      <Label x={960} y={190} start={w(0, 'eighteen')} end={L3 - 6} color={OK}>A to T: 6 right, 18 up</Label>
      <Label x={960} y={270} start={w(1, 'nine')} end={L3 - 6} color={PUR}>half: 3 right, 9 up</Label>
      <Label x={960} y={350} start={w(2, 'one right')} end={L3 - 6} color={OK}>A to T in 6 steps: 1 right, 3 up</Label>
      <Label x={960} y={430} start={w(2, 'three right')} end={L3 - 6} color={PUR}>turned: 3 right, 1 down</Label>
      <Label x={960} y={200} start={w(3, 'left')} end={L4} color={PUR}>3 left, up 1</Label>
      <Label x={960} y={290} start={w(3, 'fifteen')} end={L4} color={PUR}>15 right, down 5</Label>
      <TrapRow x={960} y={250} a={8} b={14} h={18} res="198" sAB={w(4, 'eight')} sOver={w(4, 'over')} sTimes={w(4, 'times')} sRes={w(5, 'one hundred ninety-eight')} end={L6} />
      <Label x={960} y={200} start={w(6, 'three right')} end={L7} color={OK}>3 right, 4 up, twice</Label>
      <Label x={960} y={290} start={w(6, 'four right')} end={L7} color={PUR}>turned: 4 right, 3 down</Label>
      <Label x={960} y={200} start={w(7, 'twelve')} end={L8} color={PUR}>12 right, 9 down</Label>
      <EqSplit x={960} y={200} end={L10} parts={[[T`\dfrac{6 \times 8}{2} =`, w(8, 'six')], [T`24`, w(8, 'twenty-four')]]} />
      <EqSplit x={960} y={380} end={L10} parts={[[T`\dfrac{12 \times 9}{2} =`, w(8, 'twelve')], [T`54`, w(8, 'fifty-four')]]} />
      <EqSplit x={960} y={580} end={L10} lastColor={OK} parts={[[T`198 - 24 - 54 =`, w(9, 'take')], [T`120`, w(9, 'one hundred twenty')]]} />
      <Chip x={960} y={200} start={w(10, 'when')} color={PUR} soft>When to use it</Chip>
      <Chip x={960} y={310} start={w(10, 'points')} color={OK} soft>points on a grid</Chip>
      <Chip x={960} y={420} start={w(10, 'steps')} color={OK}>→ steps beat squaring</Chip>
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
  const L4 = at(scene, 4);
  const gone = 1 - ease(f, L4, 8);
  const dim = (i: number) => (i < 3 && f >= L[i + 1] ? 0.4 : 1) * gone;
  const CX = 1060, CW = 800;
  const Y = [110, 232, 414, 606], H = [110, 170, 180, 168];
  const head = (i: number, v: string, s: number) => (
    <Label x={CX + 26} y={Y[i] + H[i] / 2 - (i === 2 ? 76 : 44)} start={s} size={72} weight={900} color={RED}>{v}</Label>
  );
  const X0 = 1000, SC = 4.4;
  const bar = (y: number, v: number, s: number, c: string, txt: string, fill: string) => (
    <div style={{ position: 'absolute', left: X0, top: y, width: v * SC, height: 80, boxSizing: 'border-box', borderRadius: 14, background: fill, border: `5px solid ${c}`, fontSize: 56, fontWeight: 900, color: c === RED ? RED : '#fff', paddingLeft: 18, lineHeight: '70px', opacity: ease(f, s, 10), whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Dbl g={g} m={m} start={0} op={0.35} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Tx x={m(g.K)[0] + 20} y={m(g.K)[1]} t="6" anchor="start" color={AMBR} start={w(1, 'overhang')} />
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1]} t="P" anchor="end" />
        <Tx x={m(g.Q)[0] + 26} y={m(g.Q)[1] + 16} t="Q" anchor="start" />
        <Tx x={(m(g.D)[0] + m(g.T)[0]) / 2} y={m(g.D)[1] - 38} t="6" start={w(2, 'six')} color={RED} />
        <Tx x={m(g.K)[0] + 20} y={m(g.K)[1]} t="forgot me" start={w(0, 'forgets')} end={L[1]} color={RED} anchor="start" />
      </Svg>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={CX} y={Y[i]} w={CW} h={H[i]} start={L[i]} op={dim(i)} />)}
      <Win from={L[0]} op={dim(0)}>
        {head(0, '126', w(0, 'one hundred twenty-six'))}
        <Label x={CX + 230} y={Y[0] + H[0] / 2 - 30} start={w(0, 'forgets')} color={RED}>forgets the overhang</Label>
      </Win>
      <Win from={L[1]} op={dim(1)}>
        {head(1, '132', w(1, 'one hundred thirty-two'))}
        <EqSplit x={CX + 220} y={Y[1] + 4} size={56} parts={[[T`126 \textcolor{#ef4343}{+} 6 = 132`, w(1, 'add')]]} />
        <EqSplit x={CX + 220} y={Y[1] + 82} size={56} parts={[[T`\textcolor{#21c45d}{126 - 6}`, w(1, 'away')]]} />
      </Win>
      <Win from={L[2]} op={dim(2)}>
        {head(2, '144', w(2, 'one hundred forty-four'))}
        <EqSplit x={CX + 220} y={Y[2] + 18} size={56} parts={[[T`\dfrac{10 + \textcolor{#ef4343}{6}}{2} \times 18 = 144`, w(2, 'used')]]} />
        <Label x={CX + 26} y={Y[2] + 104} start={w(2, 'copying')} color={OK}>BQ = 4</Label>
      </Win>
      <Win from={L[3]} op={dim(3)}>
        {head(3, '162', w(3, 'one hundred sixty-two'))}
        <div style={{ position: 'absolute', left: CX + 220, top: Y[3] + 29, width: 110, height: 110, borderRadius: 8, border: `5px solid ${EDGE}`, boxSizing: 'border-box', background: `linear-gradient(90deg, ${PUR}55 50%, ${SHEET} 50%)`, opacity: ease(f, w(3, 'one half'), 10) }}>
          <div style={{ position: 'absolute', left: 50, top: -8, bottom: -8, borderLeft: `5px dashed ${EDGE}` }} />
        </div>
        <EqSplit x={CX + 380} y={Y[3] + 16} size={56} parts={[[T`\dfrac{324}{2} =`, w(3, 'half')], [T`162`, w(3, 'one hundred sixty-two')]]} />
      </Win>
      {/* L4: all three are bigger than the flap */}
      <Win from={L4}>
        {bar(170, 126, w(4, 'flap'), SLATE, '126 flap', SLATE)}
        {bar(290, 132, w(4, 'last'), RED, '132', '#f7c1c1')}
        {bar(410, 144, w(4, 'last'), RED, '144', '#f7c1c1')}
        {bar(530, 162, w(4, 'last'), RED, '162', '#f7c1c1')}
        <div style={{ position: 'absolute', left: X0 + 126 * SC, top: 140, height: 500, borderLeft: `6px dashed ${PUR}`, opacity: ease(f, w(4, 'bigger'), 10) }} />
        <Label x={X0} y={680} start={w(4, 'cover')} color={PUR} weight={900}>{"can't cover more than the flap"}</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const g = GV;
  const m = mV;
  return (
    <>
      <Svg>
        <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
        <Letters g={g} m={m} start={0} tStart={w(1, 'point')} bDy={12} />
        <Tx x={m([7, 0])[0]} y={m([0, 0])[1] - 36} t="14" start={w(0, 'fourteen')} />
        <Tx x={m([0, 8])[0] + 18} y={m([0, 8])[1]} t="16" start={w(0, 'sixteen')} anchor="start" />
        <Tx x={(m(g.D)[0] + m(g.T)[0]) / 2} y={m(g.D)[1] - 38} t="8" start={w(1, 'eight')} />
        <Arrow a={[m(g.A)[0] + 30, m(g.A)[1] - 40]} b={[m(g.T)[0] - 12, m(g.T)[1] + 36]} c={[m(g.A)[0] + 200, m(g.A)[1] - 360]} color={PUR} start={w(1, 'onto')} w={9} grow={30} />
      </Svg>
      <Chip x={960} y={200} start={w(0, 'rectangle')} color={PUR} soft>rectangle 14 × 16</Chip>
      <Chip x={960} y={310} start={w(1, 'eight')} color={PUR} soft>T on side CD, DT = 8</Chip>
      <Chip x={960} y={420} start={w(1, 'fold')} color={PUR} soft>fold corner A onto T</Chip>
      <Chip x={960} y={560} start={w(2, 'area')} color={OK}>two-layer area = ?</Chip>
    </>
  );
};
const mVs = mkM(24, 90, 740);
const Pause2: SceneComponent = ({ scene }) => {
  const g = GV;
  return (
    <>
      <Svg>
        <polygon points={sp(mVs, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
        <Letters g={g} m={mVs} bDy={12} />
        <Tx x={mVs([7, 0])[0]} y={mVs([0, 0])[1] - 30} t="14" />
        <Tx x={mVs([0, 8])[0] + 18} y={mVs([0, 8])[1]} t="16" anchor="start" />
        <Tx x={(mVs(g.D)[0] + mVs(g.T)[0]) / 2} y={mVs(g.D)[1] - 38} t="8" />
        <Arrow a={[mVs(g.A)[0] + 30, mVs(g.A)[1] - 40]} b={[mVs(g.T)[0] - 12, mVs(g.T)[1] + 36]} c={[mVs(g.A)[0] + 150, mVs(g.A)[1] - 270]} color={PUR} start={0} w={9} grow={2} />
      </Svg>
      <Chip x={1040} y={230} start={0} color={PUR} soft>rectangle 14 × 16</Chip>
      <Chip x={1040} y={340} start={0} color={PUR} soft>T on side CD, DT = 8</Chip>
      <Chip x={1040} y={450} start={0} color={PUR} soft>fold corner A onto T</Chip>
      <Chip x={1040} y={590} start={0} color={OK}>two-layer area = ?</Chip>
      <Countdown scene={scene} seconds={5} x={780} y={400} tick={TICK} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GV;
  const m = mV;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const u = f >= L2 ? ease(f, L2, 28) : 0;
  const RX = 960;
  const pT = m(g.T), pP = m(g.P), pD = m(g.D), pC = m(g.C), pR = m(g.R), pK = m(g.K), pQ = m(g.Q);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={u} outline={f >= L2} />
        <Letters g={g} m={m} bDy={12} />
        <Tx x={m([7, 0])[0]} y={m([0, 0])[1] - 36} t="14" />
        <Tx x={m([0, 8])[0] + 18} y={m([0, 8])[1]} t="16" end={w(0, 'a p')} anchor="start" />
        <Tx x={(pD[0] + pT[0]) / 2} y={pD[1] - 38} t="8" end={w(2, 'eight')} />
        <Seg a={pP} b={pQ} color={EDGE} w={4} dash="14 10" start={w(0, 'a p')} end={L2 + 8} />
        <Tx x={pP[0] - 30} y={pP[1]} t="P" start={w(0, 'a p')} anchor="end" />
        <Tx x={pQ[0] - 20} y={pQ[1] + 34} t="Q" start={w(0, 'b q')} anchor="end" />
        <Tx x={m(g.A)[0] - 24} y={(m(g.A)[1] + pP[1]) / 2} t="10" start={w(0, 'ten')} anchor="end" color={OK} />
        <Tx x={m(g.B)[0] + 24} y={(m(g.B)[1] + pQ[1]) / 2} t="3" start={w(0, 'three')} end={L3} anchor="start" color={OK} />
        {/* L2: triangles P D T and T C R */}
        <Shape pts={sp(m, [g.P, g.D, g.T])} fill={TEAL} fillOp={0.3} start={L2} end={L4} />
        <Tx x={pD[0] - 24} y={(pD[1] + pP[1]) / 2} t="6" start={w(2, 'six')} anchor="end" color={TEAL} end={L4} />
        <Tx x={(pD[0] + pT[0]) / 2} y={pD[1] - 38} t="8" start={w(2, 'eight')} color={TEAL} end={L4} />
        <Tx x={(pP[0] + pT[0]) / 2 + 36} y={(pP[1] + pT[1]) / 2 + 36} t="10" start={w(2, 'ten')} color={TEAL} end={L4} />
        <Shape pts={sp(m, [g.T, g.C, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(2, 't c r')} end={L4} />
        <Tx x={(pT[0] + pC[0]) / 2} y={pD[1] - 38} t="6" start={w(2, 'six', 0, 0, 1)} color={ORG} end={L4} />
        <Tx x={pC[0] + 26} y={(pC[1] + pR[1]) / 2} t="8" start={w(2, 'same')} color={ORG} anchor="start" end={L3} />
        <Tx x={pR[0] - 28} y={pR[1] - 6} t="R" start={w(2, 't c r')} anchor="end" />
        <Tx x={(pT[0] + pR[0]) / 2 - 10} y={(pT[1] + pR[1]) / 2 + 44} t="10" start={w(3, 'ten')} color={ORG} end={L4} />
        {/* L3: the overhang */}
        <Tx x={pK[0] + 22} y={pK[1]} t="K" start={w(3, "flap's")} anchor="start" />
        <Over g={g} m={m} start={w(3, "flap's")} />
        <Seg a={pT} b={pK} color={PUR} w={10} start={w(3, "flap's")} end={L4} />
        <Tx x={pT[0] + 152} y={pT[1] + 106} t="14" start={w(3, 'fourteen')} color={PUR} end={L4} />
        <Tx x={(pR[0] + pK[0]) / 2 + 40} y={(pR[1] + pK[1]) / 2 - 30} t="4" start={w(3, 'four')} color={AMBR} anchor="start" />
        <Tx x={(pK[0] + pQ[0]) / 2 + 16} y={(pK[1] + pQ[1]) / 2 + 36} t="3" start={w(4, 'three')} color={AMBR} anchor="start" />
      </Svg>
      <EqSplit x={RX} y={170} end={L2} size={56} parts={[[T`x^2 = (16 - x)^2 + 8^2`, w(0, 'same')]]} />
      <EqSplit x={RX} y={250} end={L2} size={56} parts={[[T`14^2 + y^2 = 6^2 + (16 - y)^2`, w(0, 'same')]]} />
      <TrapRow x={RX} y={350} a={10} b={3} h={14} res="91" sAB={w(1, 'ten')} sOver={w(1, 'over')} sTimes={w(1, 'times')} sRes={w(1, 'ninety-one')} end={L2} />
      <EqSplit x={RX} y={200} end={L4} parts={[[T`TC = 14 - 8 =`, w(2, 'side')], [T`6`, w(2, 'six', 0, 0, 1)]]} />
      <EqSplit x={RX} y={350} end={L4} parts={[[T`14 - 10 =`, w(3, 'so', 0, 0, 1)], [T`4`, w(3, 'four')]]} />
      <EqSplit x={RX} y={330} parts={[[T`\dfrac{4 \times 3}{2} =`, w(4, 'four')], [T`6`, w(4, 'six')]]} lastColor={AMBR} />
      <EqSplit x={RX} y={500} end={L5} parts={[[T`91 - 6 =`, w(4, 'ninety-one')], [T`?`, w(4, 'is')]]} />
      <EqSplit x={RX} y={500} lastColor={OK} parts={[[T`91 - 6 =`, L5], [T`85`, L5 + 2]]} />
      <Confetti x={1500} y={760} start={L5 + 2} seed={14} />
      <Badge x={1500} y={700} value="85" start={L5 + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m30;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const snip = ease(f, w(0, 'minus', 0, 10), 16);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Dbl g={g} m={m} start={w(0, 'two-layer')} />
        <Gone g={g} m={m} o={snip} />
        <g transform={`translate(${70 * snip} ${-70 * snip})`} opacity={1 - snip}><Over g={g} m={m} start={w(0, 'flap')} /></g>
      </Svg>
      <Label x={1000} y={230} w={820} start={w(0, 'region')} size={56} weight={900}>
        <span style={{ color: PUR }}>Two layers</span> = <span style={{ color: SLATE }}>flap</span> − <span style={{ color: AMBR }}>overhang</span>
      </Label>
      <SignOff start={at(scene, 1, 0.1)} text="You have got this!" />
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

// YouTube thumbnail (`<slug>-thumb`): the flat square, T and the arrow from A. No crease, no answer.
export const Thumb: React.FC = () => {
  const g = EX;
  const m = mkM(27, 60, 570);
  const num = { fontSize: 58, fontWeight: 900, fill: C.ink, stroke: BG, strokeWidth: 8, paintOrder: 'stroke', textAnchor: 'middle' } as const;
  const a: Pt = [m(g.A)[0] + 34, m(g.A)[1] - 44];
  const b: Pt = [m(g.T)[0] - 14, m(g.T)[1] + 40];
  const c: Pt = [m(g.A)[0] + 250, m(g.A)[1] - 330];
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]);
  const h1: Pt = [b[0] - 34 * Math.cos(ang - 0.45), b[1] - 34 * Math.sin(ang - 0.45)];
  const h2: Pt = [b[0] - 34 * Math.cos(ang + 0.45), b[1] - 34 * Math.sin(ang + 0.45)];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two Layers', <span key="w" style={{ color: RED }}>Where?</span>]}>
      <svg width={660} height={620} viewBox="0 0 660 620">
        <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill={SHEET} stroke={EDGE} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0] - 20 * Math.cos(ang)} ${b[1] - 20 * Math.sin(ang)}`} fill="none" stroke={PUR} strokeWidth={11} strokeLinecap="round" />
        <polygon points={`${b.join(',')} ${h1.join(',')} ${h2.join(',')}`} fill={PUR} />
        <circle cx={m(g.T)[0]} cy={m(g.T)[1]} r={11} fill={PUR} />
        <text x={m(g.T)[0]} y={m(g.T)[1] - 40} {...num}>T</text>
        <text x={m([9, 0])[0]} y={m([0, 0])[1] - 34} {...num}>18</text>
        <text x={(m(g.D)[0] + m(g.T)[0]) / 2} y={m(g.D)[1] - 30} {...num}>6</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
