import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-altitude-15-20-circle-centers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = '#2f80ed';
const INK = '#333333';
const INF = 1e9;
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => (f <= s || f >= s + d ? 0 : Math.sin((Math.PI * (f - s)) / d));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (throws when it is not there). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- geometry
// Everything is defined in the FLAT figure (figure 2: 32 px per unit, D at (612, 700), A right, B left, C on top).
// `tf(p, t)` maps it to screen: t = 1 flat and to scale, t = 0 the bank orientation (figure 1), drawn OFF scale
// (legs 390 and 640 px, asserted in verify.py) so that nobody can measure the answer before the pause.
const D2: Pt = [612, 700];
const LEG0 = [390, 640]; // figure 1: AC, BC in px
const HYP0 = Math.hypot(LEG0[0], LEG0[1]);
const U0 = (LEG0[0] / HYP0) ** 2;
const D1: Pt = [200 + LEG0[1] * U0, 720 - LEG0[0] * (1 - U0)]; // C at (200, 720)
const TH = Math.PI - Math.atan2(LEG0[0], LEG0[1]); // the turn from figure 1 to figure 2
const arch = (t: number) => Math.sin(Math.PI * t); // the figure shrinks a little while it turns, to stay clear of the caption
/** Lengths of the real right triangle (altitude, both incircles) drawn at time t. */
const shape = (t: number) => {
  const k = 1 - 0.35 * arch(t);
  const a = (LEG0[0] + (480 - LEG0[0]) * t) * k;
  const b = (LEG0[1] + (640 - LEG0[1]) * t) * k;
  const c = Math.hypot(a, b);
  const r = (a + b - c) / 2;
  return { a, b, ad: (a * a) / c, bd: (b * b) / c, h: (a * b) / c, r1: (r * a) / c, r2: (r * b) / c };
};
const rel = (p: Pt, t: number): Pt => {
  const g = shape(t);
  if (p === I1) return [g.r1, -g.r1];
  if (p === I2) return [-g.r2, -g.r2];
  const x = p[0] - D2[0];
  return [(x * (x > 0 ? g.ad : g.bd)) / (x > 0 ? 288 : 512), ((p[1] - D2[1]) * g.h) / 384];
};
const dirv = (v: Pt, t: number): Pt => {
  const a = (t - 1) * TH;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};
const tf = (p: Pt, t: number): Pt => {
  const q = dirv(rel(p, t), t);
  return [D1[0] + (D2[0] - D1[0]) * t + q[0], D1[1] + (D2[1] - D1[1]) * t - 130 * arch(t) + q[1]];
};
const TCtx = createContext(1);
const useT = () => useContext(TCtx);

const A: Pt = [900, 700];
const B: Pt = [100, 700];
const Cc: Pt = [612, 316];
const Dd: Pt = [612, 700];
const I1: Pt = [708, 604]; // small circle, triangle ACD, radius 3 units
const I2: Pt = [484, 572]; // big circle, triangle BCD, radius 4 units
const T1a: Pt = [708, 700]; // small circle touches DA
const T1c: Pt = [612, 604]; // small circle touches DC
const T2b: Pt = [484, 700]; // big circle touches DB
const T2c: Pt = [612, 572]; // big circle touches DC
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + u * dx, a[1] + u * dy];
};
const H1 = foot(I1, A, Cc); // small circle touches AC
const H2 = foot(I2, B, Cc); // big circle touches BC
const SQ3: Pt[] = [Dd, T1a, I1, T1c];
const SQ4: Pt[] = [Dd, T2b, I2, T2c];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const K = Math.SQRT1_2;

