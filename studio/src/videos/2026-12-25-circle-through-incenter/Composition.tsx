import { createContext, useContext } from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-circle-through-incenter';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // half angles at B
const VIO = C.violet; // half angles at C
const AMB = C.amber; // the circle through B, I, C
const BLU = C.blue;
const RED = C.red;
const OK = C.green;
const TEAL = '#0e9aa7';
const PINK = '#e0409a';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

type Map = (p: Pt) => Pt;
const ID_MAP: Map = (p) => p;
const MapCtx = createContext<Map>(ID_MAP);
const useM = () => useContext(MapCtx);
const useK = () => {
  const m = useM();
  return m([1, 0])[0] - m([0, 0])[0];
};
/** Figure layer; `clip` = [x, y, w, h] px window. */
const Fg: React.FC<{ m: Map; clip?: [number, number, number, number]; children: React.ReactNode }> = ({ m, clip, children }) => (
  <Stage>
    <MapCtx.Provider value={m}>
      {clip ? (
        <>
          <clipPath id="fgclip"><rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} /></clipPath>
          <g clipPath="url(#fgclip)">{children}</g>
        </>
      ) : children}
    </MapCtx.Provider>
  </Stage>
);
/** Maths coordinates (y up) -> px: origin at (ox, oy), k px per unit. */
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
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
const Ang: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; color: string; o?: number; label?: string; lr?: number; size?: number; w?: number; fill?: boolean }> = ({ v, p, q, r = 60, color, o = 1, label, lr, size = 48, w = 7, fill }) => {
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

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Circle, centre O (maths coords), radius rr (maths units); `p` = how much is drawn (0..1). */
const Circ: React.FC<{ O: Pt; rr: number; color?: string; w?: number; o?: number; p?: number }> = ({ O, rr, color = AMB, w = 6, o = 1, p = 1 }) => {
  const m = useM();
  const k = useK();
  if (o <= 0 || p <= 0) return null;
  const c = m(O);
  const r = rr * k;
  return <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} transform={`rotate(-90 ${c[0]} ${c[1]})`} />;
};

// ---------- panel helpers ----------
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number }> = ({ x = 780, y, start, end, tex, size = 56, color = C.ink }) => {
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
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, w, start, size = 44, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};
const T = (tex: string, size = 48) => <Tex tex={tex} size={size} />;

// ---------- figures (maths coordinates, y up; from verify.py / brief.md) ----------
type Fig = { A: Pt; B: Pt; C: Pt; I: Pt; P: Pt; r: number; off: Partial<Record<'A' | 'B' | 'C' | 'I' | 'P', Pt>> };
const MAIN: Fig = { A: [2.329, 9.34], B: [0, 0], C: [12, 0], I: [4.09, 3.196], P: [6, -3.464], r: 6.928, off: { A: [-40, -10], B: [-44, 12], C: [44, 12], I: [46, -28], P: [0, 54] } };
const EQL: Fig = { A: [6, 10.392], B: [0, 0], C: [12, 0], I: [6, 3.464], P: [6, -3.464], r: 6.928, off: { A: [48, -6], B: [-44, 12], C: [44, 12], I: [-46, -26], P: [0, 54] } };
const VAR: Fig = { A: [3.29, 4.698], B: [0, 0], C: [10, 0], I: [3.772, 1.964], P: [5, -5], r: 7.071, off: { A: [-44, -6], B: [-44, 12], C: [44, 12], I: [48, -26], P: [0, 54] } };
const MM = mk(200, 477, 35);
const MZ = mk(200, 460, 60);
const ME = mk(200, 493, 33);
const MV = mk(200, 347, 42);
const MZCLIP: [number, number, number, number] = [140, 130, 840, 720];

const AMB_T = '#b7791f'; // amber dark enough for text

/** Triangle, circle through B, I, C, vertex letters and I. */
const Base: React.FC<{ F: Fig; circO?: number; circP?: number; circW?: number; letters?: number; iDot?: number; tri?: number; centre?: number; triO?: number; skipA?: boolean }> = ({
  F, circO = 1, circP = 1, circW = 6, letters = 1, iDot = 1, tri = 1, centre = 0, triO = 1, skipA,
}) => (
  <>
    <Circ O={F.P} rr={F.r} o={circO} p={circP} w={circW} />
    <Seg a={F.B} b={F.C} w={5} p={tri} o={triO} />
    <Seg a={F.C} b={F.A} w={5} p={tri} o={triO} />
    <Seg a={F.A} b={F.B} w={5} p={tri} o={triO} />
    <Dot p={F.I} o={iDot} />
    <Dot p={F.P} o={centre} color={AMB} />
    {!skipA && <Lbl p={F.A} text="A" off={F.off.A} o={letters} />}
    <Lbl p={F.B} text="B" off={F.off.B} o={letters} />
    <Lbl p={F.C} text="C" off={F.off.C} o={letters} />
    <Lbl p={F.I} text="I" off={F.off.I} o={iDot * letters} />
    <Lbl p={F.P} text="P" off={F.off.P} o={centre} />
  </>
);

/** The givens of the main figure: 60 degrees at A and 12 on BC. */
const Givens: React.FC<{ F?: Fig; sixty?: number; twelve?: number }> = ({ F = MAIN, sixty = 1, twelve = 1 }) => (
  <>
    <Ang v={F.A} p={F.B} q={F.C} r={70} color={BLU} label="60°" lr={118} o={sixty} />
    <Lbl p={mid(F.B, F.C)} text="12" off={[0, 50]} o={twelve} color={C.ink} size={52} />
  </>
);

