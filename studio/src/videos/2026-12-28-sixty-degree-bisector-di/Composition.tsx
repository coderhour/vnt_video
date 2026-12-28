import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-sixty-degree-bisector-di';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GREEN = C.primary; // 30 degrees
const VIO = C.violet; // y
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const AMB_T = '#b7791f'; // amber dark enough for text
const R = 300;
const cl = (hex: string, s: string) => T`{\color{${hex}}${s}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i. A phrase that is not spoken throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- geometry (px on the 1920x1080 frame, y down; verify.py) ----------
type Pts = { A: Pt; B: Pt; C: Pt; D: Pt; I: Pt; M: Pt; O: Pt };
const dist = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Circle centre (560,450), r 300, BC level; angle A = angA, A at angle theta (degrees, counterclockwise from the right). I = side-weighted average. */
const fig = (angA: number, theta: number): Pts => {
  const O: Pt = [560, 450];
  const half = (angA * Math.PI) / 180;
  const B: Pt = [O[0] - R * Math.sin(half), O[1] + R * Math.cos(half)];
  const Cc: Pt = [O[0] + R * Math.sin(half), O[1] + R * Math.cos(half)];
  const A: Pt = [O[0] + R * Math.cos((theta * Math.PI) / 180), O[1] - R * Math.sin((theta * Math.PI) / 180)];
  const a = dist(B, Cc);
  const b = dist(A, Cc);
  const c = dist(A, B);
  const I: Pt = [(a * A[0] + b * B[0] + c * Cc[0]) / (a + b + c), (a * A[1] + b * B[1] + c * Cc[1]) / (a + b + c)];
  const u: Pt = [(I[0] - A[0]) / dist(A, I), (I[1] - A[1]) / dist(A, I)];
  const t = 2 * (u[0] * (O[0] - A[0]) + u[1] * (O[1] - A[1]));
  const D: Pt = [A[0] + t * u[0], A[1] + t * u[1]];
  return { A, B, C: Cc, D, I, M: mid(B, Cc), O };
};
const T_MAIN = (Math.acos(-206.8 / 300) * 180) / Math.PI; // 133.6 degrees
const PM = fig(60, T_MAIN);
const PE = fig(60, 90); // equilateral
const PV = fig(90, 125); // variant, right angle at A

// ---------- mapping + drawing helpers ----------
type Map = (p: Pt) => Pt;
const ID_MAP: Map = (p) => p;
const MapCtx = createContext<Map>(ID_MAP);
const useM = () => useContext(MapCtx);
const useK = () => {
  const m = useM();
  return m([1, 0])[0] - m([0, 0])[0];
};
const Fg: React.FC<{ m?: Map; children: React.ReactNode }> = ({ m = ID_MAP, children }) => (
  <Stage>
    <MapCtx.Provider value={m}>{children}</MapCtx.Provider>
  </Stage>
);
const mk = (ox: number, oy: number, k: number, px = 260, py = 150): Map => (p) => [ox + (p[0] - px) * k, oy + (p[1] - py) * k];

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = C.ink, w = 4, o = 1, dash, p = 1 }) => {
  const m = useM();
  if (o <= 0 || p <= 0) return null;
  const A = m(a);
  const B = m(b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill={color} opacity={o} />;
};

const Ring: React.FC<{ p: Pt; color?: string; r?: number; o: number }> = ({ p, color = VIO, r = 25, o }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return <circle cx={q[0]} cy={q[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};

const Lbl: React.FC<{ p: Pt; text: string; off?: Pt; color?: string; size?: number; o?: number }> = ({ p, text, off = [0, 0], color = C.ink, size = 48, o = 1 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return (
    <text x={q[0] + off[0]} y={q[1] + off[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
};

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => m(p).join(',')).join(' ')} fill={color} opacity={o} />;
};

const arcD = (cx: number, cy: number, r: number, a1: number, a2: number) => {
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const x2 = cx + r * Math.cos(a1 + d);
  const y2 = cy + r * Math.sin(a1 + d);
  return { path: `M ${x1} ${y1} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`, mid: a1 + d / 2 };
};

/** Angle mark at vertex v between rays to p and q, radius r px, optional label. */
const Ang: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; color: string; o?: number; label?: string; lr?: number; size?: number; w?: number; fill?: boolean }> = ({ v, p, q, r = 60, color, o = 1, label, lr, size = 48, w = 7, fill }) => {
  const m = useM();
  if (o <= 0) return null;
  const V = m(v);
  const P = m(p);
  const Q = m(q);
  const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
  const a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
  const { path, mid: am } = arcD(V[0], V[1], r, a1, a2);
  const L = lr ?? r + 34;
  return (
    <g opacity={o}>
      {fill && <path d={`${path} L ${V[0]} ${V[1]} Z`} fill={color} opacity={0.18} />}
      <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {label && (
        <text x={V[0] + L * Math.cos(am)} y={V[1] + L * Math.sin(am)} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
          {label}
        </text>
      )}
    </g>
  );
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  const P = m(p);
  const Q = m(q);
  const len = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  const ux = (Q[0] - P[0]) / len;
  const uy = (Q[1] - P[1]) / len;
  const mx = (P[0] + Q[0]) / 2;
  const my = (P[1] + Q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 24 }) => {
  const m = useM();
  if (o <= 0) return null;
  const Tt = m(t);
  const nrm = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = nrm(Tt, m(toward));
  const d2 = nrm(Tt, m(along));
  const a: Pt = [Tt[0] + d1[0] * s, Tt[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [Tt[0] + d2[0] * s, Tt[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Arc of the circumcircle between points p and q (minor arc). */
const CircArc: React.FC<{ O: Pt; p: Pt; q: Pt; color: string; w?: number; o: number }> = ({ O, p, q, color, w = 12, o }) => {
  const m = useM();
  const k = useK();
  if (o <= 0) return null;
  const Om = m(O);
  const a1 = Math.atan2(m(p)[1] - Om[1], m(p)[0] - Om[0]);
  const a2 = Math.atan2(m(q)[1] - Om[1], m(q)[0] - Om[0]);
  const { path } = arcD(Om[0], Om[1], R * k, a1, a2);
  return <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  const A = m(a);
  const B = m(b);
  const ang = Math.atan2(B[1] - A[1], B[0] - A[0]);
  const hx = (s: number) => B[0] - 22 * Math.cos(ang + s);
  const hy = (s: number) => B[1] - 22 * Math.sin(ang + s);
  return (
    <g opacity={o} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} strokeDasharray="4 12" />
      <path d={`M ${hx(0.45)} ${hy(0.45)} L ${B[0]} ${B[1]} L ${hx(-0.45)} ${hy(-0.45)}`} />
    </g>
  );
};

type LblOff = Partial<Record<'A' | 'B' | 'C' | 'D' | 'I', Pt>>;
/** Circle + triangle + vertex letters (+ ray, I, D). Pts-driven so it draws the main, equilateral and variant figures. */
const Base: React.FC<{ P: Pts; tri?: number; circ?: number; letters?: number; ray?: number; rayO?: number; iDot?: number; dDot?: number; dim?: number; lblOff?: LblOff }> = ({
  P, tri = 1, circ = 1, letters = 1, ray = 0, rayO = 1, iDot = 0, dDot = 0, dim = 1, lblOff = {},
}) => {
  const m = useM();
  const k = useK();
  const Om = m(P.O);
  const off = { A: [-40, -30] as Pt, B: [-46, 4] as Pt, C: [46, 4] as Pt, D: [0, 50] as Pt, I: [40, -26] as Pt, ...lblOff };
  return (
    <g opacity={dim}>
      <circle cx={Om[0]} cy={Om[1]} r={R * k} fill="none" stroke={C.muted} strokeWidth={3} opacity={circ} />
      <Seg a={P.A} b={P.B} w={4} p={tri} />
      <Seg a={P.B} b={P.C} w={4} p={tri} />
      <Seg a={P.C} b={P.A} w={4} p={tri} />
      <Seg a={P.A} b={P.D} w={4} p={ray} o={rayO} />
      <Dot p={P.I} color={C.ink} o={iDot} />
      <Dot p={P.D} color={C.ink} o={dDot} />
      <Lbl p={P.A} text="A" off={off.A} o={letters} />
      <Lbl p={P.B} text="B" off={off.B} o={letters} />
      <Lbl p={P.C} text="C" off={off.C} o={letters} />
      <Lbl p={P.I} text="I" off={off.I} o={iDot} />
      <Lbl p={P.D} text="D" off={off.D} o={dDot} />
    </g>
  );
};

/** The given data of the main figure: 60 degrees at A and 12 on BC. */
const Given: React.FC<{ o?: number; o60?: number; o12?: number }> = ({ o = 1, o60 = o, o12 = o }) => (
  <>
    <Ang v={PM.A} p={PM.B} q={PM.C} r={56} color={AMB} o={o60} />
    <Lbl p={PM.A} text="60°" off={[98, -4]} color={AMB_T} o={o60} />
    <Lbl p={[585, 600]} text="12" off={[0, -36]} o={o12} />
  </>
);

// ---------- panel helpers ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Row: React.FC<{ x?: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x = 940, y, parts, size = 56, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size, color }) => (
  <Row x={x} y={y} parts={[[tex, start]]} end={end} size={size} color={color} />
);

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color = C.violet, children, size = 48 }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, end ?? INF, 0, 10);
  return (
    <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: ease(f, start, 12) * o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </Pill>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Green answer box with pop. */
const Box: React.FC<{ x: number; y: number; start: number; tex: string; size?: number }> = ({ x, y, start, tex, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8), transform: `scale(${pop(f, start)})`, transformOrigin: 'left center' }}>
      <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
        <Tex tex={tex} size={size} />
      </div>
    </div>
  );
};

const CHS = [T`2\sqrt3`, T`3\sqrt3`, T`4\sqrt3`, T`6\sqrt3`, T`8\sqrt3`];

const Chip: React.FC<{ tex: string; start: number; hl?: number }> = ({ tex, start, hl = 0 }) => {
  const f = useCurrentFrame();
  const col = hl > 0.05 ? VIO : C.ink;
  return (
    <div style={{ ...fadeUp(f, start, 10), background: C.card, border: `4px solid ${hl > 0.05 ? VIO : 'transparent'}`, color: col, borderRadius: 18, padding: '8px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={56} />
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, size = 48, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const TX = (tex: string, size = 52) => <Tex tex={tex} size={size} />;

const QUESTION = (
  <>
    Triangle {TX('ABC')} is inscribed in a circle, with {TX(T`\angle BAC = 60^\circ`)} and {TX('BC = 12')}. The bisector of {TX(T`\angle BAC`)} meets the circle again at {TX('D')}, and {TX('I')} is the point where the three angle bisectors of {TX(T`\triangle ABC`)} meet. What is {TX('DI')}?
  </>
);

const ChipRow: React.FC<{ x: number; y: number; start: number; hls?: number[] }> = ({ x, y, start, hls }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CHS.map((t, i) => (
        <Chip key={i} tex={t} start={start + i * 3} hl={hls ? ease(f, hls[i], 6) * (1 - ease(f, hls[i] + 34, 8)) : 0} />
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const k = clamp01(f / 150);
  const P = fig(60, T_MAIN - (T_MAIN - 70) * Math.sin(Math.PI * k));
  return (
    <>
      <Fg>
        <Base P={P} iDot={1} ray={1} dDot={1} />
        <Seg a={P.I} b={P.D} color={AMB} w={13} />
        <Lbl p={mid(P.I, P.D)} text="?" off={[62, 46]} color={AMB_T} size={64} o={ease(f, w(0, 'hidden'), 8)} />
      </Fg>
      <Text x={960} y={300} w={920} size={56} weight={900} style={fadeUp(f, w(0, 'change'))}>
        Slide A around the circle
      </Text>
      <Tag x={960} y={440} color={AMB_T} start={w(0, 'never')}>DI stays the same length</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const c = (i: number, t = 0) => at(scene, i, t);
  const ring = ease(f, w(1, 'corners'), 8) * (1 - ease(f, w(1, 'corners', 0, 40), 10));
  const rp = ease(f, w(3, 'meets'), 22);
  const bis = ease(f, w(4, 'meet'), 16);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={ease(f, w(4, 'meet'), 8)} ray={rp} dDot={ease(f, w(3, 'at d'), 8)} />
        <Ring p={PM.A} o={ring} />
        <Ring p={PM.B} o={ring} />
        <Ring p={PM.C} o={ring} />
        <Given o60={ease(f, w(2, 'sixty'), 10)} o12={ease(f, w(2, 'side'), 10)} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={76} color={GREEN} w={5} o={ease(f, w(3, 'half'), 10) * 0.9} />
        <Ang v={PM.A} p={PM.D} q={PM.C} r={76} color={GREEN} w={5} o={ease(f, w(3, 'half'), 10) * 0.9} />
        <Seg a={PM.B} b={PM.I} color={C.muted} w={3} p={bis} />
        <Seg a={PM.C} b={PM.I} color={C.muted} w={3} p={bis} />
        <Lbl p={mid(PM.I, PM.D)} text="DI?" off={[-80, 40]} color={VIO} o={ease(f, w(4, 'what'), 10)} />
      </Fg>
      <div style={{ position: 'absolute', left: 1000, top: 270, ...fadeUp(f, c(0)), opacity: ease(f, c(0), 10) * (1 - ease(f, 26, 8)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
      <QCard x={960} y={96} w={920} start={34}>{QUESTION}</QCard>
      <ChipRow x={960} y={622} start={34} hls={[w(5, 'two root three'), w(5, 'three root three'), w(5, 'four root three'), w(5, 'six root three'), w(5, 'eight root three')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const lit = (p: string) => ease(f, w(1, p), 6) * (1 - ease(f, w(1, p, 0, 26), 8));
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.B} b={PM.I} color={C.muted} w={3} />
        <Seg a={PM.C} b={PM.I} color={C.muted} w={3} />
        <Given />
        <Ring p={PM.A} o={lit('a i')} />
        <Ring p={PM.I} o={ease(f, w(1, 'a i', 0, 14), 6) * (1 - ease(f, w(1, 'a i', 0, 40), 8))} />
        <Ring p={PM.D} o={ease(f, w(1, 'and d'), 6) * (1 - ease(f, w(1, 'and d', 0, 26), 8))} />
        <Seg a={PM.I} b={PM.D} color={AMB} w={13} o={ease(f, w(1, 'piece'), 10)} />
        <Lbl p={mid(PM.I, PM.D)} text="?" off={[60, 40]} color={AMB_T} size={64} o={ease(f, w(1, 'piece', 0, 10), 10)} />
      </Fg>
      <QCard x={960} y={96} w={920} start={0}>{QUESTION}</QCard>
      <ChipRow x={960} y={622} start={2} />
      <Tag x={960} y={742} color={GREEN} start={w(0, 'incenter')} end={w(1, 'so')}>I = incenter</Tag>
      <Tag x={960} y={742} color={AMB_T} start={w(1, 'we')}>Goal: the piece DI</Tag>
    </>
  );
};

// pause cards: the question, the choices and the figure, with the countdown ring
const PAUSE_M = mk(1090, 628, 0.6, 560, 450);
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fg m={PAUSE_M}>
        {variant ? (
          <>
            <Base P={PV} iDot={1} ray={1} dDot={1} lblOff={{ ...VLBL, D: [44, 6] }} />
            <Seg a={PV.I} b={PV.D} color={AMB} w={16} />
            <RightMark at={PV.A} toward={PV.B} along={PV.C} o={1} s={28} />
            <Lbl p={[720, 450]} text="10" off={[0, 38]} />
          </>
        ) : (
          <>
            <Base P={PM} iDot={1} ray={1} dDot={1} lblOff={{ D: [44, 6] }} />
            <Seg a={PM.I} b={PM.D} color={AMB} w={16} />
            <Given />
            <Lbl p={mid(PM.I, PM.D)} text="?" off={[-50, 36]} color={AMB_T} size={64} />
          </>
        )}
      </Fg>
      {variant ? (
        <QCard x={40} y={120} w={1840} start={0} size={52}>
          Triangle {TX('ABC')} is inscribed in a circle, with {TX(T`\angle A = 90^\circ`)} and {TX('BC = 10')}. The bisector of {TX(T`\angle A`)} meets the circle again at {TX('D')}, and {TX('I')} is the incenter.<br />Find {TX('DI')}.
        </QCard>
      ) : (
        <>
          <QCard x={40} y={110} w={1840} start={0}>{QUESTION}</QCard>
          <ChipRow x={40} y={412} start={2} />
        </>
      )}
      <Text x={160} y={620} w={400} size={64} weight={900} align="center" style={fadeUp(f, 6)}>
        Find DI
      </Text>
      <Countdown scene={scene} seconds={5} x={1540} y={660} tick={TICK} label={<></>} />
    </>
  );
};

// ----- Solution 1 -----
const Sol1Arc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const split = ease(f, w(0, 'thirty'), 10);
  const arc1 = ease(f, w(1, 'same arc'), 12) * (1 - ease(f, w(2, 'matches'), 10));
  const bd = ease(f, w(1, 'd b c'), 14);
  const b30 = ease(f, w(1, 'thirty'), 10);
  const cd = ease(f, w(2, 'd c b'), 14);
  const arc2 = ease(f, w(2, 'matches'), 12) * (1 - ease(f, w(3, 'two'), 10));
  const c30 = ease(f, w(2, 'thirty'), 10);
  const tk = ease(f, w(3, 'isosceles'), 8);
  const dm = ease(f, w(4, 'to m'), 12);
  const rm = ease(f, w(5, 'right angle'), 10);
  const shade = ease(f, w(6, 'thirty sixty ninety'), 12);
  const db = ease(f, w(8, 'four'), 12);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Shade pts={[PM.D, PM.M, PM.B]} color={GREEN} o={0.16 * shade} />
        <CircArc O={PM.O} p={PM.D} q={PM.C} color={GREEN} o={arc1} />
        <CircArc O={PM.O} p={PM.B} q={PM.D} color={GREEN} o={arc2} />
        <Seg a={PM.B} b={PM.D} color={C.ink} w={4} p={bd} />
        <Seg a={PM.C} b={PM.D} color={C.ink} w={4} p={cd} />
        <Seg a={PM.B} b={PM.D} color={AMB} w={9} o={db * 0.9} />
        <Given o60={1 - split} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={80} color={GREEN} label="30°" lr={210} o={split} />
        <Ang v={PM.A} p={PM.D} q={PM.C} r={80} color={GREEN} label="30°" lr={175} o={split} />
        <Ang v={PM.B} p={PM.D} q={PM.C} r={95} color={GREEN} label="30°" lr={150} o={b30} />
        <Ang v={PM.C} p={PM.D} q={PM.B} r={95} color={GREEN} label="30°" lr={150} o={c30} />
        <Ticks p={PM.B} q={PM.D} n={1} color={C.ink} o={tk} />
        <Ticks p={PM.C} q={PM.D} n={1} color={C.ink} o={tk} />
        <Seg a={PM.D} b={PM.M} color={C.ink} w={4} dash="12 9" p={dm} />
        <RightMark at={PM.M} toward={PM.D} along={PM.B} o={rm} />
        <Dot p={PM.M} r={8} o={dm} />
        <Lbl p={PM.M} text="M" off={[26, 32]} o={dm} />
        <Lbl p={lerp(PM.B, PM.M, 0.3)} text="6" off={[0, -42]} color={C.blue} o={ease(f, w(4, 'six'), 10)} />
      </Fg>
      <Eq y={120} start={w(3, 'equals')} tex="DB = DC" />
      <Row y={215} parts={[['BM =', w(4, 'b m')], [T`12 \div 2`, w(4, 'half')], ['= 6', w(4, 'six')]]} />
      <Tag x={940} y={330} color={GREEN} start={w(6, 'long leg')} end={w(7, 'divide')}>30-60-90, BM = long leg</Tag>
      <Eq y={330} start={w(7, 'short', 0, -6)} tex={T`DM = BM \div \sqrt3`} />
      <Eq y={440} start={w(7, 'double')} tex={T`DB = 2 \cdot DM`} />
      <Row y={560} parts={[[T`DM = \dfrac{6}{\sqrt3}`, w(8, 'six')], [T`= 2\sqrt3`, w(8, 'two')]]} />
      <Eq y={720} start={w(8, 'four')} tex={T`DB = 4\sqrt3`} />
    </>
  );
};

const Sol1Incenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const bi = ease(f, w(0, 'compare'), 14);
  const yy = ease(f, w(1, 'call'), 10);
  const dbi = ease(f, w(2, 'd b c'), 10);
  const sh4 = ease(f, w(3, 'a b i'), 12);
  const outer = ease(f, w(3, 'outside'), 10);
  const arr = ease(f, w(4, 'thirty'), 12);
  const eq = ease(f, w(5, 'isosceles'), 12);
  const rev = ease(f, w(7, 'four'), 8);
  const beat = 1 + 0.12 * Math.sin(clamp01((f - w(7, 'four')) / 18) * Math.PI);
  const endRows = w(7, 'four', 0, -2);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.B} b={PM.D} color={C.ink} w={4} />
        <Seg a={PM.C} b={PM.D} color={C.ink} w={4} />
        <Shade pts={[PM.A, PM.B, PM.I]} color={GREEN} o={0.14 * sh4} />
        <Seg a={PM.B} b={PM.I} color={C.ink} w={4} p={bi} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={80} color={GREEN} label="30°" lr={210} o={0.9} />
        <Ang v={PM.A} p={PM.D} q={PM.C} r={80} color={GREEN} label="30°" lr={175} o={0.9 * (1 - 0.7 * arr)} />
        <Ang v={PM.B} p={PM.A} q={PM.I} r={70} color={VIO} label="y" lr={108} o={yy} />
        <Ang v={PM.B} p={PM.I} q={PM.C} r={70} color={VIO} label="y" lr={108} o={yy} />
        <Ang v={PM.B} p={PM.D} q={PM.C} r={125} color={GREEN} label="30°" lr={170} o={dbi} />
        <Ang v={PM.I} p={PM.D} q={PM.B} r={62} color={AMB} w={9} o={outer} />
        <Arrow a={[398, 464]} b={[436, 522]} color={GREEN} o={arr} />
        <Arrow a={[372, 504]} b={[422, 530]} color={VIO} o={arr} />
        <Ticks p={lerp(PM.I, PM.D, 0.4)} q={PM.D} n={2} color={AMB} o={eq * (1 - rev)} />
        <Ticks p={lerp(PM.B, PM.D, 0.4)} q={PM.D} n={2} color={AMB} o={eq * (1 - rev)} />
        <Seg a={PM.I} b={PM.D} color={OK} w={14 * beat} o={rev} />
        <Seg a={PM.B} b={PM.D} color={OK} w={8} o={rev * 0.9} />
        <Given o={0.9} />
      </Fg>
      <Row y={120} end={w(5, 'both')} parts={[[T`DI = DB \; ?`, w(0, 'd i')]]} />
      <Row y={230} end={endRows} parts={[[T`\angle DBI =`, w(2, 'd b i')], [cl(GREEN, T`30^\circ`), w(2, 'thirty')], [cl(VIO, '+ y'), w(2, 'plus', 1)]]} />
      <Row y={350} end={endRows} parts={[[T`\angle DIB =`, w(4, 'so')], [cl(GREEN, T`30^\circ`), w(4, 'thirty')], [cl(VIO, '+ y'), w(4, 'plus')]]} />
      <Eq y={490} end={endRows} start={w(5, 'equals')} tex="DI = DB" />
      <Eq y={620} end={endRows} start={w(6, 'd i')} tex="DI = \; ?" />
      <Box x={960} y={380} start={w(7, 'four')} tex={T`DI = 4\sqrt3`} />
      <Confetti x={1300} y={440} start={w(7, 'four', 0, 6)} seed={7} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const oo = ease(f, w(0, 'mark o'), 10);
  const a30 = ease(f, w(1, 'thirty'), 10);
  const arc = ease(f, w(1, 'same arc'), 12);
  const rad = ease(f, w(1, 'the center'), 12);
  const a60 = ease(f, w(1, 'sixty'), 10);
  const tk = ease(f, w(2, 'radii'), 8);
  const shade = ease(f, w(2, 'triangle o b d'), 12);
  const cb = ease(f, w(2, 'equilateral'), 10);
  const oc = ease(f, w(3, 'o and d'), 10) * (1 - ease(f, w(3, 'so'), 10));
  const od = ease(f, w(3, 'crosses'), 12);
  const rm = ease(f, w(3, 'right angle'), 10);
  const hgt = ease(f, w(4, 'height'), 10) * (1 - ease(f, w(5, 'pythagoras'), 10));
  const xl = ease(f, w(4, 'call'), 10);
  const sh5 = ease(f, w(5, 'triangle'), 12);
  const end7 = w(7, 'four', 0, -3);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={0.45} ray={1} dDot={1} lblOff={{ I: [36, -12] }} />
        <Shade pts={[PM.O, PM.B, PM.D]} color={GREEN} o={0.14 * shade} />
        <Shade pts={[PM.D, PM.M, PM.B]} color={AMB} o={0.2 * sh5} />
        <CircArc O={PM.O} p={PM.B} q={PM.D} color={GREEN} o={arc * (1 - ease(f, w(4, 'that'), 10))} />
        <Seg a={PM.O} b={PM.B} color={C.ink} w={5} p={rad} />
        <Seg a={PM.O} b={PM.D} color={C.ink} w={5} p={rad} />
        <Seg a={PM.B} b={PM.D} color={C.ink} w={4} p={rad} />
        <Seg a={PM.O} b={PM.C} color={C.ink} w={4} dash="10 8" o={oc} />
        <Seg a={PM.C} b={PM.D} color={C.ink} w={4} p={oc} />
        <Seg a={PM.B} b={PM.M} color={AMB} w={11} o={hgt} />
        <Dot p={PM.O} r={11} o={oo} />
        <Lbl p={PM.O} text="O" off={[-45, -32]} o={oo} />
        <Dot p={PM.M} r={8} o={od} />
        <Lbl p={PM.M} text="M" off={[26, 32]} o={od} />
        <RightMark at={PM.M} toward={PM.D} along={PM.B} o={rm} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={80} color={GREEN} label="30°" lr={185} o={a30} />
        <Ang v={PM.O} p={PM.B} q={PM.D} r={46} color={GREEN} label="60°" lr={86} o={a60} />
        <Ang v={PM.B} p={PM.O} q={PM.D} r={70} color={GREEN} o={cb} />
        <Lbl p={PM.B} text="60°" off={[140, -30]} color={GREEN} o={cb * (1 - ease(f, w(5, 'pythagoras'), 10))} />
        <Ang v={PM.D} p={PM.O} q={PM.B} r={70} color={GREEN} o={cb} />
        <Ticks p={PM.O} q={PM.B} n={1} color={C.ink} o={tk} />
        <Ticks p={PM.O} q={lerp(PM.O, PM.D, 0.66)} n={1} color={C.ink} o={tk} />
        <Lbl p={mid(PM.O, PM.M)} text="x" off={[30, 0]} color={C.blue} o={xl} />
        <Lbl p={mid(PM.M, PM.D)} text="x" off={[30, 0]} color={C.blue} o={xl} />
        <Lbl p={mid(PM.B, PM.D)} text="2x" off={[-22, 38]} color={C.blue} o={ease(f, w(4, 'then'), 10)} />
        <Lbl p={[455, PM.M[1]]} text="6" off={[0, -31]} color={C.blue} o={sh5} />
      </Fg>
      <Row y={120} end={w(4, 'that')} parts={[['OB = OC', w(3, 'o and d')]]} />
      <Row y={215} end={w(4, 'that')} parts={[['DB = DC', w(3, 'so')]]} />
      <Row y={120} end={end7} parts={[[T`OM = DM = x`, w(4, 'call')]]} />
      <Row y={215} end={end7} parts={[['DB = 2x', w(4, 'then')]]} />
      <Row y={330} end={end7} parts={[[T`(2x)^2 = x^2 + 6^2`, w(5, 'four')]]} />
      <Row y={440} end={end7} parts={[[T`4x^2 = x^2 + 36`, w(5, 'plus')]]} />
      <Row y={550} end={end7} parts={[[T`3x^2 = 36`, w(6, 'so')]]} />
      <Row y={645} end={end7} parts={[[T`x^2 = 12`, w(6, 'x', 1)]]} />
      <Row y={740} end={end7} parts={[[T`x = 2\sqrt3`, w(6, 'and')]]} />
      <Box x={960} y={330} start={w(7, 'four')} tex={T`DI = DB = 2x = 4\sqrt3`} size={60} />
      <Confetti x={1300} y={400} start={w(7, 'four', 0, 6)} seed={11} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ----- Solution 3 -----
const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const a0 = w(0, 'nobody');
  const a1 = w(1, 'easiest');
  const wig = Math.sin(Math.PI * clamp01((f - a0) / 80));
  const t = (T_MAIN - 18 * wig) * (1 - ease(f, a1, 40)) + 90 * ease(f, a1, 40);
  const P = fig(60, t);
  const eqa = ease(f, w(1, 'sixty'), 10);
  const twelve = ease(f, w(1, 'twelve'), 10);
  const centre = ease(f, w(2, 'center'), 10);
  const rad = ease(f, w(2, 'radius'), 8);
  const ai = ease(f, w(2, 'a i'), 8);
  const hgt = ease(f, w(3, 'height'), 12);
  const six = ease(f, w(3, 'six'), 10);
  const thirds = ease(f, w(3, 'two thirds'), 10);
  const done = ease(f, w(4, 'four'), 8);
  const BX = 230; // the height bracket, left of the triangle
  return (
    <>
      <Fg m={mk(0, 20, 1, 0, 0)}>
        <Base P={P} iDot={1} ray={1} dDot={1} lblOff={{ B: [-40, 44], A: [-70, -24] }} />
        <Lbl p={[610, 600]} text="12" off={[0, -36]} />
        <Lbl p={mid(PE.A, PE.B)} text="12" off={[-42, 0]} o={twelve} />
        <Lbl p={mid(PE.A, PE.C)} text="12" off={[42, 0]} o={twelve} />
        <Ang v={PE.A} p={PE.B} q={PE.C} r={56} color={AMB} o={eqa} />
        <Lbl p={PE.A} text="60°" off={[128, -14]} color={AMB_T} o={eqa} />
        <Ang v={PE.B} p={PE.A} q={PE.C} r={64} color={AMB_T} label="60°" lr={140} o={eqa} />
        <Ang v={PE.C} p={PE.B} q={PE.A} r={64} color={AMB_T} label="60°" lr={140} o={eqa} />
        <Ring p={PE.I} o={centre * (1 - ease(f, w(2, 'so'), 8))} />
        <Ticks p={PE.M} q={PE.D} n={1} color={GREEN} o={rad} />
        <Ticks p={PE.A} q={PE.I} n={1} color={GREEN} o={ai} />
        {/* the height AM as a bracket beside the triangle */}
        <Seg a={[BX, PE.A[1]]} b={[PE.A[0], PE.A[1]]} color={C.muted} w={3} dash="8 8" p={hgt} />
        <Seg a={[BX, PE.M[1]]} b={[PE.B[0], PE.M[1]]} color={C.muted} w={3} dash="8 8" p={hgt} />
        <Seg a={[BX, PE.A[1]]} b={[BX, PE.M[1]]} color={AMB} w={8} p={hgt} />
        <Lbl p={[BX, 375]} text="6√3" off={[-80, 0]} color={AMB_T} o={six} />
        <Seg a={[BX, PE.A[1]]} b={[BX, PE.I[1]]} color={VIO} w={14} o={thirds} />
        <Lbl p={[BX, 265]} text="2/3" off={[-66, 0]} color={VIO} o={thirds} />
        <Dot p={[BX, PE.I[1]]} r={7} color={C.ink} o={thirds} />
        <Dot p={PE.M} r={8} o={hgt} />
        <Lbl p={PE.M} text="M" off={[34, 32]} o={hgt} />
        <Seg a={PE.I} b={PE.D} color={OK} w={12} o={done} />
        <Seg a={PE.A} b={PE.I} color={OK} w={12} o={done} />
      </Fg>
      <Tag x={940} y={150} color={VIO} start={w(0, 'a b')} end={w(1, 'then')}>AB = ?</Tag>
      <Tag x={940} y={250} color={VIO} start={w(0, 'a c')} end={w(1, 'then')}>AC = ?</Tag>
      <Tag x={940} y={130} color={GREEN} start={w(2, 'incenter')}>I = center of the circle</Tag>
      <Row y={270} parts={[['AM =', w(3, 'height')], [T`6 \cdot`, w(3, 'six')], [T`\sqrt3`, w(3, 'root')], [T`= 6\sqrt3`, w(3, 'root', 0, 14)]]} />
      <Row y={400} lastColor={OK} parts={[[T`DI = AI =`, w(4, 'two thirds')], [T`\dfrac23 \cdot 6\sqrt3`, w(4, 'six')], [T`= 4\sqrt3`, w(4, 'four')]]} />
      <Tag x={940} y={560} color={VIO} start={w(5, 'when')}>Length missing?</Tag>
      <Tag x={940} y={650} color={GREEN} start={w(5, 'when', 1)}>Test an easy case</Tag>
      <Tag x={940} y={740} color={C.muted} start={w(5, 'fast')}>A fast check, not a proof</Tag>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ----- Traps -----
const MT = mk(66, 150, 0.8);

const TrapCard: React.FC<{ y: number; h: number; start: number; dim?: number; children: React.ReactNode }> = ({ y, h, start, dim = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 640, top: y, width: 1230, height: h, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - 0.35 * dim) }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const note = { fontSize: 48, fontWeight: 800 } as const;
  const easy = ease(f, at(scene, 1, 0), 8) * (1 - ease(f, at(scene, 2, 0), 8));
  const main = 1 - easy;
  const dm = ease(f, w(0, 'd m'), 10) * (1 - ease(f, at(scene, 1, 0), 8));
  const m2 = ease(f, at(scene, 2, 0.1), 10);
  const bm = ease(f, w(2, 'b m'), 10);
  const dmGood = ease(f, w(4, 'divided'), 10);
  const diam = ease(f, w(5, 'diameter'), 10);
  const rad = ease(f, w(5, 'radius'), 10);
  return (
    <>
      <Fg m={MT}>
        <g opacity={main}>
          <Base P={PM} iDot={1} ray={1} dDot={1} />
          <Seg a={PM.D} b={PM.M} color={RED} w={12} o={dm} />
          <Seg a={PM.D} b={PM.M} color={C.ink} w={4} dash="12 9" o={m2 * (1 - dm)} />
          <Dot p={PM.M} r={8} o={Math.max(dm, m2)} />
          <Lbl p={PM.M} text="M" off={[36, 32]} o={Math.max(dm, m2)} />
          <Seg a={PM.B} b={PM.M} color={RED} w={12} o={bm * (1 - dmGood)} />
          <Seg a={PM.D} b={PM.M} color={OK} w={12} o={dmGood} />
          <Seg a={[560, 150]} b={PM.D} color={RED} w={10} o={diam} />
          <Seg a={PM.O} b={PM.D} color={OK} w={14} o={rad} />
          <Dot p={PM.O} r={9} o={diam} />
          <Lbl p={PM.O} text="O" off={[30, 34]} o={diam} />
        </g>
        <g opacity={easy}>
          <Base P={PE} iDot={1} ray={1} dDot={1} lblOff={{ I: [48, -10], A: [-80, -8] }} />
          <Seg a={PE.A} b={PE.M} color={C.ink} w={4} />
          <Dot p={[560, 375]} r={14} color={RED} o={ease(f, w(1, 'halfway'), 10)} />
          <Dot p={PE.I} r={14} color={OK} o={ease(f, w(1, 'height'), 10)} />
        </g>
      </Fg>
      <TrapCard y={100} h={100} start={at(scene, 0, 0.1)}>
        <Tex tex={T`2\sqrt3`} size={56} color={RED} />
        <div style={{ ...note, color: RED }}>= DM, stops at BC</div>
      </TrapCard>
      <TrapCard y={212} h={172} start={at(scene, 1, 0.1)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: RED }}>
            <Tex tex={T`3\sqrt3 = 6\sqrt3 \div 2`} size={56} />
            <div style={note}>✗ halfway</div>
          </div>
          <div style={{ color: OK, opacity: ease(f, w(1, 'height'), 10), ...note }}>✓ the true center is 2/3 of the way down</div>
        </div>
      </TrapCard>
      <TrapCard y={396} h={262} start={at(scene, 2, 0.1)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: RED }}>
            <Tex tex={T`6\sqrt3`} size={56} color={RED} />
            <div style={note}>= BM as the short leg</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: RED, opacity: ease(f, w(3, 'six times'), 10) }}>
            <Tex tex={T`\cancel{6 \times \sqrt3}`} size={56} color={RED} />
            <div style={note}>the other leg, not DB</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: OK, opacity: dmGood }}>
            <Tex tex={T`6 \div \sqrt3 = DM`} size={56} />
            <div style={note}>✓ the short leg</div>
          </div>
        </div>
      </TrapCard>
      <TrapCard y={670} h={170} start={at(scene, 5, 0.1)}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: RED }}>
            <Tex tex={T`8\sqrt3`} size={56} color={RED} />
            <div style={note}>= the diameter</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, color: OK, opacity: rad }}>
            <Tex tex={T`DI = \text{radius} = 4\sqrt3`} size={56} />
          </div>
        </div>
      </TrapCard>
      <Pill x={40} y={706} color={C.violet} style={{ fontSize: 48, lineHeight: 1.15, borderRadius: 30, padding: '10px 30px', opacity: ease(f, w(4, 'short leg'), 12), transform: `translateY(${(1 - ease(f, w(4, 'short leg'), 12)) * 20}px)` }}>
        short leg =<br />long leg ÷ √3
      </Pill>
    </>
  );
};

// ----- Variant -----
const VLBL: LblOff = { A: [-44, -30], B: [-46, 4], C: [46, 4], D: [0, 50], I: [-42, 0] };

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  return (
    <>
      <Fg>
        <Base P={PV} iDot={ease(f, w(1, 'i is'), 8)} ray={ease(f, w(1, 'ray'), 20)} dDot={ease(f, w(1, 'at d'), 8)} lblOff={VLBL} />
        <RightMark at={PV.A} toward={PV.B} along={PV.C} o={ease(f, w(0, 'ninety'), 10)} s={28} />
        <Lbl p={[720, 450]} text="10" off={[0, -34]} o={ease(f, w(0, 'ten'), 10)} />
      </Fg>
      <QCard x={1000} y={130} w={880} start={at(scene, 0)} size={52}>
        <div>Now {TX(T`\angle A = 90^\circ`, 56)} and {TX('BC = 10', 56)}</div>
        <div style={{ marginTop: 14, opacity: ease(f, w(1, 'what'), 10) }}>Find {TX('DI', 56)}</div>
      </QCard>
      <Text x={1000} y={420} w={880} size={48} color={C.muted} style={fadeUp(f, w(1, 'same'))}>
        Same setup: I is the incenter, ray AI meets the circle again at D.
      </Text>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const bd = ease(f, w(0, 'd b c'), 12);
  const cd = ease(f, w(0, 'd c b'), 12);
  const a45 = ease(f, w(0, 'both'), 10);
  const dm = ease(f, w(1, 'm is'), 12);
  const rm = ease(f, w(1, 'right angle'), 10);
  const five = ease(f, w(1, 'five'), 10);
  const sh = ease(f, w(2, 'triangle'), 12);
  const tk = ease(f, w(3, 'equals'), 8);
  const rev = ease(f, w(4, 'five'), 8);
  return (
    <>
      <Fg>
        <Base P={PV} iDot={1} ray={1} dDot={1} lblOff={VLBL} />
        <Shade pts={[PV.D, PV.M, PV.B]} color={GREEN} o={0.16 * sh} />
        <Seg a={PV.B} b={PV.D} w={5} p={bd} />
        <Seg a={PV.C} b={PV.D} w={5} p={cd} />
        <RightMark at={PV.A} toward={PV.B} along={PV.C} o={1} s={28} />
        <Lbl p={[720, 450]} text="10" off={[0, -34]} />
        <Ang v={PV.B} p={PV.D} q={PV.C} r={80} color={GREEN} label="45°" lr={140} o={a45} />
        <Ang v={PV.C} p={PV.D} q={PV.B} r={80} color={GREEN} label="45°" lr={140} o={a45} />
        <Seg a={PV.D} b={PV.M} color={C.ink} w={4} dash="12 9" p={dm} />
        <Dot p={PV.M} r={8} o={dm} />
        <Lbl p={PV.M} text="M" off={[26, 32]} o={dm} />
        <RightMark at={PV.M} toward={PV.D} along={PV.B} o={rm} />
        <Lbl p={lerp(PV.B, PV.M, 0.35)} text="5" off={[0, -42]} color={C.blue} o={five} />
        <Ticks p={PV.D} q={PV.B} n={2} color={AMB} o={tk} />
        <Ticks p={PV.I} q={PV.D} n={2} color={AMB} o={tk} />
        <Seg a={PV.I} b={PV.D} color={OK} w={12} o={rev} />
      </Fg>
      <Row x={1000} y={120} parts={[[T`90^\circ \div 2`, w(0, 'half')], [cl(GREEN, T`= 45^\circ`), w(0, 'forty')]]} />
      <Row x={1000} y={210} parts={[['BM =', w(1, 'b m')], ['5', w(1, 'five')]]} />
      <Tag x={1000} y={300} color={GREEN} start={w(2, 'forty')}>45-45-90</Tag>
      <Row x={1000} y={400} parts={[['DM =', w(2, 'd m', 1)], ['5', w(2, 'five', 2)]]} />
      <Row x={1000} y={500} end={w(4, 'five', 0, -2)} parts={[[T`DB = \text{leg} \times \sqrt2`, w(3, 'hypotenuse')]]} />
      <Row x={1000} y={590} end={w(4, 'five', 0, -2)} parts={[['DI = DB', w(3, 'equals')]]} />
      <Row x={1000} y={680} end={w(4, 'five', 0, -2)} parts={[[T`DI = \; ?`, w(3, 'so')]]} />
      <Box x={1000} y={520} start={w(4, 'five')} tex={T`DI = 5\sqrt2`} size={80} />
      <Confetti x={1400} y={620} start={w(4, 'five', 0, 6)} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, wf(scene, 1, 'equally'), 12);
  const gi = ease(f, wf(scene, 1, 'incenter'), 10);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={ease(f, wf(scene, 1, 'incenter'), 8)} ray={ease(f, wf(scene, 0, 'follow'), 20)} dDot={ease(f, wf(scene, 0, 'meets'), 8)} />
        <Seg a={PM.D} b={PM.B} color={OK} w={11} o={g} />
        <Seg a={PM.D} b={PM.C} color={OK} w={11} o={g} />
        <Seg a={PM.D} b={PM.I} color={OK} w={11} o={gi} />
        <Ticks p={PM.D} q={PM.B} n={1} color={OK} o={g} />
        <Ticks p={PM.D} q={PM.C} n={1} color={OK} o={g} />
        <Ticks p={PM.D} q={lerp(PM.D, PM.I, 0.6)} n={1} color={OK} o={gi} />
      </Fg>
      <Text x={960} y={190} w={920} size={56} weight={900} style={fadeUp(f, c(0, 0.2))}>
        Bisector from A → meets the circle at D
      </Text>
      <Row y={420} parts={[['DB = DC', wf(scene, 1, 'equally')], ['= DI', wf(scene, 1, 'incenter')]]} size={80} color={OK} />
      <SignOff start={c(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-arc': Sol1Arc,
  'sol1-incenter': Sol1Incenter,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the given data and the main figure, no answer.
export const Thumb: React.FC = () => {
  const m = mk(34, 22, 0.94, 250, 140);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Enough', <span key="c" style={{ color: C.red }}>Clues?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <MapCtx.Provider value={m}>
          <Base P={PM} iDot={1} ray={1} dDot={1} />
          <Seg a={PM.I} b={PM.D} color={AMB} w={16} />
          <Dot p={PM.I} r={13} />
          <Dot p={PM.D} r={13} />
          <Lbl p={mid(PM.I, PM.D)} text="?" off={[62, 58]} color={RED} size={110} />
          <Given />
        </MapCtx.Provider>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
