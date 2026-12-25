import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ana-walks-east-again';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // right turn at A
const OK = C.green;
const VIO = C.violet; // left turn at B
const AMB = C.amber; // x
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const HELP = '#5b6478';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;

// ---------- the figures (off scale, brief.md) ----------
type Pt = [number, number];
type Fg = { s: Pt; A: Pt; B: Pt; C: Pt; O: Pt };
const MAIN: Fg = { s: [180, 220], A: [300, 220], B: [362, 452], C: [570, 700], O: [900, 700] };
const VAR: Fg = { s: [180, 220], A: [300, 220], B: [611, 438], C: [733, 700], O: [1000, 700] };
const E: Pt = [429, 700];
const deg = (p: Pt, q: Pt) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
const go = (p: Pt, d: number, r: number): Pt => [p[0] + r * Math.cos((d * Math.PI) / 180), p[1] + r * Math.sin((d * Math.PI) / 180)];
const dAB = (g: Fg) => deg(g.A, g.B);
const dBC = (g: Fg) => deg(g.B, g.C);
const cum = (g: Fg) => {
  const p = [g.s, g.A, g.B, g.C, g.O];
  const c = [0];
  for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  return c;
};
const ptAt = (g: Fg, d: number): Pt => {
  const p = [g.s, g.A, g.B, g.C, g.O];
  const c = cum(g);
  for (let i = 1; i < p.length; i++) {
    if (d <= c[i]) {
      const k = (d - c[i - 1]) / (c[i] - c[i - 1]);
      return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
    }
  }
  return g.O;
};
const subPts = (g: Fg, a: number, b: number): Pt[] => {
  const p = [g.s, g.A, g.B, g.C, g.O];
  const c = cum(g);
  const out: Pt[] = [ptAt(g, a)];
  for (let i = 1; i < p.length - 1; i++) if (c[i] > a && c[i] < b) out.push(p[i]);
  out.push(ptAt(g, b));
  return out;
};

type View = { s: number; ox: number; oy: number };
const V1: View = { s: 1, ox: 0, oy: 0 };
const V0: View = { s: 1.15, ox: -60, oy: -85 }; // intro: big
const VQ: View = { s: 0.82, ox: 0, oy: 40 }; // question
const VP: View = { s: 0.72, ox: -55, oy: 267 }; // pause cards
const VT: View = { s: 0.62, ox: 30, oy: 250 }; // traps
const VC = createContext<View>(V1);
const sc = (v: View, p: Pt): Pt => [v.ox + v.s * p[0], v.oy + v.s * p[1]];
const rs = (v: View) => Math.max(0.65, v.s);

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

/** A labelled point: dot + label at a screen offset. */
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

