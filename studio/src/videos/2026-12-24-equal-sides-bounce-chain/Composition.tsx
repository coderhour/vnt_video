import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-equal-sides-bounce-chain';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // first angle family
const OK = C.green;
const VIO = C.violet; // second angle family
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const HELP = '#5b6478';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- the figures (off-scale on purpose, brief.md; y grows downward) ----------
type Pt = [number, number];
type Pts = Record<'A' | 'B' | 'C' | 'D' | 'E', Pt>;
const FM: Pts = { A: [140, 240], B: [526, 700], C: [675, 240], D: [1061, 700], E: [1257, 240] };
const FV: Pts = { A: [140, 260], B: [678, 680], C: [830, 260], D: [1183, 680], E: [1303, 260] };
const YM: Record<string, [number, number]> = { main: [240, 700], variant: [260, 680] };

type View = { s: number; ox: number; oy: number };
const V0: View = { s: 1, ox: 60, oy: 40 }; // intro: big
const V1: View = { s: 0.76, ox: 24, oy: 110 }; // main
const VID: View = { s: 1, ox: 0, oy: 0 };
const VC = createContext<View>(V1);
const sc = (v: View, p: Pt): Pt => [v.ox + v.s * p[0], v.oy + v.s * p[1]];

const Fig: React.FC<{ v: View; children: React.ReactNode }> = ({ v, children }) => (
  <VC.Provider value={v}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
  </VC.Provider>
);

const vis = (f: number, start: number, end: number, op = 1) => op * ease(f, start, 8) * (1 - ease(f, end - 7, 7));
const pls = (f: number, ts?: number[]) => (ts && ts.length ? Math.max(0, ...ts.map((t) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 24))))) : 0);
type Common = { start?: number; end?: number; op?: number; pulses?: number[] };

const Seg: React.FC<Common & { a: Pt; b: Pt; color?: string; w?: number; dash?: string; grow?: number }> = ({ a, b, color = INK, w = 5, dash, grow = 0, start = -100, end = INF, op = 1, pulses }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x1, y1] = sc(v, a);
  let [x2, y2] = sc(v, b);
  if (grow) {
    const g = ease(f, start, grow);
    x2 = x1 + (x2 - x1) * g;
    y2 = y1 + (y2 - y1) * g;
  }
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w + 6 * pls(f, pulses)} strokeLinecap="round" strokeDasharray={dash} opacity={vis(f, start, end, op)} />;
};

const Txt: React.FC<Common & { x: number; y: number; children: React.ReactNode; size?: number; color?: string; italic?: boolean; weight?: number }> = ({
  x, y, children, size = 48, color = INK, italic = false, weight = 900, start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.25 * pls(f, pulses);
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={weight} fontStyle={italic ? 'italic' : 'normal'} fill={color}
      stroke={C.bg} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={vis(f, start, end, op)} transform={`translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`} style={{ fontFamily: 'inherit' }}>
      {children}
    </text>
  );
};

const Dot: React.FC<Common & { p: Pt; color?: string; r?: number }> = ({ p, color = INK, r = 10, start = -100, end = INF, op = 1, pulses }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x, y] = sc(v, p);
  return <circle cx={x} cy={y} r={r + 8 * pls(f, pulses)} fill={color} opacity={vis(f, start, end, op)} />;
};

const PL: React.FC<Common & { p: Pt; label: string; dx: number; dy: number; color?: string; size?: number }> = ({ p, label, dx, dy, color = INK, size = 48, ...c }) => {
  const v = useContext(VC);
  const [x, y] = sc(v, p);
  return (
    <>
      <Dot p={p} color={color} {...c} />
      <Txt x={x + dx} y={y + dy} size={size} color={color} {...c}>{label}</Txt>
    </>
  );
};

