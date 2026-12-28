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

export const SLUG = '2026-12-28-fold-d-to-e-small-flap';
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
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json; hyphenated words are split). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

// ---------- geometry (math coordinates, y up; side 12, E on BC with BE = be, D folded onto E) ----------
type Pt = [number, number];
type M = (p: Pt) => Pt;
const mkM = (k: number, ox: number, oy: number): M => (p) => [ox + k * p[0], oy - k * p[1]];
const geom = (be: number) => {
  const s = 12;
  const c = (be * be) / 2; // crease: 12x + (be - 12)y = c
  const n1 = be - 12;
  const nn = s * s + n1 * n1;
  const Kx = ((2 * c) / nn) * s;
  const Ky = ((2 * c) / nn) * n1;
  const t = be / (be - Ky);
  return {
    be,
    A: [0, 0] as Pt, B: [s, 0] as Pt, C: [s, s] as Pt, D: [0, s] as Pt, E: [s, be] as Pt,
    P: [c / s, 0] as Pt, Q: [(c - n1 * s) / s, s] as Pt, K: [Kx, Ky] as Pt, R: [s + t * (Kx - s), 0] as Pt,
  };
};
type G = ReturnType<typeof geom>;
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/** Point X of the left part while it is flipped by fraction u (0 flat ... 1 folded over the crease). */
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

const PRE = geom(10); // before the pause: drawn off-scale on purpose (the label says 8)
const EX = geom(8);
const GV = geom(6);
const m40 = mkM(40, 240, 700);

