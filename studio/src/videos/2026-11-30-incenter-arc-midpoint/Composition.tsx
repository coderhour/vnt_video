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

export const SLUG = '2026-11-30-incenter-arc-midpoint';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- points (px on the 1920x1080 frame, y down; from verify.py section 6) ----------
const PM = {
  A: [353.2, 232.7] as Pt, B: [300.2, 600] as Pt, C: [819.8, 600] as Pt, D: [560, 750] as Pt, I: [448.7, 471.4] as Pt,
  M: [560, 600] as Pt, H: [310.8, 526.5] as Pt, F: [321.4, 453.1] as Pt, O: [560, 450] as Pt,
  E: [528.2, 370.4] as Pt, T: [448.7, 600] as Pt,
};
const PV = {
  A: [475.2, 677.8] as Pt, B: [300.2, 540] as Pt, C: [819.8, 540] as Pt, D: [560, 90] as Pt, I: [485.8, 604.3] as Pt,
  M: [560, 540] as Pt, H: [620.9, 792.6] as Pt, O: [560, 390] as Pt,
};
type Pts = { A: Pt; B: Pt; C: Pt; D: Pt; I: Pt; M: Pt; H: Pt; O: Pt };
const R = 300;
const RIN = 128.6;

const GREEN = C.primary; // 30 degrees
const VIO = C.violet; // y
const AMB = C.amber;
const RED = C.red;
const OK = C.green;
const AMB_T = '#b7791f'; // amber dark enough for text
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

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

/** KaTeX label inside the figure (fractions etc). */
const TLbl: React.FC<{ p: Pt; tex: string; off?: Pt; size?: number; o?: number; w?: number }> = ({ p, tex, off = [0, 0], size = 52, o = 1, w = 300 }) => {
  const m = useM();
  if (o <= 0) return null;
  const q = m(p);
  return (
    <foreignObject x={q[0] + off[0] - w / 2} y={q[1] + off[1] - 70} width={w} height={140} opacity={o}>
      <div style={{ width: w, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, fontWeight: 800 }}>
        <Tex tex={tex} size={size} />
      </div>
    </foreignObject>
  );
};

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) => {
  const m = useM();
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => m(p).join(',')).join(' ')} fill={color} opacity={o} />;
};