const angOf = (v: View, at_: Pt, p: Pt) => {
  const [vx, vy] = sc(v, at_);
  const [px, py] = sc(v, p);
  return Math.atan2(py - vy, px - vx);
};
const wrap = (d: number) => ((d + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
/** Screen point at distance `dist` along the bisector of the angle at `at_` between the rays to a and b. */
const bis = (v: View, at_: Pt, a: Pt, b: Pt, dist: number): Pt => {
  const a1 = angOf(v, at_, a);
  const d = wrap(angOf(v, at_, b) - a1);
  const [vx, vy] = sc(v, at_);
  return [vx + dist * Math.cos(a1 + d / 2), vy + dist * Math.sin(a1 + d / 2)];
};

const Arc: React.FC<Common & { at: Pt; a: Pt; b: Pt; r: number; color: string; fill?: string; w?: number; ticks?: number }> = ({
  at: V, a, b, r, color, fill, w = 5, ticks = 0, start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [vx, vy] = sc(v, V);
  const a1 = angOf(v, V, a);
  const d = wrap(angOf(v, V, b) - a1);
  const pt = (th: number, rr: number) => [vx + rr * Math.cos(th), vy + rr * Math.sin(th)];
  const [x1, y1] = pt(a1, r);
  const [x2, y2] = pt(a1 + d, r);
  const sw = d > 0 ? 1 : 0;
  const arc = `M ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2}`;
  return (
    <g opacity={vis(f, start, end, op)}>
      {fill && <path d={`M ${vx} ${vy} L ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2} Z`} fill={fill} />}
      <path d={arc} fill="none" stroke={color} strokeWidth={w + 4 * pls(f, pulses)} strokeLinecap="round" />
      {Array.from({ length: ticks }, (_, i) => {
        const th = a1 + d * (0.5 + (i - (ticks - 1) / 2) * 0.16);
        const [tx1, ty1] = pt(th, r - 12);
        const [tx2, ty2] = pt(th, r + 12);
        return <line key={i} x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke={color} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Poly: React.FC<Common & { pts: Pt[]; fill: string }> = ({ pts, fill, start = -100, end = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill={fill} opacity={vis(f, start, end, op)} />;
};

/** A bright Z outline that draws itself. */
const ZPath: React.FC<{ pts: Pt[]; color: string; start: number; dur?: number; end?: number }> = ({ pts, color, start, dur = 36, end = INF }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return (
    <polyline points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={0.6 * (1 - ease(f, end - 7, 7))} />
  );
};

/** n tick marks across the middle of segment p-q (equal sides). */
const Ticks: React.FC<Common & { p: Pt; q: Pt; n: number }> = ({ p, q, n, start = -100, end = INF, op = 1, pulses }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x1, y1] = sc(v, p);
  const [x2, y2] = sc(v, q);
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const h = 15 + 6 * pls(f, pulses);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
  return (
    <g opacity={vis(f, start, end, op)}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 13;
        const mx = cx + ux * o, my = cy + uy * o;
        return <line key={i} x1={mx - uy * h} y1={my + ux * h} x2={mx + uy * h} y2={my - ux * h} stroke={pulses && pls(f, pulses) > 0.05 ? RED : INK} strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

type StartMap = { lines?: number; AE?: number; BD?: number; sides?: number; ticks?: number };
/** Lines m and n, the points, the sides AB BC CD DE, and the equal-side ticks. `dim` fades triangle CDE; `dimBCD` fades triangle BCD's part. */
const Base: React.FC<{ P: Pts; kind?: 'main' | 'variant'; t?: StartMap; dim?: number; tickPulse?: Record<string, number[]>; pAE?: number[]; end?: number; showAE?: boolean }> = ({
  P, kind = 'main', t = {}, dim = 1, tickPulse = {}, end = INF, showAE = true,
}) => {
  const [ym, yn] = YM[kind];
  const x0 = 80, x1 = 1330;
  const v = useContext(VC);
  const arrow = (y: number) => {
    const [ax, ay] = sc(v, [x1, y]);
    return <polygon points={`${ax - 8},${ay - 16} ${ax + 26},${ay} ${ax - 8},${ay + 16}`} fill={INK} opacity={ease(useCurrentFrame(), t.lines ?? 0, 8)} />;
  };
  const [mx, my] = sc(v, [x1 + 68, ym - 8]);
  const [nx, ny] = sc(v, [x1 + 68, yn + 8]);
  const s = t.sides ?? 0, tk = t.ticks ?? 0, l = t.lines ?? 0, ae = t.AE ?? 0, bd = t.BD ?? 0;
  const dm = dim;
  return (
    <>
      <Seg a={[x0, ym]} b={[x1, ym]} start={l} end={end} />
      <Seg a={[x0, yn]} b={[x1, yn]} start={l} end={end} />
      {arrow(ym)}
      {arrow(yn)}
      <Txt x={mx} y={my} italic weight={800} start={l} end={end}>m</Txt>
      <Txt x={nx} y={ny} italic weight={800} start={l} end={end}>n</Txt>
      <Seg a={P.A} b={P.B} start={s} grow={14} end={end} />
      <Seg a={P.B} b={P.C} start={s} grow={14} end={end} />
      <Seg a={P.C} b={P.D} start={s} grow={14} op={dm} end={end} />
      <Seg a={P.D} b={P.E} start={s} grow={14} op={dm} end={end} />
      <Ticks p={P.A} q={P.B} n={1} start={tk} end={end} pulses={tickPulse.AB} />
      <Ticks p={P.A} q={P.C} n={1} start={tk} end={end} pulses={tickPulse.AB} />
      <Ticks p={P.B} q={P.C} n={2} start={tk} end={end} pulses={tickPulse.BC} />
      <Ticks p={P.B} q={P.D} n={2} start={tk} end={end} pulses={tickPulse.BC} />
      <Ticks p={P.C} q={P.D} n={3} start={tk} end={end} op={dm} pulses={tickPulse.CD} />
      <Ticks p={P.C} q={P.E} n={3} start={tk} end={end} op={dm} pulses={tickPulse.CD} />
      {showAE && (
        <>
          <PL p={P.A} label="A" dx={-34} dy={-34} start={ae} end={end} />
          <PL p={P.C} label="C" dx={0} dy={-44} start={ae} end={end} />
          <PL p={P.E} label="E" dx={kind === 'variant' ? 0 : 36} dy={kind === 'variant' ? -44 : -34} start={ae} op={dm} end={end} />
          <PL p={P.B} label="B" dx={-38} dy={40} start={bd} end={end} />
          <PL p={P.D} label="D" dx={0} dy={46} start={bd} op={dm} end={end} />
        </>
      )}
    </>
  );
};

type AK = 'A' | 'ACB' | 'ABC' | 'CBD' | 'BCD' | 'BDC' | 'DCE' | 'CDE' | 'CED';
const AN: Record<AK, [keyof Pts, keyof Pts, keyof Pts, number, number]> = {
  A: ['A', 'B', 'C', 78, 135],
  ACB: ['C', 'A', 'B', 62, 118],
  ABC: ['B', 'A', 'C', 62, 130],
  CBD: ['B', 'C', 'D', 62, 118],
  BCD: ['C', 'B', 'D', 62, 118],
  BDC: ['D', 'B', 'C', 62, 118],
  DCE: ['C', 'D', 'E', 62, 118],
  CDE: ['D', 'C', 'E', 62, 118],
  CED: ['E', 'C', 'D', 62, 115],
};
/** An angle of the chain: arc (filled) + value label. text '' = arc only. */
const Ang: React.FC<Common & { P: Pts; k: AK; text?: string; color: string; ticks?: number; big?: number; textStart?: number }> = ({ P, k, text = '', color, ticks = 0, big = 1, textStart, ...c }) => {
  const v = useContext(VC);
  const [at_, a, b, r, ld] = AN[k];
  const [lx, ly] = bis(v, P[at_], P[a], P[b], ld);
  const fill = color === RED ? 'rgba(239,67,67,0.14)' : color === GRN ? 'rgba(12,194,129,0.22)' : color === VIO ? 'rgba(123,97,255,0.2)' : 'rgba(245,159,10,0.22)';
  return (
    <>
      <Arc at={P[at_]} a={P[a]} b={P[b]} r={r} color={color} fill={fill} ticks={ticks} {...c} />
      {text && <Txt x={lx} y={ly} size={50 * big} color={color} italic={text === 'x'} {...c} start={textStart ?? c.start}>{text}</Txt>}
    </>
  );
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string, number];
/** Parts of one row on a baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; end?: number; lastColor?: string }> = ({ x, y, parts, size = 60, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- question card + five value chips (values only: A to E are points in the figure) ----------
const PX = 1130; // right panel
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const Pn: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; m1?: number; m2?: number }> = ({ y = 104, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 36, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Lines <It>m</It> and <It>n</It> are {mk(m1, 'parallel')}. Points <Pn>A</Pn>, <Pn>C</Pn>, <Pn>E</Pn> are on <It>m</It> and points <Pn>B</Pn>, <Pn>D</Pn> are on <It>n</It>. Also {mk(m2, <><Pn>AB</Pn> = <Pn>AC</Pn>, <Pn>BC</Pn> = <Pn>BD</Pn>, <Pn>CD</Pn> = <Pn>CE</Pn></>)}. What is the value of <It>x</It>?
    </div>
  );
};
const VCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 104, width: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 36, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Same lines, same equal sides, but now the angle at <Pn>A</Pn> is <Pn>28°</Pn>. What is <It>x</It>, the angle at <Pn>E</Pn>?
    </div>
  );
};
const CHOICES = ['44', '56', '62', '68', '118'];
const ChoiceRow: React.FC<{ y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; hotAt?: number[] }> = ({ y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const TRI = (P: Pts, k: 1 | 2 | 3): Pt[] => (k === 1 ? [P.A, P.B, P.C] : k === 2 ? [P.B, P.C, P.D] : [P.C, P.D, P.E]);
const TINT = ['rgba(12,194,129,0.18)', 'rgba(123,97,255,0.16)', 'rgba(245,159,10,0.2)'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const n = scene.lines[0].frames;
  const [t1, t2, t3] = [0.32, 0.5, 0.68].map((k) => Math.round(n * k));
  return (
    <Fig v={V0}>
      <Poly pts={TRI(FM, 1)} fill={TINT[0]} start={t1} end={t2 + 30} />
      <Poly pts={TRI(FM, 2)} fill={TINT[1]} start={t2} end={t3 + 30} />
      <Poly pts={TRI(FM, 3)} fill={TINT[2]} start={t3} />
      <Base P={FM} />
      <Txt x={bis(V0, FM.A, FM.B, FM.C, 135)[0]} y={bis(V0, FM.A, FM.B, FM.C, 135)[1]} size={56}>44°</Txt>
      <Ang P={FM} k="CED" color={AMB} pulses={[t3, t3 + 40]} start={t3} />
      <Txt x={bis(V0, FM.E, FM.C, FM.D, 150)[0]} y={bis(V0, FM.E, FM.C, FM.D, 150)[1]} size={80} color={AMB} italic pulses={[t3 + 10, t3 + 50]}>x?</Txt>
    </Fig>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hiAfter = (i: number) => L(i, 0.1);
  return (
    <>
      <Fig v={V1}>
        <Base P={FM} t={{ lines: L(0, 0.3), AE: L(1, 0.35), BD: L(1, 0.7), sides: L(2, 0.05), ticks: L(2, 0.2) }}
          tickPulse={{ AB: [L(2, 0.25)], BC: [L(2, 0.5)], CD: [L(2, 0.75)] }} />
        <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52} start={L(3, 0.3)}>44°</Txt>
        <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={AMB} italic start={L(3, 0.6)} pulses={[L(3, 0.62)]}>x</Txt>
      </Fig>
      <QCard m1={L(1, 0.2)} m2={hiAfter(2)} />
      <ChoiceRow y={420} pulses={[L(4, 0.1), L(4, 0.3), L(4, 0.5), L(4, 0.68), L(4, 0.85)]} />
    </>
  );
};


const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const a1 = L(0, 0.34), a2 = L(0, 0.52), a3 = L(0, 0.74);
  return (
    <>
      <Fig v={V1}>
        <Poly pts={TRI(FM, 1)} fill={TINT[0]} start={a1} end={a2 + 10} />
        <Poly pts={TRI(FM, 2)} fill={TINT[1]} start={a2} end={a3 + 10} />
        <Poly pts={TRI(FM, 3)} fill={TINT[2]} start={a3} end={L(1, 0.4)} />
        <Poly pts={TRI(FM, 3)} fill={TINT[2]} start={L(1, 0.45)} />
        <Base P={FM} tickPulse={{ AB: [L(1, 0.05)], BC: [L(1, 0.15)], CD: [L(1, 0.25)] }} />
        <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52}>44°</Txt>
        <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={AMB} italic pulses={[L(1, 0.5)]}>x</Txt>
        <Ang P={FM} k="CED" color={AMB} start={L(1, 0.45)} />
      </Fig>
      <QCard />
      <ChoiceRow y={420} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={V1}>
      <Base P={FM} />
      <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52}>44°</Txt>
      <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={AMB} italic>x</Txt>
    </Fig>
    <QCard />
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </>
);

const Sol1Start: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Poly pts={TRI(FM, 1)} fill={TINT[0]} start={0} />
        <Base P={FM} dim={0.22} />
        <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52}>44°</Txt>
        <Ang P={FM} k="ACB" color={GRN} ticks={1} start={L(1, 0.35)} pulses={[L(1, 0.4)]} />
        <Ang P={FM} k="ABC" color={GRN} ticks={1} start={L(1, 0.5)} pulses={[L(1, 0.55)]} />
        <Ang P={FM} k="ACB" color={GRN} text="68°" start={L(3, 0.45)} pulses={[L(3, 0.5)]} />
        <Ang P={FM} k="ABC" color={GRN} text="68°" start={L(3, 0.6)} pulses={[L(3, 0.65)]} />
      </Fig>
      <Label x={PX} y={150} start={L(1, 0.3)} size={50}>equal sides, equal angles</Label>
      <EqSplit x={PX} y={290} parts={[[T`180 - 44`, L(2, 0.45)], [T`= 136`, L(2, 0.82)]]} size={72} />
      <EqSplit x={PX} y={430} parts={[[T`136 \div 2`, L(3, 0.1)], [gc(T`= 68`), L(3, 0.4)]]} size={72} />
    </>
  );
};

const ZM: Pt[] = [FM.A, FM.C, FM.B, FM.D];
const ZN: Pt[] = [FM.B, FM.D, FM.C, FM.E];
const Sol1Finish: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = lineEnd(scene, 5);
  return (
    <>
      <Fig v={V1}>
        <Poly pts={TRI(FM, 1)} fill={TINT[0]} op={0.5} />
        <Poly pts={TRI(FM, 2)} fill={TINT[1]} start={L(0, 0.6)} op={0.6} />
        <Poly pts={TRI(FM, 3)} fill={TINT[2]} start={L(3, 0.5)} op={0.6} />
        <Base P={FM} tickPulse={{ BC: [L(1, 0.3), L(1, 0.6)] }} />
        <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52} op={0.5}>44°</Txt>
        <Ang P={FM} k="ACB" color={GRN} text="68°" />
        <ZPath pts={ZM} color={GRN} start={L(0, 0.15)} end={L(1, 0.4)} />
        <Ang P={FM} k="CBD" color={GRN} text="68°" start={L(0, 0.72)} pulses={[L(0, 0.75)]} />
        <Ang P={FM} k="BDC" color={VIO} text="56°" start={L(2, 0.7)} pulses={[L(2, 0.74)]} />
        <ZPath pts={ZN} color={VIO} start={L(3, 0.1)} end={L(4, 0.2)} />
        <Ang P={FM} k="DCE" color={VIO} text="56°" start={L(3, 0.62)} pulses={[L(3, 0.66)]} />
        <Ang P={FM} k="CED" color={AMB} start={L(4, 0.45)} pulses={[L(4, 0.5)]} />
        <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={AMB} italic end={fin}>x</Txt>
        <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={OK} start={fin}>62°</Txt>
      </Fig>
      <Label x={PX} y={130} start={L(0, 0.3)} size={50} color={GRN}>a Z passes the angle on</Label>
      <EqSplit x={PX} y={225} parts={[[T`180 - 68`, L(2, 0.1)], [T`= 112`, L(2, 0.3)]]} size={64} />
      <EqSplit x={PX} y={325} parts={[[T`112 \div 2`, L(2, 0.42)], [vc(T`= 56`), L(2, 0.66)]]} size={64} />
      <EqSplit x={PX} y={425} parts={[[T`180 - 56`, L(4, 0.1)], [T`= 124`, L(4, 0.32)]]} size={64} />
      <EqSplit x={PX} y={525} parts={[[T`x = 124 \div 2`, L(4, 0.58)]]} size={64} />
      <Badge x={1775} y={400} value="62°" start={fin} />
      <Confetti x={1775} y={400} start={fin} seed={4} />
      <ChoiceRow y={740} greenAt={fin} start={L(4, 0.8)} />
      <Chime start={fin} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = VID;
  const ap: Pt = [520, 190], bl: Pt = [220, 640], br: Pt = [820, 640];
  const gone = L(4, 0);
  const tg = L(3, 0.6);
  const rows: [string, string, number, number][] = [
    [T`44 \div 2 = 22,`, T`90 - 22 = 68`, 4, 0.1],
    [T`68 \div 2 = 34,`, T`90 - 34 = 56`, 5, 0.05],
    [T`56 \div 2 = 28,`, T`90 - 28 = 62`, 5, 0.5],
  ];
  return (
    <>
      <Fig v={VID}>
        <g opacity={1 - ease(useCurrentFrame(), gone - 6, 8)}>
          <Poly pts={[ap, bl, br]} fill="rgba(51,51,51,0.04)" />
          <Seg a={ap} b={bl} w={6} /><Seg a={ap} b={br} w={6} /><Seg a={bl} b={br} w={6} />
          <Ticks p={ap} q={bl} n={1} /><Ticks p={ap} q={br} n={1} />
          <Arc at={ap} a={bl} b={br} r={64} color={VIO} fill="rgba(123,97,255,0.2)" start={L(0, 0.55)} pulses={[L(0, 0.6)]} />
          <Txt x={bis(v, ap, bl, br, 150)[0]} y={bis(v, ap, bl, br, 150)[1]} size={52} color={VIO} start={L(0, 0.62)}>tip</Txt>
          <Arc at={bl} a={ap} b={br} r={64} color={GRN} fill="rgba(12,194,129,0.2)" start={L(1, 0.25)} pulses={[L(1, 0.3)]} />
          <Arc at={br} a={ap} b={bl} r={64} color={GRN} fill="rgba(12,194,129,0.2)" start={L(1, 0.4)} pulses={[L(1, 0.45)]} />
          <Txt x={bis(v, bl, ap, br, 175)[0]} y={bis(v, bl, ap, br, 175)[1]} size={50} color={GRN} start={L(1, 0.3)}>base</Txt>
          <Txt x={bis(v, br, ap, bl, 175)[0]} y={bis(v, br, ap, bl, 175)[1]} size={50} color={GRN} start={L(1, 0.45)}>base</Txt>
        </g>
        <g opacity={ease(useCurrentFrame(), gone, 10)}>
          <Fig v={V1}>
            <Base P={FM} />
            <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52}>44°</Txt>
            <Ang P={FM} k="ACB" color={GRN} text="68°" start={L(4, 0.55)} pulses={[L(4, 0.58)]} />
            <Ang P={FM} k="BDC" color={VIO} text="56°" start={L(5, 0.2)} pulses={[L(5, 0.22)]} />
            <Txt x={bis(V1, FM.E, FM.C, FM.D, 118)[0]} y={bis(V1, FM.E, FM.C, FM.D, 118)[1]} size={56} color={OK} start={L(5, 0.78)}>62°</Txt>
          </Fig>
        </g>
      </Fig>
      <EqSplit x={PX} y={120} end={gone} parts={[[vc(T`\text{tip}`) + T` + ` + gc(T`\text{base}`) + T` + ` + gc(T`\text{base}`) + T` = 180`, L(1, 0.5)]]} size={56} />
      <EqSplit x={PX} y={230} end={gone} parts={[[T`\dfrac{1}{2}\,` + vc(T`\text{tip}`) + T` + ` + gc(T`\text{base}`) + T` = 90`, L(2, 0.25)]]} size={56} />
      <EqSplit x={PX} y={370} end={gone} parts={[[gc(T`\text{base}`) + T` = 90 - \dfrac{1}{2}\,` + vc(T`\text{tip}`), L(3, 0.2)]]} size={56} />
      <Label x={PX} y={540} start={tg} end={gone} size={50} color={GRN}>base = the next tip</Label>
      {rows.map(([a, b, i, t], k) => (
        <EqSplit key={k} x={PX} y={150 + k * 120} parts={[[a, L(i, t)], [b, L(i, t + 0.3)]]} size={54} lastColor={k === 2 ? OK : undefined} />
      ))}
      <Chip x={PX} y={560} start={L(6, 0.05)} color={VIO} size={52}>Same step again and again</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: [string, string, number][] = [
    ['44', 'copies the tip at A', 0],
    ['68', 'stops at angle ACB', 1],
    ['56', 'stops at angle BDC', 2],
  ];
  const ex = (d: number): Pt => [FM.E[0] + d, FM.E[1]];
  return (
    <>
      <Fig v={V1}>
        <Base P={FM} />
        <Poly pts={TRI(FM, 3)} fill={TINT[2]} start={L(0, 0.55)} end={L(2, 0)} op={0.8} />
        <Txt x={bis(V1, FM.A, FM.B, FM.C, 135)[0]} y={bis(V1, FM.A, FM.B, FM.C, 135)[1]} size={52} color={RED} start={L(0, 0.1)}>44°</Txt>
        <Arc at={FM.A} a={FM.B} b={FM.C} r={78} color={RED} fill="rgba(239,67,67,0.14)" start={L(0, 0.1)} end={L(1, 0)} pulses={[L(0, 0.12)]} />
        <Ang P={FM} k="CED" color={OK} text="x" start={L(0, 0.55)} end={L(3, 0)} />
        <Ang P={FM} k="ACB" color={RED} text="68°" start={L(1, 0.2)} end={L(2, 0)} pulses={[L(1, 0.22)]} />
        <Ang P={FM} k="BDC" color={RED} text="56°" start={L(2, 0.2)} end={L(3, 0)} pulses={[L(2, 0.22)]} />
        <Arc at={FM.E} a={ex(100)} b={FM.D} r={62} color={RED} fill="rgba(239,67,67,0.14)" start={L(3, 0.3)} pulses={[L(3, 0.32)]} />
        <Txt x={sc(V1, FM.E)[0] + 68} y={sc(V1, FM.E)[1] + 92} size={52} color={RED} start={L(3, 0.45)}>118°</Txt>
        <Ang P={FM} k="CED" color={OK} text="x" start={L(4, 0.1)} />
      </Fig>
      {cards.map(([v, t, i], k) => (
        <div key={k}>
          <Chip x={PX} y={110 + k * 120} start={L(i, 0.08)} color={RED} size={52}>{v}</Chip>
          <Label x={PX + 190} y={118 + k * 120} start={L(i, 0.12)} size={46}>{t}</Label>
        </div>
      ))}
      <Chip x={PX} y={470} start={L(3, 0.1)} color={RED} size={52}>118</Chip>
      <EqSplit x={PX + 190} y={462} parts={[[T`180 - 62 = 118`, L(3, 0.2)]]} size={56} />
      <Label x={PX} y={600} start={L(4, 0.3)} size={46} color={OK}>x is inside the last triangle</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Base P={FV} kind="variant" />
        <Txt x={bis(V1, FV.A, FV.B, FV.C, 135)[0]} y={bis(V1, FV.A, FV.B, FV.C, 135)[1]} size={52} start={L(0, 0.75)} pulses={[L(0, 0.78)]}>28°</Txt>
        <Txt x={bis(V1, FV.E, FV.C, FV.D, 118)[0]} y={bis(V1, FV.E, FV.C, FV.D, 118)[1]} size={56} color={AMB} italic start={L(1, 0.1)} pulses={[L(1, 0.12)]}>x</Txt>
      </Fig>
      <Chip x={PX} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Eq x={PX} y={260} start={L(0, 0.7)} tex={T`\text{angle at } A = 28^\circ`} size={60} />
      <Eq x={PX} y={400} start={L(1, 0.1)} tex={T`x = \;?`} size={72} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={V1}>
      <Base P={FV} kind="variant" />
      <Txt x={bis(V1, FV.A, FV.B, FV.C, 135)[0]} y={bis(V1, FV.A, FV.B, FV.C, 135)[1]} size={52}>28°</Txt>
      <Txt x={bis(V1, FV.E, FV.C, FV.D, 118)[0]} y={bis(V1, FV.E, FV.C, FV.D, 118)[1]} size={56} color={AMB} italic>x</Txt>
    </Fig>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1480} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = lineEnd(scene, 3);
  const xp = bis(V1, FV.E, FV.C, FV.D, 118);
  return (
    <>
      <Fig v={V1}>
        <Base P={FV} kind="variant" />
        <Txt x={bis(V1, FV.A, FV.B, FV.C, 135)[0]} y={bis(V1, FV.A, FV.B, FV.C, 135)[1]} size={52}>28°</Txt>
        <Ang P={FV} k="ACB" color={GRN} text="76°" start={L(0, 0.6)} pulses={[L(0, 0.62)]} />
        <Ang P={FV} k="BDC" color={VIO} text="52°" start={L(1, 0.6)} pulses={[L(1, 0.62)]} />
        <Ang P={FV} k="CED" color={AMB} start={L(2, 0.5)} />
        <Txt x={xp[0]} y={xp[1]} size={56} color={AMB} italic end={fin}>x</Txt>
        <Txt x={xp[0]} y={xp[1]} size={56} color={OK} start={fin}>64°</Txt>
      </Fig>
      <EqSplit x={PX} y={150} parts={[[T`28 \div 2 = 14,`, L(0, 0.1)], [T`90 - 14 = 76`, L(0, 0.5)]]} size={54} />
      <EqSplit x={PX} y={270} parts={[[T`76 \div 2 = 38,`, L(1, 0.1)], [T`90 - 38 = 52`, L(1, 0.5)]]} size={54} />
      <EqSplit x={PX} y={390} parts={[[T`52 \div 2 = 26,`, L(2, 0.1)], [T`x = 90 - 26`, L(2, 0.5)]]} size={54} />
      <Badge x={1730} y={620} value="64°" start={fin} />
      <Confetti x={1730} y={620} start={fin} seed={7} />
      <Chime start={fin} />
    </>
  );
};

const NUM = (k: number, P: Pts) => {
  const t = TRI(P, k as 1 | 2 | 3);
  return [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3] as Pt;
};
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const x0 = 1130, k = 17.5, X = (d: number) => x0 + (d - 40) * k;
  const dots: [number, number, string][] = [[44, 0.0, RED], [68, 0.12, GRN], [56, 0.26, VIO], [62, 0.4, AMB]];
  return (
    <>
      <Fig v={V1}>
        <Base P={FM} end={L(2, 0) + 400} />
        {[1, 2, 3].map((n) => (
          <Poly key={n} pts={TRI(FM, n as 1 | 2 | 3)} fill={TINT[n - 1]} start={L(1, 0.15 * n)} end={L(2, 0)} />
        ))}
        <Ang P={FM} k="ACB" color={GRN} ticks={1} start={L(0, 0.25)} end={L(2, 0)} />
        <Ang P={FM} k="ABC" color={GRN} ticks={1} start={L(0, 0.25)} end={L(2, 0)} />
        <Ang P={FM} k="BCD" color={VIO} ticks={2} start={L(0, 0.4)} end={L(2, 0)} />
        <Ang P={FM} k="BDC" color={VIO} ticks={2} start={L(0, 0.4)} end={L(2, 0)} />
        <Ang P={FM} k="CDE" color={AMB} ticks={3} start={L(0, 0.55)} end={L(2, 0)} />
        <Ang P={FM} k="CED" color={AMB} ticks={3} start={L(0, 0.55)} end={L(2, 0)} />
        <ZPath pts={ZM} color={GRN} start={L(0, 0.7)} end={L(1, 0.1)} />
        {[1, 2, 3].map((n) => {
          const [cx, cy] = sc(V1, NUM(n, FM));
          return <Txt key={n} x={cx} y={cy + 20} size={72} color={VIO} start={L(1, 0.15 * n)} end={L(2, 0)}>{String(n)}</Txt>;
        })}
      </Fig>
      <Label x={PX} y={150} start={L(0, 0.15)} end={L(1, 0)} size={50} color={GRN}>equal sides = equal base angles</Label>
      <Label x={PX} y={250} start={L(0, 0.7)} end={L(1, 0)} size={50} color={VIO}>a Z passes the angle on</Label>
      <Label x={PX} y={150} start={L(1, 0.1)} end={L(2, 0)} size={50}>count the triangles: 1, 2, 3</Label>
      {/* the chain runs on: the angles close in on 60 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <RecapLine L={L} X={X} dots={dots} />
      </svg>
      <SignOff start={at(scene, 3, 0.1)} text="See you next time!" />
    </>
  );
};
const RecapLine: React.FC<{ L: (i: number, t?: number) => number; X: (d: number) => number; dots: [number, number, string][] }> = ({ L, X, dots }) => {
  const f = useCurrentFrame();
  const y = 400;
  if (f < L(2, 0)) return null;
  const p = ease(f, L(2, 0), 10);
  const t60 = L(2, 0.75);
  return (
    <g opacity={p}>
      <line x1={X(40)} y1={y} x2={X(80)} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {dots.map(([d, t, c]) => f >= L(2, t) && (
        <g key={d}>
          <circle cx={X(d)} cy={y} r={14 + 10 * pls(f, [L(2, t)])} fill={c} />
          <text x={X(d)} y={y + 62} textAnchor="middle" fontSize={50} fontWeight={900} fill={c} stroke={C.bg} strokeWidth={8} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>{d}</text>
        </g>
      ))}
      {f >= t60 && (
        <g opacity={ease(f, t60, 12)}>
          <line x1={X(60)} y1={y - 90} x2={X(60)} y2={y + 28} stroke={GRN} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
          <text x={X(60)} y={y - 120} textAnchor="middle" fontSize={56} fontWeight={900} fill={GRN} stroke={C.bg} strokeWidth={8} paintOrder="stroke" style={{ fontFamily: 'inherit' }}>60</text>
        </g>
      )}
    </g>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': Sol1Start,
  'sol1-finish': Sol1Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale chain, 44° at A, a big x at E. No answer, no choices.
const VTH: View = { s: 0.5, ox: -25, oy: 60 };
export const Thumb: React.FC = () => {
  const x = bis(VTH, FM.E, FM.C, FM.D, 80);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where', 'does it', <span key="u" style={{ color: RED }}>end?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig v={VTH}>
          <Poly pts={TRI(FM, 1)} fill="rgba(12,194,129,0.22)" />
          <Poly pts={TRI(FM, 2)} fill="rgba(123,97,255,0.2)" />
          <Poly pts={TRI(FM, 3)} fill="rgba(245,159,10,0.26)" />
          <Seg a={[80, 240]} b={[1330, 240]} w={8} />
          <Seg a={[80, 700]} b={[1330, 700]} w={8} />
          <Seg a={FM.A} b={FM.B} w={8} /><Seg a={FM.B} b={FM.C} w={8} /><Seg a={FM.C} b={FM.D} w={8} /><Seg a={FM.D} b={FM.E} w={8} />
          <Ticks p={FM.A} q={FM.B} n={1} /><Ticks p={FM.A} q={FM.C} n={1} /><Ticks p={FM.B} q={FM.C} n={2} /><Ticks p={FM.B} q={FM.D} n={2} /><Ticks p={FM.C} q={FM.D} n={3} /><Ticks p={FM.C} q={FM.E} n={3} />
          {(Object.keys(FM) as (keyof Pts)[]).map((k) => <Dot key={k} p={FM[k]} r={12} />)}
          <Txt x={bis(VTH, FM.A, FM.B, FM.C, 100)[0]} y={bis(VTH, FM.A, FM.B, FM.C, 100)[1]} size={52}>44°</Txt>
          <Txt x={x[0]} y={x[1]} size={100} color={AMB} italic>x</Txt>
        </Fig>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