// ---------------------------------------------------------------- figure pieces (all follow tf)
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; dur?: number }> = ({ a, b, color = INK, start = -50, end, w = 8, dash, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const pa = tf(a, t);
  const q = lerp(pa, tf(b, t), p);
  return <line x1={pa[0]} y1={pa[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = -50, end, color = INK, r = 9 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  const q = tf(p, t);
  return <circle cx={q[0]} cy={q[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Circ: React.FC<{ c: Pt; color: string; w?: number; start?: number; end?: number; fa?: number; glow?: number; op?: number }> = ({ c, color, w = 8, start = -50, end, fa = 0, glow = 0, op = 1 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  const q = tf(c, t);
  const r = c === I1 ? shape(t).r1 : shape(t).r2;
  return (
    <g opacity={o}>
      {fa > 0 && <circle cx={q[0]} cy={q[1]} r={r} fill={color} fillOpacity={fa} />}
      {glow > 0 && <circle cx={q[0]} cy={q[1]} r={r} fill="none" stroke={AMB} strokeWidth={w + 14} opacity={glow * 0.55} />}
      <circle cx={q[0]} cy={q[1]} r={r} fill="none" stroke={color} strokeWidth={w + glow * 4} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, a = 0.18, start = -50, end, stroke, sw = 5, dash }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const s = pts.map((p) => tf(p, t).join(',')).join(' ');
  return <polygon points={s} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

/** Right-angle mark at p; d1, d2 = flat-figure unit directions of the two legs. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; start?: number; end?: number; color?: string; w?: number; glow?: number }> = ({ p, d1, d2, s = 26, start = -50, end, color = INK, w = 5, glow = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const q = tf(p, t);
  const u = dirv(d1, t);
  const v = dirv(d2, t);
  const k = s * (1 + glow * 0.5);
  const d = `M ${q[0] + u[0] * k} ${q[1] + u[1] * k} L ${q[0] + (u[0] + v[0]) * k} ${q[1] + (u[1] + v[1]) * k} L ${q[0] + v[0] * k} ${q[1] + v[1] * k}`;
  return <path d={d} fill="none" stroke={glow > 0 ? AMB : color} strokeWidth={w + glow * 3} strokeLinejoin="miter" opacity={o} />;
};

/** Label with a white pill; o1 / o2 = screen offsets in figure 1 / figure 2. */
const Lb: React.FC<{ p: Pt; text: string; o1?: Pt; o2?: Pt; start?: number; end?: number; color?: string; size?: number; glow?: number }> = ({ p, text, o1 = [0, 0], o2 = [0, 0], start = -50, end, color = INK, size = 52, glow = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const q = tf(p, t);
  const off = lerp(o1, o2, t);
  const x = q[0] + off[0];
  const y = q[1] + off[1];
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Arc around c (flat figure), angles in degrees, y up. */
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; start?: number; end?: number; w?: number }> = ({ c, r, a0, a1, color, start = -50, end, w = 7 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const pts = Array.from({ length: 25 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    return tf([c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)], t);
  });
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Arrow from a to b (flat coordinates). */
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end, w = 9 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const pa = tf(a, t);
  const pb = tf(b, t);
  const q = lerp(pa, pb, p);
  const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
  const h = 26;
  const hp = [q, [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)], [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <line x1={pa[0]} y1={pa[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />
    </g>
  );
};

// ---------------------------------------------------------------- the shared figure
/** Tags on the two legs (fig 1: left of AC / under BC; fig 2: on the slopes). */
const LegTags: React.FC<{ ac?: string; bc?: string; glowAC?: number; glowBC?: number }> = ({ ac = '15', bc = '20', glowAC = 0, glowBC = 0 }) => (
  <>
    <Lb p={mid(A, Cc)} text={ac} o1={[-54, 0]} o2={[50, -22]} color={GRN_D} glow={glowAC} />
    <Lb p={mid(B, Cc)} text={bc} o1={[0, 54]} o2={[-50, -22]} color={VIO} glow={glowBC} />
  </>
);

const Base: React.FC<{ rd1?: number; rd2?: number; labels?: boolean; dLabel?: boolean; glowTri?: number; glowCD?: number; glowRC?: number; glowRD?: number; lw?: number }> = ({ rd1, rd2, labels = true, dLabel = true, glowTri = 0, glowCD = 0, glowRC = 0, glowRD = 0, lw = 7 }) => {
  const t = useT();
  const tri = [A, B, Cc].map((p) => tf(p, t).join(',')).join(' ');
  const c = tf(Cc, t);
  const d = tf(Dd, t);
  const g = shape(t);
  return (
    <>
      {glowTri > 0 && <polygon points={tri} fill="none" stroke={AMB} strokeWidth={lw + 16} strokeLinejoin="round" opacity={glowTri * 0.55} />}
      <polygon points={tri} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {glowCD > 0 && <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={AMB} strokeWidth={lw + 16} strokeLinecap="round" opacity={glowCD * 0.55} />}
      <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={INK} strokeWidth={lw - 1} strokeLinecap="round" />
      <RA p={Cc} d1={[g.ad / g.a, g.h / g.a]} d2={[-g.bd / g.b, g.h / g.b]} s={26} glow={glowRC} />
      {rd1 !== undefined && <RA p={Dd} d1={[1, 0]} d2={[0, -1]} s={26} start={rd1} glow={glowRD} />}
      {rd2 !== undefined && <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} s={26} start={rd2} glow={glowRD} />}
      {labels && (
        <>
          <Lb p={A} text="A" o1={[0, -46]} o2={[40, 18]} />
          <Lb p={B} text="B" o1={[42, 0]} o2={[-38, 18]} />
          <Lb p={Cc} text="C" o1={[-38, 30]} o2={[0, -44]} />
          {dLabel && <Lb p={Dd} text="D" o1={[44, -36]} o2={[0, 52]} />}
        </>
      )}
    </>
  );
};

/** Circles, centres and the dashed gap line with its "?". */
const Circles: React.FC<{ g1?: number; g2?: number; fa1?: number; fa2?: number; op1?: number; op2?: number }> = ({ g1 = 0, g2 = 0, fa1 = 0, fa2 = 0, op1 = 1, op2 = 1 }) => (
  <>
    <Circ c={I1} color={GRN} glow={g1} fa={fa1} op={op1} />
    <Circ c={I2} color={VIO} glow={g2} fa={fa2} op={op2} />
  </>
);
const Gap: React.FC<{ glow?: number; q?: boolean; bold?: boolean; start?: number; op?: number }> = ({ glow = 0, q = true, bold = false, start = -50, op = 1 }) => {
  const t = useT();
  const a = tf(I1, t);
  const b = tf(I2, t);
  return (
    <g opacity={op}>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={glow * 0.6} />}
      <Seg a={I1} b={I2} color={INK} w={bold ? 12 : 6} dash={bold ? undefined : '14 10'} start={start} />
      <Dot p={I1} start={start} />
      <Dot p={I2} start={start} />
      {q && <Lb p={I2} text="?" o1={[26, -56]} size={60} color={RED} start={start} glow={glow} />}
    </g>
  );
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 880, box, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }), ...style }}>
      {children}
    </div>
  );
};

/** An equation row. `steps` = [KaTeX, frame]: the row shows the last step whose frame has come (each step repeats the earlier text). */
const Eq: React.FC<{ x?: number; y: number; steps: [string, number][]; end?: number; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x = 1000, y, steps, end, size = 56, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const start = steps[0][1];
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  let cur = steps[0][0];
  for (const [s, fr] of steps) if (f >= fr) cur = s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Head: React.FC<{ x?: number; y?: number; start: number; end?: number; children: React.ReactNode }> = ({ x = 1000, y = 110, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- question card + choices
const QCard: React.FC<{ start?: number; marks?: number[]; out?: number }> = ({ start = 0, marks = [], out }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 18);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? INF}>{children}</Mark>;
  const Q = (s: string) => <Tex tex={s} size={48} />;
  return (
    <div style={{ position: 'absolute', left: 960, top: 100, width: 920, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>In right triangle {Q('ABC')} shown, the right angle is at {Q('C')},</>)}{' '}
      {M(1, <>{Q('AC=15')}, {Q('BC=20')}, and {Q('CD')} is the altitude to {Q('AB')}.</>)}{' '}
      {M(2, <>What is the distance between the centers of the circles inscribed in triangles {Q('ACD')} and {Q('BCD')}?</>)}
    </div>
  );
};
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const CHOICES = ['4\\sqrt{2}', '5\\sqrt{2}', '3\\sqrt{6}', '5\\sqrt{3}', '7\\sqrt{2}'];
const Chs: React.FC<{ x?: number; y?: number; start?: number; out?: number; hi?: number[]; tick?: number; size?: number }> = ({ x = 960, y = 640, start = 0, out, hi = [], tick, size = 48 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? INF, 10);
        const k = i === 1 && tick !== undefined ? pop(f, tick) : 0;
        const bg = k > 0 ? C.green : h > 0 ? C.primarySoft : '#fff';
        return (
          <div key={i} style={{ background: bg, color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 8px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${h > 0 || k > 0 ? GRN : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? INF) + 12, 14)) + 0.03 * k})` }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: size * 0.75, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {k > 0 && <span style={{ marginLeft: 8 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Base />
        <LegTags />
        <Circles />
        <Gap glow={pulse(f, wf(scene, 0, 'how far'), 40)} />
      </Stage>
      <Tx x={1000} y={300} start={wf(scene, 0, 'no radius')} size={64} w={860}>No radius is given.</Tx>
      <Tx x={1000} y={430} start={wf(scene, 0, 'how far')} size={64} w={860}>How far apart are the two centers?</Tx>
    </TCtx.Provider>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0) => wf(scene, i, p, skip, off);
  const wash1 = w(3, 'triangle a c d');
  const wash2 = w(3, 'triangle b c d');
  const hi = [w(5, 'four root two'), w(5, 'five root two'), w(5, 'three root six'), w(6, 'five root three'), w(6, 'seven root two')];
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={wash1} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={wash2} />
        <Base glowTri={pulse(f, w(1, 'triangle'), 40)} glowRC={pulse(f, w(1, 'right angle'), 40)} glowCD={pulse(f, w(2, 'c d', 0, 0), 40)} glowRD={pulse(f, w(2, 'altitude'), 36)} rd1={w(2, 'altitude')} rd2={w(2, 'altitude', 0, 6)} />
        <LegTags glowAC={pulse(f, w(2, 'a c'), 36)} glowBC={pulse(f, w(2, 'b c'), 36)} />
        <Circles g1={pulse(f, wash1, 36)} g2={pulse(f, wash2, 36)} />
        <Gap glow={pulse(f, w(4, 'distance'), 40)} />
      </Stage>
      <QCard start={w(0, 'hi') + 4} marks={[w(1, 'triangle'), w(2, 'a c'), w(4, 'what')]} />
      <Chs start={w(0, 'hi') + 14} hi={hi} />
    </TCtx.Provider>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0) => wf(scene, i, p, skip, off);
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={w(0, 'two')} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={w(0, 'smaller')} />
        <Base rd1={w(0, 'right')} rd2={w(0, 'triangles')} glowCD={pulse(f, w(0, 'altitude'), 40)} />
        <LegTags />
        <Circles g1={pulse(f, w(1, 'circle'), 36)} g2={pulse(f, w(1, 'touching'), 36)} />
        <Gap glow={pulse(f, w(1, 'gap'), 40)} />
      </Stage>
      <QCard start={-30} marks={[-30, -30, w(1, 'we want')]} />
      <Chs start={-30} />
    </TCtx.Provider>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <TCtx.Provider value={0}>
    <Stage>
      <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={-30} />
      <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={-30} />
      <Base rd1={-30} rd2={-30} />
      <LegTags />
      <Circles />
      <Gap />
    </Stage>
    <Tx x={960} y={100} start={-30} size={48} w={920} weight={700}>
      AC = <span style={{ color: GRN_D }}>15</span>, BC = <span style={{ color: VIO }}>20</span>, CD is the altitude. How far apart are the two circle centers?
    </Tx>
    <Chs y={754} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={508} tick={TICK} />
  </TCtx.Provider>
);

// ---- solution 1
const Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const t = F(f, w(0, 'turn'), 100);
  const e3 = w(3, 'so');
  return (
    <TCtx.Provider value={t}>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.22} start={w(4, 'triangle')} end={w(5, 'twenty')} />
        <Base glowTri={0} rd1={w(0, 'so', 0, 20)} rd2={w(0, 'so', 0, 20)} />
        <LegTags />
        <Circles op1={0.2} op2={0.2} />
        {/* L2: the legs, then AB and CD, light up */}
        <Seg a={Cc} b={A} color={AMB} w={15} start={w(2, 'fifteen')} end={w(2, 'it\'s')} />
        <Seg a={Cc} b={B} color={AMB} w={15} start={w(2, 'twenty')} end={w(2, 'it\'s')} />
        <Seg a={A} b={B} color={AMB} w={15} start={w(2, 'twenty-five')} end={e3} />
        <Seg a={Cc} b={Dd} color={AMB} w={15} start={w(2, 'c d')} end={e3} />
        {/* the whole of AB, on its own line below the two pieces */}
        <Seg a={[100, 800]} b={[900, 800]} w={5} start={w(1, 'twenty-five')} />
        <Seg a={[100, 784]} b={[100, 816]} w={5} start={w(1, 'twenty-five')} />
        <Seg a={[900, 784]} b={[900, 816]} w={5} start={w(1, 'twenty-five')} />
        <Lb p={[500, 800]} text="25" size={48} color={INK} start={w(1, 'twenty-five')} />
        <Lb p={mid(Cc, Dd)} text="12" size={48} o2={[44, -40]} color={RED} start={w(3, 'twelve')} />
        <Lb p={mid(A, Dd)} text="9" o2={[0, 52]} color={GRN_D} start={w(4, 'nine')} />
        <Lb p={mid(B, Dd)} text="16" o2={[0, 52]} color={VIO} start={w(5, 'sixteen')} />
      </Stage>
      <Eq y={110} steps={[[T`15 = 3\times5`, w(1, 'fifteen')], [T`15 = 3\times5,\ 20 = 4\times5`, w(1, 'twenty')]]} />
      <Eq y={195} steps={[[T`AB = 5\times5`, w(1, 'five times')], [T`AB = 5\times5 = 25`, w(1, 'twenty-five')]]} />
      <Eq y={280} steps={[[T`15\times20`, w(2, 'fifteen')], [T`15\times20 = 300`, w(2, 'three hundred')], [T`15\times20 = 300 = 25\times CD`, w(2, 'twenty-five')]]} />
      <Eq y={372} steps={[[T`CD = \dfrac{300}{25}`, w(3, 'three hundred')], [T`CD = \dfrac{300}{25} = 12`, w(3, 'twelve')]]} />
      <Eq y={524} steps={[[T`12 = 4\times3`, w(4, 'twelve')], [T`12 = 4\times3,\ 15 = 5\times3`, w(4, 'fifteen')]]} />
      <Eq y={612} steps={[[T`AD = 3\times3`, w(4, 'so')], [T`AD = 3\times3 = 9`, w(4, 'nine')]]} />
      <Eq y={700} steps={[[T`25 - 9`, w(5, 'twenty-five')], [T`25 - 9 = 16`, w(5, 'sixteen')]]} />
    </TCtx.Provider>
  );
};

const Radii: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const big = w(8, 'same story');
  const sqOn = w(3, 'square');
  const rootX = w(1, 'radius');
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ3} color={GRN} a={0.28} stroke={GRN_D} start={sqOn} />
        <Poly pts={SQ4} color={VIO} a={0.24} stroke={VIO} start={w(8, 'big')} />
        <Base glowRD={pulse(f, w(0, 'both'), 34)} rd1={w(0, 'right angle')} rd2={w(0, 'both')} />
        <LegTags />
        <Circles op2={0.25 + 0.75 * F(f, big - 4, 12)} />
        <Lb p={mid(Cc, Dd)} text="12" size={48} o2={[44, -40]} color={RED} />
        <Lb p={mid(B, Dd)} text="16" o2={[0, 52]} color={VIO} />
        <Lb p={mid(A, Dd)} text="9" o2={[0, 52]} color={GRN_D} end={w(4, 'nine minus x')} />
        <Lb p={mid(A, Dd)} text="9" o2={[0, 52]} color={GRN_D} start={big + 8} />
        {/* L1: the sides DA and DC glow */}
        <Seg a={Dd} b={A} color={AMB} w={15} start={w(1, 'd a')} end={w(1, 'and', 0, 0, 1)} />
        <Seg a={Dd} b={Cc} color={AMB} w={15} start={w(1, 'd c')} end={w(2, 'a')} />
        <Dot p={I1} start={rootX} />
        {/* L2: the radii to the touching points */}
        <Dot p={T1a} start={w(2, 'touching')} color={GRN_D} r={11} end={big} />
        <Dot p={T1c} start={w(2, 'touching', 0, 8)} color={GRN_D} r={11} end={big} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(2, 'radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={w(2, 'radius', 0, 8)} />
        <RA p={T1a} d1={[-1, 0]} d2={[0, -1]} s={22} start={w(2, 'right angle')} end={big} />
        <RA p={T1c} d1={[0, 1]} d2={[1, 0]} s={22} start={w(2, 'right angle', 0, 8)} end={big} />
        <Lb p={mid(I1, T1a)} text="x" size={48} o2={[34, -10]} color={GRN_D} start={w(3, 'x by x')} end={w(7, 'three')} />
        <Lb p={mid(I1, T1c)} text="x" size={48} o2={[6, -36]} color={GRN_D} start={w(3, 'x by x', 0, 6)} end={w(7, 'three')} />
        {/* L4: the leftover pieces */}
        <Lb p={lerp(T1a, A, 0.5)} text="9 − x" o2={[0, 52]} size={48} color={GRN_D} start={w(4, 'nine minus x')} end={big} />
        <Lb p={[410, 350]} text="12 − x" size={48} color={GRN_D} start={w(4, 'twelve minus x')} end={big} />
        <Seg a={[506, 364]} b={[602, 440]} color={GRN_D} w={5} dash="4 11" start={w(4, 'twelve minus x')} end={big} />
        <Seg a={T1a} b={A} color={GRN_D} w={14} start={w(4, 'nine minus x')} end={w(5, 'from a')} />
        <Seg a={T1c} b={Cc} color={GRN_D} w={14} start={w(4, 'twelve minus x')} end={w(5, 'from a')} />
        {/* L5: equal tangent pieces from A and from C */}
        <Seg a={A} b={T1a} color={BLU} w={14} start={w(5, 'from a')} end={w(6, 'so')} />
        <Seg a={A} b={H1} color={BLU} w={14} start={w(5, 'from a', 0, 10)} end={w(7, 'so')} />
        <Seg a={Cc} b={T1c} color={RED} w={14} start={w(5, 'from c')} end={w(6, 'so')} />
        <Seg a={Cc} b={H1} color={RED} w={14} start={w(5, 'from c')} end={w(7, 'so')} />
        <Dot p={H1} start={w(5, 'from a', 0, 6)} end={big} color={GRN_D} r={11} />
        {/* L6: the two pieces lie along AC */}
        <Lb p={mid(A, Cc)} text="21 − 2x" o2={[122, -22]} size={48} color={INK} start={w(6, 'twenty-one')} end={w(7, 'so')} />
        <Lb p={mid(A, Cc)} text="15" o2={[50, -22]} color={GRN_D} start={w(7, 'so')} end={big} />
        <Lb p={mid(I1, T1a)} text="3" size={48} o2={[34, -10]} color={GRN_D} start={w(7, 'three')} />
        <Lb p={mid(I1, T1c)} text="3" size={48} o2={[6, -36]} color={GRN_D} start={w(7, 'three')} />
        {/* L8: the big circle */}
        <Dot p={I2} start={big} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(8, 'big circle')} />
        <Seg a={I2} b={T2c} color={VIO} w={9} start={w(8, 'big circle', 0, 8)} />
        <RA p={T2b} d1={[1, 0]} d2={[0, -1]} s={22} start={w(8, 'big circle')} />
        <RA p={T2c} d1={[-1, 0]} d2={[0, 1]} s={22} start={w(8, 'big circle', 0, 8)} />
        <Lb p={mid(I2, T2b)} text="4" size={48} o2={[-36, -6]} color={VIO} start={w(8, 'four')} />
        <Lb p={mid(I2, T2c)} text="4" size={48} o2={[0, -38]} color={VIO} start={w(8, 'four')} />
      </Stage>
      <Eq y={110} steps={[[T`\text{radius} = x`, rootX]]} end={big} />
      <Eq y={205} steps={[[T`\text{square } x\times x`, w(3, 'square')]]} end={big} />
      <Eq y={300} steps={[[T`(9-x) + (12-x)`, w(6, 'nine minus x')], [T`(9-x) + (12-x) = 21 - 2x`, w(6, 'twenty-one')]]} end={big} />
      <Eq y={395} steps={[[T`21 - 2x = 15`, w(7, 'also')]]} end={big} />
      <Eq y={490} steps={[[T`2x = 6`, w(7, 'twice')]]} end={big} />
      <Eq y={585} steps={[[T`x = 3`, w(7, 'three')]]} box edge={C.green} color={C.green} />
      <Eq y={130} steps={[[T`12 + 16 - 20`, w(8, 'twelve')], [T`12 + 16 - 20 = 8`, w(8, 'eight')]]} />
      <Eq y={240} steps={[[T`8 \div 2 = 4`, w(8, 'half')]]} box edge={C.green} color={C.green} />
    </TCtx.Provider>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const done = lineEnd(scene, 6);
  const hyp = w(4, 'time');
  const L = Dd; // home base
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ3} color={GRN} a={0.1} stroke={GRN_D} sw={3} />
        <Poly pts={SQ4} color={VIO} a={0.1} stroke={VIO} sw={3} />
        <Base dLabel={false} rd1={-30} rd2={-30} />
        <LegTags />
        <Circles />
        <Gap q={false} bold={false} />
        <Seg a={I1} b={I2} color={INK} w={12} start={hyp} />
        <Dot p={L} r={14} start={w(0, 'home')} />
        <Lb p={L} text="D" o2={[0, 46]} size={48} end={w(0, 'home')} />
        <Lb p={L} text="D = home base" o2={[0, 56]} size={48} start={w(0, 'home')} end={w(1, 'the')} />
        <Lb p={L} text="D" o2={[0, 46]} size={48} start={w(1, 'the')} />
        {/* L1-L2: across */}
        <Seg a={[612, 790]} b={[708, 790]} color={GRN_D} w={4} dash="6 8" start={w(1, 'three')} o={0.6} />
        <Seg a={[612, 790]} b={[484, 790]} color={VIO} w={4} dash="6 8" start={w(1, 'four')} o={0.6} />
        <Arrow a={[612, 790]} b={[708, 790]} color={GRN_D} start={w(1, 'three')} />
        <Arrow a={[612, 790]} b={[484, 790]} color={VIO} start={w(1, 'four')} />
        <Seg a={[708, 790]} b={I1} color={GRN_D} w={4} dash="6 8" start={w(1, 'three')} o={0.5} />
        <Seg a={[484, 790]} b={I2} color={VIO} w={4} dash="6 8" start={w(1, 'four')} o={0.5} />
        <Lb p={[812, 790]} text="3 right" size={48} color={GRN_D} start={w(1, 'three')} />
        <Lb p={[388, 790]} text="4 left" size={48} color={VIO} start={w(1, 'four')} />
        {/* L3: heights */}
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(3, 'three')} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(3, 'four')} />
        <Lb p={mid(I1, T1a)} text="3" size={48} o2={[34, -10]} color={GRN_D} start={w(3, 'three')} />
        <Lb p={mid(I2, T2b)} text="4" size={48} o2={[-42, 0]} color={VIO} start={w(3, 'four')} />
        <Seg a={I2} b={[430, 572]} color={INK} w={4} dash="6 6" start={w(3, 'gap')} />
        <Seg a={[484, 604]} b={[430, 604]} color={INK} w={4} dash="6 6" start={w(3, 'gap')} />
        <Seg a={[430, 572]} b={[430, 604]} color={INK} w={9} start={w(3, 'gap', 0, 8)} />
        <Lb p={[392, 588]} text="1" size={48} start={w(3, 'of one', 1)} />
        {/* L4: the right triangle */}
        <Seg a={I1} b={[484, 604]} color={INK} w={9} start={w(4, 'draw')} />
        <Seg a={[484, 604]} b={I2} color={INK} w={9} start={w(4, 'draw', 0, 12)} />
        <RA p={[484, 604]} d1={[1, 0]} d2={[0, -1]} s={22} start={w(4, 'draw', 0, 24)} />
        <Lb p={[540, 640]} text="7" size={48} start={w(4, 'seven')} />
      </Stage>
      <Eq y={110} steps={[[T`3 + 4`, w(2, 'three')], [T`3 + 4 = 7`, w(2, 'seven')]]} />
      <Eq y={205} steps={[[T`4 - 3`, w(3, 'gap')], [T`4 - 3 = 1`, w(3, 'of one', 1)]]} />
      <Eq y={300} steps={[[T`7^2 + 1^2`, w(5, 'seven')], [T`7^2 + 1^2 = 49 + 1`, w(5, 'forty-nine')], [T`7^2 + 1^2 = 49 + 1 = 50`, w(5, 'fifty')]]} />
      <Eq y={395} steps={[[T`\sqrt{50}`, w(6, 'fifty')], [T`\sqrt{50} = \sqrt{25}\cdot\sqrt{2}`, w(6, 'twenty-five')]]} />
      <Eq y={510} steps={[[T`5\sqrt{2}`, w(6, 'five root two')]]} size={68} box edge={C.green} color={C.green} />
      <Chs x={985} y={650} tick={w(6, 'choice')} />
      <Chime at={done} />
    </TCtx.Provider>
  );
};

// ---- solution 2
const Slick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const done = lineEnd(scene, 7);
  const tipAt = w(8, 'when');
  const g = pulse(f, w(0, 'two squares'), 40);
  const triOn = w(5, 'those');
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ3} color={GRN} a={0.16 + 0.2 * g} stroke={GRN_D} />
        <Poly pts={SQ4} color={VIO} a={0.14 + 0.2 * g} stroke={VIO} />
        <Poly pts={[Dd, I1, I2]} color={AMB} a={0.3} start={triOn} />
        <Base rd1={-30} rd2={-30} />
        <LegTags />
        <Circles />
        <Gap q={false} bold={f >= triOn} />
        {/* L1: diagonals */}
        <Seg a={Dd} b={I1} color={INK} w={10} start={w(1, 'diagonal')} />
        <Seg a={Dd} b={I2} color={INK} w={10} start={w(1, 'diagonal', 0, 14)} />
        {/* L2: 45 degree marks */}
        <Arc c={Dd} r={62} a0={0} a1={45} color={GRN_D} start={w(2, 'equal')} end={w(3, 'between')} />
        <Arc c={Dd} r={62} a0={45} a1={90} color={GRN_D} start={w(2, 'equal', 0, 8)} end={w(3, 'between')} />
        <Arc c={Dd} r={62} a0={90} a1={135} color={VIO} start={w(2, 'equal', 0, 16)} end={w(3, 'between')} />
        <Arc c={Dd} r={62} a0={135} a1={180} color={VIO} start={w(2, 'equal', 0, 24)} end={w(3, 'between')} />
        <Lb p={[612 + 138.6, 700 - 57.4]} text="45°" size={48} color={GRN_D} start={w(2, 'forty-five')} end={w(3, 'so', 0, 30)} />
        <Lb p={[612 + 57.4, 700 - 138.6]} text="45°" size={48} color={GRN_D} start={w(2, 'forty-five', 0, 6)} end={w(3, 'so', 0, 30)} />
        <Lb p={[612 - 57.4, 700 - 138.6]} text="45°" size={48} color={VIO} start={w(2, 'forty-five', 0, 12)} end={w(3, 'so', 0, 30)} />
        <Lb p={[612 - 138.6, 700 - 57.4]} text="45°" size={48} color={VIO} start={w(2, 'forty-five', 0, 18)} end={w(3, 'so', 0, 30)} />
        {/* L3: 45 + 45 = 90 */}
        <Arc c={Dd} r={95} a0={45} a1={135} color={AMB} start={w(3, 'forty-five')} end={w(3, 'right')} w={9} />
        <RA p={Dd} d1={[K, -K]} d2={[-K, -K]} s={46} color={AMB} w={8} start={w(3, 'right')} />
        {/* L4-L5: the diagonal lengths */}
        <Lb p={lerp(Dd, I1, 0.62)} text="3√2" size={48} color={GRN_D} o2={[34, 14]} start={w(4, 'three root two')} />
        <Lb p={lerp(Dd, I2, 0.62)} text="4√2" size={48} color={VIO} o2={[-34, 14]} start={w(5, 'four root two')} />
        <Lb p={mid(I1, I2)} text="5√2" size={48} color={RED} o2={[0, -62]} start={w(7, 'five root two')} end={tipAt} />
      </Stage>
      <Eq y={110} steps={[[T`45^\circ + 45^\circ`, w(3, 'forty-five')], [T`45^\circ + 45^\circ = 90^\circ`, w(3, 'right')]]} end={tipAt} />
      <Eq y={205} steps={[[T`\sqrt{3^2+3^2}`, w(4, 'three')], [T`\sqrt{3^2+3^2} = \sqrt{18}`, w(4, 'root eighteen')], [T`\sqrt{3^2+3^2} = \sqrt{18} = 3\sqrt{2}`, w(4, 'three root two')]]} end={tipAt} />
      <Eq y={300} steps={[[T`\sqrt{4^2+4^2}`, w(5, 'four')], [T`\sqrt{4^2+4^2} = \sqrt{32}`, w(5, 'diagonal')], [T`\sqrt{4^2+4^2} = \sqrt{32} = 4\sqrt{2}`, w(5, 'four root two')]]} end={tipAt} />
      <SideCard start={w(6, 'three')} swap={w(6, 'times')} hyp={w(7, 'five root two')} end={tipAt} t4={w(6, 'four')} t5={w(6, 'five')} />
      <Eq x={1500} y={440} steps={[[T`5\sqrt{2}`, w(7, 'five root two')]]} end={tipAt} size={68} box edge={C.green} color={C.green} />
      <Tx x={1000} y={150} start={tipAt} size={54} box w={860}>Look for <span style={{ color: RED }}>two lines from one point</span> to both centers that make a <span style={{ color: GRN_D }}>right angle</span>.</Tx>
      <Chs x={985} y={650} tick={w(7, 'choice')} />
      <Chime at={done} />
    </TCtx.Provider>
  );
};

/** A plain 3-4-5 triangle whose legs each turn into "x root two"; the longest side stays "?" until it is said. */
const SideCard: React.FC<{ start: number; swap: number; hyp: number; end: number; t4: number; t5: number }> = ({ start, swap, hyp, end, t4, t5 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const s = F(f, swap, 14);
  const h = F(f, hyp, 10);
  const P0: Pt = [1060, 575];
  const P1: Pt = [1300, 575];
  const P2: Pt = [1060, 395];
  const lab = (p: Pt, a: string, b: string, c: string, from = 0) => (
    <>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={(1 - s) * F(f, from, 8)}>{a}</text>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={s}>{b}</text>
    </>
  );
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <polygon points={[P0, P1, P2].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${P0[0] + 24} ${P0[1]} L ${P0[0] + 24} ${P0[1] - 24} L ${P0[0]} ${P0[1] - 24}`} fill="none" stroke={INK} strokeWidth={5} />
      {lab([985, 485], '3', '3√2', GRN_D)}
      {lab([1180, 613], '4', '4√2', VIO, t4)}
      <text x={1230} y={445} fill={INK} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={F(f, t5, 8) * (1 - s)}>5</text>
      <text x={1230} y={445} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central" opacity={s * (1 - h)}>?</text>
      <text x={1250} y={445} fill={RED} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={h}>5√2</text>
    </svg>
  );
};

// ---- traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const s1 = scene.lines[1].from;
  const s3 = scene.lines[3].from;
  const s2 = scene.lines[2].from;
  const s4 = scene.lines[4].from;
  const ghost: Pt = [708, 796];
  const sqS: Pt[] = [[1060, 400], [1220, 400], [1220, 560], [1060, 560]];
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Base rd1={-30} rd2={-30} />
        <LegTags />
        <Circles />
        <Gap q={false} />
        {/* L0: choice A, D to the big center */}
        <Seg a={Dd} b={I2} color={RED} w={11} start={w(0, 'distance')} end={s1} />
        <Lb p={lerp(Dd, I2, 0.55)} text="4√2" size={48} color={RED} o2={[-36, 16]} start={w(0, 'four root two')} end={s1} />
        {/* L1: choice E, 7 across and 7 up (the small center mirrored below AB) */}
        <Dot p={ghost} color={RED} r={13} start={w(1, 'seven')} end={s2} />
        <Seg a={I2} b={[484, 796]} color={RED} w={6} dash="12 9" start={w(1, 'seven')} end={s2} />
        <Seg a={[484, 796]} b={ghost} color={RED} w={6} dash="12 9" start={w(1, 'seven', 0, 14)} end={s2} />
        <Seg a={I2} b={ghost} color={RED} w={9} start={w(1, 'seven')} end={s2} />
        <Lb p={[484, 650]} text="7" size={48} color={RED} start={w(1, 'across')} end={s2} />
        <Lb p={[544, 796]} text="7" size={48} color={RED} start={w(1, 'across', 0, 10)} end={s2} />
        {/* L2: same side, subtract the heights */}
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(2, 'heights')} end={s3} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(2, 'heights', 0, 10)} end={s3} />
        <Lb p={mid(I1, T1a)} text="3" size={48} o2={[34, -10]} color={GRN_D} start={w(2, 'heights')} end={s3} />
        <Lb p={mid(I2, T2b)} text="4" size={48} o2={[-40, 0]} color={VIO} start={w(2, 'heights', 0, 10)} end={s3} />
        {/* L3: choice C, the area of ACD */}
        <Poly pts={[A, Cc, Dd]} color={RED} a={0.22} start={w(3, 'area')} end={s4} />
        <Lb p={mid(A, Dd)} text="9" size={48} color={RED} o2={[0, 52]} start={w(3, 'area')} end={s4} />
        <Lb p={mid(Cc, Dd)} text="12" size={48} color={RED} o2={[44, -40]} start={w(3, 'area', 0, 8)} end={s4} />
        {/* L4: choice D, root 3 in the diagonals */}
        <Seg a={Dd} b={I1} color={RED} w={10} start={w(4, 'diagonals')} />
        <Seg a={Dd} b={I2} color={RED} w={10} start={w(4, 'diagonals', 0, 8)} />
        <Lb p={lerp(Dd, I1, 0.62)} text="3√3" size={48} color={RED} o2={[34, 14]} start={w(4, 'diagonals', 0, 4)} />
        <Lb p={lerp(Dd, I2, 0.62)} text="4√3" size={48} color={RED} o2={[-34, 14]} start={w(4, 'diagonals', 0, 12)} />
      </Stage>
      {/* choice A */}
      <Head start={w(0, 'choice')} end={s1}>Choice A: 4√2</Head>
      <Tx x={1000} y={230} start={w(0, 'distance')} end={s1} size={50} w={860}>from <b>D</b> to the big center…</Tx>
      <Tx x={1000} y={350} start={w(0, 'not')} end={s1} size={50} color={RED} w={860}>…not <b>center to center</b></Tx>
      {/* choice E */}
      <Head start={w(1, 'choice')} end={s2}>Choice E: 7√2</Head>
      <Eq y={250} steps={[[T`\sqrt{7^2+7^2}`, w(1, 'seven')], [T`\sqrt{7^2+7^2} = \sqrt{98} = 7\sqrt{2}`, w(1, 'up')]]} end={s2} />
      <Tx x={1000} y={370} start={w(1, 'across')} end={s2} size={50} w={860}>7 across and 7 up: only if one center were <b>below</b> AB</Tx>
      {/* the height gap */}
      <Tx x={1000} y={130} start={w(2, 'but')} end={s3} size={50} w={860}>same side of AB</Tx>
      <Tx x={1000} y={235} start={w(2, 'subtract')} end={s3} size={54} color={RED} w={860} style={{ textDecoration: 'line-through' }}>add the heights</Tx>
      <Eq y={330} steps={[[T`4 - 3 = 1`, w(2, 'four minus')]]} end={s3} color={C.green} />
      {/* choice C */}
      <Head start={w(3, 'choice')} end={s4}>Choice C: 3√6</Head>
      <Eq y={230} steps={[[T`3\sqrt{6} = \sqrt{54}`, w(3, 'root fifty-four')]]} end={s4} />
      <Eq y={330} steps={[[T`\dfrac{1}{2}\cdot 9\cdot 12 = 54`, w(3, 'area')]]} end={s4} color={RED} />
      {/* choice D */}
      <Head start={w(4, 'choice')}>Choice D: 5√3</Head>
      <Eq y={230} steps={[[T`3\sqrt{3},\ 4\sqrt{3} \to 5\sqrt{3}`, w(4, 'diagonals')]]} color={RED} />
      <StrikeLine x={1000} y={230} width={530} start={w(4, 'not')} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: F(f, w(4, 'not'), 12) }}>
        <polygon points={sqS.map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.18} stroke={INK} strokeWidth={6} />
        <line x1={sqS[3][0]} y1={sqS[3][1]} x2={sqS[1][0]} y2={sqS[1][1]} stroke={RED} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Tx x={1260} y={440} start={w(4, 'not')} size={50} color={GRN_D} w={620} box>diagonal = side × <span style={{ color: RED }}>√2</span></Tx>
    </TCtx.Provider>
  );
};
const StrikeLine: React.FC<{ x: number; y: number; width: number; start: number }> = ({ x, y, width, start }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x + 10, top: y + 38, height: 8, width: width * p, background: RED, borderRadius: 4, transform: 'rotate(-2deg)' }} />;
};