/** Arc at `at` from direction a1 to a2 (degrees clockwise from east, screen), radius r (px at full size), optional label. */
const TArc: React.FC<Common & { at: Pt; a1: number; a2: number; r: number; color: string; fill?: string; w?: number; label?: string; la?: number; ld?: number; size?: number; draw?: number }> = ({
  at: V, a1, a2, r, color, fill, w = 5, label, la, ld, size = 48, draw = 14, start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const k = rs(v);
  const [vx, vy] = sc(v, V);
  const R = r * k;
  const pt = (a: number, rr: number): Pt => [vx + rr * Math.cos((a * Math.PI) / 180), vy + rr * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = pt(a1, R);
  const [x2, y2] = pt(a2, R);
  const sw = a2 > a1 ? 1 : 0;
  const o = vis(f, start, end, op);
  const p = ease(f, start, draw);
  const [lx, ly] = pt(la ?? (a1 + a2) / 2, Math.max((ld ?? r + 45) * k, R + (label && label.length > 3 ? 65 : 50))); // text size is fixed, so keep a fixed gap to the arc
  return (
    <>
      <g opacity={o}>
        {fill && <path d={`M ${vx} ${vy} L ${x1} ${y1} A ${R} ${R} 0 0 ${sw} ${x2} ${y2} Z`} fill={fill} opacity={p} />}
        <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 ${sw} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w + 4 * pls(f, pulses)} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </g>
      {label && <Txt x={lx} y={ly} size={size} color={color} italic={label.startsWith('x')} start={start + 6} end={end} op={op} pulses={pulses}>{label}</Txt>}
    </>
  );
};

const Poly: React.FC<Common & { pts: Pt[]; fill: string }> = ({ pts, fill, start = -100, end = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return <polygon points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill={fill} opacity={vis(f, start, end, op)} />;
};

/** Lines m and n (arrowheads right, italic labels). */
const Lines: React.FC<{ x0?: number; x1?: number; pArrows?: number[]; bare?: boolean }> = ({ x0 = 160, x1 = 1240, pArrows, bare }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  const arrow = (y: number) => {
    const [ax, ay] = sc(v, [x1 - 60, y]);
    const sz = 16 + 10 * pls(f, pArrows);
    return <polygon points={`${ax},${ay - sz} ${ax + 2 * sz},${ay} ${ax},${ay + sz}`} fill={INK} />;
  };
  const [mx, my] = sc(v, [x1, 220]);
  const [nx, ny] = sc(v, [x1, 700]);
  return (
    <>
      <Seg a={[x0, 220]} b={[x1, 220]} />
      <Seg a={[x0, 700]} b={[x1, 700]} />
      {arrow(220)}
      {arrow(700)}
      {!bare && <Txt x={mx + 45} y={my + 8} italic weight={800}>m</Txt>}
      {!bare && <Txt x={nx + 45} y={ny + 8} italic weight={800}>n</Txt>}
    </>
  );
};

type PathP = { g: Fg; start?: number; p1?: number[]; p2?: number[]; p3?: number[]; w?: number };
/** The thick path: along m to A, A to B, B to C, then n. Each piece can pulse. */
const PathLines: React.FC<PathP> = ({ g, start = -100, p1, p2, p3, w = 9 }) => (
  <>
    <Seg a={g.s} b={g.A} color={BLUE} w={w} start={start} pulses={p1} />
    <Seg a={g.A} b={g.B} color={BLUE} w={w} start={start} pulses={p2} />
    <Seg a={g.B} b={g.C} color={BLUE} w={w} start={start} pulses={p2 && p3 ? p3 : undefined} />
    <Seg a={g.C} b={g.O} color={BLUE} w={w} start={start} />
  </>
);

const STUB = 80;
/** Dashed "straight on" stubs past B and past C. */
const Stubs: React.FC<{ g: Fg; startB?: number; startC?: number; end?: number; pulses?: number[]; len?: number }> = ({ g, startB = -100, startC = -100, end = INF, pulses, len = STUB }) => (
  <>
    <Seg a={g.B} b={go(g.B, dAB(g), len)} color={HELP} w={4} dash="12 9" start={startB} end={end} grow={14} pulses={pulses} />
    <Seg a={g.C} b={go(g.C, dBC(g), len)} color={HELP} w={4} dash="12 9" start={startC} end={end} grow={14} pulses={pulses} />
  </>
);

type Arcs = { a?: number; b?: number; c?: number; la?: string; lb?: string; lc?: string; pA?: number[]; pB?: number[]; pC?: number[]; endAll?: number };
/** The three turn arcs of a figure, each starting on its own frame (-1 = hidden). */
const TurnArcs: React.FC<Arcs & { g: Fg; main: boolean }> = ({ g, main, a = -1, b = -1, c = -1, la = '70°', lb = '40°', lc = 'x°', pA, pB, pC, endAll = INF }) => {
  const small = useContext(VC).s < 0.9;
  return (
  <>
    {a >= 0 && <TArc at={g.A} a1={0} a2={dAB(g)} r={80} color={GRN} fill="rgba(12,194,129,0.16)" label={la} ld={small && !main ? 195 : 135} start={a} end={endAll} pulses={pA} />}
    {b >= 0 && <TArc at={g.B} a1={dAB(g)} a2={dBC(g)} r={85} color={VIO} fill="rgba(123,97,255,0.18)" label={lb} la={main ? (small ? 12 : 30) : 15} ld={main ? 150 : 140} start={b} end={endAll} pulses={pB} />}
    {c >= 0 && <TArc at={g.C} a1={dBC(g)} a2={0} r={100} color={AMB} fill="rgba(245,159,10,0.18)" label={lc} ld={150} start={c} end={endAll} pulses={pC} />}
  </>
  );
};

const Points: React.FC<{ g: Fg; a?: number; b?: number; c?: number; cUp?: boolean }> = ({ g, a = -1, b = -1, c = -1, cUp = false }) => (
  <>
    {a >= 0 && <PL p={g.A} label="A" dx={-34} dy={-34} start={a} />}
    {b >= 0 && <PL p={g.B} label="B" dx={-44} dy={8} start={b} />}
    {c >= 0 && <PL p={g.C} label="C" dx={cUp ? 24 : -44} dy={cUp ? -44 : 40} start={c} />}
  </>
);

/** Ana: a dot walking the path between two distances, leaving a trail. */
const Walker: React.FC<{ g: Fg; from: number; to: number; start: number; end: number; hideAt?: number; name?: boolean; nameUntil?: number; trail?: boolean }> = ({ g, from, to, start, end, hideAt = INF, name = true, nameUntil = INF, trail = true }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start - 8) return null;
  const d = from + (to - from) * ease(f, start, Math.max(1, end - start));
  const [x, y] = sc(v, ptAt(g, d));
  const o = ease(f, start - 8, 8);
  const od = o * (1 - ease(f, hideAt - 7, 7));
  return (
    <g>
      {trail && d > from + 1 && <polyline points={subPts(g, from, d).map((p) => sc(v, p).join(',')).join(' ')} fill="none" stroke={BLUE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={o} />}
      {f < hideAt && (
        <g opacity={od}>
          <circle cx={x} cy={y} r={17} fill={RED} stroke="#fff" strokeWidth={4} />
          {name && d < nameUntil && <Txt x={x - 10} y={y + 50} size={44} color={RED}>Ana</Txt>}
        </g>
      )}
    </g>
  );
};

/** A glowing east arrow of length len starting at p. */
const East: React.FC<{ p: Pt; start: number; end?: number; pulses?: number[]; len?: number }> = ({ p, start, end = INF, pulses, len = 110 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [x, y] = sc(v, p);
  const [x2] = sc(v, [p[0] + len, p[1]]);
  const o = vis(f, start, end);
  const k = pls(f, pulses);
  return (
    <g opacity={o}>
      <line x1={x} y1={y} x2={x2} y2={y} stroke={GRN} strokeWidth={20 + 10 * k} strokeLinecap="round" opacity={0.35} />
      <line x1={x} y1={y} x2={x2} y2={y} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${x2 - 6},${y - 26} ${x2 + 36},${y} ${x2 - 6},${y + 26}`} fill={GRN} />
    </g>
  );
};

// ---------- the compass dial ----------
type DArc = { a1: number; a2: number; r: number; color: string; start: number; label?: string; la?: number; ld?: number; pulse?: number[] };
const Dial: React.FC<{ cx: number; cy: number; r: number; keys: { t: number; a: number; color?: string }[]; arcs?: DArc[]; start?: number; end?: number }> = ({ cx, cy, r, keys, arcs = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let cur = keys[0].a;
  let col = keys[0].color ?? INK;
  for (let i = 1; i < keys.length; i++) {
    cur = cur + (keys[i].a - cur) * ease(f, keys[i].t, 18);
    if (f >= keys[i].t) col = keys[i].color ?? col;
  }
  const pt = (a: number, rr: number): Pt => [cx + rr * Math.cos((a * Math.PI) / 180), cy + rr * Math.sin((a * Math.PI) / 180)];
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={C.line} strokeWidth={8} />
      <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke={HELP} strokeWidth={4} strokeDasharray="10 8" />
      <Txt x={cx + r + 62} y={cy - 34} size={44} color={HELP} weight={800}>east</Txt>
      {arcs.map((a, i) => {
        if (f < a.start) return null;
        const p = ease(f, a.start, 14);
        const [x1, y1] = pt(a.a1, a.r);
        const [x2, y2] = pt(a.a2, a.r);
        const sw = a.a2 > a.a1 ? 1 : 0;
        const [lx, ly] = pt(a.la ?? (a.a1 + a.a2) / 2, a.ld ?? r + 50);
        const k = pls(f, a.pulse);
        return (
          <g key={i}>
            <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${a.r} ${a.r} 0 0 ${sw} ${x2} ${y2} Z`} fill={a.color} opacity={0.16 * p} />
            <path d={`M ${x1} ${y1} A ${a.r} ${a.r} 0 0 ${sw} ${x2} ${y2}`} fill="none" stroke={a.color} strokeWidth={6 + 4 * k} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            {a.label && <Txt x={lx} y={ly} size={48} color={a.color} italic={a.label.startsWith('x')} start={a.start + 8} pulses={a.pulse}>{a.label}</Txt>}
          </g>
        );
      })}
      <g transform={`translate(${cx} ${cy}) rotate(${cur})`}>
        <line x1={0} y1={0} x2={r - 22} y2={0} stroke={col} strokeWidth={12} strokeLinecap="round" />
        <polygon points={`${r - 4},0 ${r - 40},-18 ${r - 40},18`} fill={col} />
      </g>
      <circle cx={cx} cy={cy} r={12} fill={col} />
    </g>
  );
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question cards + the five value chips (no A-E: the figure's points are letters) ----------
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const Pn: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const Q = (
  <>
    Lines <It>m</It> and <It>n</It> are parallel. Ana walks east along <It>m</It>. At <Pn>A</Pn> she turns <Pn>70°</Pn> to her right and walks to <Pn>B</Pn>. At <Pn>B</Pn> she turns <Pn>40°</Pn> to her left and walks to <Pn>C</Pn> on <It>n</It>. At <Pn>C</Pn> she turns <It>x</It>° to her left, so she walks east along <It>n</It>. What is the value of <It>x</It>?
  </>
);
const VQT = (
  <>
    Ana walks east along <It>m</It>. At <Pn>A</Pn> she turns <Pn>50°</Pn> to her right and walks to <Pn>B</Pn>. At <Pn>B</Pn> she turns <Pn>30°</Pn> to her right and walks to <Pn>C</Pn> on <It>n</It>. At <Pn>C</Pn> she turns <It>x</It>° to her left, so she walks east along <It>n</It>. What is <It>x</It>?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x, y, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES = ['30', '40', '70', '110', '150'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF, gap = 8 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 17px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const F = scene.lines[0].frames;
  const g = MAIN;
  const c = cum(g);
  const t0 = Math.round(F * 0.08);
  const t1 = Math.round(F * 0.92);
  const T = (d: number) => t0 + ((d - 40) / (c[4] - 40)) * (t1 - t0); // linear: frame she reaches distance d
  const fA = Math.round(T(c[1])), fB = Math.round(T(c[2])), fC = Math.round(T(c[3]));
  return (
    <>
      <Fig v={V0}>
        <Lines />
        <Walker g={g} from={40} to={c[4]} start={t0} end={t1} name nameUntil={c[1] + 20} />
        <Stubs g={g} startB={fB} startC={fC} />
        <TurnArcs g={g} main a={fA} b={fB} c={fC} lc="x°?" />
        <Points g={g} a={fA} b={fB} c={fC} />
      </Fig>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const c = cum(g);
  const L = (i: number, t = 0) => at(scene, i, t);
  const chipsOn = L(1);
  return (
    <>
      <Fig v={VQ}>
        <Lines x1={1240} />
        {/* L2: Ana walks east along m */}
        <Walker g={g} from={0} to={c[1]} start={L(1, 0.45)} end={L(1, 0.95)} hideAt={L(2, 0.55)} />
        <Walker g={g} from={c[1]} to={c[2]} start={L(2, 0.55)} end={L(2, 0.95)} hideAt={L(3, 0.55)} name={false} />
        <Walker g={g} from={c[2]} to={c[3]} start={L(3, 0.55)} end={L(3, 0.95)} hideAt={L(4, 0.6)} name={false} />
        <Walker g={g} from={c[3]} to={c[4]} start={L(4, 0.6)} end={L(4, 0.97)} name={false} />
        <Stubs g={g} startB={L(3, 0.1)} startC={L(4, 0.1)} />
        <TurnArcs g={g} main a={L(2, 0.2)} b={L(3, 0.2)} c={L(4, 0.25)} />
        <Points g={g} a={L(2, 0.1)} b={L(3, 0.1)} c={L(4, 0.1)} />
      </Fig>
      <QCard x={1260} y={110} w={620} sz={40}>{Q}</QCard>
      <ChoiceRow x={1260} y={720} start={chipsOn} pulses={[L(5, 0.32), L(5, 0.44), L(5, 0.58), L(5, 0.7), L(5, 0.84)]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Lines pArrows={[L(2, 0.2)]} />
        <PathLines g={g} />
        <Stubs g={g} startB={L(0, 0.05)} startC={L(0, 0.15)} pulses={[L(0, 0.35), L(0, 0.6)]} />
        <TurnArcs g={g} main a={L(1, 0.2)} b={L(1, 0.45)} c={L(1, 0.7)} />
        <Points g={g} a={0} b={0} c={0} />
        <East p={[150, 220]} len={50} start={L(2, 0.05)} pulses={[L(2, 0.15), L(2, 0.5)]} />
        <East p={[780, 700]} len={85} start={L(2, 0.2)} pulses={[L(2, 0.5), L(2, 0.8)]} />
        <Txt x={205} y={272} size={48} color={GRN} start={L(2, 0.05)}>east</Txt>
        <Txt x={830} y={650} size={48} color={GRN} start={L(2, 0.2)}>east</Txt>
      </Fig>
    </>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; g: Fg; text: React.ReactNode; lbl: [string, string, string] }> = ({ scene, g, text, lbl }) => (
  <>
    <Fig v={VP}>
      <Lines x1={1080} />
      <PathLines g={g} />
      <Stubs g={g} />
      <TurnArcs g={g} main={g === MAIN} a={0} b={0} c={0} la={lbl[0]} lb={lbl[1]} lc={lbl[2]} />
      <Points g={g} a={0} b={0} c={0} />
    </Fig>
    <QCard x={60} y={110} w={1800} sz={44}>{text}</QCard>
    {g === MAIN && <ChoiceRow x={804} y={560} start={0} />}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} g={MAIN} text={Q} lbl={['70°', '40°', 'x°']} />;

// ---------- solution 1: follow the turns (compass dial) ----------
const DX = 1540, DY = 290, DR = 130;
const Sol1: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = Math.min(L(7, 0.75), scene.frames - 8);
  const swing = L(2, 0.3), back = L(3, 0.4), east = L(4, 0.5);
  return (
    <>
      <Fig v={V1}>
        <Lines />
        <PathLines g={g} p1={[L(1, 0.05)]} p2={[L(2, 0.05)]} p3={[L(3, 0.05)]} />
        <Stubs g={g} startB={L(3, 0)} startC={L(4, 0)} />
        <TurnArcs g={g} main a={L(2, 0.35)} b={L(3, 0.45)} c={L(4, 0.55)} pC={[L(5, 0.5)]} />
        <Points g={g} a={0} b={0} c={0} />
        <Dial cx={DX} cy={DY} r={DR} start={L(0, 0.3)}
          keys={[{ t: 0, a: 0, color: INK }, { t: swing, a: 70, color: GRN }, { t: back, a: 30, color: VIO }, { t: east, a: 0, color: AMB }]}
          arcs={[
            { a1: 0, a2: 70, r: 60, color: GRN, start: swing + 8, label: '70°', la: 80, ld: 190 },
            { a1: 70, a2: 30, r: 92, color: VIO, start: back + 8, label: '40°', la: 47, ld: 190 },
            { a1: 30, a2: 0, r: 122, color: AMB, start: east + 8, label: 'x°', la: 12, ld: 190 },
          ]} />
      </Fig>
      <Label x={DX} y={96} start={L(0, 0.45)} size={48} color={HELP}>how far from east?</Label>
      <Eq x={1330} y={530} start={L(5, 0.45)} tex={`${vc(40)} + ${ac('x')} = ${gc(70)}`} />
      <Eq x={1330} y={620} start={L(6, 0.35)} tex={`${ac('x')} = ${gc(70)} - ${vc(40)}`} />
      <Eq x={1330} y={710} start={L(7, 0.12)} tex={`${ac('x')} = 30^\\circ`} />
            <Badge x={1760} y={840} value="30°" start={fin} />
      <Confetti x={1760} y={840} start={fin} seed={11} />
      <Chime start={fin} />
    </>
  );
};

// ---------- solution 2: make a triangle ----------
const Sol2: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const ext = go(E, dAB(g), 60);
  const t1 = L(1, 0.3), t2 = L(2, 0.3), t3 = L(3, 0.2), t4 = L(4, 0.3);
  return (
    <>
      <Fig v={V1}>
        <Lines />
        <PathLines g={g} />
        <Seg a={g.B} b={ext} color={BLUE} w={6} start={L(0, 0.35)} grow={30} />
        <PL p={E} label="E" dx={-30} dy={40} start={L(0, 0.7)} />
        <Points g={g} a={0} b={0} c={0} cUp />
        {/* L2: 70° at A, copied at E (below n) */}
        <TArc at={g.A} a1={0} a2={dAB(g)} r={80} color={GRN} fill="rgba(12,194,129,0.16)" label="70°" ld={135} start={t1} />
        <TArc at={E} a1={0} a2={dAB(g)} r={75} color={GRN} fill="rgba(12,194,129,0.16)" label="70°" ld={130} start={t1 + 22} />
        {/* L3: triangle BEC, 40 at B */}
        <Poly pts={[g.B, E, g.C]} fill="rgba(123,97,255,0.12)" start={L(2, 0.05)} />
        <TArc at={g.B} a1={dAB(g)} a2={dBC(g)} r={85} color={VIO} fill="rgba(123,97,255,0.18)" label="40°" la={30} ld={150} start={t2} />
        {/* L4: x at C, inside the triangle, and the turn x: opposite angles */}
        <Seg a={g.C} b={go(g.C, dBC(g), 100)} color={HELP} w={4} dash="12 9" start={t3} grow={14} />
        <TArc at={g.C} a1={180} a2={180 + dBC(g)} r={70} color={AMB} fill="rgba(245,159,10,0.22)" label="x°" la={207} ld={118} start={t3 + 6} pulses={[L(3, 0.65), L(4, 0.55)]} />
        <TArc at={g.C} a1={dBC(g)} a2={0} r={100} color={AMB} fill="rgba(245,159,10,0.18)" label="x°" ld={150} start={t3 + 14} pulses={[L(3, 0.65), L(4, 0.55)]} />
        {/* L5: the outside angle at E */}
        <TArc at={E} a1={180} a2={180 + dAB(g)} r={75} color={GRN} fill="rgba(12,194,129,0.30)" w={6} label="70°" la={217} ld={125} start={t4} pulses={[L(4, 0.35)]} />
      </Fig>
      <Eq x={1330} y={250} start={L(4, 0.55)} tex={`${gc(70)} = ${vc(40)} + ${ac('x')}`} />
      <Eq x={1330} y={360} start={L(5, 0.1)} tex={`${ac('x')} = 30^\\circ`} />
      <Label x={1600} y={500} start={L(5, 0.5)} size={48} w={520} color={VIO} weight={900}>Like triangles? Use this way.</Label>
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ start: number; end?: number; value: string; children?: React.ReactNode }> = ({ start, end = INF, value, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start + 4, 10) * (1 - ease(f, end - 7, 7));
  return (
    <>
      <Box x={860} y={140} w={1000} h={560} start={start} end={end} />
      <div style={{ position: 'absolute', left: 900, top: 160, display: 'flex', alignItems: 'center', gap: 24, opacity: o, fontSize: 110, fontWeight: 900, color: RED }}>
        {value}<span style={{ fontSize: 80 }}>✗</span>
      </div>
      <div style={{ opacity: o }}>{children}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  const e1 = L(2), e2 = L(4), e3 = L(5);
  const redC = (label: string, s: number, e: number) => <TArc at={g.C} a1={dBC(g)} a2={0} r={100} color={RED} fill="rgba(239,67,67,0.2)" label={label} ld={150} start={s} end={e} />;
  return (
    <>
      <Fig v={VT}>
        <Lines x1={1150} />
        <PathLines g={g} />
        <Stubs g={g} />
        <Points g={g} a={0} b={0} c={0} />
        <TArc at={g.A} a1={0} a2={dAB(g)} r={80} color={GRN} fill="rgba(12,194,129,0.16)" label="70°" ld={135} start={0} />
        <TArc at={g.B} a1={dAB(g)} a2={dBC(g)} r={85} color={VIO} fill="rgba(123,97,255,0.18)" label="40°" la={12} ld={150} start={0} pulses={[L(1, 0.3), L(3, 0.2)]} />
        {redC('40°', L(0, 0.2), e1)}
        {redC('70°', L(2, 0.2), e2)}
        {redC('110°', L(4, 0.1), e3)}
        <TArc at={g.C} a1={dBC(g)} a2={0} r={100} color={AMB} fill="rgba(245,159,10,0.18)" label="x°" ld={150} start={L(5, 0.1)} />
        {/* L7: the 150 corner, between CB and n ahead */}
        <TArc at={g.C} a1={180 + dBC(g)} a2={360} r={62} color={RED} fill="rgba(239,67,67,0.2)" label="150°" la={325} ld={120} start={L(6, 0.35)} />
      </Fig>
      <Card value="40" start={L(0, 0.1)} end={e1}>
        <Label x={900} y={350} start={L(0, 0.55)} size={52} w={900} center={false}>copies the left turn at B</Label>
        <Eq x={900} y={470} start={L(1, 0.35)} tex={`${vc(40)} + ${vc(40)} = 80`} size={72} />
        <Eq x={900} y={580} start={L(1, 0.6)} tex={`80 > ${gc(70)}`} size={72} />
      </Card>
      <Card value="70" start={e1} end={e2}>
        <Label x={900} y={350} start={L(2, 0.5)} size={52} w={900} center={false}>her right turn at A</Label>
        <Label x={900} y={480} start={L(3, 0.1)} size={52} w={900} center={false} color={VIO}>forgets the 40° left turn at B</Label>
      </Card>
      <Card value="110" start={e2} end={e3}>
        <Eq x={900} y={350} start={L(4, 0.25)} tex={`${gc(70)} + ${vc(40)} = 110`} size={72} />
        <Label x={900} y={500} start={L(4, 0.6)} size={52} w={900} center={false}><span style={{ color: GRN }}>right</span> and <span style={{ color: VIO }}>left</span>: opposite ways</Label>
      </Card>
      <Card value="150" start={e3}>
        <Eq x={900} y={350} start={L(5, 0.3)} tex={`180 - 30 = 150`} size={72} />
        <Label x={900} y={500} start={L(6, 0.3)} size={52} w={900} center={false}>the corner is not the turn</Label>
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const g = VAR;
  const c = cum(g);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Lines />
        <Walker g={g} from={0} to={c[1]} start={L(0, 0.05)} end={L(0, 0.35)} hideAt={L(0, 0.7)} />
        <Walker g={g} from={c[1]} to={c[2]} start={L(0, 0.7)} end={L(0, 0.97)} hideAt={L(1, 0.6)} name={false} />
        <Walker g={g} from={c[2]} to={c[3]} start={L(1, 0.6)} end={L(1, 0.97)} hideAt={L(2, 0.35)} name={false} />
        <Walker g={g} from={c[3]} to={c[4]} start={L(2, 0.35)} end={L(2, 0.6)} name={false} />
        <Stubs g={g} startB={L(1, 0.1)} startC={L(2, 0.1)} />
        <TurnArcs g={g} main={false} a={L(0, 0.4)} b={L(1, 0.2)} c={L(2, 0.2)} la="50°" lb="30°" />
        <Points g={g} a={L(0, 0.4)} b={L(1, 0.1)} c={L(2, 0.1)} />
      </Fig>
      <Chip x={1330} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Label x={1330} y={290} start={L(0, 0.4)} size={56} center={false} color={GRN}>A: 50° right</Label>
      <Label x={1330} y={390} start={L(1, 0.2)} size={56} center={false} color={VIO}>B: 30° right</Label>
      <Label x={1330} y={490} start={L(2, 0.2)} size={56} center={false} color={AMB}>C: <i>x</i>° left</Label>
      <Eq x={1330} y={600} start={L(2, 0.7)} tex={`${ac('x')} = \\;?`} size={80} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} g={VAR} text={VQT} lbl={['50°', '30°', 'x°']} />;

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = VAR;
  const L = (i: number, t = 0) => at(scene, i, t);
  const fin = Math.min(L(3, 0.75), scene.frames - 8);
  const k1 = L(0, 0.3), k2 = L(0, 0.7), k3 = L(2, 0.25);
  return (
    <>
      <Fig v={V1}>
        <Lines />
        <PathLines g={g} />
        <Stubs g={g} />
        <TurnArcs g={g} main={false} a={0} b={0} c={L(2, 0.3)} la="50°" lb="30°" />
        <Points g={g} a={0} b={0} c={0} />
        <Dial cx={DX} cy={DY} r={DR} start={0}
          keys={[{ t: 0, a: 0, color: INK }, { t: k1, a: 50, color: GRN }, { t: k2, a: 80, color: VIO }, { t: k3, a: 0, color: AMB }]}
          arcs={[
            { a1: 0, a2: 50, r: 60, color: GRN, start: k1 + 8, label: '50°', la: 25, ld: 190 },
            { a1: 50, a2: 80, r: 92, color: VIO, start: k2 + 8, label: '30°', la: 65, ld: 190 },
            { a1: 80, a2: 0, r: 122, color: AMB, start: k3 + 8, label: 'x°', la: 125, ld: 185 },
          ]} />
      </Fig>
      <Eq x={1330} y={540} start={L(1, 0.5)} tex={`${gc(50)} + ${vc(30)}`} />
      <Eq x={1330} y={640} start={L(3, 0.12)} tex={`${ac('x')} = 80^\\circ`} />
      <Badge x={1740} y={680} value="80°" start={fin} />
      <Confetti x={1740} y={680} start={fin} seed={5} />
      <Chime start={fin} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = MAIN;
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={V1}>
        <Lines />
        <PathLines g={g} />
        <Stubs g={g} />
        <TurnArcs g={g} main a={0} b={0} c={0} />
        <Points g={g} a={0} b={0} c={0} />
        <East p={[150, 220]} len={50} start={L(0, 0.3)} pulses={[L(0, 0.35)]} />
        <East p={[780, 700]} len={85} start={L(0, 0.5)} pulses={[L(0, 0.55)]} />
        <Txt x={205} y={272} size={48} color={GRN} start={L(0, 0.3)}>east</Txt>
        <Txt x={830} y={650} size={48} color={GRN} start={L(0, 0.5)}>east</Txt>
      </Fig>
      <Label x={1600} y={200} start={L(1, 0.1)} size={64} w={520} weight={900} color={GRN}>right turns</Label>
      <Label x={1600} y={290} start={L(1, 0.4)} size={64} w={520} weight={900}>=</Label>
      <Label x={1600} y={380} start={L(1, 0.5)} size={64} w={520} weight={900} color={VIO}>left turns</Label>
      <Eq x={1600} y={510} center start={L(1, 0.7)} tex={`${gc(70)} = ${vc(40)} + ${ac('x')}`} size={60} />
      <SignOff start={L(2, 0.1)} text="See you on the path!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure with 70°, 40° and a big red x° at C, Ana on m. No answer, no choices.
const VTH: View = { s: 0.6, ox: -60, oy: 50 };
export const Thumb: React.FC = () => {
  const g = MAIN;
  const [cx, cy] = sc(VTH, g.C);
  const lab = (a: number, d: number): Pt => [cx + d * Math.cos((a * Math.PI) / 180), cy + d * Math.sin((a * Math.PI) / 180)];
  const [xl, yl] = lab(24, 150);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Big', <span key="u" style={{ color: RED }}>Is x?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig v={VTH}>
          <Seg a={[160, 220]} b={[1020, 220]} w={8} />
          <Seg a={[160, 700]} b={[1020, 700]} w={8} />
          <Seg a={g.s} b={g.A} color={BLUE} w={12} />
          <Seg a={g.A} b={g.B} color={BLUE} w={12} />
          <Seg a={g.B} b={g.C} color={BLUE} w={12} />
          <Seg a={g.C} b={g.O} color={BLUE} w={12} />
          <Seg a={g.B} b={go(g.B, dAB(g), 90)} color={HELP} w={6} dash="12 9" />
          <Seg a={g.C} b={go(g.C, dBC(g), 90)} color={HELP} w={6} dash="12 9" />
          <Dot p={g.A} r={13} /><Dot p={g.B} r={13} /><Dot p={g.C} r={13} />
          <Dot p={ptAt(g, 60)} r={20} color={RED} />
          <TArc at={g.A} a1={0} a2={dAB(g)} r={110} color={GRN} w={8} fill="rgba(12,194,129,0.2)" label="70°" ld={190} size={60} />
          <TArc at={g.B} a1={dAB(g)} a2={dBC(g)} r={110} color={VIO} w={8} fill="rgba(123,97,255,0.2)" label="40°" la={32} ld={225} size={60} />
          <TArc at={g.C} a1={dBC(g)} a2={0} r={120} color={RED} w={9} fill="rgba(239,67,67,0.22)" />
          <Txt x={xl} y={yl} size={110} color={RED} italic>x°</Txt>
        </Fig>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void interpolate; void clamp;
