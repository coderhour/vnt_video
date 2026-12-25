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

export const SLUG = '2026-12-24-corner-p-cut-in-half';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLUE = C.blue;
const INK = C.ink;
const HELP = '#5b6478';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- the figures (off scale, brief.md / verify.py) ----------
type Pt = [number, number];
type F4 = { A: Pt; B: Pt; P: Pt; Q: Pt };
const M: F4 = { A: [706, 220], B: [945, 700], P: [1000, 390], Q: [335, 700] };
const VR: F4 = { A: [813, 220], B: [1019, 700], P: [1130, 450], Q: [197, 700] };
const mRight = (p: Pt, d: number): Pt => [p[0] + d, p[1]];
const mLeft = (p: Pt, d: number): Pt => [p[0] - d, p[1]];

const V0: View = { s: 1, ox: -20, oy: -10 };

const V1: View = { s: 0.8, ox: 0, oy: 30 };
const VP: View = { s: 0.55, ox: 40, oy: 400 };
const VTR: View = { s: 0.4, ox: 30, oy: 290 };

type View = { s: number; ox: number; oy: number };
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


// ---------- shared figure pieces ----------
const MET = '#8d9ab3';
const CHOICES = ['19', '24', '38', '43', '62'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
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

type BaseProps = { F?: F4; opQ?: number; qAt?: number; pP?: number[]; pQ?: number[]; pArrows?: number[]; bare?: boolean; thick?: number; pdy?: number; bareLabels?: boolean };
/** Lines m and n, A, B, P, Q and the segments PA, PB, PQ. */
const Base: React.FC<BaseProps> = ({ F = M, opQ = 1, qAt = -100, pP, pQ, pArrows, bare = false, thick = 5, pdy = 0, bareLabels = false }) => {
  const v = useContext(VC);
  const f = useCurrentFrame();
  const L = lof(v);
  const { A, B, P, Q } = F;
  const arrow = (y: number) => {
    const [ax, ay] = sc(v, [1180, y]);
    const sz = 16 + 10 * pls(f, pArrows);
    return <polygon points={`${ax},${ay - sz} ${ax + 2 * sz},${ay} ${ax},${ay + sz}`} fill={INK} />;
  };
  const [mx, my] = sc(v, [1262, 228]);
  const [nx, ny] = sc(v, [1262, 708]);
  return (
    <>
      <Seg a={[100, 220]} b={[1240, 220]} w={thick} />
      <Seg a={[100, 700]} b={[1240, 700]} w={thick} />
      {arrow(220)}
      {arrow(700)}
      {!bare && (
        <>
          <Txt x={mx} y={my} italic weight={800}>m</Txt>
          <Txt x={nx} y={ny} italic weight={800}>n</Txt>
        </>
      )}
      <Seg a={A} b={P} w={thick} pulses={pP} />
      <Seg a={B} b={P} w={thick} pulses={pP} />
      <Seg a={Q} b={P} color={BLUE} w={thick} op={opQ} start={qAt} grow={qAt > -100 ? 24 : 0} pulses={pQ} />
      {bare && !bareLabels ? (
        <><Dot p={A} /><Dot p={B} /><Dot p={P} /><Dot p={Q} op={opQ} start={qAt} /></>
      ) : (
        <>
          <PL p={A} label="A" dx={-34} dy={-34} />
          <PL p={B} label="B" dx={24} dy={42} />
          <PL p={P} label="P" dx={26 * L + 8} dy={pdy} pulses={pP} />
          <PL p={Q} label="Q" dx={0} dy={44} op={opQ} start={qAt} pulses={pQ} />
        </>
      )}
    </>
  );
};

type St = { a?: number; b?: number; x?: number; t?: number };
/** The marked angles: at A (with m), at B (with n), x at Q, and the equal tick arcs at P. */
const Bends: React.FC<{ F?: F4; vals?: [string, string]; st?: St; pa?: number[]; pb?: number[]; px?: number[]; opX?: number; pt?: number[]; xText?: string }> = ({ F = M, vals = ['24°', '62°'], st = {}, pa, pb, px, opX = 1, pt, xText = 'x°' }) => {
  const v = useContext(VC);
  const L = lof(v);
  const { A, B, P, Q } = F;
  const Rm = mRight(A, 330), Rn = mRight(B, 330), Rq = mRight(Q, 330);
  const [ax, ay] = bis(v, A, Rm, P, 150 * L);
  const [bx, by] = bis(v, B, Rn, P, 125 * L);
  const [qx, qy] = bis(v, Q, Rq, P, 165 * L);
  const s = (k?: number) => (k === undefined ? -100 : k);
  const showT = st.t !== undefined;
  return (
    <>
      <Arc at={A} a={Rm} b={P} r={80 * L} color={GRN} fill="rgba(12,194,129,0.16)" start={s(st.a)} pulses={pa} />
      <Txt x={ax} y={ay} size={52} color={GRN} start={s(st.a)} pulses={pa}>{vals[0]}</Txt>
      <Arc at={B} a={Rn} b={P} r={70 * L} color={VIO} fill="rgba(123,97,255,0.16)" start={s(st.b)} pulses={pb} />
      <Txt x={bx} y={by} size={52} color={VIO} start={s(st.b)} pulses={pb}>{vals[1]}</Txt>
      <Arc at={Q} a={Rq} b={P} r={85 * L} color={AMB} fill="rgba(245,159,10,0.2)" start={s(st.x)} op={opX} pulses={px} />
      <Txt x={qx} y={qy} size={56} color={AMB} italic start={s(st.x)} op={opX} pulses={px}>{xText}</Txt>
      {showT && (
        <>
          <Arc at={P} a={A} b={Q} r={68 * L} color={BLUE} w={4} ticks={[0.5]} start={s(st.t)} pulses={pt} />
          <Arc at={P} a={Q} b={B} r={68 * L} color={BLUE} w={4} ticks={[0.5]} start={s(st.t)} pulses={pt} />
        </>
      )}
    </>
  );
};

/** A ray from `at` that swings from a to b (a filled pie). */
const Sweep: React.FC<{ at: Pt; a: Pt; b: Pt; r: number; color: string; start: number; dur?: number; end?: number }> = ({ at: V, a, b, r, color, start, dur = 30, end = INF }) => {
  const f = useCurrentFrame();
  const v = useContext(VC);
  if (f < start || f >= end) return null;
  const [vx, vy] = sc(v, V);
  const a1 = angOf(v, V, a);
  const d = wrap(angOf(v, V, b) - a1);
  const k = ease(f, start, dur);
  const th = a1 + d * k;
  const sw = d > 0 ? 1 : 0;
  const x1 = vx + r * Math.cos(a1), y1 = vy + r * Math.sin(a1);
  const x2 = vx + r * Math.cos(th), y2 = vy + r * Math.sin(th);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <path d={`M ${vx} ${vy} L ${x1} ${y1} A ${r} ${r} 0 0 ${sw} ${x2} ${y2} Z`} fill={color} opacity={0.22} />
      <line x1={vx} y1={vy} x2={x2} y2={y2} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

/** Frame near the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- question card ----------
const Pn: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontWeight: 800 }}>{children}</span>;
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontWeight: 800 }}>{children}</i>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Lines <It>m</It> and <It>n</It> are {mk(m1, 'parallel')}. Point <Pn>P</Pn> is between the lines. Segment <Pn>PQ</Pn> {mk(m2, <>cuts angle <Pn>APB</Pn> in half</>)}, with <Pn>Q</Pn> on <It>n</It>.{' '}
      <Pn>24°</Pn> at <Pn>A</Pn>, <Pn>62°</Pn> at <Pn>B</Pn>. What is the value of <It>x</It>?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g = at(scene, 0, 0.62);
  const [qx, qy] = bis(V0, M.Q, mRight(M.Q, 330), M.P, 165);
  return (
    <>
      <Fig v={V0}>
        <Base qAt={20} pP={[g]} />
        <Arc at={M.Q} a={mRight(M.Q, 330)} b={M.P} r={85} color={AMB} fill="rgba(245,159,10,0.2)" start={50} pulses={[g]} />
        <Txt x={qx} y={qy} size={60} color={AMB} italic start={50} pulses={[g]}>x°</Txt>
        <Seg a={M.A} b={M.P} color={AMB} w={14} start={4} end={40} op={0.6} />
        <Seg a={M.P} b={M.B} color={AMB} w={14} start={12} end={48} op={0.6} />
        <Arc at={M.P} a={M.A} b={M.Q} r={68} color={BLUE} w={4} ticks={[0.5]} start={28} />
        <Arc at={M.P} a={M.Q} b={M.B} r={68} color={BLUE} w={4} ticks={[0.5]} start={28} />
      </Fig>
      <Chip x={1330} y={400} start={at(scene, 0, 0.6)} color={VIO} size={56}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const v = lerpV(V0, V1, k);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const par = L2 + 40;
  return (
    <>
      <Fig v={v}>
        <Base pArrows={[par]} qAt={L3 + 8} pP={[L2 + 100]} />
        <Bends st={{ a: L4 + 20, b: L4 + 80, x: L5 + 6 }} pa={[L4 + 20]} pb={[L4 + 80]} px={[L5 + 6]} />
      </Fig>
      <QCard x={1070} y={130} w={810} sz={46} m1={par} m2={L3 + 30} />
      <ChoiceRow x={1070} y={720} size={54} start={L2} pulses={[L5 + 20, L5 + 44, L5 + 66, L5 + 90, L5 + 112]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0), L2 = at(scene, 1);
  const { A, B, P, Q } = M;
  const [h1x, h1y] = bis(V1, P, A, Q, 120, 0.5);
  const [h2x, h2y] = bis(V1, P, Q, B, 120, 0.5);
  return (
    <>
      <Fig v={V1}>
        <Base />
        <Bends st={{ a: 0, b: 0, x: 0, t: L2 + 6 }} pa={[L1 + 20]} pb={[L1 + 50]} px={[L1 + 80]} />
        <Txt x={h1x - 40} y={h1y - 6} size={60} color={BLUE} start={L2 + 30}>?</Txt>
        <Txt x={h2x - 8} y={h2y + 6} size={60} color={BLUE} start={L2 + 40}>?</Txt>
      </Fig>
      <Label x={1080} y={150} start={0} center={false} w={790} size={52}>Each marked angle: a parallel line, going right, and a segment to P</Label>
      <Chip x={1080} y={430} start={L2 + 6} color={BLUE} size={52}>two equal angles at P</Chip>
      <Label x={1080} y={540} start={L2 + 50} center={false} w={790} size={48}>Their size? Not known yet.</Label>
      <ChoiceRow x={1080} y={740} size={48} start={0} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Base bare bareLabels />
      <Bends st={{ t: 0 }} />
    </Fig>
    <QCard x={60} y={130} w={1240} sz={48} />
    <ChoiceRow x={790} y={610} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: helper line ----------
const HL = (y: number): [Pt, Pt] => [[100, y], [1240, y]];
const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const { A, B, P } = M;
  const hlL = mLeft(P, 120);
  const dimQ = 1 - 0.85 * ease(f, 0, 12) + 0.85 * ease(f, L6 + 10, 14);
  const [h0, h1] = HL(P[1]);
  const [ux, uy] = bis(V1, P, A, hlL, 215);
  const [lx, ly] = bis(V1, P, hlL, B, 115);
  const [t1x, t1y] = bis(V1, P, A, M.Q, 120);
  const [t2x, t2y] = bis(V1, P, M.Q, B, 120);
  return (
    <>
      <Fig v={V1}>
        <Base pdy={-36} opQ={dimQ} />
        <Bends st={{ a: 0, b: 0, x: 0 }} opX={dimQ} />
        <Seg a={h0} b={h1} color={HELP} w={4} dash="16 10" start={L1 + 20} grow={40} />
        <Arc at={P} a={A} b={hlL} r={52} color={MET} fill="rgba(141,154,179,0.28)" start={L2 + 30} end={L6 + 4} />
        <Arc at={P} a={hlL} b={B} r={52} color={MET} fill="rgba(141,154,179,0.28)" start={L2 + 30} end={L6 + 4} />
        <ZPath pts={[mRight(A, 330), A, P, mLeft(P, 300)]} color={GRN} start={L3 + 20} dur={36} end={L4} />
        <Arc at={P} a={A} b={hlL} r={52} color={GRN} fill="rgba(12,194,129,0.4)" start={L3 + 30} end={L6 + 4} />
        <Txt x={ux} y={uy} size={52} color={GRN} start={L3 + 50} end={L6 + 4}>24°</Txt>
        <ZPath pts={[mRight(B, 220), B, P, mLeft(P, 300)]} color={VIO} start={L4 + 20} dur={36} end={L5} />
        <Arc at={P} a={hlL} b={B} r={52} color={VIO} fill="rgba(123,97,255,0.4)" start={L4 + 30} end={L6 + 4} />
        <Txt x={lx} y={ly} size={52} color={VIO} start={L4 + 50} end={L6 + 4}>62°</Txt>
        <Arc at={P} a={A} b={M.Q} r={72} color={BLUE} w={5} ticks={[0.5]} fill="rgba(75,120,255,0.12)" start={L6 + 8} />
        <Arc at={P} a={M.Q} b={B} r={72} color={BLUE} w={5} ticks={[0.5]} fill="rgba(75,120,255,0.12)" start={L6 + 8} />
        <Txt x={t1x - 70} y={t1y - 30} size={52} color={BLUE} start={L6 + 24}>43°</Txt>
        <Txt x={t2x - 8} y={t2y + 6} size={52} color={BLUE} start={L6 + 30}>43°</Txt>
      </Fig>
      <Chip x={1080} y={140} start={L1 + 10} color={HELP} size={48}>helper line through P</Chip>
      <EqSplit x={1080} y={250} parts={[[gc(T`\text{upper}`), L3 + 24], [T`= 24^\circ`, L3 + 50]]} size={56} />
      <EqSplit x={1080} y={350} parts={[[vc(T`\text{lower}`), L4 + 24], [T`= 62^\circ`, L4 + 50]]} size={56} />
      <EqSplit x={1080} y={470} parts={[[T`24^\circ + 62^\circ`, L5 + 10], [T`= 86^\circ`, L5 + 50]]} size={64} />
      <EqSplit x={1080} y={600} parts={[[T`86^\circ \div 2`, L6 + 8], [T`= 43^\circ`, L6 + 40]]} size={64} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5] = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const { B, P, Q } = M;
  const fin = lineEnd(scene, 5);
  const [tx, ty] = bis(V1, P, Q, B, 125);
  const [bx, by] = bis(V1, B, Q, P, 140, 0.25);
  const [ex, ey] = bis(V1, B, mRight(B, 330), P, 105);
  const [qx, qy] = bis(V1, Q, mRight(Q, 330), P, 165);
  return (
    <>
      <Fig v={V1}>
        <Base />
        <Poly pts={[P, Q, B]} fill="rgba(75,120,255,0.10)" start={0} />
        <Arc at={P} a={Q} b={B} r={70} color={BLUE} w={5} fill="rgba(75,120,255,0.3)" start={L1 + 6} />
        <Txt x={tx - 6} y={ty} size={52} color={BLUE} start={L1 + 20}>43°</Txt>
        <Arc at={B} a={mRight(B, 330)} b={P} r={56} color={VIO} dash="10 8" fill="rgba(123,97,255,0.12)" start={L2 + 6} />
        <Txt x={ex} y={ey} size={50} color={VIO} start={L2 + 30}>62°</Txt>
        <Arc at={B} a={Q} b={P} r={80} color={VIO} w={5} fill="rgba(123,97,255,0.3)" start={L2 + 40} />
        <Txt x={bx} y={by} size={52} color={VIO} start={L3 + 10}>118°</Txt>
        <Arc at={Q} a={mRight(Q, 330)} b={P} r={85} color={AMB} fill="rgba(245,159,10,0.3)" start={L5 + 30} pulses={[L5 + 30, fin]} />
        <Txt x={qx} y={qy} size={56} color={AMB} italic start={L5 + 30} pulses={[L5 + 30, fin]}>x°</Txt>
      </Fig>
      <EqSplit x={1080} y={150} parts={[[vc(T`180^\circ - 62^\circ`), L2 + 30], [T`= 118^\circ`, L3 + 14]]} size={56} />
      <Chip x={1080} y={270} start={L4 + 20} color={BLUE} soft size={48}>angles in PQB add to 180°</Chip>
      <EqSplit x={1080} y={370} parts={[[T`43^\circ + 118^\circ + x`, L4 + 40], [T`= 180^\circ`, L4 + 80]]} size={56} />
      <EqSplit x={1080} y={480} parts={[[T`x = 180^\circ`, L5 + 10], [T`- 118^\circ`, L5 + 40], [T`- 43^\circ`, L5 + 60], [gc(T`= 19^\circ`), fin]]} size={52} />
      <ChoiceRow x={1080} y={700} size={48} start={0} greenAt={fin} />
      <Confetti x={1140} y={740} start={fin} seed={5} />
      <Chime start={fin} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const { A, P, Q } = M;
  const hlL = mLeft(P, 120);
  const [h0, h1] = HL(P[1]);
  const [ux, uy] = bis(V1, P, A, hlL, 215);
  const [wx, wy] = bis(V1, P, hlL, Q, 255);
  return (
    <>
      <Fig v={V1}>
        <Base pdy={-36} />
        <Bends st={{ a: 0, b: 0, x: 0 }} />
        <Seg a={h0} b={h1} color={HELP} w={4} dash="16 10" start={L1 + 10} grow={30} />
        <Sweep at={P} a={A} b={hlL} r={230} color={GRN} start={L2 + 30} dur={40} end={L4} />
        <Txt x={ux} y={uy} size={52} color={GRN} start={L2 + 60} end={L4}>24°</Txt>
        <Sweep at={P} a={hlL} b={Q} r={230} color={AMB} start={L3 + 20} dur={40} end={L4} />
        <Arc at={P} a={hlL} b={Q} r={190} color={AMB} w={6} fill="rgba(245,159,10,0.3)" start={L4 + 20} />
        <Txt x={wx} y={wy} size={50} color={AMB} start={L4 + 50}>19°</Txt>
        <ZPath pts={[mRight(Q, 330), Q, P, mLeft(P, 300)]} color={AMB} start={L5 + 6} dur={40} end={L6 + 40} />
      </Fig>
      <Chip x={1080} y={140} start={L1 + 20} color={HELP} size={48}>back to the helper line</Chip>
      <EqSplit x={1080} y={250} parts={[[gc(T`\text{PA} \to \text{helper}`), L2 + 30], [T`= 24^\circ`, L2 + 70]]} size={52} />
      <EqSplit x={1080} y={350} parts={[[T`\text{PA} \to \text{PQ}`, L3 + 20], [T`= 43^\circ`, L3 + 60]]} size={52} />
      <EqSplit x={1080} y={470} parts={[[T`43^\circ - 24^\circ`, L4 + 10], [gc(T`= 19^\circ`), L4 + 50]]} size={64} />
      <EqSplit x={1080} y={590} parts={[[T`x = 19^\circ`, L5 + 40]]} size={64} />
      <Chip x={1080} y={690} start={L6 + 20} color={GRN} size={50}>Helper line drawn? Use this.</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 630, CH = 335;
const CARDS: [number, number][] = [[580, 130], [1240, 130], [580, 478], [1240, 478]];
const CARD_START = [0, 2, 3, 4];
const TCard: React.FC<{ k: number; scene: Scene; children: React.ReactNode }> = ({ k, scene, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARDS[k];
  const s = at(scene, CARD_START[k]);
  const e = k < 3 ? at(scene, CARD_START[k + 1]) : INF;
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
  const [L1, L2, L3, L4, L5, L6] = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const { A, B, P, Q } = M;
  return (
    <>
      <Fig v={VTR}>
        <Base bare bareLabels />
        <Bends st={{ a: 0, b: 0, x: 0 }} />
        <Seg a={A} b={P} color={RED} w={12} start={L1 + 6} end={L3} op={0.6} />
        <Seg a={Q} b={P} color={RED} w={12} start={L1 + 6} end={L3} op={0.6} />
        <Arc at={P} a={A} b={B} r={75} color={RED} dash="10 8" w={5} start={L3 + 10} end={L4} />
        <Seg a={B} b={P} color={RED} w={12} start={L4 + 30} end={L5} op={0.6} />
        <Seg a={Q} b={P} color={RED} w={12} start={L4 + 30} end={L5} op={0.6} />
      </Fig>
      <TCard k={0} scene={scene}>
        <Head v="24" start={L1 + 10} strikeAt={L2 + 70} />
        <Label x={28} y={86} start={L1 + 14} center={false} w={580} size={48} color={RED}>copies the angle at A</Label>
        <Label x={28} y={200} start={L2 + 10} center={false} w={580} size={48}>PA and PQ slant differently</Label>
      </TCard>
      <TCard k={1} scene={scene}>
        <Head v="43" start={L3 + 10} strikeAt={L3 + 90} />
        <Label x={28} y={86} start={L3 + 14} center={false} w={580} size={48} color={RED}>half of angle APB</Label>
        <Label x={28} y={200} start={L3 + 60} center={false} w={580} size={48}>an angle at P, not at Q</Label>
      </TCard>
      <TCard k={2} scene={scene}>
        <Head v="62" start={L4 + 10} strikeAt={L4 + 110} />
        <Label x={28} y={86} start={L4 + 14} center={false} w={580} size={48} color={RED}>copies the angle at B</Label>
        <Label x={28} y={200} start={L4 + 60} center={false} w={580} size={48}>PB is steeper than PQ</Label>
      </TCard>
      <TCard k={3} scene={scene}>
        <Head v="38" start={L5 + 10} strikeAt={L6 + 70} />
        <Eq x={28} y={100} start={L5 + 20} tex={T`62^\circ - 24^\circ = 38^\circ`} size={56} color={RED} />
        <Label x={28} y={195} start={L6 + 10} center={false} w={580} size={48}>never uses the cut: PQ halves angle APB</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const V2 = VR;
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 0), L2 = at(scene, 1);
  return (
    <>
      <Fig v={V1}>
        <Base F={V2} qAt={L1 + 10} />
        <Bends F={V2} vals={['30°', '80°']} st={{ a: L1 + 40, b: L2 + 10, x: L2 + 100, t: L2 + 70 }} pa={[L1 + 40]} pb={[L2 + 10]} px={[L2 + 100]} />
      </Fig>
      <Chip x={1080} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={1080} y={260} parts={[[T`\text{angle at } A = 30^\circ`, L1 + 40]]} size={56} />
      <EqSplit x={1080} y={370} parts={[[T`\text{angle at } B = 80^\circ`, L2 + 10]]} size={56} />
      <Eq x={1080} y={500} start={L2 + 100} tex={T`x = \;?`} size={72} />
    </>
  );
};
const VQ = 'Same setup. The angle at A is 30°, and the angle at B is 80°. Segment PQ still cuts angle APB in half. What is x?';
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VP}>
      <Base F={V2} bare bareLabels />
      <Bends F={V2} vals={['30°', '80°']} st={{ t: 0 }} />
    </Fig>
    <div style={{ position: 'absolute', left: 60, top: 130, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 }}>{VQ}</div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const [L1, L2, L3] = [0, 1, 2].map((i) => at(scene, i));
  const fin = lineEnd(scene, 3);
  const { A, B, P, Q } = V2;
  const hlL = mLeft(P, 120);
  const [h0, h1] = HL(P[1]);
  const [ux, uy] = bis(V1, P, A, hlL, 250);
  const [wx, wy] = bis(V1, P, hlL, Q, 255);
  const [t1x, t1y] = bis(V1, P, A, Q, 120);
  const [t2x, t2y] = bis(V1, P, Q, B, 120);
  return (
    <>
      <Fig v={V1}>
        <Base F={V2} pdy={-36} />
        <Bends F={V2} vals={['30°', '80°']} st={{ t: 0, a: 0, b: 0, x: 0 }} />
        <Txt x={t1x - 30} y={t1y - 6} size={52} color={BLUE} start={L1 + 80} end={L2 + 10}>55°</Txt>
        <Txt x={t2x - 6} y={t2y + 6} size={52} color={BLUE} start={L1 + 90}>55°</Txt>
        <Seg a={h0} b={h1} color={HELP} w={4} dash="16 10" start={L2 + 10} grow={30} />
        <Arc at={P} a={A} b={hlL} r={52} color={GRN} fill="rgba(12,194,129,0.4)" start={L2 + 30} />
        <Txt x={ux} y={uy} size={50} color={GRN} start={L2 + 40}>30°</Txt>
        <Arc at={P} a={hlL} b={Q} r={190} color={AMB} w={6} fill="rgba(245,159,10,0.3)" start={L3 + 40} />
        <Txt x={wx} y={wy} size={50} color={AMB} start={fin}>25°</Txt>
      </Fig>
      <EqSplit x={1080} y={150} parts={[[T`30^\circ + 80^\circ`, L1 + 20], [T`= 110^\circ`, L1 + 50]]} size={56} />
      <EqSplit x={1080} y={260} parts={[[T`110^\circ \div 2`, L1 + 70], [T`= 55^\circ`, L1 + 100]]} size={56} />
      <EqSplit x={1080} y={400} parts={[[gc(T`30^\circ`), L2 + 30], [T`\text{ of the } 55^\circ \text{ is used}`, L2 + 40]]} size={52} />
      <EqSplit x={1080} y={500} parts={[[T`x = 55^\circ - 30^\circ`, L3 + 10], [gc(T`= 25^\circ`), fin]]} size={64} />
      <Badge x={1720} y={745} value="25°" start={fin} />
      <Confetti x={1720} y={745} start={fin} seed={7} />
      <Chime start={fin} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const [L1, L2] = [0, 1].map((i) => at(scene, i));
  const { A, B, P, Q } = M;
  return (
    <>
      <Fig v={V1}>
        <Base opQ={0.15} />
        <Bends st={{ a: 0, b: 0, x: 0 }} opX={0.3} />
        <Arc at={P} a={A} b={B} r={110} color={AMB} fill="rgba(245,159,10,0.2)" start={L1 + 40} end={L2} />
        <Seg a={Q} b={P} color={BLUE} w={6} start={L2 + 10} />
        <Arc at={P} a={A} b={Q} r={68} color={BLUE} w={4} ticks={[0.5]} start={L2 + 30} />
        <Arc at={P} a={Q} b={B} r={68} color={BLUE} w={4} ticks={[0.5]} start={L2 + 30} />
      </Fig>
      <Label x={1080} y={150} start={L1 + 10} center={false} size={64} weight={900} color={GRN}>Whole corner first</Label>
      <EqSplit x={1080} y={260} parts={[[gc(T`24^\circ`), L1 + 50], [T`+`, L1 + 56], [vc(T`62^\circ`), L1 + 62]]} size={60} />
      <Label x={1080} y={400} start={L2 + 10} center={false} size={64} weight={900} color={BLUE}>Then half</Label>
      <Eq x={1080} y={500} start={L2 + 40} tex={T`\dfrac{1}{2}`} size={72} color={BLUE} />
      <SignOff start={at(scene, 2, 0.1)} text="Catch you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-corner': Corner,
  'sol1-triangle': Triangle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, 24° at A, 62° at B, equal ticks at P, a big x° at Q. No helper, no answer.
const VTH: View = { s: 0.6, ox: -92, oy: 5 };
export const Thumb: React.FC = () => {
  const { A, B, P, Q } = M;
  const [ax, ay] = bis(VTH, A, mRight(A, 330), P, 135);
  const [bx, by] = bis(VTH, B, mRight(B, 330), P, 110);
  const [qx, qy] = sc(VTH, Q);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="u" style={{ color: RED }}>And at Q?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig v={VTH}>
          <Seg a={[100, 220]} b={[1240, 220]} w={8} />
          <Seg a={[100, 700]} b={[1240, 700]} w={8} />
          <Seg a={A} b={P} w={8} /><Seg a={B} b={P} w={8} /><Seg a={Q} b={P} color={BLUE} w={9} />
          <Dot p={A} r={13} /><Dot p={B} r={13} /><Dot p={P} r={13} /><Dot p={Q} r={13} color={AMB} />
          <Arc at={A} a={mRight(A, 330)} b={P} r={80} color={GRN} w={7} fill="rgba(12,194,129,0.2)" />
          <Txt x={ax + 12} y={ay + 14} size={56} color={GRN}>24°</Txt>
          <Arc at={B} a={mRight(B, 330)} b={P} r={70} color={VIO} w={7} fill="rgba(123,97,255,0.2)" />
          <Txt x={bx + 22} y={by} size={56} color={VIO}>62°</Txt>
          <Arc at={P} a={A} b={Q} r={62} color={BLUE} w={6} ticks={[0.5]} />
          <Arc at={P} a={Q} b={B} r={62} color={BLUE} w={6} ticks={[0.5]} />
          <Txt x={sc(VTH, P)[0] + 38} y={sc(VTH, P)[1] - 6} size={56}>P</Txt>
          <Txt x={qx} y={qy + 48} size={56} color={AMB}>Q</Txt>
          <Arc at={Q} a={mRight(Q, 330)} b={P} r={80} color={AMB} w={7} fill="rgba(245,159,10,0.22)" />
          <Txt x={qx + 235} y={qy - 38} size={100} color={AMB} italic>x°</Txt>
        </Fig>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