// ---- variant (same shape, legs 45 and 60)
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, skip = 0, off = 0) => wf(scene, i, p, skip, off);
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Base />
        <Lb p={mid(A, Cc)} text="45" o1={[-54, 0]} color={GRN_D} start={w(0, 'forty-five')} />
        <Lb p={mid(B, Cc)} text="60" o1={[0, 54]} color={VIO} start={w(0, 'sixty')} />
        <Circles />
        <Gap />
      </Stage>
      <Tx x={1000} y={220} start={w(0, 'forty-five')} size={60} box w={860}>AC = <span style={{ color: GRN_D }}>45</span></Tx>
      <Tx x={1000} y={360} start={w(0, 'sixty')} size={60} box w={860}>BC = <span style={{ color: VIO }}>60</span></Tx>
      <Tx x={1000} y={520} start={w(1, 'distance')} size={60} box w={860}>Distance = <span style={{ color: RED }}>?</span></Tx>
    </TCtx.Provider>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <TCtx.Provider value={0}>
    <Stage>
      <Base />
      <Lb p={mid(A, Cc)} text="45" o1={[-54, 0]} color={GRN_D} />
      <Lb p={mid(B, Cc)} text="60" o1={[0, 54]} color={VIO} />
      <Circles />
      <Gap />
    </Stage>
    <Tx x={1000} y={120} start={-30} size={52} box w={860}>AC = <span style={{ color: GRN_D }}>45</span>, BC = <span style={{ color: VIO }}>60</span>. Distance = <span style={{ color: RED }}>?</span></Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </TCtx.Provider>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(scene, i, p, skip, off, nth);
  const done = lineEnd(scene, 4);
  const t = F(f, 6, 70);
  const l1 = scene.lines[1].from;
  const l2 = scene.lines[2].from;
  const l3 = scene.lines[3].from;
  return (
    <TCtx.Provider value={t}>
      <Stage>
        <Poly pts={SQ3} color={GRN} a={0.26} stroke={GRN_D} start={w(2, 'radii')} />
        <Poly pts={SQ4} color={VIO} a={0.22} stroke={VIO} start={w(2, 'radii', 0, 8)} />
        <Base dLabel rd1={-30} rd2={-30} />
        <LegTags ac="45" bc="60" />
        <Circles />
        <Gap q={false} bold={f >= w(2, 'across')} />
        <Lb p={mid(Cc, Dd)} text="36" size={48} o2={[44, -40]} color={RED} start={w(1, 'thirty-six')} />
        <Lb p={mid(A, Dd)} text="27" o2={[0, 52]} color={GRN_D} start={w(1, 'twenty-seven')} />
        <Lb p={mid(B, Dd)} text="48" o2={[0, 52]} color={VIO} start={w(1, 'forty-eight')} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(2, 'nine')} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={w(2, 'twelve')} />
        <Lb p={mid(I1, T1a)} text="9" size={48} o2={[34, -10]} color={GRN_D} start={w(2, 'nine')} />
        <Lb p={mid(I2, T2b)} text="12" size={48} o2={[-44, 14]} color={VIO} start={w(2, 'twelve')} />
        <Seg a={I1} b={[484, 604]} color={INK} w={9} start={w(2, 'across')} />
        <Seg a={[484, 604]} b={I2} color={INK} w={9} start={w(2, 'across', 0, 20)} />
        <RA p={[484, 604]} d1={[1, 0]} d2={[0, -1]} s={22} start={w(2, 'across', 0, 30)} />
        <Lb p={[528, 638]} text="21" size={48} start={w(2, 'twenty-one')} />
        <Lb p={[448, 580]} text="3" size={48} start={w(2, 'three')} />
      </Stage>
      <Eq y={110} steps={[[T`15 \to 45,\ \ 20 \to 60`, w(0, 'both')]]} end={l1} />
      <Eq y={215} steps={[[T`\times 3`, w(0, 'three')]]} end={l1} color={RED} size={72} />
      <Eq y={110} steps={[[T`12\times3 = 36`, w(1, 'thirty-six')]]} end={l2} />
      <Eq y={205} steps={[[T`9\times3 = 27`, w(1, 'twenty-seven')]]} end={l2} />
      <Eq y={300} steps={[[T`16\times3 = 48`, w(1, 'forty-eight')]]} end={l2} />
      <Eq y={110} steps={[[T`3\times3 = 9`, w(2, 'nine')], [T`3\times3 = 9,\ \ 4\times3 = 12`, w(2, 'twelve')]]} end={l3} />
      <Eq y={205} steps={[[T`9 + 12 = 21`, w(2, 'twenty-one')]]} end={l3} />
      <Eq y={300} steps={[[T`12 - 9 = 3`, w(2, 'three')]]} end={l3} />
      <Eq y={110} steps={[[T`21^2 + 3^2`, w(3, 'twenty-one')], [T`21^2 + 3^2 = 441 + 9`, w(3, 'four hundred')], [T`21^2 + 3^2 = 441 + 9 = 450`, w(3, 'four hundred', 0, 0, 1)]]} />
      <Eq y={225} steps={[[T`450 = 225\times2`, w(4, 'two hundred')]]} />
      <Eq y={340} steps={[[T`15\sqrt{2}`, w(4, 'fifteen root two')]]} size={68} box edge={C.green} color={C.green} />
      <Eq y={480} steps={[[T`3\times5\sqrt{2} = 15\sqrt{2}`, w(4, 'three times')]]} />
      <Chime at={done} />
    </TCtx.Provider>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0) => wf(scene, i, p, skip, off);
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ3} color={GRN} a={0.3} stroke={GRN_D} start={w(1, 'square')} />
        <Base rd1={-30} rd2={-30} />
        <Circles g1={pulse(f, w(0, 'inside'), 40)} />
        <Dot p={I1} />
        <Dot p={I2} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={w(0, 'one radius')} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={w(0, 'each leg')} />
        <RA p={T1a} d1={[-1, 0]} d2={[0, -1]} s={22} start={w(0, 'each leg')} />
        <RA p={T1c} d1={[0, 1]} d2={[1, 0]} s={22} start={w(0, 'each leg', 0, 8)} />
        <Lb p={mid(I1, T1a)} text="r" size={48} o2={[34, -10]} start={w(0, 'one radius')} color={GRN_D} />
        <Lb p={mid(I1, T1c)} text="r" size={48} o2={[6, -36]} start={w(0, 'each leg')} color={GRN_D} />
      </Stage>
      <Tx x={1000} y={150} start={w(0, 'the inside')} size={50} box w={860}>The inside circle's center is <span style={{ color: GRN_D }}>one radius</span> from each leg.</Tx>
      <Tx x={1000} y={330} start={w(1, 'far corner')} size={50} box w={860}>→ the far corner of an <span style={{ color: GRN_D }}>r × r square</span> at the right angle</Tx>
      <Tx x={1000} y={510} start={w(2, 'the rest')} size={54} box w={640}>then <span style={{ color: VIO }}>Pythagoras</span></Tx>
      <SignOff start={at(scene, 2, 0.6)} text="Keep exploring!" />
    </TCtx.Provider>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sides': Sides,
  'sol1-radii': Radii,
  'sol1-dist': Dist,
  sol2: Slick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): figure 1 with the legs, both circles, the centers and the dashed "?" line. No squares, no radii, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Center</span>, <span key="b">to</span>, <span key="c" style={{ color: RED }}>Center?</span>]}>
    <TCtx.Provider value={0}>
      <svg viewBox="60 270 880 560" style={{ width: '100%', height: '100%' }}>
        <Base labels={false} lw={9} />
        <Circ c={I1} color={GRN} w={11} />
        <Circ c={I2} color={VIO} w={11} />
        <Gap q={false} />
        <Lb p={mid(A, Cc)} text="15" o1={[-64, 0]} size={80} color={GRN_D} />
        <Lb p={mid(B, Cc)} text="20" o1={[0, 66]} size={80} color={VIO} />
        <Lb p={I2} text="?" o1={[27, -58]} size={70} color={RED} />
      </svg>
    </TCtx.Provider>
  </ThumbFrame>
);