// ---------- svg building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
      <clipPath id="clipL"><rect x={40} y={130} width={880} height={706} rx={24} /></clipPath>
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
const Arc: React.FC<{ c: Pt; a: Pt; b: Pt; r: number; color: string; start: number; end?: number; w?: number }> = ({ c, a, b, r, color, start, end = INF, w = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ua = unit(c, a), ub = unit(c, b);
  const cross = ua[0] * ub[1] - ua[1] * ub[0];
  const sw = cross > 0 ? 1 : 0;
  const d = `M${c[0] + ua[0] * r} ${c[1] + ua[1] * r} A${r} ${r} 0 0 ${sw} ${c[0] + ub[0] * r} ${c[1] + ub[1] * r}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />;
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

/** The sheet: faint original outline, the part that stayed (P B C Q), the left part flipped by u (the flap), the crease. */
const Fold: React.FC<{ g: G; m: M; u: number; quadOp?: number; tint?: number; stayedFill?: string; outline?: boolean }> = ({
  g, m, u, quadOp = 1, tint = 0, stayedFill = SHEET, outline = true,
}) => {
  const q: Pt[] = [g.P, g.A, g.D, g.Q].map((p) => flip(g, p, u));
  const stroke = interpolateColors(u, [0, 1], [EDGE, PUR]);
  const purOp = 0.25 * Math.max(u, tint);
  return (
    <g>
      {outline && <polygon points={sp(m, [g.A, g.B, g.C, g.D])} fill="none" stroke="#9aa3b5" strokeWidth={3} strokeDasharray="3 9" strokeLinecap="round" />}
      <polygon points={sp(m, [g.P, g.B, g.C, g.Q])} fill={stayedFill} />
      <polygon points={sp(m, q)} fill={SHEET} opacity={quadOp * (1 - u)} />
      <polygon points={sp(m, q)} fill={PUR} fillOpacity={purOp} opacity={quadOp} />
      <path d={pathOpen(m, [g.P, g.B, g.C, g.Q])} fill="none" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
      <path d={pathOpen(m, q)} fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" opacity={quadOp} />
      {u > 0.04 && <line x1={m(g.P)[0]} y1={m(g.P)[1]} x2={m(g.Q)[0]} y2={m(g.Q)[1]} stroke={EDGE} strokeWidth={4} strokeDasharray="14 10" opacity={quadOp * Math.min(1, u * 4)} />}
    </g>
  );
};

/** The part past AB (triangle P K R), amber. */
const Over: React.FC<{ g: G; m: M; start: number; op?: number; end?: number }> = ({ g, m, start, op = 0.55, end }) => (
  <Shape pts={sp(m, [g.P, g.K, g.R])} fill={AMBR} fillOp={op} stroke={AMBR} start={start} end={end} />
);

/** Corner letters A B C D and the point E (dot + letter). */
const Letters: React.FC<{ g: G; m: M; start?: number; eStart?: number; op?: number }> = ({ g, m, start = 0, eStart = start, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      <Tx x={m(g.A)[0] - 36} y={m(g.A)[1] - 6} t="A" start={start} />
      <Tx x={m(g.B)[0] + 40} y={m(g.B)[1] - 6} t="B" start={start} />
      <Tx x={m(g.C)[0] + 40} y={m(g.C)[1] - 6} t="C" start={start} />
      <Tx x={m(g.D)[0] - 36} y={m(g.D)[1] - 6} t="D" start={start} />
      {f >= eStart && <circle cx={m(g.E)[0]} cy={m(g.E)[1]} r={9} fill={PUR} opacity={ease(f, eStart, 8)} />}
      <Tx x={m(g.E)[0] + 40} y={m(g.E)[1] - 6} t="E" start={eStart} />
    </g>
  );
};

/** "12" beside AD and "8" beside BE (each can pulse). */
const Sides: React.FC<{ g: G; m: M; p12?: number; p8?: number; start?: number; op?: number; no8?: boolean; no12?: boolean }> = ({ g, m, p12, p8, start = 0, op = 1, no8 = false, no12 = false }) => (
  <g opacity={op}>
    {!no12 && <Tx x={m(g.A)[0] - 30} y={mid(m(g.A), m(g.D))[1]} t="12" start={start} bump={p12} anchor="end" />}
    {!no8 && <Tx x={m(g.B)[0] + 28} y={mid(m(g.B), m(g.E))[1]} t="8" start={start} bump={p8} anchor="start" />}
  </g>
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

const Badge: React.FC<{ x: number; y: number; value: React.ReactNode; start: number }> = ({ x, y, value, start }) => {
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

// ---------- question card and the five value chips (no letters: A, B, C, D, E are the figure's points) ----------
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 900 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 920, y = 130, w = 920, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Square <I>ABCD</I> has {mk(m1, 'side 12')}. Point <I>E</I> is on side <I>BC</I> with <span style={{ whiteSpace: 'nowrap' }}>{mk(m2, <><I>BE</I> = 8</>)}</span>. The paper is folded so that {mk(m3, <>corner <I>D</I> lands on <I>E</I></>)}. Part of the folded flap sticks out past side <I>AB</I> as a small triangle. What is its {mk(m4, 'area')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{2}{3}`, T`\dfrac{4}{3}`, T`\dfrac{5}{3}`, T`\dfrac{7}{3}`, T`\dfrac{8}{3}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number }> = ({ x, y, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', alignItems: 'center', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green && <span style={{ color: '#fff', fontSize: 48, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** The flat bank figure (before the pause): square, E, 12, 8 and the curved arrow D -> E. */
const FlatFig: React.FC<{ g: G; m: M; arrow?: number; no8?: boolean; eStart?: number }> = ({ g, m, arrow = 0, no8 = false, eStart = 0 }) => (
  <>
    <Fold g={g} m={m} u={0} />
    <Letters g={g} m={m} eStart={eStart} />
    <Sides g={g} m={m} no8={no8} />
    <Arrow a={[m(g.D)[0] + 26, m(g.D)[1] + 34]} b={[m(g.E)[0] - 24, m(g.E)[1] - 20]} c={[(m(g.D)[0] + m(g.E)[0]) / 2, m(g.D)[1] - 0.3 * (m(g.E)[0] - m(g.D)[0])]} color={PUR} start={arrow} w={9} grow={30} />
  </>
);

// ---------- intro ----------
const mI = mkM(48, 670, 740);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = PRE;
  const fl = wf(scene, 0, 'fold');
  const u = ease(f, fl - 6, 34);
  const sl = wf(scene, 0, 'slips');
  const ed = wf(scene, 0, 'edge') + 14;
  const glow = ease(f, sl, 10) * (1 - ease(f, ed, 14)) * (0.65 + 0.35 * Math.sin(f / 3.5));
  const tri = sp(mI, [g.P, g.K, g.R]);
  return (
    <Svg>
      <Fold g={g} m={mI} u={u} />
      <Letters g={g} m={mI} />
      <Sides g={g} m={mI} />
      <Over g={g} m={mI} start={sl} />
      <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={22} strokeLinejoin="round" opacity={0.55 * glow} filter="url(#glow)" />
      <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={9} strokeLinejoin="round" opacity={glow} />
    </Svg>
  );
};

// ---------- question / asked / pause (figure before the pause is off-scale) ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = PRE;
  const l1 = at(scene, 1);
  const unfold = 1 - ease(f, 0, 16);
  const fold = ease(f, wf(scene, 1, 'lands', 0, -10), 34);
  const u = f < l1 ? unfold : fold;
  const pulses = [wf(scene, 3, 'two thirds'), wf(scene, 3, 'four thirds'), wf(scene, 3, 'five thirds'), wf(scene, 3, 'seven thirds'), wf(scene, 3, 'eight thirds')];
  const sticks = wf(scene, 2, 'sticks');
  const pulseTri = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - wf(scene, 2, 'small triangle')) / 40)));
  const tri = sp(m40, [g.P, g.K, g.R]);
  return (
    <>
      <Svg>
        <Fold g={g} m={m40} u={u} />
        <Letters g={g} m={m40} eStart={wf(scene, 0, 'point e', 1)} />
        <Sides g={g} m={m40} start={wf(scene, 0, 'side')} p12={wf(scene, 0, 'twelve')} p8={wf(scene, 0, 'eight')} />
        <Over g={g} m={m40} start={sticks} />
        {f >= sticks && <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={20} strokeLinejoin="round" opacity={0.6 * pulseTri} filter="url(#glow)" />}
      </Svg>
      <QCard m1={wf(scene, 0, 'side')} m2={wf(scene, 0, 'with')} m3={wf(scene, 1, 'corner')} m4={wf(scene, 2, 'area')} />
      <ChoiceRow x={920} y={600} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = PRE;
  const tri = sp(m40, [g.P, g.K, g.R]);
  const one = at(scene, 1);
  const o = ease(f, one, 14);
  return (
    <>
      <Svg>
        <Fold g={g} m={m40} u={1} />
        <Letters g={g} m={m40} />
        <Sides g={g} m={m40} />
        <Over g={g} m={m40} start={0} />
        <g opacity={0.55}>
          <Arrow a={[m40(g.A)[0] + 24, m40(g.A)[1] - 34]} b={[m40(g.K)[0] - 18, m40(g.K)[1] - 6]} c={[m40(g.A)[0] + 150, m40(g.A)[1] - 150]} color={PUR} start={wf(scene, 0, 'flips')} end={one} w={9} grow={30} />
        </g>
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={26} strokeLinejoin="round" opacity={0.6 * o} filter="url(#glow)" />
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={14} strokeLinejoin="round" opacity={o} />
      </Svg>
      <QCard />
      <ChoiceRow x={920} y={600} />
      <Chip x={920} y={776} start={one} color={AMBR} soft>area = ?</Chip>
    </>
  );
};

const mP = mkM(30, 130, 600);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Svg><FlatFig g={PRE} m={mP} arrow={0} /></Svg>
    <QCard x={1090} w={780} />
    <ChoiceRow x={1090} y={640} />
    <Countdown scene={scene} seconds={5} x={815} y={420} tick={TICK} />
  </>
);

// ---------- solution 1: crease ----------
const Crease: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geom(10 - 2 * ease(f, 0, 18));
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [, L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const dotStart = w(0, 'every');
  const dotEnd = L1 + 10;
  const tt = 0.12 + 0.76 * ease(f, dotStart, 100);
  const X = lerpP(g.P, g.Q, tt);
  const dotOn = f >= dotStart && f < dotEnd ? ease(f, dotStart, 8) * (1 - ease(f, dotEnd - 8, 8)) : 0;
  const pxX = m(X), pxD = m(g.D), pxE = m(g.E);
  const tick = (p: Pt, q: Pt): React.ReactElement => {
    const c = lerpP(p, q, 0.5);
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const n = Math.hypot(dx, dy);
    return <line x1={c[0] - (dy / n) * 14} y1={c[1] + (dx / n) * 14} x2={c[0] + (dy / n) * 14} y2={c[1] - (dx / n) * 14} stroke={OK} strokeWidth={7} />;
  };
  const RX = 940;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
        {dotOn > 0 && (
          <g opacity={dotOn}>
            <line x1={pxX[0]} y1={pxX[1]} x2={pxD[0]} y2={pxD[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" opacity={0.6} />
            <line x1={pxX[0]} y1={pxX[1]} x2={pxE[0]} y2={pxE[1]} stroke={OK} strokeWidth={6} strokeDasharray="12 9" />
            {tick(pxX, pxD)}
            {tick(pxX, pxE)}
            <circle cx={pxX[0]} cy={pxX[1]} r={13} fill={OK} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {/* L1: Q, DQ = QE = x, CQ = 12 - x */}
        <Tx x={m(g.Q)[0]} y={m(g.Q)[1] - 36} t="Q" start={w(1, 'at q', 1)} />
        <Seg a={m(g.D)} b={m(g.Q)} color={OK} w={10} start={w(1, 'let d q')} />
        <Seg a={m(g.Q)} b={m(g.E)} color={OK} w={10} start={w(1, 'so q e')} end={L2} />
        <Tx x={mid(m(g.D), m(g.Q))[0]} y={m(g.D)[1] - 44} t="x" start={w(1, 'be x', 1)} color={OK} />
        <Seg a={m(g.Q)} b={m(g.C)} color={TEAL} w={10} start={w(1, 'c q is')} />
        <Tx x={mid(m(g.Q), m(g.C))[0] + 30} y={m(g.C)[1] - 44} t="12 − x" start={w(1, 'twelve minus x')} end={L4} color={TEAL} />
        {/* L2: CE = 4 */}
        <Seg a={m(g.C)} b={m(g.E)} color={TEAL} w={10} start={w(2, 'c e is')} />
        <Tx x={m(g.C)[0] + 28} y={mid(m(g.C), m(g.E))[1]} t="4" start={w(2, 'is four', 1)} anchor="start" color={TEAL} />
        {/* L3: triangle QCE */}
        <Shape pts={sp(m, [g.Q, g.C, g.E])} fill={TEAL} fillOp={0.3} start={w(3, 'triangle')} />
        <RA c={m(g.C)} a={m(g.Q)} b={m(g.E)} size={26} start={w(3, 'square')} />
      </Svg>
      <EqSplit x={RX} y={190} end={L4} parts={[[T`DQ =`, w(1, 'let d q')], [T`x`, w(1, 'be x', 1)], [T`= QE`, w(1, 'so q e')]]} />
      <EqSplit x={RX} y={280} end={L4} parts={[[T`CQ =`, w(1, 'c q is')], [T`12 - x`, w(1, 'twelve minus x')]]} />
      <EqSplit x={RX} y={370} end={L4} parts={[[T`CE = 12`, w(2, 'twelve')], [T`{}- 8`, w(2, 'eight')], [T`= 4`, w(2, 'is four', 1)]]} />
      <EqSplit x={RX} y={470} end={L4} parts={[[T`x^2 =`, w(3, 'x squared')], [T`(12 - x)^2`, w(3, 'twelve')], [T`{}+ 4^2`, w(3, 'plus')]]} />
      <Eq x={RX} y={190} start={L4} end={w(4, 'cancel')} tex={T`x^2 = 144 - 24x + x^2 + 16`} />
      <Eq x={RX} y={190} start={w(4, 'cancel')} tex={T`\cancel{x^2} = 144 - 24x + \cancel{x^2} + 16`} />
      <EqSplit x={RX} y={290} parts={[[T`24x =`, w(4, 'twenty four')], [T`160`, w(4, 'one hundred sixty')]]} />
      <EqSplit x={RX} y={390} lastColor={OK} parts={[[T`x =`, w(4, 'so x is')], [T`\dfrac{20}{3}`, w(4, 'twenty over three')]]} />
      <EqSplit x={RX} y={545} lastColor={OK} parts={[[T`CQ =`, w(5, 'c q is')], [T`12 - \dfrac{20}{3} =`, w(5, 'twelve')], [T`\dfrac{16}{3}`, w(5, 'sixteen over three')]]} />
      <span style={{ display: 'none' }}>{L5}</span>
    </>
  );
};

// ---------- solution 1: shape ----------
const Shape1: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L0, L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const pB = m(g.B), pC = m(g.C), pE = m(g.E), pQ = m(g.Q), pK = m(g.K), pR = m(g.R);
  const RX = 940;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} no8={false} op={1} />
        <Tx x={pQ[0]} y={pQ[1] - 36} t="Q" />
        <Shape pts={sp(m, [g.Q, g.C, g.E])} fill={TEAL} fillOp={0.3} start={0} end={L4} />
        {/* L1: square corner at E between EQ and EK */}
        <RA c={pE} a={pQ} b={pK} size={30} start={w(1, 'at e')} />
        {/* L2: R, teal arc CEQ, orange arc BER */}
        <Tx x={pR[0] - 26} y={pR[1] - 34} t="R" start={w(2, 'at r')} />
        <Arc c={pE} a={pC} b={pQ} r={56} color={TEAL} start={w(2, 'beside')} />
        <Arc c={pE} a={pB} b={pR} r={56} color={ORG} start={w(2, 'beside', 0, 8)} />
        {/* L3: arc at Q, E B R shaded */}
        <Arc c={pQ} a={pC} b={pE} r={60} color={ORG} start={w(3, 'also')} />
        <Shape pts={sp(m, [g.E, g.B, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(3, 'same shape')} />
        <RA c={pC} a={pQ} b={pE} size={24} start={w(3, 'also')} />
        <RA c={pB} a={pR} b={pE} size={24} start={w(3, 'same shape')} />
        {/* L4: the two equal arcs pulse, then CQ and EB are the 4 side */}
        <Arc c={pE} a={pB} b={pR} r={74} color={ORG} start={w(4, 'angle at e')} end={w(4, 'matches')} w={14} />
        <Arc c={pQ} a={pC} b={pE} r={78} color={ORG} start={w(4, 'angle at q')} end={w(4, 'matches')} w={14} />
        <Seg a={pQ} b={pC} color={OK} w={11} start={w(4, 'c q')} />
        <Seg a={pB} b={pE} color={OK} w={11} start={w(4, 'e b matches')} />
        <Tx x={mid(pQ, pC)[0] + 24} y={pC[1] - 44} t="4 side" start={w(4, 'four side')} color={OK} />
        <Tx x={pB[0] + 28} y={mid(pB, pE)[1]} t="4 side" start={w(4, 'four side')} end={L5} anchor="start" color={OK} />
        {/* L5: 8, 6, 10 */}
        <Tx x={pB[0] + 28} y={mid(pB, pE)[1]} t="8" start={w(5, 'e b is eight', 3)} anchor="start" color={ORG} />
        <Tx x={mid(pR, pB)[0]} y={pB[1] - 40} t="6" start={w(5, 'b r is six', 3)} color={ORG} />
        <Tx x={mid(pE, pR)[0] - 52} y={mid(pE, pR)[1] - 26} t="10" start={w(5, 'e r is ten', 3)} color={ORG} />
      </Svg>
      <EqSplit x={RX} y={180} end={L1} parts={[[T`CE = \dfrac{12}{3}`, w(0, 'twelve')]]} />
      <EqSplit x={RX} y={350} end={L1} parts={[[T`CQ = \dfrac{16}{3}`, w(0, 'sixteen')]]} />
      <EqSplit x={RX} y={520} end={L1} parts={[[T`QE = \dfrac{20}{3}`, w(0, 'twenty')]]} />
      <EqSplit x={RX} y={690} end={L1} lastColor={OK} parts={[[T`12 : 16 : 20 =`, w(0, 'shape', 0, -30)], [T`3 : 4 : 5`, w(0, 'three four five')]]} />
      <Chip x={RX} y={200} start={w(1, 'corner d was')} end={L2} color={PUR} soft>D is a square corner</Chip>
      <Chip x={RX} y={310} start={w(1, 'at e')} end={L2} color={PUR} soft>so E is too</Chip>
      <Chip x={RX} y={200} start={w(2, 'add')} end={L3} color={PUR}>
        <span style={{ color: '#9ff0e3' }}>teal</span> + <span style={{ color: '#ffd1a8' }}>orange</span> = 90°
      </Chip>
      <Chip x={RX} y={200} start={w(3, 'also')} end={L4} color={PUR} soft>
        <span style={{ color: TEAL }}>teal</span> + <span style={{ color: ORG }}>orange</span> = 90°
      </Chip>
      <Chip x={RX} y={310} start={w(3, 'same shape')} end={L4} color={ORG}>same shape</Chip>
      <Chip x={RX} y={200} start={w(4, 'equals')} end={L5} color={ORG} soft>equal angles</Chip>
      <EqSplit x={RX} y={200} lastColor={OK} parts={[[T`EB = 8 =`, w(5, 'e b is eight', 3)], [T`2 \times 4`, w(5, 'twice')]]} />
      <EqSplit x={RX} y={310} lastColor={OK} parts={[[T`BR = 2 \times 3 =`, w(5, 'b r is six', 3)], [T`6`, w(5, 'b r is six', 3)]]} />
      <EqSplit x={RX} y={420} lastColor={OK} parts={[[T`ER = 2 \times 5 =`, w(5, 'e r is ten', 3)], [T`10`, w(5, 'e r is ten', 3)]]} />
      <span style={{ display: 'none' }}>{[L0, pK[0]]}</span>
    </>
  );
};

// ---------- solution 1: overhang (zoomed in on P K R for line 2) ----------
const Overhang: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L0, L1, L2, L3, L4] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const z = ease(f, L2, 26) * (1 - ease(f, L3, 26));
  const k = 40 + 60 * z;
  const m = mkM(k, 240 - 193 * z, 700 - 220 * z);
  const pA = m(g.A), pB = m(g.B), pD = m(g.D), pE = m(g.E), pP = m(g.P), pK = m(g.K), pR = m(g.R);
  const hide = 1 - z;
  const RX = 960;
  return (
    <>
      <Svg>
        <g clipPath="url(#clipL)">
          <Fold g={g} m={m} u={1} />
          <Letters g={g} m={m} op={hide} />
          <Sides g={g} m={m} op={hide} no8 />
          <Over g={g} m={m} start={0} />
          {/* L0: K, the old side D A and the flap edge E K, both 12 */}
          <Tx x={pK[0]} y={pK[1] + 46} t="K" start={w(0, 'at k', 1)} />
          <Seg a={pD} b={pA} color={GRY} w={7} dash="10 9" start={w(0, 'old side')} end={L2} />
          <Seg a={pE} b={pK} color={PUR} w={10} start={w(0, "flap's")} end={L2} />
          <Tx x={mid(pE, pK)[0] + 56} y={mid(pE, pK)[1] + 10} t="12" start={w(0, 'twelve')} end={L2} color={PUR} />
          {/* L1: ten reaches R, R K = 2 */}
          <Tx x={pR[0] - 26} y={pR[1] - 34} t="R" />
          <Seg a={pE} b={pR} color={TEAL} w={10} start={w(1, 'ten')} end={L2} />
          <Tx x={mid(pE, pR)[0] - 52} y={mid(pE, pR)[1] - 26} t="10" start={w(1, 'ten')} end={L2} color={TEAL} />
          <Seg a={pR} b={pK} color={AMBR} w={12} start={w(1, 'so r k')} end={L4} />
          <Tx x={pR[0] + 30} y={mid(pR, pK)[1] + 18} t="2" start={w(1, 'which is two', 2)} anchor="start" color={AMBR} />
          {/* L2: P, square corner at K */}
          <Tx x={pP[0] - 30} y={pP[1] - 40} t="P" start={w(2, 'at p', 1)} />
          <RA c={pK} a={pP} b={pR} size={k * 0.5} start={w(2, 'at k', 1)} color={EDGE} />
          {/* L3: equal angles at R in P K R and E B R */}
          <Arc c={pR} a={pP} b={pK} r={34} color={PUR} start={w(3, 'facing')} />
          <Arc c={pR} a={pB} b={pE} r={34} color={PUR} start={w(3, 'facing')} />
          <Shape pts={sp(m, [g.E, g.B, g.R])} fill={ORG} fillOp={0.3} stroke={ORG} start={w(3, 'same shape')} end={L4} />
          <RA c={pB} a={pR} b={pE} size={24} start={w(3, 'same shape')} />
          {/* L4 */}
          <Tx x={pB[0] + 28} y={mid(pB, pE)[1]} t="8" start={w(4, 'matches')} anchor="start" color={ORG} />
          <Tx x={mid(pR, pB)[0]} y={pB[1] - 40} t="6" start={w(4, 'b r')} color={ORG} />
          <Seg a={pR} b={pB} color={ORG} w={10} start={w(4, 'b r')} />
          <Tx x={pP[0] + 8} y={pK[1] + 40} t="8/3" start={w(4, 'eight over three')} anchor="end" color={AMBR} />
        </g>
        <rect x={40} y={130} width={880} height={706} rx={24} fill="none" stroke={SLATE} strokeWidth={5} opacity={z} />
      </Svg>
      <EqSplit x={RX} y={200} end={L2} lastColor={AMBR} parts={[[T`RK = 12`, w(1, 'twelve')], [T`{}- 10`, w(1, 'ten', 0, 0, 1)], [T`= 2`, w(1, 'which is two', 2)]]} />
      <Chip x={RX} y={200} start={w(3, 'equal')} end={L4} color={PUR} soft>equal angles at R</Chip>
      <Chip x={RX} y={310} start={w(3, 'same shape')} end={L4} color={ORG}>same shape</Chip>
      <EqSplit x={RX} y={200} parts={[[T`\dfrac{RK}{BR} =`, w(4, 'matches')], [T`\dfrac{2}{6} =`, w(4, 'two instead')], [T`\dfrac{1}{3}`, w(4, 'one third')]]} />
      <EqSplit x={RX} y={380} lastColor={AMBR} parts={[[T`PK = \dfrac{1}{3} \times 8 =`, w(4, 'so p k')], [T`\dfrac{8}{3}`, w(4, 'eight over three')]]} />
      <span style={{ display: 'none' }}>{L0}{L1}</span>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1);
  const pP = m(g.P), pR = m(g.R), pK = m(g.K);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} />
        <Tx x={pP[0] - 30} y={pP[1] - 40} t="P" />
        <Tx x={pR[0] - 26} y={pR[1] - 34} t="R" />
        <Tx x={pK[0]} y={pK[1] + 46} t="K" />
        <Tx x={pR[0] + 30} y={(pR[1] + pK[1]) / 2 + 18} t="2" anchor="start" color={AMBR} />
        <Tx x={pP[0] + 8} y={pK[1] + 40} t="8/3" anchor="end" color={AMBR} />
      </Svg>
      <EqSplit x={940} y={200} end={L2} parts={[[T`\dfrac{1}{2}`, w(0, 'one half')], [T`{}\times 2`, w(0, 'two')], [T`{}\times \dfrac{8}{3}`, w(0, 'eight over three')], [T`{}= {?}`, w(0, 'makes')]]} />
      <EqSplit x={940} y={200} lastColor={OK} parts={[[T`\dfrac{1}{2} \times 2 \times \dfrac{8}{3} =`, L2], [T`\dfrac{8}{3}`, L2 + 2]]} />
      <ChoiceRow x={920} y={560} greenAt={L2 + 2} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2: pieces along AB ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [, L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const pA = m(g.A), pB = m(g.B), pP = m(g.P), pR = m(g.R), pK = m(g.K);
  const pulse = (s: number) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 40)));
  const bar = (a: number, b: number, color: string, label: string, s: number, y = 790) => (
    <g opacity={ease(f, s, 10)}>
      <rect x={a} y={y} width={b - a} height={44} fill={color} fillOpacity={0.35} stroke={color} strokeWidth={5} />
      <text x={(a + b) / 2} y={y + 22} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{label}</text>
    </g>
  );
  const RX = 940;
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} no8 />
        <Tx x={pP[0] - 30} y={pP[1] - 40} t="P" />
        <Tx x={pR[0] - 26} y={pR[1] - 34} t="R" />
        <Tx x={mid(pR, pB)[0] + 30} y={pB[1] - 40} t="6" start={w(0, 'b r is six')} color={ORG} />
        {/* L1 */}
        <Tx x={pR[0] + 24} y={(pR[1] + pK[1]) / 2 + 30} t="3k" start={w(1, 'three k')} anchor="start" color={AMBR} />
        <Tx x={pP[0] + 18} y={pK[1] + 4} t="4k" start={w(1, 'four k')} anchor="end" color={OK} />
        <Seg a={pP} b={pR} color={TEAL} w={12} start={w(1, 'five k')} end={L3} />
        <Tx x={mid(pP, pR)[0] + 16} y={pP[1] - 88} t="5k" start={w(1, 'five k')} color={TEAL} end={L3} />
        {/* L2: old edge A P and P K pulse together */}
        <Seg a={pA} b={pP} color={OK} w={12} start={w(2, 'old edge')} op={pulse(w(2, 'old edge'))} />
        <Seg a={pP} b={pK} color={OK} w={12} start={w(2, 'side p k')} op={pulse(w(2, 'old edge'))} />
        <Tx x={mid(pA, pP)[0] - 28} y={pA[1] + 48} t="4k" start={w(2, 'a p is')} end={w(3, 'four k')} color={OK} />
        {/* L3: the bottom edge in three parts */}
        {bar(pA[0], pP[0], OK, '4k', w(3, 'four k'))}
        {bar(pP[0], pR[0], TEAL, '5k', w(3, 'five k', 0, 0, 1))}
        {bar(pR[0], pB[0], ORG, '6', w(3, 'plus six'))}
      </Svg>
      <EqSplit x={RX} y={190} end={L5} parts={[[T`4k + 5k + 6`, w(3, 'four k')], [T`= 12`, w(4, 'twelve')]]} />
      <EqSplit x={RX} y={290} end={L5} parts={[[T`9k = 6`, w(4, 'nine k')]]} />
      <EqSplit x={RX} y={390} end={L6} lastColor={OK} parts={[[T`k = \dfrac{2}{3}`, w(4, 'two thirds')]]} />
      <EqSplit x={RX} y={222} end={L6} parts={[[T`3k = 2`, w(5, 'two')]]} />
      <EqSplit x={RX + 330} y={190} end={L6} parts={[[T`4k = \dfrac{8}{3}`, w(5, 'eight over three')]]} />
      <EqSplit x={RX} y={580} end={L6} lastColor={OK} parts={[[T`\dfrac{1}{2} \times 2 \times \dfrac{8}{3} =`, w(5, 'area')], [T`\dfrac{8}{3}`, w(5, 'eight thirds')]]} />
      <Chip x={RX} y={200} start={w(6, 'when')} color={PUR} soft>When to use it</Chip>
      <Chip x={RX} y={310} start={w(6, 'line up')} color={OK}>pieces along one known edge</Chip>
      <span style={{ display: 'none' }}>{L1}{L2}</span>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = EX;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const dim = (i: number) => (i < 3 && f >= L[i + 1] ? 0.4 : 1);
  const CX = 940, CW = 920;
  const Y = [100, 280, 460, 640], H = 170;
  const head = (i: number, v: string, s: number) => (
    <div style={{ position: 'absolute', left: CX + 40, top: Y[i] + 24, opacity: ease(f, s, 10) }}>
      <Tex tex={v} size={56} color={RED} />
      <svg width={76} height={122} style={{ position: 'absolute', left: -14, top: 4 }}><line x1={6} y1={112} x2={70} y2={10} stroke={RED} strokeWidth={6} strokeLinecap="round" /></svg>
    </div>
  );
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} quadOp={0.35} />
        <Over g={g} m={m} start={0} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} no8 />
        <Tx x={m(g.P)[0] - 30} y={m(g.P)[1] - 40} t="P" />
        <Tx x={m(g.R)[0] - 26} y={m(g.R)[1] - 34} t="R" />
        <Tx x={m(g.K)[0]} y={m(g.K)[1] + 46} t="K" />
        <Tx x={m(g.R)[0] + 30} y={mid(m(g.R), m(g.K))[1] + 18} t="2" anchor="start" color={AMBR} />
        <Tx x={m(g.P)[0] + 8} y={m(g.K)[1] + 40} t="8/3" anchor="end" color={AMBR} />
      </Svg>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={CX} y={Y[i]} w={CW} h={H} start={L[i]} op={dim(i)} />)}
      <Win from={L[0]} op={dim(0)}>
        {head(0, T`\dfrac{2}{3}`, w(0, 'two thirds'))}
        <EqSplit x={CX + 190} y={Y[0] + 24} size={56} parts={[[T`k = \dfrac{2}{3}`, w(0, 'stop')]]} />
      </Win>
      <Win from={L[1]} op={dim(1)}>
        {head(1, T`\dfrac{4}{3}`, w(1, 'four thirds'))}
        <EqSplit x={CX + 190} y={Y[1] + 24} size={56} parts={[[T`\dfrac{1}{2} \times \textcolor{#ef4343}{\dfrac{1}{2}} \times 2 \times \dfrac{8}{3}`, w(1, 'half twice')]]} />
      </Win>
      <Win from={L[2]} op={dim(2)}>
        {head(2, T`\dfrac{5}{3}`, w(2, 'five thirds'))}
        <EqSplit x={CX + 190} y={Y[2] + 24} size={56} parts={[[T`\dfrac{1}{2} \times \textcolor{#ef4343}{\dfrac{10}{3}}`, w(2, 'halve')], [T`\quad PR = 5k`, w(2, 'ten over three')]]} />
      </Win>
      <Win from={L[3]} op={dim(3)}>
        {head(3, T`\dfrac{7}{3}`, w(3, 'seven thirds'))}
        <EqSplit x={CX + 190} y={Y[3] + 24} size={56} parts={[[T`(2 \textcolor{#ef4343}{+} \dfrac{8}{3}) \div 2`, w(3, 'add')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ g: G; m: M; arrow?: number; slide?: number; ticks?: number }> = ({ g, m, arrow = INF, slide = INF, ticks = INF }) => {
  const f = useCurrentFrame();
  const be = f >= slide ? 8 - 2 * ease(f, slide, 24) : 8;
  const gg = { ...g, E: [12, be] as Pt };
  const pB = m(gg.B), pE = m(gg.E), pC = m(gg.C);
  const tk = (a: Pt, b: Pt): React.ReactElement => {
    const c = mid(a, b);
    return <line x1={c[0] - 16} y1={c[1]} x2={c[0] + 16} y2={c[1]} stroke={OK} strokeWidth={7} />;
  };
  return (
    <>
      <Fold g={gg} m={m} u={0} />
      <Letters g={gg} m={m} />
      <Sides g={gg} m={m} no8 />
      {f >= ticks && <g opacity={ease(f, ticks, 8)}>{tk(pB, pE)}{tk(pE, pC)}</g>}
      <Arrow a={[m(g.D)[0] + 26, m(g.D)[1] + 34]} b={[pE[0] - 24, pE[1] - 20]} c={[(m(g.D)[0] + m(g.E)[0]) / 2, m(g.D)[1] - 0.3 * (m(g.E)[0] - m(g.D)[0])]} color={PUR} start={arrow} w={9} grow={30} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Svg>
        <VarFig g={GV} m={m40} arrow={w(1, 'onto')} slide={w(0, 'middle', 0, -20)} ticks={w(0, 'middle', 0, 20)} />
      </Svg>
      <Chip x={940} y={200} start={w(0, 'twelve')} color={PUR} soft>square side 12</Chip>
      <Chip x={940} y={310} start={w(0, 'middle')} color={PUR} soft>E = middle of side BC</Chip>
      <Chip x={940} y={420} start={w(1, 'fold')} color={PUR} soft>fold corner D onto E</Chip>
      <Chip x={940} y={560} start={w(1, 'area')} color={OK}>Area of the small triangle?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <VarFig g={GV} m={mP} arrow={0} ticks={0} />
    </Svg>
    <Chip x={1120} y={200} start={0} color={PUR} soft>E = middle of side BC</Chip>
    <Chip x={1120} y={310} start={0} color={PUR} soft>fold corner D onto E</Chip>
    <Chip x={1120} y={450} start={0} color={OK}>Area of the small triangle?</Chip>
    <Countdown scene={scene} seconds={5} x={820} y={420} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GV;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const [L0, L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const RX = 940;
  const pB = m(g.B), pC = m(g.C), pE = m(g.E), pQ = m(g.Q), pP = m(g.P), pR = m(g.R), pK = m(g.K);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} />
        <Letters g={g} m={m} />
        <Sides g={g} m={m} no8 />
        <Tx x={pQ[0]} y={pQ[1] - 36} t="Q" />
        <Tx x={pP[0] - 30} y={pP[1] - 40} t="P" />
        <Tx x={pR[0] - 26} y={pR[1] - 34} t="R" />
        <Tx x={pK[0]} y={pK[1] + 46} t="K" />
        <Shape pts={sp(m, [g.Q, g.C, g.E])} fill={TEAL} fillOp={0.3} start={w(0, 'now')} end={L3} />
        <Tx x={mid(m(g.D), pQ)[0]} y={pC[1] - 44} t="x" start={w(0, 'same equation')} end={L2} color={OK} />
        <Shape pts={sp(m, [g.E, g.B, g.R])} fill={ORG} fillOp={0.35} stroke={ORG} start={w(2, 'matches')} end={L3} />
        <Tx x={mid(pR, pB)[0] + 40} y={pB[1] - 40} t="8" start={w(2, 'eight')} color={ORG} />
        <Tx x={mid(pE, pR)[0] - 40} y={mid(pE, pR)[1] - 34} t="10" start={w(2, 'ten')} color={ORG} end={L4} />
        <Tx x={pB[0] + 28} y={mid(pB, pE)[1]} t="6" start={L3} anchor="start" color={ORG} />
        <Over g={g} m={m} start={L3} />
        <Tx x={pC[0] + 28} y={mid(pC, pE)[1]} t="6" start={w(0, 'is six', 1)} anchor="start" color={TEAL} end={L2} />
        <Tx x={mid(pQ, pC)[0] + 44} y={pC[1] - 44} t="3 side" start={w(2, 'three side')} end={L3} color={OK} />
        <Tx x={pB[0] + 28} y={mid(pB, pE)[1]} t="3 side" start={w(2, 'matches')} end={L3} anchor="start" color={OK} />
        <Seg a={pQ} b={pC} color={OK} w={11} start={w(2, 'three side')} end={L3} />
        <Seg a={pB} b={pE} color={OK} w={11} start={w(2, 'matches')} end={L3} />
        <Seg a={pR} b={pK} color={AMBR} w={12} start={L3} />
        <Tx x={pR[0] + 28} y={mid(pR, pK)[1] + 18} t="2" start={w(3, 'is two')} anchor="start" color={AMBR} />
      </Svg>
      <EqSplit x={RX} y={170} end={L1} parts={[[T`CE = 6`, w(0, 'is six', 1)]]} />
      <EqSplit x={RX} y={270} end={L1} parts={[[T`x^2 = (12 - x)^2 + 6^2`, w(0, 'same equation')]]} />
      <EqSplit x={RX} y={370} end={L1} parts={[[T`24x =`, w(0, 'twenty four')], [T`180`, w(0, 'one hundred eighty')]]} />
      <EqSplit x={RX} y={470} end={L1} lastColor={OK} parts={[[T`x = 7\dfrac{1}{2}`, w(0, 'seven')]]} />
      <EqSplit x={RX} y={170} end={L2} parts={[[T`CQ = 12 - 7\dfrac{1}{2} =`, w(1, 'c q')], [T`4\dfrac{1}{2}`, w(1, 'four and a half')]]} />
      <EqSplit x={RX} y={340} end={L2} parts={[[T`9 : 12 : 15 =`, w(1, 'double')], [T`3 : 4 : 5`, w(1, 'three four five')]]} />
      <EqSplit x={RX} y={170} end={L3} parts={[[T`EB = 6 = 2 \times 3`, w(2, 'e b is six')]]} />
      <EqSplit x={RX} y={270} end={L3} parts={[[T`BR = 2 \times 4 =`, w(2, 'b r is')], [T`8`, w(2, 'eight')]]} />
      <EqSplit x={RX} y={370} end={L3} parts={[[T`ER = 2 \times 5 =`, w(2, 'e r is')], [T`10`, w(2, 'ten')]]} />
      <EqSplit x={RX} y={170} end={L4} parts={[[T`RK = 12 - 10 =`, w(3, 'r k is')], [T`2`, w(3, 'is two')]]} />
      <EqSplit x={RX} y={300} end={L4} parts={[[T`\dfrac{RK}{BR} = \dfrac{2}{8} =`, w(3, 'matches')], [T`\dfrac{1}{4}`, w(3, 'one fourth')]]} />
      <EqSplit x={RX} y={170} end={L5} parts={[[T`PK = \dfrac{1}{4} \times 6 =`, w(4, 'p k is')], [T`\dfrac{6}{4} =`, w(4, 'six over four')], [T`1\dfrac{1}{2}`, w(4, 'one and a half')]]} />
      <EqSplit x={RX} y={340} end={L5} parts={[[T`\dfrac{1}{2} \times 2 \times 1\dfrac{1}{2} =`, w(4, 'one half')], [T`?`, w(4, 'is', 0, 0, 1)]]} />
      <EqSplit x={RX} y={340} lastColor={OK} parts={[[T`\dfrac{1}{2} \times 2 \times 1\dfrac{1}{2} =`, L5], [T`1\dfrac{1}{2}`, L5 + 2]]} />
      <Confetti x={1500} y={700} start={L5 + 2} seed={28} />
      <Badge x={1500} y={700} value={<Tex tex={T`1\dfrac{1}{2}`} size={90} color="#fff" />} start={L5 + 2} />
      <Chime start={end} />
      <span style={{ display: 'none' }}>{L0}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = EX;
  const m = m40;
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  return (
    <>
      <Svg>
        <Fold g={g} m={m} u={1} stayedFill={STAY} />
        <Shape pts={sp(m, [g.Q, g.C, g.E])} fill={TEAL} fillOp={0.4} stroke={TEAL} start={w(0, 'follow')} />
        <Shape pts={sp(m, [g.E, g.B, g.R])} fill={ORG} fillOp={0.4} stroke={ORG} start={w(0, 'triangles')} />
        <Over g={g} m={m} start={w(0, 'with')} />
        <Letters g={g} m={m} />
      </Svg>
      <Label x={940} y={200} w={900} start={w(0, 'follow')} size={56} weight={900}>
        Three triangles, <span style={{ color: TEAL }}>the</span> <span style={{ color: ORG }}>same</span> <span style={{ color: AMBR }}>shape</span>
      </Label>
      <Chip x={940} y={440} start={w(0, 'every')} color={PUR} soft>a fold keeps lengths</Chip>
      <Chip x={940} y={550} start={w(0, 'square')} color={PUR} soft>a fold keeps square corners</Chip>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-crease': Crease,
  'sol1-shape': Shape1,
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

// YouTube thumbnail (`<slug>-thumb`): the off-scale folded square, the tip past AB glowing. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = PRE;
  const m = mkM(40, 110, 560);
  const tri = sp(m, [g.P, g.K, g.R]);
  const num = { fontSize: 58, fontWeight: 900, fill: C.ink, stroke: BG, strokeWidth: 8, paintOrder: 'stroke', textAnchor: 'middle' } as const;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What', 'Sticks', <span key="o" style={{ color: RED }}>Out?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <defs><filter id="tg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter></defs>
        <Fold g={g} m={m} u={1} />
        <polygon points={tri} fill={AMBR} fillOpacity={0.5} />
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={26} strokeLinejoin="round" opacity={0.6} filter="url(#tg)" />
        <polygon points={tri} fill="none" stroke={AMBR} strokeWidth={10} strokeLinejoin="round" />
        <text x={m(g.A)[0] - 8} y={mid(m(g.A), m(g.D))[1]} {...num} textAnchor="end">12</text>
        <text x={m(g.B)[0] + 14} y={mid(m(g.B), m(g.E))[1]} {...num} textAnchor="start">8</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
