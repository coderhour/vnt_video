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

export const SLUG = '2026-11-29-zigzag-bend-bisectors';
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
const TOP = gc(T`\text{top}`);
const BOT = vc(T`\text{bottom}`);
const HALF = T`1/2`;
const TOPXY: [number, number] = [300, 172]; // screen position of the 'top' label (next to A's wedge)
const BOTXY: [number, number] = [335, 632]; // ... and 'bottom' (next to B's wedge)
const W = (t: string) => <span>{t}</span>;

// ---------- the figure (off-scale, brief.md) ----------
type Pt = [number, number];
const K = {
  A: [260, 220] as Pt, B: [330, 700] as Pt, C: [1150, 220] as Pt, D: [1150, 700] as Pt,
  P: [484.9, 408.7] as Pt, Q: [801.1, 416.9] as Pt, E: [832, 700] as Pt,
  P2: [395.7, 455.0] as Pt, Q2: [877.4, 444.7] as Pt,
};
const { A, B, P, Q, E, P2, Q2 } = K;
const mRight = (p: Pt, d: number): Pt => [p[0] + d, p[1]];
const mLeft = (p: Pt, d: number): Pt => [p[0] - d, p[1]];

type View = { s: number; ox: number; oy: number };
const V0: View = { s: 1.15, ox: -60, oy: -40 }; // intro: big
const V1: View = { s: 0.8, ox: -20, oy: 30 }; // main
const VP: View = { s: 0.55, ox: 40, oy: 400 }; // pause cards
const VTR: View = { s: 0.4, ox: 30, oy: 290 }; // traps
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

type BaseProps = {
  opAQ?: number; opBQ?: number; opQ?: number; pAQ?: number[]; pBQ?: number[]; pQ?: number[]; pP?: number[];
  pA?: number[]; pB?: number[]; pC?: number[]; pD?: number[]; pArrows?: number[]; bare?: boolean; x0?: number; x1?: number; hideAP?: boolean;
};
/** Lines m and n, points A B C D, the path A-P-B and the bisectors A-Q-B. */
const Base: React.FC<BaseProps> = ({ opAQ = 1, opBQ = 1, opQ = 1, pAQ, pBQ, pQ, pP, pA, pB, pC, pD, pArrows, bare = false, x0 = 160, x1 = 1240 }) => {
  const v = useContext(VC);
  const L = lof(v);
  const arrow = (y: number, ts?: number[]) => {
    const f = useCurrentFrame();
    const p = pls(f, ts);
    const [ax, ay] = sc(v, [1180, y]);
    const sz = 16 + 10 * p;
    return <polygon points={`${ax},${ay - sz} ${ax + 2 * sz},${ay} ${ax},${ay + sz}`} fill={INK} />;
  };
  return (
    <>
      <Seg a={[x0, 220]} b={[x1, 220]} w={5} />
      <Seg a={[x0, 700]} b={[x1, 700]} w={5} />
      {arrow(220, pArrows)}
      {arrow(700, pArrows)}
      {!bare && (() => {
        const [mx, my] = sc(v, [1270, 228]);
        const [nx, ny] = sc(v, [1270, 708]);
        return (
          <>
            <Txt x={mx} y={my} italic weight={800}>m</Txt>
            <Txt x={nx} y={ny} italic weight={800}>n</Txt>
          </>
        );
      })()}
      <Seg a={A} b={P} w={5} pulses={pP} />
      <Seg a={B} b={P} w={5} pulses={pP} />
      <Seg a={A} b={Q} color={BLUE} w={5} op={opAQ} pulses={pAQ} />
      <Seg a={B} b={Q} color={BLUE} w={5} op={opBQ} pulses={pBQ} />
      {bare ? (
        <>
          <Dot p={A} /><Dot p={B} /><Dot p={K.C} /><Dot p={K.D} /><Dot p={P} /><Dot p={Q} op={opQ} />
        </>
      ) : (
        <>
          <PL p={A} label="A" dx={-34} dy={-34} pulses={pA} />
          <PL p={K.C} label="C" dx={0} dy={-42} pulses={pC} />
          <PL p={B} label="B" dx={-38} dy={40} pulses={pB} />
          <PL p={K.D} label="D" dx={0} dy={44} pulses={pD} />
          <PL p={P} label="P" dx={26 * L + 8} dy={0} pulses={pP} />
          <PL p={Q} label="Q" dx={26 * L + 12} dy={0} op={opQ} pulses={pQ} />
        </>
      )}
    </>
  );
};

