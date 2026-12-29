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
import WORDS from './words.json';

export const SLUG = '2026-12-24-one-third-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // top angle
const OK = C.green;
const VIO = C.violet; // bottom angle
const AMB = C.amber;
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const MET = '#8d9ab3';
const HELP = '#5b6478';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').map((p, k) => [p, fr + k * 6] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}: ${ws.map((w) => w[0]).join(' ')}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- the figure (off-scale, brief.md) ----------
type Pt = [number, number];
// Main figure (verify.py MAIN, drawn off-scale): really CAB 75, CAP 22, DBP 28, x = 50.
const K = {
  A: [300, 240] as Pt, B: [423, 700] as Pt, C: [1120, 240] as Pt, D: [1120, 700] as Pt,
  P: [862, 467] as Pt, P2: [767, 468] as Pt, B2: [381, 700] as Pt,
};
const { A } = K;
const mRight = (p: Pt, d: number): Pt => [p[0] + d, p[1]];
const mLeft = (p: Pt, d: number): Pt => [p[0] - d, p[1]];
/** line AB extended by `d` px beyond a (upwards) and b (downwards) */
const ext = (a: Pt, b: Pt, d: number): [Pt, Pt] => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  return [[a[0] - d * u[0], a[1] - d * u[1]], [b[0] + d * u[0], b[1] + d * u[1]]];
};

type View = { s: number; ox: number; oy: number };
const V0: View = { s: 1.0, ox: -30, oy: -10 }; // intro: big
const V1: View = { s: 0.8, ox: -52, oy: 30 }; // main
const VP: View = { s: 0.5, ox: 40, oy: 418 }; // pause cards
const lerpV = (a: View, b: View, k: number): View => ({ s: a.s + (b.s - a.s) * k, ox: a.ox + (b.ox - a.ox) * k, oy: a.oy + (b.oy - a.oy) * k });
const VC = createContext<View>(V1);
const sc = (v: View, p: Pt): Pt => [v.ox + v.s * p[0], v.oy + v.s * p[1]];
/** label-distance scale: small figures pull their labels in */
const lof = (v: View) => Math.max(0.7, v.s / 0.8);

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
  const p = pls(f, pulses);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w + 6 * p} strokeLinecap="round" strokeDasharray={dash} opacity={vis(f, start, end, op)} />;
};