const Outline: React.FC<{ pts: Pt[]; color: string; w?: number; o: number }> = ({ pts, color, w = 8, o }) => {
  const m = useM();
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => m(p).join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} />;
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
const Ang: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; color: string; o?: number; label?: string; lr?: number; size?: number; w?: number; fill?: boolean }> = ({ v, p, q, r = 60, color, o = 1, label, lr, size = 40, w = 7, fill }) => {
  const m = useM();
  if (o <= 0) return null;
  const V = m(v);
  const P = m(p);
  const Q = m(q);
  const a1 = Math.atan2(P[1] - V[1], P[0] - V[0]);
  const a2 = Math.atan2(Q[1] - V[1], Q[0] - V[0]);
  const { path, mid } = arcD(V[0], V[1], r, a1, a2);
  const L = lr ?? r + 34;
  return (
    <g opacity={o}>
      {fill && <path d={`${path} L ${V[0]} ${V[1]} Z`} fill={color} opacity={0.18} />}
      <path d={path} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
      {label && (
        <text x={V[0] + L * Math.cos(mid)} y={V[1] + L * Math.sin(mid)} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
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
  const T = m(t);
  const nrm = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = nrm(T, m(toward));
  const d2 = nrm(T, m(along));
  const a: Pt = [T[0] + d1[0] * s, T[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [T[0] + d2[0] * s, T[1] + d2[1] * s];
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

/** Circle + triangle + vertex letters (+ ray, I, D). Pts-driven so it draws the main and the variant figure. */
const Base: React.FC<{ P: Pts; tri?: number; circ?: number; letters?: number; ray?: number; rayO?: number; iDot?: number; dDot?: number; dim?: number; lblOff?: Partial<Record<'A' | 'B' | 'C' | 'D' | 'I', Pt>> }> = ({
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

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Side-length labels of the main figure. */
const Sides: React.FC<{ o5?: number; o8?: number; o7?: number; c5?: string; c8?: string; c7?: string }> = ({ o5 = 1, o8 = 1, o7 = 1, c5 = C.ink, c8 = C.ink, c7 = C.ink }) => (
  <>
    <Lbl p={mid(PM.A, PM.B)} text="5" off={[-38, 0]} o={o5} color={c5} />
    <Lbl p={mid(PM.A, PM.C)} text="8" off={[32, -32]} o={o8} color={c8} />
    <Lbl p={[640, 600]} text="7" off={[0, -42]} o={o7} color={c7} />
  </>
);

// ---------- panel helpers ----------
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number }> = ({ x = 940, y, start, end, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, end ?? 1e9, 0, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', color, opacity: o, ...fadeUp(f, start), ...(o < 1 ? { opacity: ease(f, start, 14) * o } : {}) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color = C.violet, children, size = 40 }) => {
  const f = useCurrentFrame();
  const o = fadeTo(f, end ?? 1e9, 0, 10);
  return (
    <Pill x={x} y={y} color={color} style={{ fontSize: size, opacity: ease(f, start, 12) * o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </Pill>
  );
};

/** Compact pill for the Ptolemy legend (three stacked). */
const PTag: React.FC<{ y: number; start: number; end: number; color: string; children: React.ReactNode }> = ({ y, start, end, color, children }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={940} y={y} color={color} style={{ fontSize: 48, padding: '2px 28px', opacity: ease(f, start, 12) * fadeTo(f, end, 0, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      {children}
    </Pill>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHS = ['2\\sqrt3', '\\dfrac72', '\\dfrac{7\\sqrt3}{3}', '\\dfrac{7\\sqrt3}{2}', '\\dfrac{13\\sqrt3}{3}'];

const Chip: React.FC<{ tex: string; start: number; state?: 'ok' | 'bad' | 'none' }> = ({ tex, start, state = 'none' }) => {
  const f = useCurrentFrame();
  const col = state === 'ok' ? OK : state === 'bad' ? RED : C.ink;
  return (
    <div style={{ ...fadeUp(f, start, 10), background: state === 'ok' ? 'rgba(33,196,93,0.14)' : C.card, border: `4px solid ${state === 'none' ? 'transparent' : col}`, color: col, borderRadius: 18, padding: '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={52} />
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, size = 44, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const T = (tex: string, size = 48) => <Tex tex={tex} size={size} />;

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = at(scene, 0, 0.55);
  const pulse = ease(f, s, 6) * (0.45 + 0.35 * Math.sin((f - s) * 0.3));
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} />
        <Seg a={PM.A} b={PM.I} color={RED} w={12} o={pulse} />
        <Sides />
      </Fg>
      <div style={{ position: 'absolute', left: 1000, top: 270, ...fadeUp(f, at(scene, 0, 0.25)) }}>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>The tempting answer</div>
        <div style={{ color: RED, marginTop: 10 }}><Tex tex="2\sqrt3" size={170} /></div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const side = (i: number) => ease(f, c(1, i), 8) * (1 - ease(f, c(1, i + 0.25), 8));
  const sideCol = (i: number) => (side(i) > 0.2 ? VIO : C.ink);
  const ring = ease(f, c(2, 0.3), 8) * (1 - ease(f, c(2, 0.7), 10));
  const rp = ease(f, c(3, 0.05), 22);
  const Im = PM.I;
  return (
    <>
      <Fg>
        <Base P={PM} iDot={ease(f, c(2, 0.25), 8)} ray={rp} dDot={pop(f, c(3, 0.4))} />
        <Sides c5={sideCol(0.1)} c8={sideCol(0.45)} c7={sideCol(0.8)} />
        <circle cx={Im[0]} cy={Im[1]} r={34} fill="none" stroke={VIO} strokeWidth={7} opacity={ring} />
        <Lbl p={mid(PM.I, PM.D)} text="ID?" off={[100, 52]} color={VIO} o={ease(f, c(3, 0.75), 10)} />
      </Fg>
      <div style={{ position: 'absolute', left: 1000, top: 270, ...fadeUp(f, c(0)), opacity: ease(f, c(0), 10) * (1 - ease(f, c(1), 8)) }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 110, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>your math tutor</div>
      </div>
      <QCard x={960} y={110} w={920} start={c(1)}>
        In triangle {T('ABC')}, {T('AB=5')}, {T('AC=8')} and {T('BC=7')}. Point {T('I')} is the center of the circle inscribed in the triangle. Ray {T('AI')} meets the circle through {T('A')}, {T('B')} and {T('C')} again at {T('D')}. What is {T('ID')}?
      </QCard>
      <div style={{ position: 'absolute', left: 960, top: 560, width: 930, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
        {CHS.map((t, i) => (
          <Chip key={i} tex={t} start={c(4, 0.12 + i * 0.15)} />
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bis = ease(f, c(0, 0.1), 14);
  const fadeBC = 1 - ease(f, c(0, 0.55), 12);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={ease(f, c(1, 0.05), 20)} dDot={ease(f, c(1, 0.3), 8)} />
        <Seg a={PM.B} b={PM.I} color={C.muted} w={3} p={bis} o={fadeBC} />
        <Seg a={PM.C} b={PM.I} color={C.muted} w={3} p={bis} o={fadeBC} />
        <Seg a={PM.A} b={PM.I} color={C.muted} w={3} p={bis} o={1 - ease(f, c(1, 0.05), 10)} />
        <Ang v={PM.A} p={PM.B} q={PM.I} r={70} color={GREEN} o={ease(f, c(0, 0.6), 10)} />
        <Ang v={PM.A} p={PM.I} q={PM.C} r={70} color={GREEN} o={ease(f, c(0, 0.6), 10)} />
        <Seg a={PM.I} b={PM.D} color={C.ink} w={12} o={ease(f, c(1, 0.45), 10)} />
        <Lbl p={mid(PM.I, PM.D)} text="?" off={[60, 40]} color={VIO} size={64} o={ease(f, c(1, 0.5), 10)} />
        <Sides />
      </Fg>
      <Text x={960} y={190} w={900} size={52} weight={900} style={fadeUp(f, c(0, 0.15))}>
        I = incenter
      </Text>
      <Text x={960} y={270} w={900} size={44} color={C.muted} style={fadeUp(f, c(0, 0.3))}>
        where the angle bisectors meet
      </Text>
      <Tag x={960} y={400} color={GREEN} start={c(0, 0.6)}>AI cuts angle A in half</Tag>
      <Tag x={960} y={520} color={VIO} start={c(1, 0.45)}>Goal: the short piece ID</Tag>
    </>
  );
};

const makePause = (seconds: number, prompt: React.ReactNode, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <Fg m={VM}>
          <Base P={PV} iDot={1} ray={1} dDot={1} lblOff={VLBL} />
          <VSides />
        </Fg>
      ) : (
        <Fg>
          <Base P={PM} iDot={1} ray={1} dDot={1} />
          <Seg a={PM.I} b={PM.D} w={12} />
          <Lbl p={mid(PM.I, PM.D)} text="?" off={[60, 40]} color={VIO} size={64} />
          <Sides />
        </Fg>
      )}
      <Text x={1400} y={110} w={900} size={52} align="center" weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1400} y={600} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
const Sol1Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ch = ease(f, c(0, 0.55), 14);
  const rowsOut = c(4, 0.05);
  const shade = ease(f, c(5, 0.1), 14);
  const four = ease(f, c(4, 0.1), 10);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} dim={1} lblOff={{ B: [-30, 40] }} />
        <Seg a={PM.I} b={PM.D} w={4} o={0} />
        <Shade pts={[PM.A, PM.H, PM.C]} color={GREEN} o={0.16 * shade} />
        <Seg a={PM.C} b={PM.H} color={C.ink} w={4} dash="14 10" p={ch} />
        <RightMark at={PM.H} toward={PM.C} along={PM.A} o={ch} />
        <Dot p={PM.H} color={C.ink} r={8} o={ch} />
        <Lbl p={PM.H} text="H" off={[30, -44]} o={ch} />
        <Lbl p={mid(PM.A, PM.H)} text="x" off={[-36, 0]} color={C.blue} o={ease(f, c(1, 0.3), 10) * (1 - four)} />
        <Lbl p={mid(PM.A, PM.H)} text="4" off={[-36, 0]} color={C.blue} o={four} />
        <Lbl p={mid(PM.H, PM.B)} text="5 − x" off={[-72, -10]} color={C.blue} o={ease(f, c(1, 0.65), 10)} />
        <Lbl p={mid(PM.A, PM.B)} text="5" off={[-38, 0]} o={1 - ease(f, c(1, 0.2), 8)} />
        <Lbl p={mid(PM.A, PM.C)} text="8" off={[32, -32]} color={ease(f, c(4, 0.3), 10) > 0.3 ? GREEN : C.ink} />
        <Lbl p={[640, 600]} text="7" off={[0, 42]} />
        <Ang v={PM.A} p={PM.B} q={PM.C} r={60} color={GREEN} label="60°" lr={110} o={shade} />
        <Ang v={PM.C} p={PM.A} q={PM.H} r={70} color={GREEN} label="30°" lr={115} o={shade} />
      </Fg>
      {/* row set 1 */}
      <Eq y={130} start={c(2, 0.15)} end={rowsOut} tex="CH^2 = 8^2 - x^2" />
      <Eq y={225} start={c(2, 0.3)} end={rowsOut} tex="CH^2 = 7^2 - (5-x)^2" />
      <Eq y={320} start={c(2, 0.55)} end={rowsOut} tex="64 - x^2 = 49 - (5-x)^2" />
      <Eq y={415} start={c(3, 0.05)} end={rowsOut} tex="64 - \cancel{x^2} = 49 - 25 + 10x - \cancel{x^2}" />
      <Eq y={510} start={c(3, 0.4)} end={rowsOut} tex="64 = 24 + 10x" />
      <Eq y={605} start={c(3, 0.7)} end={rowsOut} tex={`x = ${cl(C.blue, '4')}`} color={C.blue} />
      <Eq y={200} start={c(4, 0.2)} tex="AH = 4 = 8 \div 2" />
      <Tag x={940} y={340} color={GREEN} start={c(5, 0.15)}>30-60-90 triangle</Tag>
      <Eq y={470} start={c(5, 0.55)} tex={`\\angle A = ${cl(GREEN, '60^\\circ')}`} />
    </>
  );
};

const arcPts = { B: PM.B, C: PM.C, D: PM.D };

const Sol1Arc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const split = ease(f, c(0, 0.4), 10);
  const bd = ease(f, c(1, 0.15), 14);
  const cd = ease(f, c(2, 0.1), 14);
  const dm = ease(f, c(4, 0.1), 12);
  const shade = ease(f, c(5, 0.1), 12);
  const db = ease(f, c(7, 0.3), 12);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Outline pts={[PM.D, PM.M, PM.B]} color={GREEN} w={0.1} o={0} />
        <Shade pts={[PM.D, PM.M, PM.B]} color={GREEN} o={0.16 * shade} />
        <CircArc O={PM.O} p={PM.D} q={PM.C} color={GREEN} o={ease(f, c(1, 0.05), 12) * (1 - cd * 0.5)} />
        <Seg a={PM.B} b={PM.D} color={C.ink} w={4} p={bd} />
        <Seg a={PM.C} b={PM.D} color={C.ink} w={4} p={cd} />
        <Seg a={PM.B} b={PM.D} color={AMB} w={9} o={db * 0.9} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={80} color={GREEN} label="30°" lr={210} size={48} o={split} />
        <Ang v={PM.A} p={PM.D} q={PM.C} r={80} color={GREEN} label="30°" lr={150} size={48} o={split} />
        <Ang v={PM.B} p={PM.D} q={PM.C} r={95} color={GREEN} label="30°" lr={150} o={bd} />
        <Ang v={PM.C} p={PM.D} q={PM.B} r={95} color={GREEN} label="30°" lr={150} o={cd} />
        <Ticks p={PM.B} q={PM.D} n={1} color={C.ink} o={ease(f, c(3, 0.25), 8)} />
        <Ticks p={PM.C} q={PM.D} n={1} color={C.ink} o={ease(f, c(3, 0.25), 8)} />
        <Seg a={PM.D} b={PM.M} color={C.ink} w={4} dash="12 9" p={dm} />
        <RightMark at={PM.M} toward={PM.D} along={PM.B} o={dm} />
        <Dot p={PM.M} r={8} o={dm} />
        <Lbl p={PM.M} text="M" off={[26, 32]} o={dm} />
        <TLbl p={lerp(PM.B, PM.M, 0.3)} tex="\dfrac72" off={[0, -58]} o={dm} size={52} w={140} />
        <Lbl p={mid(PM.A, PM.B)} text="5" off={[-38, 0]} o={0} />
      </Fg>
      <Eq y={150} start={c(3, 0.45)} tex="DB = DC" />
      <Eq y={245} start={c(4, 0.55)} tex="BM = \dfrac72" />
      <Tag x={940} y={390} color={GREEN} start={c(5, 0.15)} end={c(6, 0)}>30-60-90, BM = long leg</Tag>
      <Eq y={390} start={c(6, 0.3)} tex="DM = \dfrac{7}{2\sqrt3}" />
      <Eq y={555} start={c(6, 0.65)} tex="DB = 2 \cdot DM" />
      <Eq y={685} start={c(7, 0.35)} tex="DB = \dfrac{7}{\sqrt3} = \dfrac{7\sqrt3}{3}" />
    </>
  );
};

const Sol1Incenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bi = ease(f, c(0, 0.2), 14);
  const dbi = ease(f, c(2, 0.2), 10);
  const sh4 = ease(f, c(3, 0.2), 12);
  const outer = ease(f, c(3, 0.55), 10);
  const arr = ease(f, c(4, 0.3), 12);
  const eq = ease(f, c(5, 0.3), 12);
  const rev = ease(f, c(7, 0.4), 8);
  const beat = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - c(7, 0.4)) / 18)) * Math.PI);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.B} b={PM.D} color={C.ink} w={4} />
        <Seg a={PM.C} b={PM.D} color={C.ink} w={4} />
        <Shade pts={[PM.A, PM.B, PM.I]} color={GREEN} o={0.14 * sh4} />
        <Outline pts={[PM.D, PM.B, PM.I]} color={AMB} w={6} o={eq * 0.9 * (1 - rev)} />
        <Seg a={PM.B} b={PM.I} color={C.ink} w={4} p={bi} />
        <Ang v={PM.A} p={PM.B} q={PM.D} r={80} color={GREEN} label="30°" lr={210} size={48} o={0.9} />
        <Ang v={PM.A} p={PM.D} q={PM.C} r={80} color={GREEN} label="30°" lr={150} size={48} o={0.9 * (1 - 0.7 * arr)} />
        <Ang v={PM.B} p={PM.A} q={PM.I} r={70} color={VIO} label="y" lr={108} size={48} o={ease(f, c(1, 0.4), 10)} />
        <Ang v={PM.B} p={PM.I} q={PM.C} r={70} color={VIO} label="y" lr={108} size={48} o={ease(f, c(1, 0.4), 10)} />
        <Ang v={PM.B} p={PM.D} q={PM.C} r={125} color={GREEN} label="30°" lr={185} o={dbi} />
        <Ang v={PM.I} p={PM.D} q={PM.B} r={62} color={AMB} w={9} o={outer} />
        <Arrow a={[398, 464]} b={[436, 522]} color={GREEN} o={arr} />
        <Arrow a={[372, 504]} b={[422, 530]} color={VIO} o={arr} />
        <Ticks p={PM.I} q={PM.D} n={2} color={AMB} o={eq} />
        <Ticks p={PM.B} q={PM.D} n={2} color={AMB} o={eq} />
        <Seg a={PM.I} b={PM.D} color={OK} w={14 * beat} o={rev} />
        <Seg a={PM.B} b={PM.D} color={OK} w={8} o={rev * 0.9} />
                <Sides o5={0} o8={0} o7={0} />
      </Fg>
      <Eq y={130} start={c(0, 0.45)} end={c(5, 0.3)} tex="ID = DB \; ?" />
      <Eq y={230} start={c(2, 0.45)} end={c(7, 0.3)} tex={`\\angle DBI = ${cl(GREEN, '30^\\circ')} + ${cl(VIO, 'y')}`} />
      <Eq y={360} start={c(4, 0.45)} end={c(7, 0.3)} tex={`\\angle DIB = ${cl(GREEN, '30^\\circ')} + ${cl(VIO, 'y')}`} />
      <div style={{ position: 'absolute', left: 920, top: 205, width: 900, height: 280, border: `5px solid ${AMB}`, borderRadius: 26, opacity: eq * (1 - ease(f, c(7, 0.3), 8)), pointerEvents: 'none' }} />
      <Eq y={520} start={c(5, 0.55)} end={c(7, 0.3)} tex="ID = DB" />
      <div style={{ position: 'absolute', left: 960, top: 380, opacity: rev, transform: `scale(${pop(f, c(7, 0.4)) })`, transformOrigin: 'left center' }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          <Tex tex="ID = \dfrac{7\sqrt3}{3}" size={70} />
        </div>
      </div>
      <Confetti x={1300} y={440} start={c(7, 0.45)} seed={7} />
      <Chime start={c(7, 0.85)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const chord = ease(f, c(0, 0.3), 12) * (1 - ease(f, c(1, 0), 10) * 0.6);
  const inc = ease(f, c(1, 0.15), 24);
  const tLab = ease(f, c(2, 0.3), 10);
  const lab3 = 1 - ease(f, c(4, 0.1), 8);
  const afi = ease(f, c(4, 0.15), 12);
  const quad = ease(f, c(6, 0.2), 12);
  const p2 = c(6, 0);
  const pc = ease(f, c(7, 0.05), 10) * (1 - ease(f, c(10, 0.05), 10));
  const Im = PM.I;
  const tri = [PM.A, PM.F, PM.I];
  const inM = (r: number) => r;
  void inM;
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.A} b={PM.D} color={AMB} w={11} o={chord} />
        <Outline pts={[PM.A, PM.B, PM.D, PM.C]} color={AMB} w={7} o={quad * 0.9 * (1 - pc)} />
        <Shade pts={tri} color={GREEN} o={0.2 * afi} />
        <Circle cx={Im[0]} cy={Im[1]} r={RIN} o={inc * (1 - quad)} />
        {([PM.F, PM.E, PM.T] as Pt[]).map((p, i) => (
          <Dot key={i} p={p} color={C.blue} r={9} o={ease(f, c(1, 0.45 + i * 0.1), 8) * (1 - quad)} />
        ))}
        <Lbl p={PM.F} text="F" off={[-40, 4]} o={ease(f, c(1, 0.5), 8) * (1 - quad)} color={C.blue} />
        <Seg a={PM.I} b={PM.F} color={C.ink} w={4} dash="10 8" o={afi} />
        <RightMark at={PM.F} toward={PM.I} along={PM.A} o={afi} s={22} />
        <Ang v={PM.A} p={PM.F} q={PM.I} r={64} color={GREEN} label="30°" lr={160} size={48} o={afi * (1 - quad)} />
        {/* tangent pieces */}
        <Lbl p={mid(PM.A, PM.F)} text="t" off={[-34, 0]} color={C.blue} o={tLab * lab3} />
        <Lbl p={mid(PM.F, PM.B)} text="5 − t" off={[-60, 0]} color={C.ink} o={tLab * lab3} size={48} />
        <Lbl p={mid(PM.A, PM.E)} text="t" off={[30, -30]} color={C.blue} o={tLab * lab3} />
        <Lbl p={mid(PM.E, PM.C)} text="8 − t" off={[44, -34]} color={C.ink} o={tLab * lab3} size={48} />
        <Lbl p={mid(PM.B, PM.T)} text="5 − t" off={[0, 46]} color={C.ink} o={tLab * lab3} size={48} />
        <Lbl p={mid(PM.T, PM.C)} text="8 − t" off={[0, 46]} color={C.ink} o={tLab * lab3} size={48} />
        <Lbl p={mid(PM.A, PM.F)} text="3" off={[-44, -22]} color={C.blue} o={1 - lab3} />
        <Lbl p={[640, 600]} text="7" off={[0, -42]} o={lab3} />
        {/* Ptolemy: diagonals in amber, each pair of opposite sides in its own colour */}
        <Seg a={PM.A} b={PM.D} color={AMB} w={10} o={pc} />
        <Seg a={PM.B} b={PM.C} color={AMB} w={10} o={pc} />
        <Seg a={PM.A} b={PM.B} color={VIO} w={10} o={ease(f, c(7, 0.45), 10) * (1 - ease(f, c(10, 0.05), 10))} />
        <Seg a={PM.C} b={PM.D} color={VIO} w={10} o={ease(f, c(7, 0.45), 10) * (1 - ease(f, c(10, 0.05), 10))} />
        <Seg a={PM.A} b={PM.C} color={C.blue} w={10} o={ease(f, c(7, 0.6), 10) * (1 - ease(f, c(10, 0.05), 10))} />
        <Seg a={PM.B} b={PM.D} color={C.blue} w={10} o={ease(f, c(7, 0.6), 10) * (1 - ease(f, c(10, 0.05), 10))} />
      </Fg>
      <Eq y={120} start={c(0, 0.35)} tex="ID = AD - AI" />
      {/* phase 1 rows */}
      <Eq y={230} start={c(3, 0.35)} end={p2} tex="(5 - t) + (8 - t) = 7" />
      <Eq y={340} start={c(3, 0.7)} end={p2} tex={`t = ${cl(C.blue, '3')}`} />
      <Tag x={940} y={470} color={GREEN} start={c(4, 0.3)} end={p2}>30-60-90, AF = 3</Tag>
      <Eq y={590} start={c(5, 0.3)} end={p2} tex="AI = 3 \cdot \dfrac{2}{\sqrt3} = \dfrac{6}{\sqrt3} = 2\sqrt3" />
      {/* phase 2 */}
      <PTag y={208} color={AMB_T} start={c(7, 0.05)} end={c(10, 0.05)}>diagonals: AD, BC</PTag>
      <PTag y={284} color={VIO} start={c(7, 0.45)} end={c(10, 0.05)}>opposite sides: AB, CD</PTag>
      <PTag y={360} color={C.blue} start={c(7, 0.6)} end={c(10, 0.05)}>opposite sides: AC, BD</PTag>
      <Eq x={880} y={450} start={c(8, 0.05)} end={c(10, 0.05)} tex={`${cl(AMB_T, 'AD \\cdot BC')} = ${cl(VIO, 'AB \\cdot CD')} + ${cl(C.blue, 'AC \\cdot BD')}`} size={56} />
      <Eq y={540} start={c(9, 0.3)} end={c(10, 0.05)} tex="7 \cdot AD = 5 \cdot \dfrac{7\sqrt3}{3} + 8 \cdot \dfrac{7\sqrt3}{3}" />
      <Eq y={680} start={c(9, 0.7)} end={c(10, 0.05)} tex="= 13 \cdot \dfrac{7\sqrt3}{3}" />
      <Eq y={215} start={c(10, 0.12)} end={c(11, 0.3)} tex="AD = \dfrac{13\sqrt3}{3}" />
      <Eq y={380} start={c(10, 0.45)} end={c(11, 0.3)} tex="2\sqrt3 = \dfrac{6\sqrt3}{3}" />
      <Eq y={540} start={c(10, 0.7)} end={c(12, 0)} tex="ID = \dfrac{13\sqrt3}{3} - \dfrac{6\sqrt3}{3}" />
      <div style={{ position: 'absolute', left: 940, top: 725, opacity: ease(f, c(11, 0.35), 8) * (1 - ease(f, c(12, 0), 8)), transform: `scale(${pop(f, c(11, 0.35))})`, transformOrigin: 'left center' }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '6px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          <Tex tex="= \dfrac{7\sqrt3}{3}" size={64} />
        </div>
      </div>
      <Tag x={960} y={330} color={C.violet} start={c(12, 0.1)} size={48}>Pick it when: you know Ptolemy</Tag>
      <Chime start={c(11, 0.85)} />
    </>
  );
};

const Circle: React.FC<{ cx: number; cy: number; r: number; o: number }> = ({ cx, cy, r, o }) => {
  const m = useM();
  const k = useK();
  if (o <= 0) return null;
  const q = m([cx, cy]);
  return <circle cx={q[0]} cy={q[1]} r={r * k} fill="none" stroke={C.blue} strokeWidth={5} opacity={o} strokeDasharray={`${o * 900} 900`} />;
};

// ----- Traps -----
const MT = mk(40, 140, 0.8);

const TrapCard: React.FC<{ y: number; h: number; start: number; dim: number; children: React.ReactNode }> = ({ y, h, start, dim, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 640, top: y, width: 1230, height: h, background: C.card, border: `5px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', padding: '0 34px', gap: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - 0.35 * dim) }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ai = ease(f, c(0, 0.15), 10) * (1 - ease(f, c(1, 0), 8));
  const ad = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0), 8));
  const bm = ease(f, c(2, 0.15), 10) * (1 - ease(f, c(3, 0.55), 8));
  const db = ease(f, c(3, 0.45), 10) * (1 - ease(f, c(4, 0), 8));
  const mFig = ease(f, c(2, 0.1), 10);
  const note = { fontSize: 44, fontWeight: 800 } as const;
  return (
    <>
      <Fg m={MT}>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.I} b={PM.D} color={AMB} w={11} o={ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0), 8))} />
        <Seg a={PM.A} b={PM.I} color={RED} w={12} o={ai} />
        <Seg a={PM.A} b={PM.D} color={RED} w={12} o={ad} />
        <Seg a={PM.D} b={PM.M} color={C.ink} w={4} dash="12 9" o={mFig} />
        <RightMark at={PM.M} toward={PM.D} along={PM.B} o={mFig} s={22} />
        <Lbl p={PM.M} text="M" off={[26, 32]} o={mFig} />
        <Seg a={PM.B} b={PM.M} color={RED} w={12} o={bm} />
        <Seg a={PM.B} b={PM.D} color={AMB} w={12} o={db} />
        <Seg a={PM.B} b={PM.M} color={RED} w={12} o={db * 0.5} />
        <Lbl p={mid(PM.A, PM.I)} text="AI" off={[-40, 6]} color={RED} o={ai} />
        <Lbl p={mid(PM.I, PM.D)} text="ID" off={[62, 36]} color="#b7791f" o={ease(f, c(0, 0.3), 10) * (1 - ease(f, c(1, 0), 8))} />
        <Lbl p={mid(PM.B, PM.D)} text="DB" off={[-6, 62]} color="#b7791f" o={db} />
        <Lbl p={mid(PM.B, PM.M)} text="BM" off={[0, -40]} color={RED} o={bm * 0 + ease(f, c(2, 0.2), 8) * (1 - ease(f, c(3, 0.55), 8) * 0)} size={48} />
      </Fg>
      <TrapCard y={100} h={100} start={c(0, 0.1)} dim={ease(f, c(1, 0), 8)}>
        <Tex tex="2\sqrt3" size={60} color={RED} />
        <div style={{ ...note, color: RED }}>= AI, not ID</div>
      </TrapCard>
      <TrapCard y={212} h={150} start={c(1, 0.1)} dim={ease(f, c(2, 0), 8)}>
        <Tex tex="\dfrac{13\sqrt3}{3}" size={50} color={RED} />
        <div style={{ ...note, color: RED }}>= the whole chord AD</div>
        <div style={{ ...note, color: C.muted, marginLeft: 'auto' }}>too long by AI</div>
      </TrapCard>
      <TrapCard y={374} h={150} start={c(2, 0.1)} dim={ease(f, c(4, 0), 8)}>
        <Tex tex="\dfrac72" size={50} color={RED} />
        <div style={{ ...note, color: RED }}>= BM, a leg</div>
        <div style={{ ...note, color: C.ink, marginLeft: 'auto', opacity: ease(f, c(3, 0.45), 10) }}>DB is the hypotenuse: longer</div>
      </TrapCard>
      <TrapCard y={530} h={320} start={c(4, 0.1)} dim={0}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, color: RED }}>
            <Tex tex="\dfrac72 \times \sqrt3 = \dfrac{7\sqrt3}{2}" size={48} />
            <div style={{ ...note }}>✗ the other leg, not DB</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, color: OK }}>
            <Tex tex="\dfrac72 \div \sqrt3 = DM" size={48} />
            <div style={{ ...note }}>✓ the short leg</div>
          </div>
        </div>
      </TrapCard>
      <Pill x={40} y={706} color={C.violet} style={{ fontSize: 48, lineHeight: 1.15, borderRadius: 30, padding: '10px 30px', opacity: ease(f, c(5, 0.35), 12), transform: `translateY(${(1 - ease(f, c(5, 0.35), 12)) * 20}px)` }}>
        short leg =<br />long leg ÷ √3
      </Pill>
    </>
  );
};

// ----- Variant -----
const VM = mk(700, 150, 0.88, 560, 90);
const VLBL = { A: [0, 46] as Pt, B: [-46, 4] as Pt, C: [46, 4] as Pt, D: [0, -48] as Pt, I: [-42, 0] as Pt };

const VSides: React.FC<{ o?: number; o5?: number }> = ({ o = 1, o5 = 1 }) => (
  <>
    <Lbl p={mid(PV.A, PV.B)} text="3" off={[-30, 38]} o={o} />
    <Lbl p={mid(PV.A, PV.C)} text="5" off={[34, 34]} o={o * o5} />
    <Lbl p={mid(PV.B, PV.C)} text="7" off={[0, -42]} o={o} />
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fg m={VM}>
        <Base P={PV} iDot={ease(f, c(1, 0.2), 8)} ray={ease(f, c(1, 0.3), 20)} dDot={ease(f, c(1, 0.6), 8)} lblOff={VLBL} />
        <VSides />
      </Fg>
      <QCard x={1030} y={150} w={850} start={c(0)} size={50}>
        {T('AB=3', 56)}, {T('AC=5', 56)}, {T('BC=7', 56)}
        <div style={{ marginTop: 14 }}>Find {T('ID', 56)}.</div>
      </QCard>
      <Text x={1030} y={430} w={850} size={44} color={C.muted} style={fadeUp(f, c(1, 0.2))}>
        Same setup: I is the incenter, ray AI meets the circle again at D.
      </Text>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const ext = ease(f, c(0, 0.15), 14);
  const ch = ease(f, c(0, 0.5), 12);
  const out60 = ease(f, c(1, 0.1), 10);
  const a120 = ease(f, c(1, 0.55), 10);
  const bc = ease(f, c(2, 0.3), 12);
  const eqi = ease(f, c(2, 0.7), 12);
  const t4 = ease(f, c(3, 0.2), 10);
  const rev = ease(f, c(4, 0.3), 8);
  return (
    <>
      <Fg m={VM}>
        <Base P={PV} iDot={1} ray={1} dDot={1} lblOff={VLBL} />
        <Shade pts={[PV.D, PV.B, PV.C]} color={GREEN} o={0.16 * eqi} />
        <Seg a={PV.A} b={PV.H} color={C.ink} w={4} dash="12 9" p={ext} />
        <Seg a={PV.C} b={PV.H} color={C.ink} w={4} dash="12 9" p={ch} />
        <RightMark at={PV.H} toward={PV.C} along={PV.A} o={ch} s={24} />
        <Lbl p={PV.H} text="H" off={[40, 8]} o={ch} />
        <Lbl p={mid(PV.A, PV.H)} text="AH = 5/2" off={[-100, 72]} o={ext} size={48} />
        <Ang v={PV.A} p={PV.H} q={PV.C} r={66} color={AMB} label="60°" lr={112} o={out60} />
        <Ang v={PV.A} p={PV.B} q={PV.C} r={78} color={AMB} o={a120} />
        <Seg a={PV.B} b={PV.D} w={5} p={bc} />
        <Seg a={PV.C} b={PV.D} w={5} p={bc} />
        <Ang v={PV.B} p={PV.D} q={PV.C} r={80} color={GREEN} label="60°" lr={128} o={bc} />
        <Ang v={PV.C} p={PV.D} q={PV.B} r={80} color={GREEN} label="60°" lr={128} o={bc} />
        <Ticks p={PV.D} q={PV.B} n={1} color={C.ink} o={t4} />
        <Ticks p={PV.D} q={PV.C} n={1} color={C.ink} o={t4} />
        <Ticks p={PV.I} q={PV.D} n={1} color={C.ink} o={t4} />
        <Seg a={PV.I} b={PV.D} color={OK} w={12} o={rev} />
        <VSides o5={1} />
      </Fg>
      <Eq x={1030} y={150} start={c(1, 0.2)} end={c(2, 0.1)} tex="\text{outside angle} = 60^\circ" />
      <Eq x={1030} y={260} start={c(1, 0.6)} tex={`\\angle A = ${cl(AMB, '120^\\circ')}`} />
      <Eq x={1030} y={380} start={c(2, 0.1)} tex={`120^\\circ \\div 2 = ${cl(GREEN, '60^\\circ')}`} />
      <Tag x={1030} y={500} color={GREEN} start={c(2, 0.45)}>DBC is equilateral</Tag>
      <Eq x={1030} y={610} start={c(3, 0.3)} tex="DB = 7" />
      <div style={{ position: 'absolute', left: 1030, top: 700, opacity: rev, transform: `scale(${pop(f, c(4, 0.3))})`, transformOrigin: 'left center' }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 24, padding: '0 50px', fontSize: 110, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>ID = 7</div>
      </div>
      <Chime start={c(4, 0.85)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, c(1, 0.2), 12);
  return (
    <>
      <Fg>
        <Base P={PM} iDot={1} ray={1} dDot={1} />
        <Seg a={PM.D} b={PM.B} color={OK} w={11} o={g} />
        <Seg a={PM.D} b={PM.C} color={OK} w={11} o={g} />
        <Seg a={PM.D} b={PM.I} color={OK} w={11} o={g} />
        <Ticks p={PM.D} q={PM.B} n={1} color={OK} o={g} />
        <Ticks p={PM.D} q={PM.C} n={1} color={OK} o={g} />
        <Ticks p={PM.D} q={PM.I} n={1} color={OK} o={g} />
      </Fg>
      <Text x={960} y={190} w={920} size={56} weight={900} style={fadeUp(f, c(0, 0.2))}>
        Bisector from A → meets the circle at D
      </Text>
      <Eq y={420} start={c(1, 0.3)} tex="DB = DC = DI" size={80} color={OK} />
      <SignOff start={c(2, 0.1)} text="Now try the variant without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 'Find ID', false),
  'sol1-angle': Sol1Angle,
  'sol1-arc': Sol1Arc,
  'sol1-incenter': Sol1Incenter,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>AB = 3, AC = 5, BC = 7: find ID</>, true),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the main figure, no answer.
export const Thumb: React.FC = () => {
  const m = mk(34, 22, 0.94, 250, 140);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>2√3?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <MapCtx.Provider value={m}>
          <Base P={PM} iDot={1} ray={1} dDot={1} />
          <Seg a={PM.I} b={PM.D} color={AMB} w={16} />
          <Dot p={PM.I} r={13} />
          <Dot p={PM.D} r={13} />
          <Lbl p={mid(PM.I, PM.D)} text="?" off={[62, 58]} color={RED} size={110} />
          <Sides />
        </MapCtx.Provider>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