/** The 84° arc + label at P (drawn 102°) and the x° arc + label at Q (drawn 51°). */
const Bends: React.FC<{ op84?: number; opX?: number; p84?: number[]; pX?: number[]; xText?: string; xColor?: string; r?: number; big?: number; dy?: number }> = ({ op84 = 1, opX = 1, p84, pX, xText = 'x°', xColor = AMB, r = 1, big = 1, dy = 0 }) => {
  const v = useContext(VC);
  const L = lof(v) * r;
  const [lx, ly] = bis(v, P, A, B, 135 * L);
  const [qx, qy] = bis(v, Q, A, B, 125 * L);
  return (
    <>
      <Arc at={P} a={A} b={B} r={80 * L} color={INK} w={4} op={op84} pulses={p84} />
      <Txt x={lx} y={ly + dy} size={52 * big} color={INK} op={op84} pulses={p84}>84°</Txt>
      <Arc at={Q} a={A} b={B} r={70 * L} color={xColor} w={4} op={opX} pulses={pX} />
      <Txt x={qx} y={qy} size={56 * big} color={xColor} italic={xText === 'x°'} op={opX} pulses={pX}>{xText}</Txt>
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
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Lines <It>m</It> and <It>n</It> are {mk(m1, 'parallel')}. Points <Pn>A</Pn> and <Pn>C</Pn> are on <It>m</It>, and <Pn>B</Pn> and <Pn>D</Pn> are on <It>n</It>.{' '}
      Segment <Pn>AQ</Pn> {mk(m2, <>cuts angle <Pn>CAP</Pn> in half</>)}, and segment <Pn>BQ</Pn> {mk(m3, <>cuts angle <Pn>DBP</Pn> in half</>)}. What is the value of <It>x</It>?
    </div>
  );
};
const CHOICES = ['21', '42', '48', '84', '96'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g1 = wf(scene, 0, 'this path');
  const g2 = wf(scene, 0, 'how much');
  return (
    <>
      <Fig v={V0}>
        <Base opQ={1} />
        <Bends pX={[g2]} p84={[wf(scene, 0, 'eighty')]} />
        <Seg a={A} b={P} color={AMB} w={14} start={g1} end={g1 + 34} op={0.6} />
        <Seg a={P} b={B} color={AMB} w={14} start={g1 + 8} end={g1 + 42} op={0.6} />
        <Seg a={A} b={Q} color={AMB} w={14} start={g2 + 6} end={g2 + 40} op={0.6} />
        <Seg a={Q} b={B} color={AMB} w={14} start={g2 + 14} end={g2 + 48} op={0.6} />
      </Fig>
      <Chip x={1010} y={395} start={wf(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const v = lerpV(V0, V1, k);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const par = wf(scene, 1, 'parallel');
  const pts = sq(scene, 1, 'a c b d', 'points');
  const cuts1 = wf(scene, 2, 'cuts');
  const cuts2 = wf(scene, 2, 'cuts', 0, 0, 1);
  const seg1 = wf(scene, 2, 'segment');
  const seg2 = wf(scene, 2, 'segment', 0, 0, 1);
  const ch = sq(scene, 3, 'twenty forty forty eighty ninety'.replace('twenty', 'twenty'), 'what is x');
  return (
    <>
      <Fig v={v}>
        <Base pArrows={[par + 6]} pA={[pts[0]]} pC={[pts[1]]} pB={[pts[2]]} pD={[pts[3]]} pAQ={[seg1]} pBQ={[seg2]} />
        <Bends p84={[wf(scene, 3, 'angle')]} pX={[wf(scene, 3, 'what')]} />
      </Fig>
      <QCard x={1070} y={130} w={810} sz={48} m1={par} m2={cuts1} m3={cuts2} />
      <ChoiceRow x={1070} y={720} size={54} start={10} pulses={[ch[0], ch[1], ch[2], ch[3], ch[4]]} />
      <span style={{ display: 'none' }}>{L3 + L4}</span>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const t2 = wf(scene, 1, 'two equal');
  return (
    <>
      <Fig v={V1}>
        <Base />
        <Bends />
        <Arc at={A} a={K.C} b={P} r={130} color={GRN} fill="rgba(12,194,129,0.16)" w={3} start={L2 + 4} ticks={[0.25, 0.75]} />
        <Arc at={B} a={K.D} b={P} r={120} color={VIO} fill="rgba(123,97,255,0.16)" w={3} start={L2 + 10} ticks={[0.25, 0.75]} />
      </Fig>
      <Label x={1080} y={140} start={0} center={false} size={60} weight={900}>What we know</Label>
      <EqSplit x={1080} y={240} parts={[[T`\text{corner at } P =`, wf(scene, 0, 'corner')], [T`84^\circ`, wf(scene, 0, 'eighty')]]} />
      <EqSplit x={1080} y={340} parts={[[T`x = \text{corner at } Q`, wf(scene, 0, 'x')]]} />
      <Label x={1080} y={460} start={L2 + 6} center={false} w={780} size={52} weight={800}>AQ and BQ: <span style={{ color: OK }}>two equal parts</span> each</Label>
      <Chip x={1080} y={620} start={t2} color={C.muted} soft size={48}>one tick = equal parts</Chip>
      <ChoiceRow x={1080} y={740} size={48} start={0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Base bare />
      <Bends />
    </Fig>
    <QCard x={60} y={130} w={1240} sz={48} />
    <ChoiceRow x={790} y={610} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: a helper line ----------
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const dimQ = 1 - 0.85 * ease(f, 0, 12);
  const Rm = mRight(A, 330);
  const Rn = mRight(B, 330);
  const hP = P[1];
  const tTop = wf(scene, 0, 'top angle');
  const tBot = wf(scene, 0, 'bottom angle');
  const e4 = wf(scene, 3, 'equal');
  const e5 = wf(scene, 4, 'equals');
  const six = sq(scene, 5, 'top bottom eighty');
  return (
    <>
      <Fig v={V1}>
        <Base opAQ={dimQ} opBQ={dimQ} opQ={dimQ} />
        <Bends opX={dimQ} dy={48} />
        {/* L1: top and bottom angles */}
        <Arc at={A} a={Rm} b={P} r={95} color={GRN} fill="rgba(12,194,129,0.16)" start={tTop} />
        <Txt x={TOPXY[0]} y={TOPXY[1]} color={GRN} start={tTop} pulses={[tTop]}>top</Txt>
        <Arc at={B} a={Rn} b={P} r={85} color={VIO} fill="rgba(123,97,255,0.16)" start={tBot} />
        <Txt x={BOTXY[0]} y={BOTXY[1]} color={VIO} start={tBot} pulses={[tBot]}>bottom</Txt>
        {/* L2: the helper line */}
        <Seg a={[160, hP]} b={[1240, hP]} color={HELP} w={4} dash="16 10" start={wf(scene, 1, 'helper')} grow={40} />
        {/* L3: two pieces */}
        <Arc at={P} a={A} b={mLeft(P, 100)} r={52} color={MET} fill="rgba(141,154,179,0.28)" start={L3 + 6} />
        <Arc at={P} a={B} b={mLeft(P, 100)} r={52} color={MET} fill="rgba(141,154,179,0.28)" start={L3 + 6} />
        {/* L4: upper piece = top (Z) */}
        <ZPath pts={[Rm, A, P, mLeft(P, 300)]} color={GRN} start={wf(scene, 3, 'z', 0)} dur={36} end={L5} />
        <Arc at={P} a={A} b={mLeft(P, 100)} r={52} color={GRN} fill="rgba(12,194,129,0.4)" start={wf(scene, 3, 'upper')} />
        {/* L5: lower piece = bottom */}
        <ZPath pts={[Rn, B, P, mLeft(P, 300)]} color={VIO} start={wf(scene, 4, 'another')} dur={36} end={L6} />
        <Arc at={P} a={B} b={mLeft(P, 100)} r={52} color={VIO} fill="rgba(123,97,255,0.4)" start={wf(scene, 4, 'lower')} />
      </Fig>
      <Chip x={1080} y={150} start={wf(scene, 1, 'strategy')} color={AMB} size={48}>Strategy: helper line</Chip>
      <EqSplit x={1080} y={250} parts={[[gc(T`\text{upper piece}`), wf(scene, 3, 'upper')], [T`=`, e4 - 6], [TOP, e4]]} />
      <Chip x={1080} y={340} start={wf(scene, 3, 'across')} color={C.muted} soft size={48}>alternate interior (Z) angles</Chip>
      <EqSplit x={1080} y={450} parts={[[vc(T`\text{lower piece}`), wf(scene, 4, 'lower')], [T`=`, e5 - 6], [BOT, e5]]} />
      <Box x={1062} y={560} w={700} h={110} start={six[2]} color={OK} pulse={six[2]} />
      <EqSplit x={1090} y={580} size={64} parts={[[TOP, six[0]], [T`+`, six[0] + 8], [BOT, six[1]], [T`= 84^\circ`, six[2]]]} />
    </>
  );
};

// ---------- solution 1: halve ----------
const Halve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const Rm = mRight(A, 330);
  const Rn = mRight(B, 330);
  const fin = lineEnd(scene, 6);
  const t42 = wf(scene, 6, 'forty');
  const hq = wf(scene, 3, 'helper');
  const z1 = wf(scene, 3, 'same');
  const z2 = wf(scene, 3, 'x', 0, 0);
  const pa = wf(scene, 4, 'half');
  const pb = wf(scene, 4, 'half', 0, 0, 1);
  const w6 = sq(scene, 5, 'half eighty');
  const [tx, ty] = bis(V1, A, Rm, Q, 330 + 40);
  const [bx, by] = [sc(V1, B)[0] + 345, sc(V1, B)[1] - 70];
  return (
    <>
      <Fig v={V1}>
        <Base opAQ={ease(f, L2, 12)} opBQ={ease(f, L3, 12)} opQ={ease(f, L2, 12)} />
        <Bends opX={ease(f, L2, 12)} op84={0.5} dy={48} />
        <Arc at={A} a={Rm} b={P} r={95} color={GRN} fill="rgba(12,194,129,0.16)" />
        <Arc at={B} a={Rn} b={P} r={85} color={VIO} fill="rgba(123,97,255,0.16)" />
        <Txt x={TOPXY[0]} y={TOPXY[1]} color={GRN}>top</Txt>
        <Txt x={BOTXY[0]} y={BOTXY[1]} color={VIO}>bottom</Txt>
        <Txt x={TOPXY[0] + 66} y={TOPXY[1] - 6} color={RED} start={0} end={L2} size={56}>?</Txt>
        <Txt x={BOTXY[0] + 110} y={BOTXY[1] - 6} color={RED} start={0} end={L2} size={56}>?</Txt>
        {/* L2: AQ keeps half of top */}
        <Arc at={A} a={Rm} b={Q} r={125} color={GRN} fill="rgba(12,194,129,0.30)" start={L2 + 6} ticks={[0.5]} />
        <Arc at={A} a={Q} b={P} r={125} color={GRN} start={L2 + 6} ticks={[0.5]} />
        <Txt x={tx} y={ty} color={GRN} start={wf(scene, 1, 'half')} pulses={[wf(scene, 1, 'half')]}>½ top</Txt>
        {/* L3 */}
        <Arc at={B} a={Rn} b={Q} r={115} color={VIO} fill="rgba(123,97,255,0.30)" start={L3 + 6} ticks={[0.5]} />
        <Arc at={B} a={Q} b={P} r={115} color={VIO} start={L3 + 6} ticks={[0.5]} />
        <Txt x={bx} y={by} color={VIO} start={wf(scene, 2, 'half')} pulses={[wf(scene, 2, 'half')]}>½ bottom</Txt>
        {/* L4: helper through Q */}
        <Seg a={[160, Q[1]]} b={[1240, Q[1]]} color={HELP} w={4} dash="16 10" start={hq} grow={40} />
        <ZPath pts={[Rm, A, Q, mLeft(Q, 300)]} color={GRN} start={z1} dur={34} end={L5} />
        <ZPath pts={[Rn, B, Q, mLeft(Q, 300)]} color={VIO} start={z2} dur={34} end={L5} />
        <Arc at={Q} a={A} b={mLeft(Q, 100)} r={46} color={GRN} fill="rgba(12,194,129,0.4)" start={z1 + 14} />
        <Arc at={Q} a={B} b={mLeft(Q, 100)} r={46} color={VIO} fill="rgba(123,97,255,0.4)" start={z2 + 14} />
      </Fig>
      <Box x={1062} y={125} w={640} h={100} start={0} color={OK} />
      <EqSplit x={1090} y={141} size={60} parts={[[TOP, 0], [T`+`, 0], [BOT, 0], [T`= 84^\circ`, 0]]} />
      <EqSplit x={1080} y={225} parts={[[T`AQ \text{ keeps }`, wf(scene, 1, 'segment')], [T`${HALF}`, wf(scene, 1, 'half')], [TOP, wf(scene, 1, 'top')]]} size={56} />
      <EqSplit x={1080} y={360} parts={[[T`BQ \text{ keeps }`, wf(scene, 2, 'segment')], [T`${HALF}`, wf(scene, 2, 'half')], [BOT, wf(scene, 2, 'bottom')]]} size={56} />
      <EqSplit x={1080} y={495} parts={[[T`x =`, wf(scene, 4, 'so')], [T`${HALF}`, pa], [TOP, pa + 4], [T`+`, wf(scene, 4, 'plus')], [T`${HALF}`, pb], [BOT, pb + 4]]} size={56} />
      <EqSplit x={1080} y={630} parts={[[T`x =`, L6 + 4], [T`${HALF} \times`, w6[0]], [T`84^\circ`, w6[1]], [gc(T`= 42^\circ`), t42]]} size={64} />
      <ChoiceRow x={1080} y={766} size={54} start={0} greenAt={t42} />
      <Confetti x={1300} y={770} start={fin} seed={4} />
      <Chime start={fin} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const Rm = mRight(A, 330);
  const dimQ = 1 - 0.85 * ease(f, 0, 12);
  const tE = wf(scene, 0, 'point');
  const tTop = wf(scene, 1, 'top');
  const eq2 = wf(scene, 1, 'equals');
  const n3 = sq(scene, 2, 'hundred eighty ninety', 'inside');
  const pp = wf(scene, 3, 'outside');
  const n5 = sq(scene, 4, 'bottom top', 'far');
  return (
    <>
      <Fig v={V1}>
        <Base opAQ={dimQ} opBQ={dimQ} opQ={dimQ} />
        <Bends opX={dimQ} p84={[pp, pp + 40]} />
        {/* L1: stretch AP to E */}
        <Seg a={P} b={E} color={INK} w={5} dash="12 9" start={wf(scene, 0, 'stretch')} grow={40} />
        <PL p={E} label="E" dx={32} dy={38} start={tE} pulses={[tE]} />
        {/* L2: AEB = top */}
        <Arc at={A} a={Rm} b={P} r={95} color={GRN} fill="rgba(12,194,129,0.16)" start={tTop - 30} />
        <ZPath pts={[Rm, A, E, mLeft(E, 330)]} color={GRN} start={wf(scene, 1, 'z')} dur={36} end={L3} />
        <Arc at={E} a={A} b={B} r={80} color={GRN} fill="rgba(12,194,129,0.3)" start={wf(scene, 1, 'angle')} />
        {/* L3: triangle PBE */}
        <Poly pts={[P, B, E]} fill="rgba(245,159,10,0.14)" start={wf(scene, 2, 'triangle')} />
        <Seg a={A} b={E} color={AMB} w={14} op={0.5} start={wf(scene, 2, 'straight')} end={n3[0]} />
        <Arc at={P} a={B} b={E} r={58} color={AMB} fill="rgba(245,159,10,0.3)" start={n3[0] - 4} />
        {/* L5: far angles */}
        <Arc at={B} a={E} b={P} r={85} color={VIO} fill="rgba(123,97,255,0.3)" start={n5[0] - 6} />
      </Fig>
      <EqSplit x={1080} y={170} parts={[[T`\angle AEB =`, eq2 - 4], [TOP, tTop]]} />
      <EqSplit x={1080} y={270} parts={[[T`180^\circ`, n3[0]], [T`\mathbin{-} 84^\circ`, wf(scene, 2, 'minus')], [T`= 96^\circ`, n3[2]]]} />
      <Chip x={1080} y={380} start={pp} color={AMB} size={48}>outside angle</Chip>
      <EqSplit x={1080} y={480} parts={[[T`84^\circ =`, wf(scene, 4, 'outside')], [BOT, n5[0]], [T`+`, n5[0] + 6], [TOP, n5[1]]]} />
      <Chip x={1080} y={552} start={wf(scene, 4, 'halve')} color={C.muted} soft size={48}>→ halve it, as before</Chip>
      <Chip x={1080} y={640} start={wf(scene, 5, 'when')} color={GRN} size={50}>When to use it</Chip>
      <Label x={1080} y={714} start={wf(scene, 5, 'rather')} center={false} w={790} size={48} weight={800}>You'd rather spot a triangle, instead of drawing a new line.</Label>
      <span style={{ display: 'none' }}>{L2 + L4 + L5 + L6}</span>
    </>
  );
};

// ---------- traps ----------
const CW = 630, CH = 350;
const CARDS: [number, number][] = [[580, 130], [1240, 130], [580, 500], [1240, 500]];
const TCard: React.FC<{ k: number; scene: Scene; children: React.ReactNode }> = ({ k, scene, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARDS[k];
  const s = at(scene, 2 * k);
  const e = at(scene, 2 * k + 2);
  if (f < s) return null;
  const dim = f >= e ? 0.4 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, opacity: dim * ease(f, s, 8) }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
};
const Head: React.FC<{ v: string; start: number; strikeAt?: number }> = ({ v, start, strikeAt }) => (
  <>
    <Label x={28} y={14} start={start} center={false} size={60} weight={900} color={RED}>{`x = ${v}°?`}</Label>
    {strikeAt !== undefined && <Strike x={22} y={52} w={250} start={strikeAt} />}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const h96 = wf(scene, 2, 'ninety');
  const n180 = sq(scene, 2, 'eighty hundred', 'ninety six');
  const w21 = sq(scene, 4, 'twenty eighty forty twenty');
  const n48 = sq(scene, 6, 'forty eighty hundred halved');
  return (
    <>
      <Fig v={VTR}>
        <Base bare />
        <Bends r={0.8} />
        <Arc at={Q} a={A} b={B} r={105 * lof(VTR)} color={RED} dash="10 8" start={L1 + 10} end={L2 + 40} w={4} />
      </Fig>
      {/* 84 */}
      <TCard k={0} scene={scene}>
        <Head v="84" start={wf(scene, 0, 'eighty')} strikeAt={wf(scene, 1, 'half')} />
        <Label x={28} y={86} start={wf(scene, 0, 'stopping')} center={false} w={580} size={48} color={RED}>only the total, not cut</Label>
        <Label x={28} y={160} start={wf(scene, 1, 'half')} center={false} w={580} size={48}>Q keeps half of each angle, so x is half of P's bend</Label>
      </TCard>
      {/* 96 */}
      <TCard k={1} scene={scene}>
        <Head v="96" start={h96} strikeAt={wf(scene, 3, 'share', 0, 0, 0) + 40} />
        <EqSplit x={28} y={95} size={56} color={RED} parts={[[T`180^\circ`, n180[1]], [T`\mathbin{-} 84^\circ`, n180[0]], [T`= 96^\circ`, lineEnd(scene, 2)]]} />
        <svg width={260} height={150} style={{ position: 'absolute', left: 24, top: 165 }}>
          <Mini start={L4} k={0} />
        </svg>
        <Label x={28} y={283} start={wf(scene, 3, 'hundred')} center={false} size={48} color={OK}>180°</Label>
        <Label x={300} y={215} start={wf(scene, 3, 'bends')} center={false} w={310} size={48} color={RED}>✗ no shared line</Label>
      </TCard>
      {/* 21 */}
      <TCard k={2} scene={scene}>
        <Head v="21" start={w21[0]} strikeAt={wf(scene, 5, 'once') + 20} />
        <Label x={165} y={92} start={w21[2] - 6} center size={48} color={MET}>÷ 2</Label>
        <Label x={385} y={92} start={w21[3] - 6} center size={48} color={RED}>÷ 2</Label>
        <Eq x={28} y={150} start={w21[1]} tex={T`84`} size={56} />
        <Eq x={100} y={150} start={w21[2]} tex={T`\;\longrightarrow\; 42`} size={56} />
        <Eq x={320} y={150} start={w21[3]} tex={T`\textcolor{#ef4343}{\;\longrightarrow\; 21}`} size={56} />
        <Strike x={330} y={186} w={100} start={L6 + 10} />
        <Label x={28} y={250} start={L6 + 4} center={false} size={48} color={GRN}>top ÷ 2</Label>
        <Label x={290} y={250} start={L6 + 10} center={false} size={48} color={VIO}>bottom ÷ 2</Label>
      </TCard>
      {/* 48 */}
      <TCard k={3} scene={scene}>
        <Head v="48" start={wf(scene, 6, 'forty')} strikeAt={L8 + 40} />
        <EqSplit x={28} y={92} size={56} color={RED} parts={[[T`(180^\circ - 84^\circ)`, n48[2]], [T`\div 2`, n48[3]]]} />
        <Eq x={28} y={245} start={n48[3] + 14} tex={T`= 48^\circ`} size={56} color={RED} />
        <Label x={28} y={172} start={L8 + 4} center={false} size={48} color={RED}>↑ 96 trap</Label>
        <Label x={300} y={172} start={wf(scene, 7, 'cut')} center={false} size={48} color={VIO}>↑ halving</Label>
      </TCard>
      <span style={{ display: 'none' }}>{L3 + L5 + L7}</span>
    </>
  );
};
/** A straight line split by a ray into two green angles (a linear pair). */
const Mini: React.FC<{ start: number; k: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10)}>
      <line x1={10} y1={110} x2={250} y2={110} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <line x1={130} y1={110} x2={178} y2={20} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d="M 170 110 A 40 40 0 0 0 150 75" fill="rgba(33,196,93,0.3)" stroke={OK} strokeWidth={5} />
      <path d="M 90 110 A 40 40 0 0 1 125 72" fill="rgba(33,196,93,0.15)" stroke={OK} strokeWidth={5} />
    </g>
  );
};

// ---------- variant ----------
const VQ = 'Same parallel lines. Angle APB is 105°. Segment AQ makes angle CAQ one third of angle CAP, and segment BQ makes angle DBQ one third of angle DBP. What is x?';
const Rv = mRight(A, 330);
const Rvb = mRight(B, 330);
const dirA = (deg: number): Pt => [A[0] + 300 * Math.cos((deg * Math.PI) / 180), A[1] + 300 * Math.sin((deg * Math.PI) / 180)];
/** The variant figure: lines, A, B, C, D, P', Q', segments and the 105° / x° arcs. */
const VarFig: React.FC<{ p105?: number[]; pX?: number[]; bare?: boolean; dy?: number }> = ({ p105, pX, bare = false, dy = 0 }) => {
  const v = useContext(VC);
  const L = lof(v);
  const [lx, ly] = bis(v, P2, A, B, 125 * L);
  const [qx, qy] = bis(v, Q2, A, B, 120 * L);
  return (
    <>
      <Seg a={[160, 220]} b={[1240, 220]} /><Seg a={[160, 700]} b={[1240, 700]} />
      <Seg a={A} b={P2} /><Seg a={B} b={P2} />
      <Seg a={A} b={Q2} color={BLUE} /><Seg a={B} b={Q2} color={BLUE} />
      {bare ? (
        <><Dot p={A} /><Dot p={B} /><Dot p={K.C} /><Dot p={K.D} /><Dot p={P2} /><Dot p={Q2} /></>
      ) : (
        <>
          <PL p={A} label="A" dx={-34} dy={-34} /><PL p={K.C} label="C" dx={0} dy={-42} />
          <PL p={B} label="B" dx={-38} dy={40} /><PL p={K.D} label="D" dx={0} dy={44} />
          <PL p={P2} label="P" dx={26 * L + 8} dy={0} /><PL p={Q2} label="Q" dx={26 * L + 12} dy={0} />
        </>
      )}
      <Arc at={P2} a={A} b={B} r={75 * L} color={INK} pulses={p105} />
      <Txt x={lx} y={ly + dy} size={52} pulses={p105}>105°</Txt>
      <Arc at={Q2} a={A} b={B} r={65 * L} color={AMB} pulses={pX} />
      <Txt x={qx} y={qy} size={56} color={AMB} italic pulses={pX}>x°</Txt>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const v1 = wf(scene, 0, 'hundred');
  const t2 = wf(scene, 1, 'third');
  const t3 = wf(scene, 2, 'third');
  return (
    <>
      <Fig v={V1}>
        <VarFig p105={[v1]} pX={[wf(scene, 2, 'what')]} />
        {/* L2: the top angle in three parts */}
        <Arc at={A} a={Rv} b={P2} r={140} color={GRN} fill="rgba(12,194,129,0.14)" start={wf(scene, 1, 'segment')} ticks={[1 / 6, 0.5, 5 / 6]} />
        <Seg a={A} b={dirA(40)} color={GRN} w={4} dash="10 8" start={wf(scene, 1, 'segment')} />
        <Arc at={A} a={Rv} b={Q2} r={140} color={GRN} fill="rgba(12,194,129,0.30)" w={5} start={t2} />
        {/* L3: the bottom angle */}
        <Arc at={B} a={Rvb} b={P2} r={125} color={VIO} fill="rgba(123,97,255,0.14)" start={wf(scene, 2, 'segment')} ticks={[1 / 6, 0.5, 5 / 6]} />
        <Arc at={B} a={Rvb} b={Q2} r={125} color={VIO} fill="rgba(123,97,255,0.30)" w={5} start={t3} />
      </Fig>
      <Chip x={1080} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={1080} y={250} parts={[[gc(T`\angle CAQ`), wf(scene, 1, 'angle')], [T`= \dfrac{1}{3}`, t2], [gc(T`\angle CAP`), wf(scene, 1, 'angle', 0, 0, 1)]]} size={56} />
      <EqSplit x={1080} y={400} parts={[[vc(T`\angle DBQ`), wf(scene, 2, 'angle')], [T`= \dfrac{1}{3}`, t3], [vc(T`\angle DBP`), wf(scene, 2, 'angle', 0, 0, 1)]]} size={56} />
      <Eq x={1080} y={560} start={wf(scene, 2, 'what')} tex={T`x = \;?`} size={72} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <VarFig bare />
    </Fig>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 }}>{VQ}</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const fin = lineEnd(scene, 3);
  const hp = wf(scene, 0, 'total');
  const hq = wf(scene, 1, 'helper');
  const w3 = sq(scene, 2, 'third hundred');
  return (
    <>
      <Fig v={V1}>
        <VarFig dy={48} />
        <Arc at={A} a={Rv} b={P2} r={140} color={GRN} fill="rgba(12,194,129,0.14)" />
        <Arc at={A} a={Rv} b={Q2} r={140} color={GRN} fill="rgba(12,194,129,0.30)" w={5} />
        <Arc at={B} a={Rvb} b={P2} r={125} color={VIO} fill="rgba(123,97,255,0.14)" />
        <Arc at={B} a={Rvb} b={Q2} r={125} color={VIO} fill="rgba(123,97,255,0.30)" w={5} />
        <Seg a={[160, P2[1]]} b={[1240, P2[1]]} color={HELP} w={4} dash="16 10" start={hp} end={hp + 48} grow={20} />
        <Seg a={[160, Q2[1]]} b={[1240, Q2[1]]} color={HELP} w={4} dash="16 10" start={hq} grow={30} />
        <Arc at={Q2} a={A} b={mLeft(Q2, 100)} r={46} color={GRN} fill="rgba(12,194,129,0.4)" start={hq + 20} />
        <Arc at={Q2} a={B} b={mLeft(Q2, 100)} r={46} color={VIO} fill="rgba(123,97,255,0.4)" start={hq + 20} />
      </Fig>
      <EqSplit x={1080} y={165} size={60} parts={[[TOP, wf(scene, 0, 'top')], [T`+`, wf(scene, 0, 'plus')], [BOT, wf(scene, 0, 'bottom')], [T`= 105^\circ`, wf(scene, 0, 'hundred')]]} />
      <EqSplit x={1080} y={285} size={56} parts={[[T`x =`, L2 + 4], [T`\dfrac{1}{3}`, wf(scene, 1, 'third')], [TOP, wf(scene, 1, 'top')], [T`+`, wf(scene, 1, 'plus')], [T`\dfrac{1}{3}`, wf(scene, 1, 'third', 0, 0, 1)], [BOT, wf(scene, 1, 'bottom')]]} />
      <EqSplit x={1080} y={450} size={64} parts={[[T`x =`, L3 + 4], [T`1/3 \times`, w3[0]], [T`105^\circ`, w3[1]], [gc(T`= 35^\circ`), wf(scene, 3, 'thirty')]]} />
      <Badge x={1560} y={700} value="35°" start={fin} />
      <Confetti x={1560} y={700} start={fin} seed={7} />
      <Chime start={fin} />
      <span style={{ display: 'none' }}>{L4}</span>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = wf(scene, 0, 'two');
  return (
    <>
      <Fig v={V1}>
        <Seg a={[160, 220]} b={[1240, 220]} end={L2} /><Seg a={[160, 700]} b={[1240, 700]} end={L2} />
        <Seg a={A} b={P} end={L2} /><Seg a={B} b={P} end={L2} />
        <Arc at={A} a={Rv} b={P} r={95} color={GRN} fill="rgba(12,194,129,0.3)" start={g} end={L2} />
        <Arc at={B} a={Rvb} b={P} r={85} color={VIO} fill="rgba(123,97,255,0.3)" start={g + 14} end={L2} />
        <Arc at={P} a={A} b={B} r={80} color={AMB} fill="rgba(245,159,10,0.2)" start={wf(scene, 0, 'bend')} end={L2} />
      </Fig>
      <EqSplit x={1080} y={300} size={60} end={L2} parts={[[T`\text{bend} =`, wf(scene, 0, 'bend')], [gc(T`\text{green}`), g], [T`+`, g + 10], [vc(T`\text{purple}`), g + 14]]} />
      <Label x={960} y={240} start={wf(scene, 1, 'find')} end={L3 + 400} size={74} weight={900} color={GRN}>Find the total first</Label>
      <Label x={960} y={350} start={wf(scene, 1, 'cut')} end={L3 + 400} size={64} weight={800}>then cut it:</Label>
      <Eq x={960} y={470} center start={wf(scene, 1, 'half')} end={L3 + 400} tex={T`\dfrac{1}{2}, \; \dfrac{1}{3}, \; \dots`} size={80} color={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy zigzagging!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': Split,
  'sol1-halve': Halve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale zigzag, 84° at P, a big x° ? at Q. No answer, no choices.
const VTH: View = { s: 0.64, ox: -120, oy: -15 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['84° at P.', <span key="u" style={{ color: RED }}>At Q?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Fig v={VTH}>
        <Seg a={[200, 220]} b={[1180, 220]} w={8} />
        <Seg a={[200, 700]} b={[1180, 700]} w={8} />
        <Seg a={A} b={P} w={8} /><Seg a={B} b={P} w={8} />
        <Seg a={A} b={Q} color={BLUE} w={9} /><Seg a={B} b={Q} color={BLUE} w={9} />
        <Dot p={A} r={13} /><Dot p={B} r={13} /><Dot p={P} r={13} /><Dot p={Q} r={13} color={AMB} />
        <Arc at={P} a={A} b={B} r={62} color={INK} w={7} fill="rgba(51,51,51,0.10)" />
        <Txt x={sc(VTH, P)[0] + 38} y={sc(VTH, P)[1] + 42} size={60}>P</Txt>
        <Txt x={sc(VTH, Q)[0] + 4} y={sc(VTH, Q)[1] - 58} size={60} color={AMB}>Q</Txt>
        <Txt x={bis(VTH, P, A, B, 135)[0]} y={bis(VTH, P, A, B, 135)[1]} size={60}>84°</Txt>
        <Arc at={Q} a={A} b={B} r={56} color={AMB} w={7} fill="rgba(245,159,10,0.22)" />
        <Txt x={sc(VTH, Q)[0] + 95} y={sc(VTH, Q)[1] - 4} size={100} color={AMB} italic>x°?</Txt>
      </Fig>
    </div>
  </ThumbFrame>
);

export type { Scene };