const Pulse: React.FC<{ p: Pt; o: number; r?: number; color?: string }> = ({ p, o, r = 36, color = VIO }) => {
  const m = useM();
  const q = m(p);
  return o <= 0 ? null : <circle cx={q[0]} cy={q[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;
};

const CHS = ['2\\sqrt3', '3\\sqrt3', '4\\sqrt3', '6\\sqrt3', '8\\sqrt3'];
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; states?: ('ok' | 'bad' | 'none')[] }> = ({ x, y, w, start, states = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
      {CHS.map((t, i) => {
        const st = states[i] ?? 'none';
        const col = st === 'ok' ? OK : st === 'bad' ? RED : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: st === 'ok' ? 'rgba(33,196,93,0.14)' : C.card, border: `4px solid ${st === 'none' ? 'transparent' : col}`, color: col, borderRadius: 18, padding: '8px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 34, color: C.muted, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={52} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fg m={MM}>
        <Base F={MAIN} />
      </Fg>
      <div style={{ position: 'absolute', left: 800, top: 250, ...fadeUp(f, c(0, 0.25)) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>The tempting answer</div>
        <div style={{ color: RED, marginTop: 14, position: 'relative', display: 'inline-block' }}>
          <Tex tex="6\sqrt3" size={190} />
          <div style={{ position: 'absolute', left: -20, top: 100, width: 470 * ease(f, c(1, 0.15), 10), height: 18, borderRadius: 9, background: RED, transform: 'rotate(-9deg)', transformOrigin: 'left center' }} />
        </div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pulse = ease(f, c(3, 0.05), 8) * (1 - ease(f, c(3, 0.6), 14));
  return (
    <>
      <Fg m={MM}>
        <Base F={MAIN} iDot={1} circW={6 + 8 * pulse} />
        <Givens sixty={ease(f, c(2, 0.3), 10)} twelve={ease(f, c(2, 0.6), 10)} />
        <Pulse p={MAIN.I} o={pulse} />
      </Fg>
      <QCard x={780} y={130} w={1090} start={c(0)}>
        In triangle {T('ABC')}, {T('\\angle A = 60^\\circ')} and {T('BC = 12')}. Point {T('I')} is the incenter. What is the radius of the circle through {T('B')}, {T('I')} and {T('C')}?
      </QCard>
      <Tag x={720} y={650} color={VIO} start={c(3, 0.6)} size={48}>radius = ?</Tag>
      <Chips x={780} y={520} w={1100} start={(i) => c(4, 0.3 + i * 0.13)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const b = ease(f, c(0, 0.3), 30);
  const arcs = ease(f, c(0, 0.65), 12);
  const pulse = ease(f, c(1, 0.05), 8) * (0.55 + 0.45 * Math.sin((f - c(1, 0.05)) * 0.3));
  const flash = ease(f, c(1, 0.45), 8) * (1 - ease(f, c(1, 0.7), 12)) * 0.6;
  const M = MAIN;
  return (
    <>
      <Fg m={MM}>
        <Base F={M} />
        <Givens />
        <Seg a={M.A} b={M.I} color={BLU} w={5} p={b} />
        <Seg a={M.B} b={M.I} color={GREEN} w={5} p={b} />
        <Seg a={M.C} b={M.I} color={VIO} w={5} p={b} />
        <Ang v={M.B} p={M.C} q={M.I} r={78} color={GREEN} o={arcs} />
        <Ang v={M.B} p={M.I} q={M.A} r={78} color={GREEN} o={arcs} />
        <Ang v={M.C} p={M.B} q={M.I} r={74} color={VIO} o={arcs} />
        <Ang v={M.C} p={M.I} q={M.A} r={74} color={VIO} o={arcs} />
        <Circ O={M.I} rr={3.196} color={C.muted} w={5} o={flash} />
        <Pulse p={M.I} o={pulse} />
      </Fg>
      <Tag x={780} y={150} color={GREEN} start={c(0, 0.15)} end={c(1, 0)} size={44}>bisectors cut each angle in half</Tag>
      <Tag x={780} y={150} color={RED} start={c(1, 0.2)} end={c(2, 0)} size={44}>on the circle, not its center</Tag>
      <Check x={780} y={330} start={c(2, 0.35)}>1. The angle at I</Check>
      <Check x={780} y={440} start={c(2, 0.7)}>2. The real center</Check>
    </>
  );
};

const makePause = (prompt: React.ReactNode, variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <Fg m={MV}>
          <Base F={VAR} />
          <RightMark at={VAR.A} toward={VAR.B} along={VAR.C} o={1} />
          <Lbl p={VAR.A} text="90°" off={[0, 70]} color={BLU} size={48} />
          <Lbl p={mid(VAR.B, VAR.C)} text="10" off={[70, 46]} size={52} />
        </Fg>
      ) : (
        <Fg m={MM}>
          <Base F={MAIN} />
          <Givens />
        </Fg>
      )}
      <Text x={780} y={120} w={1050} size={52} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      {!variant && <Chips x={780} y={320} w={400} start={() => 8} />}
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
const Sol1Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const M = MAIN;
  const whole = ease(f, c(2, 0.5), 10) * (1 - ease(f, c(3, 0.05), 10));
  const half = ease(f, c(3, 0.3), 12);
  const q = ease(f, c(0, 0.4), 10) * (1 - ease(f, c(4, 0.3), 8));
  const res = ease(f, c(4, 0.45), 10);
  return (
    <>
      <Fg m={MM}>
        <Base F={M} circO={0.25} />
        <Givens twelve={0} />
        <Shade pts={[M.B, M.I, M.C]} color={AMB} o={0.2 * ease(f, c(4, 0.1), 12)} />
        <Seg a={M.B} b={M.I} color={C.ink} w={5} />
        <Seg a={M.C} b={M.I} color={C.ink} w={5} />
        <Seg a={M.A} b={M.I} color={C.muted} w={4} dash="10 8" o={half} />
        <Ang v={M.B} p={M.C} q={M.A} r={112} color={GREEN} w={9} o={whole} />
        <Ang v={M.C} p={M.B} q={M.A} r={112} color={VIO} w={9} o={whole} />
        <Ang v={M.B} p={M.C} q={M.I} r={84} color={GREEN} o={half} />
        <Ang v={M.B} p={M.I} q={M.A} r={84} color={GREEN} o={half} />
        <Ang v={M.C} p={M.B} q={M.I} r={80} color={VIO} o={half} />
        <Ang v={M.C} p={M.I} q={M.A} r={80} color={VIO} o={half} />
        <Ang v={M.I} p={M.B} q={M.C} r={44} color={AMB} label="?" lr={84} size={52} o={q} />
        <Ang v={M.I} p={M.B} q={M.C} r={44} color={AMB} label="120°" lr={96} size={48} o={res} />
      </Fg>
      <Tag x={780} y={130} color={AMB_T} start={c(0, 0.3)} size={48}>angle B I C = ?</Tag>
      <Eq y={225} start={c(1, 0.1)} tex={`A + B + C = 180^\\circ`} />
      <Eq y={320} start={c(1, 0.6)} tex={`B + C = 180^\\circ - 60^\\circ`} />
      <Eq y={415} start={c(2, 0.3)} tex={`B + C = ${cl(AMB_T, '120^\\circ')}`} />
      <Eq y={510} start={c(3, 0.35)} tex={`\\dfrac{${cl(GREEN, 'B')}}{2} + \\dfrac{${cl(VIO, 'C')}}{2} = \\dfrac{120^\\circ}{2} = 60^\\circ`} />
      <Eq y={690} start={c(4, 0.1)} tex={`\\angle BIC = 180^\\circ - 60^\\circ = 120^\\circ`} />
    </>
  );
};

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const M = MAIN;
  const P = M.P;
  const ticks = ease(f, c(1, 0.1), 8);
  const sh1 = ease(f, c(1, 0.4), 10);
  const sh2 = ease(f, c(1, 0.75), 10);
  const a1 = ease(f, c(2, 0.15), 10);
  const a2 = ease(f, c(2, 0.55), 10);
  const aI = ease(f, c(3, 0.1), 10);
  const out = ease(f, c(4, 0.25), 12);
  const p5 = ease(f, c(5, 0.4), 10);
  return (
    <>
      <Fg m={MZ} clip={MZCLIP}>
        <Circ O={P} rr={M.r} w={7} />
        <Seg a={M.B} b={M.C} w={5} />
        <Seg a={M.C} b={M.A} w={5} o={0.5} />
        <Seg a={M.A} b={M.B} w={5} o={0.5} />
        <Shade pts={[P, M.B, M.I]} color={TEAL} o={0.2 * sh1} />
        <Shade pts={[P, M.I, M.C]} color={PINK} o={0.2 * sh2} />
        <Seg a={P} b={M.B} color={AMB} w={7} p={ease(f, c(0, 0.3), 12)} />
        <Seg a={P} b={M.I} color={AMB} w={7} p={ease(f, c(0, 0.55), 12)} />
        <Seg a={P} b={M.C} color={AMB} w={7} p={ease(f, c(0, 0.8), 12)} />
        <Dot p={M.I} />
        <Dot p={P} color={AMB} o={ease(f, c(0, 0.1), 8)} />
        <Lbl p={M.B} text="B" off={[-34, 12]} />
        <Lbl p={M.C} text="C" off={[40, 12]} />
        <Lbl p={M.I} text="I" off={[44, -30]} />
        <Lbl p={P} text="P" off={[0, 52]} o={ease(f, c(0, 0.1), 8)} />
        <Ticks p={P} q={M.B} n={1} color={C.ink} o={ticks} />
        <Ticks p={P} q={M.I} n={1} color={C.ink} o={ticks} />
        <Ticks p={P} q={M.C} n={1} color={C.ink} o={ticks} />
        <Ang v={M.I} p={P} q={M.B} r={50} color={TEAL} o={a1} />
        <Ang v={M.B} p={P} q={M.I} r={60} color={TEAL} o={a1} />
        <Ang v={M.I} p={P} q={M.C} r={50} color={PINK} o={a2} />
        <Ang v={M.I} p={P} q={M.C} r={62} color={PINK} o={a2} />
        <Ang v={M.C} p={P} q={M.I} r={60} color={PINK} o={a2} />
        <Ang v={M.C} p={P} q={M.I} r={72} color={PINK} o={a2} />
        <Ang v={M.I} p={M.B} q={M.C} r={96} color={AMB_T} label="120°" lr={140} size={48} o={aI} />
        <Outline pts={[P, M.B, M.I, M.C]} color={BLU} w={9} o={out * (1 - 0.6 * p5)} />
        <Ang v={P} p={M.B} q={M.C} r={56} color={OK} label="120°" lr={104} size={48} o={p5} />
      </Fg>
      <Eq x={1030} y={130} start={c(3, 0.15)} tex={`\\text{at I: } 120^\\circ`} />
      <Eq x={1030} y={235} start={c(3, 0.55)} tex={`${cl(TEAL, '\\text{at B}')} + ${cl(PINK, '\\text{at C}')} = 120^\\circ`} />
      <Eq x={1030} y={400} start={c(4, 0.25)} tex={`\\text{four corners: } 360^\\circ`} />
      <Eq x={1030} y={510} start={c(5, 0.35)} tex={`360^\\circ - 120^\\circ - 120^\\circ = ${cl(OK, '120^\\circ')}`} />
      <Pill x={1030} y={740} color={C.muted} style={{ fontSize: 48 }}>BC = 12</Pill>
    </>
  );
};

const Sol1Radius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const M = MAIN;
  const P = M.P;
  const Mp: Pt = [6, 0];
  const fold = ease(f, c(2, 0.12), 40);
  const tip: Pt = [6, -3.464 + 6.928 * fold];
  const Pf: Pt = [6, 3.464];
  const split = ease(f, c(1, 0.3), 10);
  const lab = (1 - ease(f, c(3, 0.05), 10));
  const t3 = ease(f, c(3, 0.15), 10);
  const sh = ease(f, c(4, 0.05), 10);
  const done = fold >= 1 ? 1 : 0;
  return (
    <>
      <Fg m={MZ} clip={MZCLIP}>
        <Circ O={P} rr={M.r} w={7} o={0.6} />
        <Seg a={M.B} b={M.C} w={5} />
        <Shade pts={[P, Mp, M.B]} color={TEAL} o={0.22 * sh} />
        <Shade pts={[M.B, Mp, tip]} color={BLU} o={0.16 * fold} />
        <Seg a={P} b={M.B} color={AMB} w={7} />
        <Seg a={P} b={M.C} color={AMB} w={7} />
        <Seg a={P} b={Mp} w={5} p={ease(f, c(0, 0.1), 20)} />
        <Seg a={M.B} b={tip} w={5} dash="14 10" o={fold} />
        <Seg a={Mp} b={tip} w={5} dash="14 10" o={fold} />
        <Dot p={P} color={AMB} />
        <Lbl p={M.B} text="B" off={[-34, 12]} />
        <Lbl p={M.C} text="C" off={[40, 12]} />
        <Lbl p={P} text="P" off={[0, 52]} />
        <Lbl p={Mp} text="M" off={[28, -26]} o={ease(f, c(0, 0.6), 8)} />
        <Ang v={P} p={M.B} q={M.C} r={52} color={OK} label="120°" lr={100} size={48} o={1 - split} />
        <RightMark at={Mp} toward={P} along={M.C} o={ease(f, c(1, 0.05), 8)} />
        <Ang v={P} p={Mp} q={M.B} r={60} color={OK} label="60°" lr={112} size={48} o={split * lab} />
        <Ang v={P} p={Mp} q={M.C} r={60} color={OK} label="60°" lr={112} size={48} o={split * lab} />
        <Lbl p={mid(M.B, Mp)} text="6" off={[34, -36]} o={ease(f, c(1, 0.6), 8)} />
        <Lbl p={mid(Mp, M.C)} text="6" off={[0, -36]} o={ease(f, c(1, 0.8), 8)} />
        <Ang v={Pf} p={Mp} q={M.B} r={60} color={OK} label="60°" lr={112} size={48} o={done * lab} />
        <Ang v={M.B} p={M.C} q={P} r={84} color={GREEN} label="30°" lr={128} size={48} o={ease(f, c(2, 0.7), 10)} />
        <Ang v={M.B} p={M.C} q={Pf} r={84} color={GREEN} label="30°" lr={128} size={48} o={ease(f, c(2, 0.7), 10)} />
        <Ticks p={P} q={M.B} n={1} color={OK} o={t3} />
        <Ticks p={M.B} q={Pf} n={1} color={OK} o={t3} />
        <Ticks p={P} q={Pf} n={1} color={OK} o={t3} />
        <Lbl p={mid(P, Mp)} text="h" off={[30, 0]} o={t3} color={TEAL} />
        <Lbl p={mid(Mp, Pf)} text="h" off={[30, 0]} o={t3} color={BLU} />
        <Lbl p={mid(P, M.B)} text="radius" off={[-30, 62]} o={t3} color={AMB_T} size={48} />
      </Fg>
      <Eq x={1030} y={110} start={c(2, 0.75)} tex={`30^\\circ + 30^\\circ = 60^\\circ`} size={52} />
      <Eq x={1030} y={200} start={c(3, 0.3)} tex={`PB = h + h = 2h`} size={52} />
      <Eq x={1030} y={290} start={c(4, 0.2)} tex={`h^2 + 6^2 = (2h)^2`} size={52} />
      <Eq x={1030} y={375} start={c(4, 0.65)} tex={`h^2 + 36 = 4h^2`} size={52} />
      <Eq x={1030} y={460} start={c(5, 0.1)} tex={`3h^2 = 36`} size={52} />
      <Eq x={1030} y={545} start={c(5, 0.4)} tex={`h^2 = 12 = 4 \\cdot 3`} size={52} />
      <Eq x={1030} y={630} start={c(5, 0.7)} tex={`h = 2\\sqrt3`} size={52} />
      <Eq x={1030} y={730} start={c(6, 0.2)} tex={`r = 2h = ${cl(OK, '4\\sqrt3')}`} size={64} />
      <Pill x={1590} y={465} color={OK} style={{ opacity: ease(f, c(6, 0.7), 8), fontSize: 48 }}>choice C</Pill>
      <Answer x={1700} y={700} value="4√3" start={c(6, 0.8)} chime={CHIME} />
    </>
  );
};

// ----- Solution 2 -----
/** Triangle with angle A = 60 degrees, BC = 12, angle B = deg: A and the incenter I (from the side lengths). */
const slide = (deg: number): Pt[] => {
  const rad = (d: number) => (d * Math.PI) / 180;
  const ab = (12 * Math.sin(rad(120 - deg))) / Math.sin(rad(60));
  const A: Pt = [ab * Math.cos(rad(deg)), ab * Math.sin(rad(deg))];
  const lb = Math.hypot(A[0] - 12, A[1]);
  const t = 12 + lb + ab;
  const I: Pt = [(12 * A[0] + lb * 0 + ab * 12) / t, (12 * A[1]) / t];
  return [A, I];
};

const Sol2Friendly: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const s0 = c(1, 0.05);
  const u = ease(f, s0, c(1, 0.95) - s0);
  const deg = interpolate(u, [0, 0.3, 0.65, 1], [76, 100, 45, 60]);
  const [A, I] = slide(deg);
  const F: Fig = { ...EQL, A, I, off: { ...EQL.off, A: [A[0] < 0 ? -44 : 48, -8] } };
  const q = ease(f, c(0, 0.3), 10) * (1 - ease(f, s0, 8));
  const side = ease(f, c(2, 0.3), 10);
  const hgt = ease(f, c(3, 0.15), 14);
  const Mm: Pt = [6, 0];
  const fills = ease(f, c(5, 0.35), 12);
  const glow = ease(f, c(6, 0.05), 10);
  const circ = 1 - ease(f, c(2, 0.1), 10);
  const gone = 1 - ease(f, c(5, 0.05), 8);
  return (
    <>
      <Fg m={ME}>
        <Base F={F} circO={0.6 * circ} />
        <Lbl p={[1.2, 1]} text="?" color={GREEN} o={q} size={64} />
        <Lbl p={[10.8, 1]} text="?" color={VIO} o={q} size={64} />
        <Lbl p={mid(EQL.B, EQL.C)} text="12" off={[0, 50]} o={side * (1 - ease(f, c(3, 0.1), 8))} size={52} />
        <Lbl p={mid(EQL.A, EQL.B)} text="12" off={[-62, -6]} o={side * gone} size={52} />
        <Lbl p={mid(EQL.A, EQL.C)} text="12" off={[52, -6]} o={side * gone} size={52} />
        <Ang v={EQL.A} p={EQL.B} q={EQL.C} r={60} color={BLU} label="60°" lr={104} size={48} o={side * (1 - fills)} />
        <Ang v={EQL.B} p={EQL.C} q={EQL.A} r={60} color={BLU} label="60°" lr={104} size={48} o={side * (1 - fills)} />
        <Ang v={EQL.C} p={EQL.A} q={EQL.B} r={60} color={BLU} label="60°" lr={104} size={48} o={side * (1 - fills)} />
        <Seg a={EQL.A} b={Mm} dash="12 9" w={4} p={hgt} />
        <RightMark at={Mm} toward={EQL.A} along={EQL.C} o={hgt} />
        <Lbl p={[3, 0]} text="6" off={[0, 50]} o={hgt} size={52} />
        <Lbl p={[9, 0]} text="6" off={[0, 50]} o={hgt} size={52} />
        <Seg a={EQL.A} b={Mm} color={OK} w={8} o={ease(f, c(4, 0.5), 10) * gone} />
        <Shade pts={[EQL.B, EQL.I, EQL.C]} color={GREEN} o={0.2 * fills} />
        <Shade pts={[EQL.C, EQL.I, EQL.A]} color={VIO} o={0.2 * fills} />
        <Shade pts={[EQL.A, EQL.I, EQL.B]} color={BLU} o={0.2 * fills} />
        <Seg a={EQL.I} b={EQL.A} w={5} o={fills} />
        <Seg a={EQL.I} b={EQL.B} w={5} o={fills} />
        <Seg a={EQL.I} b={EQL.C} w={5} o={fills} />
        <Outline pts={[EQL.B, EQL.I, EQL.C]} color={AMB} w={10} o={glow} />
        <Seg a={EQL.I} b={Mm} color={OK} w={10} o={glow} />
        <Lbl p={mid(EQL.I, Mm)} text="2√3" off={[74, -44]} o={glow} size={52} color={OK} />
      </Fg>
      <Eq y={150} start={c(3, 0.35)} tex={`12^2 - 6^2 = 144 - 36 = 108`} />
      <Eq y={265} start={c(4, 0.1)} tex={`108 = 36 \\cdot 3`} />
      <Eq y={365} start={c(4, 0.5)} tex={`\\text{height} = 6\\sqrt3`} color={OK} />
      <Eq y={560} start={c(6, 0.3)} tex={`\\dfrac13 \\cdot 6\\sqrt3 = 2\\sqrt3`} color={OK} />
    </>
  );
};

const Sol2Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const E = EQL;
  const Mm: Pt = [6, 0];
  const Q: Pt = [6, -3.464];
  const e = ease(f, c(0, 0.3), 40);
  const tip: Pt = [6, 3.464 - 6.928 * e];
  const h2 = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(3, 0.05), 10));
  const iq = ease(f, c(1, 0.1), 12);
  const a30 = ease(f, c(2, 0.3), 10) * (1 - ease(f, c(3, 0.05), 8));
  const t3 = ease(f, c(3, 0.2), 10);
  const t4 = ease(f, c(4, 0.2), 10);
  const lab4 = ease(f, c(4, 0.45), 10);
  const circ = ease(f, c(5, 0.05), 40);
  return (
    <>
      <Fg m={ME}>
        <Seg a={E.B} b={E.C} w={5} />
        <Seg a={E.C} b={E.A} w={5} o={0.4} />
        <Seg a={E.A} b={E.B} w={5} o={0.4} />
        <Shade pts={[E.B, tip, E.C]} color={BLU} o={0.14 * e} />
        <Shade pts={[E.B, E.I, Q]} color={GREEN} o={0.2 * t3} />
        <Shade pts={[E.C, E.I, Q]} color={VIO} o={0.2 * t4} />
        <Seg a={E.B} b={E.I} w={5} />
        <Seg a={E.C} b={E.I} w={5} />
        <Seg a={E.B} b={tip} w={5} dash="14 10" o={e} />
        <Seg a={E.C} b={tip} w={5} dash="14 10" o={e} />
        <Seg a={E.I} b={Q} color={OK} w={10} o={iq} />
        <Circ O={Q} rr={6.928} p={circ} />
        <Dot p={E.I} />
        <Dot p={Q} o={ease(f, c(0, 0.7), 8)} color={AMB} />
        <Lbl p={E.B} text="B" off={[-44, 12]} />
        <Lbl p={E.C} text="C" off={[44, 12]} />
        <Lbl p={E.I} text="I" off={[-40, -30]} />
        <Lbl p={Q} text="Q" off={[-40, 36]} o={ease(f, c(0, 0.7), 8)} />
        <Lbl p={mid(E.I, Mm)} text="2√3" off={[66, 0]} o={h2} color={OK} size={48} />
        <Lbl p={mid(Mm, Q)} text="2√3" off={[66, 0]} o={h2} color={OK} size={48} />
        <Ang v={E.B} p={E.C} q={E.I} r={84} color={GREEN} label="30°" lr={128} size={48} o={a30} />
        <Ang v={E.B} p={E.C} q={Q} r={84} color={GREEN} label="30°" lr={128} size={48} o={a30} />
        <Ticks p={E.B} q={E.I} n={1} color={C.ink} o={t3} />
        <Ticks p={E.B} q={Q} n={1} color={C.ink} o={t3} />
        <Ticks p={E.I} q={Q} n={1} color={C.ink} o={t3} />
        <Ticks p={E.C} q={E.I} n={1} color={C.ink} o={t4} />
        <Ticks p={E.C} q={Q} n={1} color={C.ink} o={t4} />
        <Lbl p={mid(E.B, E.I)} text="4√3" off={[34, 26]} o={t3} size={48} color={OK} />
        <Lbl p={mid(E.B, Q)} text="4√3" off={[-56, 34]} o={t3} size={48} color={OK} />
        <Lbl p={mid(E.C, E.I)} text="4√3" off={[-34, 26]} o={t4} size={48} color={OK} />
        <Lbl p={mid(E.C, Q)} text="4√3" off={[56, 34]} o={t4} size={48} color={OK} />
      </Fg>
      <Eq y={140} start={c(1, 0.25)} tex={`IQ = 2\\sqrt3 + 2\\sqrt3 = 4\\sqrt3`} />
      <Eq y={250} start={c(2, 0.45)} tex={`30^\\circ + 30^\\circ = 60^\\circ`} />
      <Tag x={780} y={380} color={AMB_T} start={c(5, 0.5)} size={48}>Q is the center</Tag>
      <Eq y={480} start={c(5, 0.7)} tex={`r = ${cl(OK, '4\\sqrt3')}`} size={72} />
      <Text x={780} y={740} w={1000} size={46} weight={800} color={C.muted} style={fadeUp(f, c(6, 0.5))}>
        Shape left open? Pick a friendly one.
      </Text>
      <Answer x={1620} y={560} value="4√3" start={c(5, 0.85)} chime={CHIME} />
    </>
  );
};

// ----- Traps -----
const MT = mk(130, 250, 72);
const TP: Pt = [6, -3.464];
const TM: Pt = [6, 0];
const TB: Pt = [0, 0];

const TrapCard: React.FC<{ y: number; start: number; state: 'bad' | 'ok'; children: React.ReactNode }> = ({ y, start, state, children }) => {
  const f = useCurrentFrame();
  const col = state === 'ok' ? OK : RED;
  return (
    <div style={{ position: 'absolute', left: 860, top: y, width: 780, boxSizing: 'border-box', background: C.card, border: `5px solid ${col}`, borderRadius: 26, padding: '6px 26px', display: 'flex', flexDirection: 'column', gap: 0, color: col, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 10));
  const gMB = glow(c(1, 0.05), c(2, 0));
  const gPM = glow(c(2, 0.1), c(3, 0));
  const gPB = glow(c(3, 0.55), c(4, 0));
  const arrow = glow(c(0, 0.45), c(1, 0));
  return (
    <>
      <Fg m={MT}>
        <Seg a={TB} b={TM} color={VIO} w={8} />
        <Seg a={TM} b={TP} color={GREEN} w={8} />
        <Seg a={TB} b={TP} color={AMB} w={8} />
        <RightMark at={TM} toward={TB} along={TP} o={1} />
        <Seg a={TB} b={TM} color={VIO} w={20} o={0.3 * gMB} />
        <Seg a={TM} b={TP} color={GREEN} w={20} o={0.3 * gPM} />
        <Seg a={TB} b={TP} color={AMB} w={20} o={0.3 * gPB} />
        <Arrow a={[6.45, -1.7]} b={[5.1, 0.5]} color={RED} o={arrow} />
        <Lbl p={mid(TB, TM)} text="6" off={[0, -36]} color={VIO} />
        <Lbl p={TB} text="B" off={[-34, 0]} />
        <Lbl p={TM} text="M" off={[34, -20]} />
        <Lbl p={TP} text="P" off={[34, 16]} />
        <Lbl p={mid(TM, TP)} text="short" off={[-62, 0]} color={GREEN} size={48} />
        <Lbl p={mid(TB, TP)} text="radius (longest)" off={[-125, 56]} color={AMB_T} size={48} />
      </Fg>
      <Eq x={70} y={600} start={c(0, 0.5)} tex={`${cl(GREEN, '\\text{short leg: } h')}`} size={50} />
      <Eq x={70} y={680} start={c(0, 0.6)} tex={`${cl(VIO, '\\text{long leg: } h\\sqrt3')}`} size={50} />
      <Eq x={70} y={760} start={c(0, 0.7)} tex={`${cl(AMB_T, '\\text{longest: } 2h')}`} size={50} />
      <TrapCard y={110} start={c(0, 0.15)} state="bad">
        <Tex tex={`D:\\ 6 \\times \\sqrt3 = 6\\sqrt3`} size={52} />
      </TrapCard>
      <TrapCard y={235} start={c(1, 0.3)} state="ok">
        <Tex tex={`6 \\div \\sqrt3 = \\dfrac{6\\sqrt3}{3} = 2\\sqrt3`} size={50} />
        <Tex tex={`2 \\times 2\\sqrt3 = 4\\sqrt3`} size={50} />
      </TrapCard>
      <TrapCard y={470} start={c(2, 0.15)} state="bad">
        <Tex tex={`A:\\ 2\\sqrt3 = PM`} size={52} />
      </TrapCard>
      <TrapCard y={585} start={c(3, 0.15)} state="bad">
        <Tex tex={`B:\\ 3\\sqrt3`} size={52} />
      </TrapCard>
      <TrapCard y={700} start={c(4, 0.15)} state="bad">
        <Tex tex={`E:\\ 2 \\times 4\\sqrt3 = 8\\sqrt3`} size={52} />
      </TrapCard>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <g opacity={ease(f, c(3, 0.3), 10)}>
          <path d="M 1730 690 L 1730 600 L 1860 690 Z" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <text x={1850} y={620} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">6</text>
          <text x={1700} y={652} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">3</text>
          <text x={1795} y={745} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle">3√3</text>
        </g>
        <g opacity={ease(f, c(4, 0.35), 10)} stroke={AMB_T} strokeWidth={6} fill="none">
          <circle cx={1780} cy={800} r={44} />
          <line x1={1736} y1={800} x2={1824} y2={800} />
          <circle cx={1780} cy={800} r={6} fill={AMB_T} />
        </g>
      </svg>
    </>
  );
};

// ----- Variant -----
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pulse = ease(f, c(1, 0.05), 8) * (1 - ease(f, c(1, 0.6), 14));
  return (
    <>
      <Fg m={MV}>
        <Base F={VAR} circW={6 + 8 * pulse} />
        <RightMark at={VAR.A} toward={VAR.B} along={VAR.C} o={ease(f, c(0, 0.3), 8)} />
        <Lbl p={VAR.A} text="90°" off={[0, 74]} color={BLU} size={48} o={ease(f, c(0, 0.3), 8)} />
        <Lbl p={mid(VAR.B, VAR.C)} text="10" off={[70, 46]} size={52} o={ease(f, c(0, 0.6), 8)} />
        <Pulse p={VAR.I} o={pulse} />
      </Fg>
      <QCard x={780} y={130} w={1090} start={c(0)}>
        In triangle {T('ABC')}, {T('\\angle A = 90^\\circ')} and {T('BC = 10')}. Point {T('I')} is the incenter. What is the radius of the circle through {T('B')}, {T('I')} and {T('C')}?
      </QCard>
      <Tag x={780} y={470} color={VIO} start={c(1, 0.6)} size={48}>radius = ?</Tag>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const V = VAR;
  const half = ease(f, c(0, 0.4), 12);
  const sh = ease(f, c(1, 0.1), 12);
  const hideI = 1 - ease(f, c(3, 0.1), 12);
  const p2 = ease(f, c(2, 0.1), 10);
  const e3 = c(3, 0.15);
  const tri = ease(f, c(3, 0.25), 10);
  return (
    <>
      <Fg m={MV}>
        <Base F={V} centre={p2} iDot={hideI} />
        <RightMark at={V.A} toward={V.B} along={V.C} o={1 - tri} />
        <Lbl p={V.A} text="90°" off={[0, 74]} color={BLU} size={48} o={1 - tri} />
        <Lbl p={mid(V.B, V.C)} text="10" off={[70, 46]} size={52} />
        <Seg a={V.B} b={V.I} w={5} o={half * hideI} />
        <Seg a={V.C} b={V.I} w={5} o={half * hideI} />
        <Shade pts={[V.B, V.I, V.C]} color={AMB} o={0.2 * sh * hideI} />
        <Ang v={V.B} p={V.C} q={V.I} r={80} color={GREEN} o={half * hideI} />
        <Ang v={V.B} p={V.I} q={V.A} r={80} color={GREEN} o={half * hideI} />
        <Ang v={V.C} p={V.B} q={V.I} r={74} color={VIO} o={half * hideI} />
        <Ang v={V.C} p={V.I} q={V.A} r={74} color={VIO} o={half * hideI} />
        <Ang v={V.I} p={V.B} q={V.C} r={50} color={AMB_T} label="135°" lr={102} size={48} o={sh * hideI * (1 - ease(f, c(2, 0.4), 8))} />
        <Seg a={V.P} b={V.B} color={AMB} w={7} p={ease(f, c(2, 0.2), 10)} />
        <Seg a={V.P} b={V.I} color={AMB} w={7} p={ease(f, c(2, 0.45), 10)} o={hideI} />
        <Seg a={V.P} b={V.C} color={AMB} w={7} p={ease(f, c(2, 0.7), 10)} />
        <Ang v={V.P} p={V.B} q={V.C} r={50} color={OK} label="90°" lr={98} size={48} o={ease(f, c(2, 0.85), 10) * (1 - tri)} />
        <RightMark at={V.P} toward={V.B} along={V.C} o={tri} />
        <Lbl p={mid(V.P, V.B)} text="r" off={[-34, 18]} color={AMB_T} o={tri} />
        <Lbl p={mid(V.P, V.C)} text="r" off={[34, 18]} color={AMB_T} o={tri} />
        <Seg a={V.B} b={V.C} w={7} color={OK} o={tri} />
      </Fg>
      <Eq y={130} start={c(0, 0.3)} end={e3} tex={`B + C = 90^\\circ`} size={52} />
      <Eq y={225} start={c(0, 0.6)} end={e3} tex={`\\dfrac{${cl(GREEN, 'B')}}{2} + \\dfrac{${cl(VIO, 'C')}}{2} = 45^\\circ`} size={52} />
      <Eq y={370} start={c(1, 0.2)} end={e3} tex={`180^\\circ - 45^\\circ = 135^\\circ`} size={52} />
      <Eq y={480} start={c(2, 0.5)} end={e3} tex={`360^\\circ - 135^\\circ - 135^\\circ = 90^\\circ`} size={52} />
      <Tag x={780} y={610} color={TEAL} start={c(2, 0.3)} end={e3} size={44}>angles at B and C: 135° together</Tag>
      <Eq y={130} start={c(4, 0.15)} tex={`r^2 + r^2 = 10^2 = 100`} size={52} />
      <Eq y={225} start={c(4, 0.6)} tex={`r^2 = 50`} size={52} />
      <Eq y={330} start={c(5, 0.2)} tex={`50 = 25 \\cdot 2`} size={52} />
      <Eq y={435} start={c(5, 0.55)} tex={`r = ${cl(OK, '5\\sqrt2')}`} size={64} />
      <Answer x={1640} y={640} value="5√2" start={c(5, 1.0)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const M = MAIN;
  const a = ease(f, c(0, 0.1), 10);
  const b = ease(f, c(0, 0.4), 10);
  const d = ease(f, c(0, 0.7), 10);
  const g = ease(f, c(1, 0.1), 10);
  const r = ease(f, c(1, 0.6), 10);
  return (
    <>
      <Fg m={MM}>
        <Base F={M} centre={d} />
        <Givens twelve={0} />
        <Seg a={M.P} b={M.B} color={AMB} w={7} o={d} />
        <Seg a={M.P} b={M.I} color={AMB} w={7} o={d} />
        <Seg a={M.P} b={M.C} color={AMB} w={7} o={d} />
        <Ang v={M.I} p={M.B} q={M.C} r={34} color={AMB_T} o={b} />
        <Ang v={M.P} p={M.B} q={M.C} r={44} color={OK} o={d} />
        <Seg a={M.B} b={M.C} color={OK} w={11} o={g} />
        <Seg a={M.P} b={M.B} color={OK} w={11} o={r} />
        <Lbl p={mid(M.P, M.B)} text="4√3" off={[-20, 62]} color={OK} size={48} o={r} />
      </Fg>
      <Eq y={170} start={c(0, 0.05)} tex={`${cl(BLU, '60^\\circ')} \\text{ at A}`} size={60} />
      <Eq y={280} start={c(0, 0.35)} tex={`\\downarrow\\ ${cl(AMB_T, '120^\\circ')} \\text{ at I}`} size={60} />
      <Eq y={390} start={c(0, 0.65)} tex={`\\downarrow\\ ${cl(OK, '120^\\circ')} \\text{ at P}`} size={60} />
      <Eq y={560} start={c(1, 0.3)} tex={`\\text{chord } BC + \\text{angle at P} \\Rightarrow \\text{radius}`} size={50} />
      <SignOff start={c(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('What is the radius of the circle through B, I and C?', false),
  'sol1-angle': Sol1Angle,
  'sol1-center': Sol1Center,
  'sol1-radius': Sol1Radius,
  'sol2-friendly': Sol2Friendly,
  'sol2-mirror': Sol2Mirror,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(<>A = 90°, BC = 10: what is the radius?</>, true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the problem figure with 60° and 12, the circle through B, I, C, r = ? (no centre, no answer).
export const Thumb: React.FC = () => {
  const m = mk(154, 318, 31);
  const M = MAIN;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Enough', <span style={{ color: C.red }}>Info?</span>]}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        <MapCtx.Provider value={m}>
          <Base F={M} circW={9} letters={1} />
          <Ang v={M.A} p={M.B} q={M.C} r={60} color={BLU} label="60°" lr={104} size={50} w={9} />
          <Lbl p={mid(M.B, M.C)} text="12" off={[0, 46]} size={56} />
          <Dot p={M.I} r={13} />
          <Lbl p={M.P} text="r = ?" off={[0, 130]} color={RED} size={96} />
        </MapCtx.Provider>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