const Txt: React.FC<Common & { x: number; y: number; children: React.ReactNode; size?: number; color?: string; italic?: boolean; weight?: number }> = ({
  x, y, children, size = 48, color = INK, italic = false, weight = 900, start = -100, end = INF, op = 1, pulses,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pls(f, pulses);
  const k = 1 + 0.25 * p;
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

/** A labelled point: dot + Nunito-bold label at a screen offset. */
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
/** Screen point at distance `dist` along the bisector of the angle at `at_` between rays to a and b (fraction t along the sweep). */
const bis = (v: View, at_: Pt, a: Pt, b: Pt, dist: number, t = 0.5): Pt => {
  const a1 = angOf(v, at_, a);
  const d = wrap(angOf(v, at_, b) - a1);
  const [vx, vy] = sc(v, at_);
  return [vx + dist * Math.cos(a1 + d * t), vy + dist * Math.sin(a1 + d * t)];
};

const Arc: React.FC<Common & { at: Pt; a: Pt; b: Pt; r: number; color: string; fill?: string; w?: number; dash?: string; ticks?: number[] }> = ({
  at: V, a, b, r, color, fill, w = 4, dash, ticks = [], start = -100, end = INF, op = 1, pulses,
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
  const o = vis(f, start, end, op);
  const arc = `M ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2}`;
  return (
    <g opacity={o}>
      {fill && <path d={`M ${vx} ${vy} L ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2} Z`} fill={fill} />}
      <path d={arc} fill="none" stroke={color} strokeWidth={w + 4 * pls(f, pulses)} strokeLinecap="round" strokeDasharray={dash} />
      {ticks.map((t, i) => {
        const [tx1, ty1] = pt(a1 + d * t, r - 13);
        const [tx2, ty2] = pt(a1 + d * t, r + 13);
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

/** A bright zig-zag outline (the Z) that draws itself. */
const ZPath: React.FC<{ pts: Pt[]; color: string; start: number; dur?: number; end?: number; w?: number; op?: number }> = ({ pts, color, start, dur = 30, end = INF, w = 14, op = 0.5 }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  return (
    <polyline points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, start, dur)} opacity={op * (1 - ease(f, end - 7, 7))} />
  );
};


// ---------- figure pieces ----------
type Fg = { B: Pt; P: Pt };
// Before the pause: off-scale (measuring must not give x). After it: the same figures to scale, real thirds / fourths (verify.py TRUE_MAIN, TRUE_VAR).
const MAIN: Fg = { B: K.B, P: K.P };
const VAR: Fg = { B: K.B2, P: K.P2 };
const TMAIN: Fg = { B: [372.9, 700], P: [737.8, 463] };
const TVAR: Fg = { B: [414.7, 700], P: [920, 453.5] };
const { B, P } = TMAIN;
const Rm = mRight(A, 330);
/** screen point `d` px from vertex p at `deg` degrees clockwise from the right (screen, y down) */
const polar = (v: View, p: Pt, deg: number, d: number): Pt => {
  const [x, y] = sc(v, p);
  const r = (deg * Math.PI) / 180;
  return [x + d * Math.cos(r), y + d * Math.sin(r)];
};

type Key = 'm' | 'n' | 'A' | 'B' | 'C' | 'D' | 'P' | 'seg' | 'ab';
type BaseProps = { g?: Fg; st?: Partial<Record<Key, number>>; pl?: Partial<Record<Key | 'arrows', number[]>>; grow?: number; noP?: boolean; segOp?: number };
/** Lines m and n, line AB (extended 90 px both ways), segments AP and BP, points and letters. */
const Base: React.FC<BaseProps> = ({ g = TMAIN, st = {}, pl = {}, grow = 0, noP = false, segOp = 1 }) => {
  const v = useContext(VC);
  const f = useCurrentFrame();
  const s = (k: Key) => st[k] ?? -100;
  const [top, bot] = ext(A, g.B, 90);
  const arrow = (y: number) => {
    const [ax, ay] = sc(v, [1190, y]);
    const sz = 16 + 10 * pls(f, pl.arrows);
    return <polygon points={`${ax},${ay - sz} ${ax + 2 * sz},${ay} ${ax},${ay + sz}`} fill={INK} />;
  };
  const [mx, my] = sc(v, [1290, 250]);
  const [nx, ny] = sc(v, [1290, 710]);
  return (
    <>
      <Seg a={[130, 240]} b={[1250, 240]} pulses={pl.m} />
      <Seg a={[130, 700]} b={[1250, 700]} pulses={pl.n} />
      {arrow(240)}
      {arrow(700)}
      <Txt x={mx} y={my} italic weight={800} start={s('m')}>m</Txt>
      <Txt x={nx} y={ny} italic weight={800} start={s('n')}>n</Txt>
      <Seg a={top} b={bot} start={s('ab')} grow={st.ab !== undefined ? 36 : 0} pulses={pl.ab} />
      {!noP && <Seg a={A} b={g.P} color={BLUE} w={5} start={s('seg')} grow={grow} op={segOp} pulses={pl.seg} />}
      {!noP && <Seg a={g.B} b={g.P} color={BLUE} w={5} start={s('seg')} grow={grow} op={segOp} pulses={pl.seg} />}
      <PL p={A} label="A" dx={38} dy={-38} start={s('A')} pulses={pl.A} />
      <PL p={K.C} label="C" dx={0} dy={-42} start={s('C')} pulses={pl.C} />
      <PL p={g.B} label="B" dx={-40} dy={38} start={s('B')} pulses={pl.B} />
      <PL p={K.D} label="D" dx={0} dy={44} start={s('D')} pulses={pl.D} />
      {!noP && <PL p={g.P} label="P" dx={34} dy={0} start={s('P')} pulses={pl.P} />}
    </>
  );
};

/** The x° arc + letter at P (opening left, between PA and PB). */
const XAng: React.FC<Common & { g?: Fg; text?: string; color?: string; size?: number; r?: number }> = ({ g = TMAIN, text = 'x°', color = AMB, size = 60, r = 70, ...c }) => {
  const v = useContext(VC);
  const L = lof(v);
  const [lx, ly] = bis(v, g.P, A, g.B, 150 * L);
  return (
    <>
      <Arc at={g.P} a={A} b={g.B} r={r * L} color={color} w={4} fill="rgba(245,159,10,0.18)" {...c} />
      <Txt x={lx} y={ly} size={size} color={color} italic={text === 'x°'} {...c}>{text}</Txt>
    </>
  );
};

/** Where the given label sits: low in the angle in the full view, clear of the chapter pill. */
const givenAt = (v: View, top: Pt) => bis(v, A, mLeft(A, 100), top, 125 * lof(v), v.s < 0.8 ? 0.5 : 0.38);
/** The given angle above m, on the left, between m's left side and line AB (label at screen offset). */
const Given: React.FC<Common & { g?: Fg; text?: string; color?: string }> = ({ g = TMAIN, text = '81°', color = INK, ...c }) => {
  const v = useContext(VC);
  const L = lof(v);
  const [top] = ext(A, g.B, 90);
  const [lx, ly] = givenAt(v, top);
  return (
    <>
      <Arc at={A} a={mLeft(A, 100)} b={top} r={70 * L} color={color} w={4} {...c} />
      <Txt x={lx} y={ly} size={52} color={color} {...c}>{text}</Txt>
    </>
  );
};
/** A red cross-out over the Given label. */
const CrossGiven: React.FC<{ g?: Fg; start: number }> = ({ g = TMAIN, start }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start) return null;
  const [top] = ext(A, g.B, 90);
  const [lx, ly] = givenAt(v, top);
  const k = ease(f, start, 10);
  return <line x1={lx - 60} y1={ly + 24} x2={lx - 60 + 120 * k} y2={ly + 24 - 48 * k} stroke={RED} strokeWidth={10} strokeLinecap="round" />;
};

/** Sector at A: CAB (big) or CAP (small, darker fill). */
const AA: React.FC<Common & { g?: Fg; big?: boolean; r?: number; w?: number; ticks?: number[] }> = ({ g = TMAIN, big = false, r = big ? 100 : 78, w, ...c }) => (
  <Arc at={A} a={Rm} b={big ? g.B : g.P} r={r} color={GRN} fill={big ? 'rgba(12,194,129,0.14)' : 'rgba(12,194,129,0.34)'} w={w ?? (big ? 3 : 5)} {...c} />
);
/** Sector at B: DBA (big) or DBP (small, darker fill). */
const BB: React.FC<Common & { g?: Fg; big?: boolean; r?: number; w?: number; ticks?: number[] }> = ({ g = TMAIN, big = false, r = big ? 100 : 78, w, ...c }) => (
  <Arc at={g.B} a={mRight(g.B, 330)} b={big ? A : g.P} r={r} color={VIO} fill={big ? 'rgba(123,97,255,0.14)' : 'rgba(123,97,255,0.34)'} w={w ?? (big ? 3 : 5)} {...c} />
);
/** A number label placed by polar position around a vertex. */
const Lab: React.FC<Common & { p: Pt; deg: number; d: number; color?: string; size?: number; children: React.ReactNode }> = ({ p, deg, d, color = INK, size = 52, children, ...c }) => {
  const v = useContext(VC);
  const [x, y] = polar(v, p, deg, d);
  return <Txt x={x} y={y} size={size} color={color} {...c}>{children}</Txt>;
};
/** Helper line through P (dashed). */
const Helper: React.FC<Common & { g?: Fg; grow?: number }> = ({ g = TMAIN, grow = 0, ...c }) => (
  <Seg a={[130, g.P[1]]} b={[1250, g.P[1]]} color={HELP} w={4} dash="16 10" grow={grow} {...c} />
);
/** The two pieces of x at P (upper = angle between PA and the helper, lower = between PB and the helper). */
const Piece: React.FC<Common & { up: boolean; g?: Fg; color: string; fill: string; r?: number }> = ({ up, g = TMAIN, color, fill, r = 70, ...c }) => {
  const v = useContext(VC);
  return <Arc at={g.P} a={up ? A : g.B} b={mLeft(g.P, 100)} r={r * lof(v)} color={color} fill={fill} w={4} {...c} />;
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fillBg?: boolean; pulse?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fillBg = true, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pulse === undefined ? 1 : 1 + 0.06 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 20)));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fillBg ? '#fff' : 'transparent', border: `6px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', transform: `scale(${s})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- question card + five value chips (NO letters: A, B, C, D are points in the figure) ----------
const Pn: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 };
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x = 1020, y = 130, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, ...fadeUp(f, 0, 8) }}>
      Lines <It>m</It> and <It>n</It> are {mk(m1, 'parallel')}. <Pn>A</Pn> and <Pn>C</Pn> are on <It>m</It>, and <Pn>B</Pn> and <Pn>D</Pn> are on <It>n</It>.{' '}
      Angle <Pn>CAP</Pn> {mk(m2, <>is one third of angle <Pn>CAB</Pn></>)}, and angle <Pn>DBP</Pn> {mk(m3, <>is one third of angle <Pn>DBA</Pn></>)}. What is the value of <It>x</It>?
    </div>
  );
};
const CHOICES = ['27', '33', '54', '60', '66'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const PX = 1040; // left edge of the right-hand panel
const Tags: React.FC<{ s1: number; s2: number }> = ({ s1, s2 }) => (
  <>
    <EqSplit x={60} y={668} parts={[[gc(T`\angle CAP = 1/3\ \text{of}\ \angle CAB`), s1]]} size={56} />
    <EqSplit x={60} y={745} parts={[[vc(T`\angle DBP = 1/3\ \text{of}\ \angle DBA`), s2]]} size={56} />
  </>
);

const Note: React.FC<{ x: number; y: number; end?: number; children: React.ReactNode }> = ({ x, y, end, children }) => (
  <Label x={x} y={y} start={-100} end={end} center={false} color={HELP} weight={700}>{children}</Label>
);
const OFF = 'Figure not drawn to scale';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const sl = wf(scene, 0, 'slanted');
  const co = wf(scene, 0, 'corner');
  const wd = wf(scene, 0, 'how');
  return (
    <>
    <Fig v={V0}>
      <Base g={MAIN} st={{ m: INF, n: INF, A: INF, B: INF, C: INF, D: INF, P: INF, ab: INF, seg: sl }} grow={44} />
      <XAng g={MAIN} start={wd} pulses={[co]} />
    </Fig>
      <Note x={60} y={750}>{OFF}</Note>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(V0, V1, ease(f, 0, 26));
  const lm = wf(scene, 1, 'line');
  const ln = wf(scene, 1, 'line', 0, 0, 1);
  const par = wf(scene, 1, 'parallel');
  const pts = sq(scene, 1, 'a c b d', 'points');
  const pP = wf(scene, 2, 'p');
  const cab = wf(scene, 2, 'angle c a b', 3);
  const dba = wf(scene, 2, 'd b a', 2);
  const third1 = wf(scene, 2, 'third');
  const third2 = wf(scene, 2, 'third', 0, 0, 1);
  const eg = wf(scene, 3, 'eighty');
  const ch = sq(scene, 4, 'twenty thirty fifty sixty sixty');
  return (
    <>
      <Fig v={v}>
        <Base g={MAIN} st={{ m: lm, n: ln, A: pts[0], C: pts[1], B: pts[2], D: pts[3], P: pP, ab: wf(scene, 2, 'c a b') }} pl={{ arrows: [par + 6], A: [pts[0]], C: [pts[1]], B: [pts[2]], D: [pts[3]], seg: [wf(scene, 2, 'p')] }} />
        <AA g={MAIN} start={wf(scene, 2, 'p')} />
        <AA g={MAIN} big start={cab} />
        <BB g={MAIN} start={wf(scene, 2, 'p', 0, 0, 1)} />
        <BB g={MAIN} big start={dba} />
        <Given g={MAIN} text="81°" start={eg} pulses={[eg]} />
        <XAng g={MAIN} pulses={[wf(scene, 3, 'what')]} />
      </Fig>
      <Note x={1020} y={605}>{OFF}</Note>
      <Tags s1={cab} s2={dba} />
      <QCard w={845} m1={par} m2={third1} m3={third2} />
      <ChoiceRow x={1020} y={700} size={54} start={10} pulses={ch} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sp = sq(scene, 0, 'a b big parallel');
  const x1 = wf(scene, 1, 'x');
  const sg = wf(scene, 1, 'segments');
  return (
    <>
      <Fig v={V1}>
        <Base g={MAIN} pl={{ seg: [sg] }} />
        <AA g={MAIN} big pulses={[sp[0], sp[2]]} />
        <AA g={MAIN} pulses={[sp[0], sp[3]]} />
        <BB g={MAIN} big pulses={[sp[1], sp[2]]} />
        <BB g={MAIN} pulses={[sp[1], sp[3]]} />
        <Given g={MAIN} text="81°" />
        <XAng g={MAIN} pulses={[x1, sg]} />
      </Fig>
      <Note x={1020} y={605}>{OFF}</Note>
      <Tags s1={-100} s2={-100} />
      <QCard w={845} />
      <ChoiceRow x={1020} y={700} size={54} start={0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Base g={MAIN} />
      <Given g={MAIN} text="81°" />
      <XAng g={MAIN} />
    </Fig>
      <Note x={790} y={690}>{OFF}</Note>
    <QCard x={60} y={130} w={1240} />
    <ChoiceRow x={790} y={560} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: angle by angle ----------
const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const e81 = wf(scene, 0, 'eighty');
  const cross = wf(scene, 1, 'cross');
  const opp = wf(scene, 1, 'opposite');
  const e81b = wf(scene, 1, 'eighty');
  const cap = wf(scene, 2, 'p');
  const t27 = wf(scene, 2, 'twenty');
  const dba = wf(scene, 3, 'a', 0, 0, 1);
  const same = wf(scene, 3, 'same');
  const n180 = wf(scene, 4, 'hundred');
  const t99 = wf(scene, 4, 'ninety');
  const dbp = wf(scene, 5, 'p');
  const t33 = wf(scene, 5, 'thirty');
  return (
    <>
      <Fig v={V1}>
        <Base pl={{ m: [cross], ab: [cross] }} />
        <XAng op={0.45} />
        <Given text="81°" pulses={[e81, opp]} />
        <AA big start={opp} pulses={[same]} />
        <Lab p={A} deg={54} d={160} color={GRN} start={e81b} pulses={[e81b]}>81°</Lab>
        <AA start={cap} />
        <Lab p={A} deg={13.5} d={300} color={GRN} start={t27} pulses={[t27]}>27°</Lab>
        <BB big start={dba} pulses={[same]} />
        <Lab p={B} deg={-66} d={150} color={VIO} start={t99} pulses={[t99]}>99°</Lab>
        <BB start={dbp} />
        <Lab p={B} deg={-16.5} d={300} color={VIO} start={t33} pulses={[t33]}>33°</Lab>
      </Fig>
      <Note x={60} y={690}>Now drawn to scale</Note>
      <EqSplit x={PX} y={150} parts={[[gc(T`\angle CAB`), wf(scene, 1, 'angle')], [T`= 81^\circ`, e81b]]} size={60} />
      <EqSplit x={PX} y={280} parts={[[T`81^\circ \div 3`, wf(scene, 2, 'third')], [gc(T`= 27^\circ`), t27]]} size={60} />
      <EqSplit x={PX} y={410} parts={[[T`180^\circ`, n180], [T`{}- 81^\circ`, wf(scene, 4, 'so')], [vc(T`= 99^\circ`), t99]]} size={60} />
      <EqSplit x={PX} y={540} parts={[[T`99^\circ \div 3`, wf(scene, 5, 'third')], [vc(T`= 33^\circ`), t33]]} size={60} />
      <span style={{ display: 'none' }}>{f + L1 + L2 + L3 + L4 + L5}</span>
    </>
  );
};

// ---------- solution 1: finish with a helper line ----------
const Sol1Finish: SceneComponent = ({ scene }) => {
  const hl = wf(scene, 0, 'helper');
  const sp = wf(scene, 0, 'splits');
  const z1 = wf(scene, 1, 'z');
  const z2 = wf(scene, 1, 'z', 0, 0, 1);
  const t27 = wf(scene, 1, 'twenty');
  const t33 = wf(scene, 1, 'thirty');
  const low = wf(scene, 1, 'lower');
  const L3 = at(scene, 2);
  const xs = sq(scene, 2, 'x twenty thirty');
  const eq = wf(scene, 2, 'equal');
  const t60 = wf(scene, 3, 'sixty');
  const fin = lineEnd(scene, 3);
  const up = wf(scene, 1, 'upper');
  return (
    <>
      <Fig v={V1}>
        <Helper start={hl} grow={40} />
        <Base />
        <Given text="81°" op={0.5} />
        <ZPath pts={[Rm, A, P, mLeft(P, 330)]} color={GRN} start={z1} dur={36} end={low} w={8} op={0.8} />
        <ZPath pts={[mRight(B, 330), B, P, mLeft(P, 330)]} color={VIO} start={z2} dur={36} end={L3} w={8} op={0.8} />
        <XAng r={96} pulses={[hl, sp]} />
        <AA />
        <Lab p={A} deg={13.5} d={300} color={GRN}>27°</Lab>
        <BB />
        <Lab p={B} deg={-16.5} d={300} color={VIO}>33°</Lab>
        <Piece up color={MET} fill="rgba(141,154,179,0.30)" start={sp} end={up} />
        <Piece up={false} color={MET} fill="rgba(141,154,179,0.30)" start={sp} end={low} />
        <Piece up color={GRN} fill="rgba(12,194,129,0.40)" start={up} />
        <Lab p={P} deg={193.5} d={250} color={GRN} start={t27} pulses={[t27]}>27°</Lab>
        <Piece up={false} color={VIO} fill="rgba(123,97,255,0.40)" start={low} />
        <Lab p={P} deg={163.5} d={250} color={VIO} start={t33} pulses={[t33]}>33°</Lab>
      </Fig>
      <Chip x={PX} y={130} start={hl} color={AMB} size={50}>Helper line through P</Chip>
      <EqSplit x={PX} y={212} parts={[[gc(T`\text{upper piece}`), up], [T`=`, t27 - 6], [gc(T`27^\circ`), t27]]} size={56} />
      <EqSplit x={PX} y={290} parts={[[vc(T`\text{lower piece}`), low], [T`=`, t33 - 6], [vc(T`33^\circ`), t33]]} size={56} />
      <Chip x={PX} y={385} start={eq} color={C.muted} soft size={48}>Z angles are equal</Chip>
      <EqSplit x={PX} y={468} parts={[[T`x =`, xs[0]], [gc(T`27^\circ`), xs[1]], [T`+`, xs[1] + 12], [vc(T`33^\circ`), xs[2]]]} size={64} />
      <Box x={PX - 18} y={562} w={460} h={110} start={t60} color={OK} pulse={t60} />
      <Eq x={PX} y={568} start={t60} tex={T`x = \textcolor{#21c45d}{60^\circ}`} size={72} />
      <ChoiceRow x={PX} y={700} size={54} start={0} greenAt={t60} />
      <Confetti x={1720} y={560} start={fin} seed={4} />
      <Chime start={fin} />
    </>
  );
};
// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const nb = wf(scene, 0, 'eighty');
  const big = wf(scene, 1, 'big');
  const ang = wf(scene, 1, 'angles');
  const n180 = wf(scene, 1, 'hundred');
  const [first, plus, second, tot] = sq(scene, 2, 'first plus second total');
  const fr1 = wf(scene, 2, 'third');
  const fr2 = wf(scene, 2, 'third', 0, 0, 1);
  const hl = wf(scene, 3, 'helper');
  const sumW = wf(scene, 3, 'sum');
  const w4 = sq(scene, 4, 'third hundred sixty');
  const same = wf(scene, 5, 'same');
  return (
    <>
      <Fig v={V1}>
        <Helper start={hl} grow={40} />
        <Base />
        <Given text="81°" />
        <CrossGiven start={nb} />
        <XAng op={0.45} end={hl} />
        <AA big start={big} />
        <BB big start={big + 8} />
        <XAng r={96} start={hl} />
        <Piece up color={GRN} fill="rgba(12,194,129,0.40)" start={hl + 30} />
        <Piece up={false} color={VIO} fill="rgba(123,97,255,0.40)" start={hl + 40} />
      </Fig>
      <EqSplit x={PX} y={140} parts={[[gc(T`\angle CAB`), big], [T`+`, big + 12], [vc(T`\angle DBA`), ang], [T`= 180^\circ`, n180]]} size={60} />
      <EqSplit x={PX} y={225} parts={[[gc(T`\dfrac{1}{3}\,\angle CAB`), fr1], [T`+`, plus], [vc(T`\dfrac{1}{3}\,\angle DBA`), fr2]]} size={56} />
      <EqSplit x={PX} y={370} parts={[[T`=\ \dfrac{1}{3} \text{ of the total}`, tot - 20]]} size={56} />
      <EqSplit x={PX} y={518} parts={[[T`x =`, hl + 30], [gc(T`\text{upper}`), hl + 30], [T`+`, hl + 40], [vc(T`\text{lower}`), sumW]]} size={56} />
      <EqSplit x={PX} y={612} parts={[[T`x = 180^\circ \div 3`, w4[1]], [gc(T`= 60^\circ`), w4[2]]]} size={64} />
      <Chip x={PX} y={730} start={same} color={GRN} size={50}>Same fraction, known total</Chip>
      <span style={{ display: 'none' }}>{first + second}</span>
    </>
  );
};

// ---------- traps ----------
const CY = [125, 305, 485, 665];
const CH = 172;
const TCard: React.FC<{ k: number; start: number; end: number; children: React.ReactNode }> = ({ k, start, end, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: PX - 20, top: CY[k], width: 860, height: CH, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const Head: React.FC<{ v: string; start: number; strikeAt: number }> = ({ v, start, strikeAt }) => (
  <>
    <Label x={30} y={10} start={start} center={false} size={60} weight={900} color={RED}>{`x = ${v}°?`}</Label>
    <Strike x={26} y={50} w={260} start={strikeAt} />
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3] = [2, 3].map((i) => at(scene, i));
  const tri = wf(scene, 4, 'triangle a b', 2);
  const aa = wf(scene, 4, 'at a', 1);
  const bb = wf(scene, 4, 'at b', 1);
  const xx = wf(scene, 4, 'x');
  const sum = sq(scene, 5, 'fifty sixty sixty one');
  const c27 = wf(scene, 0, 'twenty');
  const a27 = wf(scene, 0, 'angle');
  const c33 = wf(scene, 1, 'thirty');
  const a33 = wf(scene, 1, 'angle');
  const e54 = sq(scene, 2, 'angle eighty minus');
  const e66 = sq(scene, 3, 'b ninety minus');
  return (
    <>
      <Fig v={V1}>
        <Helper end={tri} />
        <Base />
        <Given text="81°" op={0.5} />
        <XAng r={96} end={xx} />
        <XAng r={96} color={OK} start={xx} />
        <AA start={a27} end={tri} />
        <BB start={a33} end={tri} />
        <Piece up color={GRN} fill="rgba(12,194,129,0.40)" start={a27} end={tri} />
        <Piece up={false} color={VIO} fill="rgba(123,97,255,0.40)" start={a33} end={tri} />
        <Arc at={A} a={P} b={B} r={130} color={RED} w={5} dash="10 8" start={e54[0]} end={L3} />
        <Arc at={B} a={A} b={P} r={120} color={RED} w={5} dash="10 8" start={e66[0]} end={tri} />
        <Poly pts={[A, B, P]} fill="rgba(239,67,67,0.10)" start={tri} />
        <Lab p={A} deg={54} d={135} color={RED} start={aa} pulses={[aa]}>54°</Lab>
        <Lab p={B} deg={-66} d={135} color={RED} start={bb} pulses={[bb]}>66°</Lab>
      </Fig>
      <TCard k={0} start={c27} end={tri}>
        <Head v="27" start={c27} strikeAt={wf(scene, 1, 'each')} />
        <Label x={30} y={94} start={a27} center={false} size={48} color={RED}>only angle CAP: one piece of x</Label>
      </TCard>
      <TCard k={1} start={c33} end={tri}>
        <Head v="33" start={c33} strikeAt={wf(scene, 1, 'piece')} />
        <Label x={30} y={94} start={a33} center={false} size={48} color={RED}>only angle DBP: one piece of x</Label>
      </TCard>
      <TCard k={2} start={L2} end={tri}>
        <Head v="54" start={L2} strikeAt={lineEnd(scene, 2) - 26} />
        <EqSplit x={30} y={80} size={56} color={RED} parts={[[T`\angle PAB`, e54[0]], [T`= 81^\circ`, e54[1]], [T`{}- 27^\circ`, e54[2]], [T`= 54^\circ`, lineEnd(scene, 2) - 6]]} />
      </TCard>
      <TCard k={3} start={L3} end={tri}>
        <Head v="66" start={L3} strikeAt={lineEnd(scene, 3) - 26} />
        <EqSplit x={30} y={80} size={56} color={RED} parts={[[T`\angle PBA`, e66[0]], [T`= 99^\circ`, e66[1]], [T`{}- 33^\circ`, e66[2]], [T`= 66^\circ`, wf(scene, 3, 'thirty') + 10]]} />
      </TCard>
      <Chip x={PX} y={140} start={tri} color={AMB} size={50}>Triangle ABP</Chip>
      <EqSplit x={PX} y={250} parts={[[rc(T`\angle PAB = 54^\circ`), aa]]} size={60} />
      <EqSplit x={PX} y={350} parts={[[rc(T`\angle PBA = 66^\circ`), bb]]} size={60} />
      <EqSplit x={PX} y={450} parts={[[gc(T`\angle APB = x`), xx]]} size={60} />
      <EqSplit x={PX} y={600} parts={[[T`54^\circ`, sum[0]], [T`{}+ 66^\circ`, sum[1]], [gc(T`{}+ 60^\circ`), sum[2]], [T`= 180^\circ`, sum[3]]]} size={64} />
    </>
  );
};

// ---------- variant ----------
const VQ = 'Same parallel lines. Angle CAP is one fourth of angle CAB, and angle DBP is one fourth of angle DBA. The angle above line m, on the left, is 76°. What is x?';
const Variant: SceneComponent = ({ scene }) => {
  const a = [0, 1, 2, 3].map((n) => wf(scene, 1, 'angle', 0, 0, n));
  const fo1 = wf(scene, 1, 'fourth');
  const fo2 = wf(scene, 1, 'fourth', 0, 0, 1);
  const s76 = wf(scene, 2, 'seventy');
  const wx = wf(scene, 2, 'what');
  return (
    <>
      <Fig v={V1}>
        <Base g={VAR} />
        <XAng g={VAR} pulses={[wx]} />
        <AA g={VAR} big start={a[1]} />
        <AA g={VAR} start={a[0]} />
        <BB g={VAR} big start={a[3]} />
        <BB g={VAR} start={a[2]} />
        <Given g={VAR} text="76°" start={s76} pulses={[s76]} />
      </Fig>
      <Note x={PX} y={640}>{OFF}</Note>
      <Chip x={PX} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={PX} y={260} parts={[[gc(T`\angle CAP`), a[0]], [T`= 1/4\ \text{of}`, fo1], [gc(T`\angle CAB`), a[1]]]} size={56} />
      <EqSplit x={PX} y={370} parts={[[vc(T`\angle DBP`), a[2]], [T`= 1/4\ \text{of}`, fo2], [vc(T`\angle DBA`), a[3]]]} size={56} />
      <Eq x={PX} y={500} start={wx} tex={T`x = \;?`} size={72} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Base g={VAR} />
      <Given g={VAR} text="76°" />
      <XAng g={VAR} />
    </Fig>
      <Note x={790} y={690}>{OFF}</Note>
    <div style={{ ...CARD, left: 60, top: 130, width: 1240 }}>{VQ}</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const add = wf(scene, 0, 'add');
  const w1 = sq(scene, 1, 'fourth hundred');
  const t45 = wf(scene, 2, 'forty');
  const fin = lineEnd(scene, 2);
  const m3 = sq(scene, 3, 'minus one');
  const w4 = sq(scene, 4, 'one nineteen twenty together forty');
  return (
    <>
      <Fig v={V1}>
        <Base g={TVAR} />
        <Given g={TVAR} text="76°" />
        <XAng g={TVAR} />
        <AA g={TVAR} big />
        <AA g={TVAR} />
        <BB g={TVAR} big />
        <BB g={TVAR} />
        <Lab p={A} deg={47.5} d={160} color={GRN} start={wf(scene, 3, 'other')}>76°</Lab>
        <Lab p={TVAR.B} deg={-65} d={150} color={VIO} start={m3[1]} pulses={[m3[1]]}>104°</Lab>
        <Lab p={A} deg={9.5} d={320} color={GRN} start={w4[1]} pulses={[w4[1]]}>19°</Lab>
        <Lab p={TVAR.B} deg={-13} d={320} color={VIO} start={w4[2]} pulses={[w4[2]]}>26°</Lab>
      </Fig>
      <Note x={60} y={690}>Now drawn to scale</Note>
      <EqSplit x={PX} y={140} parts={[[gc(T`\angle CAB`), wf(scene, 0, 'big')], [T`+`, wf(scene, 0, 'big') + 12], [vc(T`\angle DBA`), wf(scene, 0, 'angles')], [T`= 180^\circ`, wf(scene, 0, 'hundred')]]} size={56} />
      <EqSplit x={PX} y={250} parts={[[T`x = \dfrac{1}{4}`, w1[0]], [T`{}\times 180^\circ`, w1[1]], [gc(T`= 45^\circ`), t45]]} size={60} />
      <EqSplit x={PX} y={410} parts={[[T`180^\circ \mathbin{-} 76^\circ`, m3[0]], [T`= 104^\circ`, m3[1]]]} size={56} />
      <EqSplit x={PX} y={500} parts={[[gc(T`76^\circ \div 4`), w4[0]], [gc(T`= 19^\circ`), w4[1]]]} size={56} />
      <EqSplit x={PX} y={590} parts={[[vc(T`104^\circ \div 4`), w4[0] + 20], [vc(T`= 26^\circ`), w4[2]]]} size={56} />
      <EqSplit x={PX} y={680} parts={[[T`19^\circ + 26^\circ`, w4[3]], [gc(T`= 45^\circ`), w4[4]]]} size={60} />
      <Badge x={1750} y={540} value="45°" start={fin} />
      <Confetti x={1750} y={540} start={fin} seed={7} />
      <Chime start={fin} />
      <span style={{ display: 'none' }}>{add}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const sa = wf(scene, 0, 'same-side'.split('-')[0]);
  const an = wf(scene, 0, 'angles');
  const n180 = wf(scene, 0, 'hundred');
  const kp = wf(scene, 1, 'keep');
  const fr = wf(scene, 1, 'fraction');
  const tot = wf(scene, 1, 'total');
  const so = wf(scene, 2, 'stay');
  return (
    <>
      <Fig v={V1}>
        <Base noP st={{ A: INF, B: INF, C: INF, D: INF }} />
        <Dot p={A} start={0} /><Dot p={B} start={0} />
        <AA big start={sa} r={110} w={5} />
        <BB big start={an} r={110} w={5} />
        <AA start={fr} r={86} />
        <BB start={fr + 10} r={86} />
      </Fig>
      <EqSplit x={PX} y={320} parts={[[gc(T`\angle CAB`), sa], [T`+`, sa + 12], [vc(T`\angle DBA`), an], [T`= 180^\circ`, n180]]} size={60} />
      <Label x={PX} y={440} start={kp} center={false} size={56} weight={900} color={GRN}>Same fraction of both…</Label>
      <Label x={PX} y={530} start={tot} center={false} size={56} weight={900} color={VIO}>…is that fraction of the total</Label>
      <Label x={PX} y={650} start={at(scene, 2)} end={so - 4} center={false} w={820} size={60} weight={900}>Is the total enough?</Label>
      <SignOff start={so - 6} text="Stay curious!" />
      <span style={{ display: 'none' }}>{L2}</span>
    </>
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, the two small angles in colour, a big x° ? at P. No answer, no helper line.
const VTH: View = { s: 0.62, ox: -95, oy: -40 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How wide', <span key="u" style={{ color: RED }}>at P?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig v={VTH}>
        <Seg a={[150, 240]} b={[1150, 240]} w={8} />
        <Seg a={[150, 700]} b={[1150, 700]} w={8} />
        <Seg a={ext(A, MAIN.B, 90)[0]} b={ext(A, MAIN.B, 90)[1]} w={8} />
        <Seg a={A} b={MAIN.P} color={BLUE} w={9} /><Seg a={MAIN.B} b={MAIN.P} color={BLUE} w={9} />
        <Dot p={A} r={13} /><Dot p={MAIN.B} r={13} /><Dot p={MAIN.P} r={13} color={AMB} />
        <AA g={MAIN} r={90} w={6} />
        <BB g={MAIN} r={80} w={6} />
        <Arc at={MAIN.P} a={A} b={MAIN.B} r={60} color={AMB} w={7} fill="rgba(245,159,10,0.22)" />
        <Txt x={sc(VTH, MAIN.P)[0] + 100} y={sc(VTH, MAIN.P)[1]} size={110} color={AMB} italic>x°?</Txt>
      </Fig>
    </div>
  </ThumbFrame>
);

export type { Scene };
