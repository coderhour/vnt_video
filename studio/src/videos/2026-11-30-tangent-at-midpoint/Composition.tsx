import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-tangent-at-midpoint';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const BLUE = C.blue;
const GOLD = '#f2a900';
const RED = C.red;

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { B: Pt; C: Pt; A: Pt; D: Pt; M: Pt; R: number };
const R0 = 289 / 30;
const G: Geo = { B: [0, 0], C: [56, 0], A: [20, 15], D: [20, 0], M: [28, 0], R: R0 };
const GV: Geo = { B: [0, 0], C: [14, 0], A: [5, 12], D: [5, 0], M: [7, 0], R: 37 / 6 };
const O_: Pt = [28, R0];
const P_: Pt = [28, 2 * R0];
const Q_: Pt = [28, 15];
const E_: Pt = [20, R0]; // corner of the right triangle O-E-A

type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + k * p[0], oy - k * p[1]];
const MAIN = mk(290, 760, 18);
const KM = 18;
const sub = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = C.ink, w = 6, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = nrm(t, toward);
  const d2 = nrm(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle sector at p between the directions to a and b. */
const Wedge: React.FC<{ p: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fillO?: number }> = ({ p, a, b, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; fillO?: number; o?: number }> = ({ pts, color, fillO = 0.22, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fillO * o} stroke="none" />;

/** Side label placed outward from the triangle's middle. */
const SideLbl: React.FC<{ m: Map; g: Geo; p: Pt; q: Pt; text: string; off?: number; o?: number; color?: string; t?: number }> = ({ m, g, p, q, text, off = 52, o = 1, color, t = 0.5 }) => {
  const a = m(p);
  const b = m(q);
  const cen: Pt = [(m(g.B)[0] + m(g.C)[0] + m(g.A)[0]) / 3, (m(g.B)[1] + m(g.C)[1] + m(g.A)[1]) / 3];
  const mid: Pt = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  let n: Pt = [-(b[1] - a[1]), b[0] - a[0]];
  const l = Math.hypot(n[0], n[1]);
  n = [n[0] / l, n[1] / l];
  if ((mid[0] - cen[0]) * n[0] + (mid[1] - cen[1]) * n[1] < 0) n = [-n[0], -n[1]];
  return <Lbl p={[mid[0] + n[0] * off, mid[1] + n[1] * off]} text={text} o={o} color={color} />;
};

/** The shared figure: triangle ABC, optional circle, optional touch dot, corner letters, side labels. */
const Fig: React.FC<{
  m: Map;
  k: number;
  g?: Geo;
  draw?: number;
  letters?: number;
  mLab?: number;
  circ?: number; // 0..1 draw progress of the circle
  circO?: number; // circle opacity multiplier
  circW?: number; // extra stroke width (pulse)
  fillC?: number;
  sides?: number;
  bcAt?: number;
  sideTxt?: [string, string, string];
  touch?: number;
}> = ({ m, k, g = G, draw = 1, letters = 1, mLab = 0, circ = 1, circO = 1, circW = 0, fillC = 1, sides = 0, bcAt = 14, sideTxt = ['25', '39', '56'], touch = 0 }) => {
  const A = m(g.A);
  const B = m(g.B);
  const Cc = m(g.C);
  const Mp = m(g.M);
  const Oc = m([g.M[0], g.R]);
  const r = k * g.R;
  const circLen = 2 * Math.PI * r;
  return (
    <>
      <Poly pts={[B, Cc, A]} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} />
      {circ > 0 && (
        <g opacity={circO}>
          <circle cx={Oc[0]} cy={Oc[1]} r={r} fill={BLUE} fillOpacity={0.1 * ease(circ, 0.6, 0.4) * fillC} stroke="none" />
          <circle cx={Oc[0]} cy={Oc[1]} r={r} fill="none" stroke={BLUE} strokeWidth={7 + circW} strokeDasharray={`${circLen * circ} ${circLen}`} transform={`rotate(-90 ${Oc[0]} ${Oc[1]})`} />
        </g>
      )}
      <Dot p={Mp} color={GOLD} r={12 + 4 * touch} o={Math.max(touch, mLab)} />
      <Lbl p={[A[0] - 34, A[1] - 30]} text="A" o={letters} />
      <Lbl p={[B[0] - 36, B[1] + 30]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 34, Cc[1] + 34]} text="C" o={letters} />
      <Lbl p={[Mp[0], Mp[1] + 46]} text="M" o={mLab} />
      <SideLbl m={m} g={g} p={g.B} q={g.A} text={sideTxt[0]} o={sides} />
      <SideLbl m={m} g={g} p={g.A} q={g.C} text={sideTxt[1]} o={sides} t={0.74} />
      <Lbl p={m([bcAt, 0]).map((v, i) => (i === 1 ? v + 50 : v)) as Pt} text={sideTxt[2]} o={sides} />
    </>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1320, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ ...s, opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, color, start, out, children, size = 44 }) => (
  <Fade start={start} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Red trap card (or green "right way" card). */
const Card: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tag?: string; tex: string; size?: number }> = ({ x, y, start, out, color = RED, tag, tex, size = 54 }) => (
  <Fade start={start} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 34px', boxShadow: `0 8px 30px ${color === RED ? 'rgba(239,67,67,0.18)' : 'rgba(33,196,93,0.18)'}`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
      {tag && <div style={{ background: color, color: '#fff', borderRadius: 14, padding: '2px 18px', fontSize: 46, fontWeight: 900 }}>{tag}</div>}
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Fade>
);

const CH_TEX = ['\\dfrac{225}{34}', '\\dfrac{17}{2}', '\\dfrac{289}{30}', '\\dfrac{289}{16}', '\\dfrac{289}{15}'];

const Chips: React.FC<{ x: number; y: number; starts: number[]; pulses: [number, number][] }> = ({ x, y, starts, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH_TEX.map((t, i) => {
        const pl = sub(f, pulses[i][0], pulses[i][1]);
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: C.card, borderRadius: 18, padding: '10px 22px', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} />
          </div>
        );
      })}
    </div>
  );
};

const ChoiceC: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const glow = pulse(f, start, start + 40);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 20, padding: '10px 30px', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.9 + 0.1 * o + 0.05 * glow})`, boxShadow: `0 0 ${50 * glow}px rgba(33,196,93,0.7)` }}>
      <span style={{ opacity: 0.8, fontSize: 38 }}>C</span>
      <Tex tex="\dfrac{289}{30}" size={52} color="#fff" />
      <span>✓</span>
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ scene?: Scene; marks?: boolean; x?: number; w?: number; variant?: boolean }> = ({ scene, marks = false, x = 800, w = 1060, variant = false }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene && marks ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: 140, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {variant ? (
        <>
          In triangle <Tex tex="ABC" size={48} />, <Mark on={t(0, 0.2)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="AB = 13" size={48} /></span></Mark>, <Mark on={t(0, 0.5)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="AC = 15" size={48} /></span></Mark>, <Mark on={t(0, 0.8)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="BC = 14" size={48} /></span></Mark>. Same circle: <Mark on={t(1, 0.1)}>through <Tex tex="A" size={48} /></Mark>, <Mark on={t(1, 0.45)}>tangent to <Tex tex="BC" size={48} /> at its midpoint</Mark>. <Mark on={t(1, 0.8)}>Radius?</Mark>
        </>
      ) : (
        <>
          In triangle <Tex tex="ABC" size={48} />, <Mark on={t(0, 0.2)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="AB = 25" size={48} /></span></Mark>, <Mark on={t(0, 0.5)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="AC = 39" size={48} /></span></Mark> and <Mark on={t(0, 0.8)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="BC = 56" size={48} /></span></Mark>. A circle <Mark on={t(1, 0.2)}>passes through <Tex tex="A" size={48} /></Mark> and <Mark on={t(1, 0.55)}>touches <Tex tex="BC" size={48} /> at its midpoint <Tex tex="M" size={48} /></Mark>. What is the <Mark on={t(2, 0.2)}>radius</Mark> of the circle?
        </>
      )}
    </div>
  );
};

const SMALL = mk(90, 590, 11);
const KS = 11;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const tag = ease(f, t(0, 0.35), 12);
  const cross = ease(f, t(0, 0.72), 10);
  const pl = pulse(f, t(1, 0.05), t(1, 0.6));
  const Mp = MAIN(G.M);
  const Oc = MAIN(O_);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} draw={ease(f, 0, 14)} circ={1} circW={8 * pl} mLab={1} />
        <Seg a={Oc} b={Mp} color={GOLD} w={8} dash="14 10" o={ease(f, 6, 10)} />
        <Dot p={Oc} r={11} o={ease(f, 6, 10)} />
        <RightMark at={Mp} toward={Oc} along={MAIN(G.C)} o={ease(f, 8, 10)} />
        <Lbl p={[Mp[0] + 78, Mp[1] - 120]} text="R = ?" color="#b97d00" o={ease(f, 8, 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1160, top: 190, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 44px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: tag, transform: `translateX(${(1 - tag) * 90}px)` }}>
        <Tex tex="17/2\ ?" size={104} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${cross * 100 - 8}%`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
      </div>
      <Mk x={1560} y={160} ok={false} start={t(0, 0.76)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sides = ease(f, t(0, 0.3), 10);
  const Mp = SMALL(G.M);
  const A = SMALL(G.A);
  const starts = [t(3, 0), t(3, 0.5), t(4, 0), t(4, 0.5), t(5, 0)];
  const pulses: [number, number][] = starts.map((s) => [s, s + 50]);
  const aDot = ease(f, t(1, 0.2), 10);
  const mDot = ease(f, t(1, 0.6), 10);
  return (
    <>
      <Stage>
        <Fig m={SMALL} k={KS} sides={sides} mLab={mDot} bcAt={14} letters={1} />
        <Dot p={A} color={GOLD} r={13} o={aDot} />
        <Lbl p={[Mp[0] + 130, Mp[1] + 46]} text="tangent" size={44} color="#b97d00" o={mDot} />
      </Stage>
      <QCard scene={scene} marks />
      <Chips x={90} y={700} starts={starts} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const Mp = MAIN(G.M);
  const a = pulse(f, t(0, 0.15), t(0, 0.6));
  const b = pulse(f, t(0, 0.55), t(0, 0.95));
  const Oc = MAIN(O_);
  const ro = ease(f, t(1, 0.55), 10);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} sides={1} mLab={1} circW={0} />
        <Dot p={A} color={GOLD} r={14 + 8 * a} o={ease(f, t(0, 0.1), 8)} />
        <Dot p={Mp} color={GOLD} r={14 + 8 * b} o={1} />
        <Seg a={Oc} b={Mp} color={GOLD} w={8} dash="14 10" o={ro} />
        <Lbl p={[Mp[0] + 78, Mp[1] - 120]} text="R = ?" color="#b97d00" o={ro} />
      </Stage>
      <Tag x={1000} y={190} color={BLUE} start={t(1, 0.05)}>tangent at M</Tag>
      <Tag x={1000} y={300} color={GOLD} start={t(1, 0.5)} size={52}>goal: R = ?</Tag>
    </>
  );
};

const makePause = (v: boolean): SceneComponent => ({ scene }) => (
  <>
    <Stage>
      {v ? <Fig m={mk(820, 775, 24)} k={24} g={GV} sides={1} mLab={1} sideTxt={['13', '15', '14']} bcAt={11} /> : <Fig m={mk(790, 770, 11)} k={KS} sides={1} mLab={1} bcAt={14} />}
    </Stage>
    {v ? <QCard variant x={700} w={1160} /> : <QCard x={700} w={1160} />}
    <Countdown scene={scene} seconds={5} x={330} y={600} tick={TICK} />
  </>
);

const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const D = MAIN(G.D);
  const B = MAIN(G.B);
  const Cc = MAIN(G.C);
  const hOn = ease(f, t(0, 0.25), 14);
  const shade = ease(f, t(1, 0.3), 14);
  const pl2 = pulse(f, t(2, 0.1), t(2, 0.9));
  const l3 = ease(f, t(3, 0.3), 10);
  const l4 = ease(f, t(4, 0.3), 10);
  const sum = ease(f, t(5, 0.2), 14);
  const hl = f >= t(4, 0.0) ? '15' : 'h';
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} circO={0.3} mLab={1} letters={1} />
        <Tri pts={[B, D, A]} color={GREEN} fillO={0.22} o={shade} />
        <Tri pts={[D, Cc, A]} color={VIO} fillO={0.2} o={shade} />
        <Seg a={A} b={D} color={C.ink} w={6} dash="12 9" p={hOn} />
        <RightMark at={D} toward={A} along={Cc} o={ease(f, t(0, 0.6), 8)} />
        <Dot p={D} r={8} o={hOn} />
        <Lbl p={[D[0], D[1] + 46]} text="D" o={hOn} />
        <Lbl p={[D[0] + 42, (A[1] + D[1]) / 2]} text={hl} color={f >= t(4, 0) ? VIO : C.ink} o={hOn} />
        {/* triangle labels */}
        <Lbl p={[D[0] - 42, (A[1] + D[1]) / 2]} text="15" color={GREEN} o={l3} />
        <Lbl p={[(B[0] + D[0]) / 2, D[1] + 46]} text="20" color={GREEN} o={l3} />
        <SideLbl m={MAIN} g={G} p={G.B} q={G.A} text="25" color={GREEN} o={l3} />
        <SideLbl m={MAIN} g={G} p={G.A} q={G.C} text="39" color={VIO} o={l4} t={0.74} />
        <Lbl p={[(D[0] + Cc[0]) / 2, D[1] + 46]} text="36" color={VIO} o={l4} />
        {/* the whole of BC covered */}
        <Seg a={B} b={D} color={GREEN} w={14} p={sum} />
        <Seg a={D} b={Cc} color={VIO} w={14} p={sum} />
        <g opacity={pl2 * 0.9}>
          <Seg a={B} b={A} color={GREEN} w={12} />
          <Seg a={A} b={Cc} color={VIO} w={12} />
        </g>
      </Stage>
      <Tag x={250} y={290} color={GREEN} start={t(3, 0.45)}>3-4-5 × 5</Tag>
      <Tag x={980} y={290} color={VIO} start={t(4, 0.45)}>5-12-13 × 3</Tag>
      <Eq y={420} start={t(5, 0.45)} tex="20 + 36 = 56" />
      <Mk x={1780} y={436} ok start={t(5, 0.7)} />
      <Eq y={540} start={t(6, 0.25)} size={62} color={C.green} tex="h = 15,\ BD = 20" />
    </>
  );
};

const SolM: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const D = MAIN(G.D);
  const B = MAIN(G.B);
  const Mp = MAIN(G.M);
  const bm = ease(f, t(0, 0.35), 18);
  const dm = ease(f, t(1, 0.25), 14);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} circO={0.3} mLab={1} />
        <Seg a={A} b={D} color={C.ink} w={6} dash="12 9" />
        <RightMark at={D} toward={A} along={MAIN(G.C)} o={1} />
        <Dot p={D} r={8} />
        <Lbl p={[D[0], D[1] + 46]} text="D" />
        <Lbl p={[(B[0] + D[0]) / 2, D[1] + 46]} text="20" color={GREEN} />
        <Lbl p={[D[0] + 42, (A[1] + D[1]) / 2]} text="15" color={VIO} />
        <Seg a={[B[0], Mp[1] - 40]} b={[Mp[0], Mp[1] - 40]} color={GOLD} w={10} p={bm} />
        <Seg a={[B[0], Mp[1] - 52]} b={[B[0], Mp[1] - 28]} color={GOLD} w={8} p={bm} />
        <Seg a={[Mp[0], Mp[1] - 52]} b={[Mp[0], Mp[1] - 28]} color={GOLD} w={8} p={bm} />
        <Lbl p={[(B[0] + Mp[0]) / 2, Mp[1] - 80]} text="28" color="#b97d00" o={bm} />
        <Seg a={D} b={Mp} color={BLUE} w={18} p={dm} />
        <Lbl p={[(D[0] + Mp[0]) / 2, Mp[1] + 46]} text="8" color={BLUE} o={dm} />
      </Stage>
      <Eq x={1260} y={300} start={t(0, 0.35)} tex="BM = 56 \div 2 = 28" color="#b97d00" />
      <Eq x={1260} y={420} start={t(1, 0.3)} tex="DM = 28 - 20 = 8" color={BLUE} />
    </>
  );
};

const SolCenter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const Mp = MAIN(G.M);
  const Oc = MAIN(O_);
  const E = MAIN(E_);
  const om = ease(f, t(0, 0.3), 16);
  const rm = ease(f, t(0, 0.8), 8);
  const oOn = ease(f, t(1, 0.35), 10);
  const oa = ease(f, t(2, 0.35), 16);
  const leg = ease(f, t(3, 0.2), 14);
  const cancel = f >= t(6, 0.0);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} mLab={1} />
        <Tri pts={[E, Oc, A]} color={GOLD} fillO={0.2} o={leg} />
        <Seg a={Mp} b={Oc} color={GOLD} w={9} p={om} />
        <RightMark at={Mp} toward={Oc} along={MAIN(G.C)} o={rm} />
        <Dot p={Oc} color={C.ink} r={11} o={oOn} />
        <Lbl p={[Oc[0] + 40, Oc[1] + 30]} text="O" o={oOn} />
        <Lbl p={[Mp[0] + 40, Mp[1] - 70]} text="R" color="#b97d00" o={oOn} />
        <Seg a={Oc} b={A} color={GOLD} w={9} p={oa} />
        <Lbl p={[(A[0] + Oc[0]) / 2 + 40, (A[1] + Oc[1]) / 2 - 36]} text="R" color="#b97d00" o={oa} />
        <Seg a={E} b={Oc} color={GREEN} w={8} p={leg} />
        <Seg a={E} b={A} color={VIO} w={8} p={leg} />
        <RightMark at={E} toward={A} along={Oc} o={leg} s={20} />
        <Lbl p={[(E[0] + Oc[0]) / 2, E[1] + 42]} text="8" color={GREEN} o={leg} />
        <Lbl p={[E[0] - 78, (E[1] + A[1]) / 2]} text="15 − R" color={VIO} o={leg} />
      </Stage>
      <Eq x={1040} y={140} start={t(4, 0.55)} size={54} tex="R^2 = 8^2 + (15 - R)^2" />
      <Eq x={1040} y={235} start={t(5, 0.55)} size={54} tex={cancel ? 'R^2 = 64 + 225 - 30R + R^2'.replace(/R\^2/g, '\\cancel{R^2}') : 'R^2 = 64 + 225 - 30R + R^2'} />
      <Eq x={1040} y={330} start={t(6, 0.45)} size={58} tex="289 = 30R" />
      <Eq x={1040} y={430} start={t(7, 0.4)} size={70} color={C.green} tex="R = \dfrac{289}{30}" />
      <ChoiceC x={1450} y={455} start={t(7, 0.9)} />
      <Sequence from={t(7, 0.92)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const D = MAIN(G.D);
  const Mp = MAIN(G.M);
  const P = MAIN(P_);
  const Q = MAIN(Q_);
  const Cc = MAIN(G.C);
  const mp = ease(f, t(0, 0.3), 16);
  const lMP = ease(f, t(1, 0.3), 10);
  const am = ease(f, t(2, 0.15), 14);
  const aq = ease(f, t(3, 0.2), 14);
  const mq = ease(f, t(4, 0.2), 12);
  const shade = ease(f, t(5, 0.3), 14);
  const adm = ease(f, t(7, 0.2), 14);
  const l8 = ease(f, t(8, 0.2), 10);
  const outA = t(6, 0);
  const card = t(12, 0.3);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} mLab={1} />
        <Tri pts={[Mp, A, P]} color={VIO} fillO={0.16} o={shade} />
        <Tri pts={[Mp, Q, A]} color={GREEN} fillO={0.3} o={shade} />
        <Tri pts={[A, D, Mp]} color={GOLD} fillO={0.28} o={adm} />
        <Seg a={Mp} b={P} color={GOLD} w={10} p={mp} />
        <Dot p={P} r={10} o={mp} />
        <Lbl p={[P[0] + 6, P[1] - 36]} text="P" o={mp} />
        <Lbl p={[Mp[0] + 56, Mp[1] - 60]} text="2R" color="#b97d00" o={lMP * (1 - ease(f, card, 8))} />
        <Seg a={A} b={Mp} color={C.ink} w={6} p={am} />
        <Seg a={A} b={P} color={C.ink} w={6} p={am} />
        <RightMark at={A} toward={Mp} along={P} o={ease(f, t(2, 0.7), 8)} s={26} />
        <Seg a={A} b={Q} color={C.ink} w={5} dash="12 9" p={aq} />
        <Dot p={Q} r={8} o={aq} />
        <Lbl p={[Q[0] + 34, Q[1] - 30]} text="Q" o={aq} />
        <RightMark at={Q} toward={A} along={Mp} o={ease(f, t(3, 0.7), 8)} s={20} />
        {/* MQ = AD = 15 */}
        <Seg a={Mp} b={Q} color={GREEN} w={13} p={mq} />
        <g opacity={mq}>
          <Seg a={A} b={D} color={GREEN} w={13} />
          <Dot p={D} r={8} />
          <Lbl p={[D[0], D[1] + 46]} text="D" />
          <Lbl p={[D[0] - 42, (A[1] + D[1]) / 2]} text="15" color={GREEN} />
          <Lbl p={[Q[0] + 66, (Q[1] + Mp[1]) / 2 - 80]} text="15" color={GREEN} />
        </g>
        <Wedge p={Mp} a={Q} b={A} r={92} color={GOLD} fillO={0.55} o={ease(f, t(5, 0.6), 10)} />
        <Lbl p={[(D[0] + Mp[0]) / 2, Mp[1] - 38]} text="8" color="#8a5c00" o={adm} />
        <Lbl p={[(A[0] + Mp[0]) / 2 + 52, (A[1] + Mp[1]) / 2 - 26]} text="17" color="#b97d00" o={l8} />
      </Stage>
      <Eq y={140} start={t(1, 0.4)} out={outA} tex="MP = 2R" color="#b97d00" />
      <Eq y={220} start={t(2, 0.75)} out={outA} size={52} tex="\angle MAP = 90^\circ" />
      <Eq y={300} start={t(4, 0.5)} out={outA} size={52} tex="MQ = AD = 15" color={C.green} />
      <Eq x={1000} y={120} start={t(6, 0.35)} out={card} size={58} tex="\dfrac{MQ}{MA} = \dfrac{MA}{MP}" />
      <Eq x={1000} y={300} start={t(8, 0.45)} out={card} size={58} color="#b97d00" tex="AM = 17" />
      <Eq x={1425} y={130} start={t(9, 0.2)} out={card} size={58} tex="\Rightarrow" color="#b97d00" />
      <Eq x={1540} y={120} start={t(9, 0.4)} out={card} size={58} tex="\dfrac{15}{17} = \dfrac{17}{2R}" />
      <Eq x={1540} y={300} start={t(10, 0.4)} out={card} size={58} tex="2R = \dfrac{289}{15}" />
      <Eq x={1540} y={470} start={t(11, 0.4)} out={card} size={62} color={C.green} tex="R = \dfrac{289}{30}" />
      <Fade start={card}>
        <div style={{ position: 'absolute', left: 1210, top: 190, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '20px 44px', boxShadow: '0 10px 34px rgba(12,194,129,0.2)', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GREEN, marginBottom: 6 }}>shortcut</div>
          <Tex tex="2R = \dfrac{AM^2}{h}" size={78} />
        </div>
      </Fade>
    </>
  );
};

const SolWhen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} mLab={1} />
        <Seg a={MAIN(G.A)} b={MAIN(G.D)} color={GREEN} w={13} dash="12 9" />
        <Lbl p={[MAIN(G.D)[0] - 42, (MAIN(G.A)[1] + MAIN(G.D)[1]) / 2]} text="h" color={GREEN} />
      </Stage>
      <div style={{ position: 'absolute', left: 1210, top: 190, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '20px 44px', boxShadow: '0 10px 34px rgba(12,194,129,0.2)', whiteSpace: 'nowrap', textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 900, color: GREEN, marginBottom: 6 }}>shortcut</div>
        <Tex tex="2R = \dfrac{AM^2}{h}" size={78} />
      </div>
      <Tag x={1060} y={570} color={VIO} start={t(0, 0.45)} size={40}>circle touches a line + known height</Tag>
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = MAIN(G.A);
  const D = MAIN(G.D);
  const Mp = MAIN(G.M);
  const P = MAIN(P_);
  const Cb = MAIN([24, 7.5]);
  const rb = 8.5 * KM;
  const redC = ease(f, t(0, 0.4), 26) * (1 - ease(f, t(2, 0.0), 10));
  const cross = ease(f, t(1, 0.15), 10) * (1 - ease(f, t(2, 0.0), 10));
  const diam = ease(f, t(2, 0.2), 14) * (1 - ease(f, t(3, 0.0), 10));
  const dmHl = ease(f, t(3, 0.3), 12) * (1 - ease(f, t(4, 0.0), 10));
  const swap = ease(f, t(4, 0.3), 12);
  const circLen = 2 * Math.PI * rb;
  const trueFade = 1 - 0.7 * ease(f, t(0, 0.2), 10) * (1 - ease(f, t(2, 0.0), 10));
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} mLab={1} circO={trueFade} />
        {/* B: circle on diameter AM */}
        {redC > 0 && (
          <g opacity={1}>
            <Seg a={A} b={Mp} color={RED} w={7} p={redC} />
            <circle cx={Cb[0]} cy={Cb[1]} r={rb} fill={RED} fillOpacity={0.06 * redC} stroke={RED} strokeWidth={7} strokeDasharray={`${circLen * redC} ${circLen}`} transform={`rotate(180 ${Cb[0]} ${Cb[1]})`} />
          </g>
        )}
        <Dot p={D} color={RED} r={13} o={cross} />
        <Dot p={Mp} color={RED} r={13} o={cross} />
        <Lbl p={[Mp[0] + 150, Mp[1] + 46]} text="cuts BC" color={RED} o={cross} />
        <Lbl p={[D[0], D[1] + 46]} text="D" o={cross} />
        {/* E: diameter MP */}
        <Seg a={Mp} b={P} color={GOLD} w={11} p={diam} />
        <Dot p={P} r={10} o={diam} />
        <Lbl p={[P[0], P[1] - 36]} text="2R" color="#b97d00" o={diam} />
        {/* D: DM = 8 vs height 15 */}
        <Seg a={D} b={Mp} color={RED} w={16} p={dmHl} />
        <Seg a={A} b={D} color={GREEN} w={13} p={dmHl} />
        <Lbl p={[(D[0] + Mp[0]) / 2, Mp[1] - 38]} text="8" color={RED} o={dmHl} />
        <Lbl p={[D[0] - 42, (A[1] + D[1]) / 2]} text="15" color={GREEN} o={dmHl} />
        {/* A: 15 and 17 swapped */}
        <Seg a={A} b={D} color={GREEN} w={13} p={swap} />
        <Seg a={A} b={Mp} color={RED} w={9} p={swap} />
        <Lbl p={[D[0] - 42, (A[1] + D[1]) / 2]} text="15" color={GREEN} o={swap} />
        <Lbl p={[(A[0] + Mp[0]) / 2 + 52, (A[1] + Mp[1]) / 2 - 26]} text="17" color={RED} o={swap} />
        <Dot p={D} r={8} o={Math.max(dmHl, swap)} />
        <Lbl p={[D[0], D[1] + 46]} text="D" o={Math.max(dmHl, swap)} />
      </Stage>
      <Card x={1230} y={190} tag="B" start={t(0, 0.1)} out={t(2, 0)} tex="\dfrac{AM}{2} = \dfrac{17}{2}" />
      <Fade start={t(1, 0.25)} out={t(2, 0)}>
        <div style={{ position: 'absolute', left: 1230, top: 380, fontSize: 48, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>it cuts BC: not tangent</div>
      </Fade>
      <Card x={1230} y={190} tag="E" start={t(2, 0.1)} out={t(3, 0)} tex="2R = \dfrac{289}{15}" />
      <Fade start={t(2, 0.5)} out={t(3, 0)}>
        <div style={{ position: 'absolute', left: 1230, top: 360, fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>halve it! R = ½ · 2R</div>
      </Fade>
      <Card x={1030} y={170} tag="D" start={t(3, 0.1)} out={t(4, 0)} size={52} tex="\dfrac{17^2}{2 \cdot 8} = \dfrac{289}{16}" />
      <Card x={1030} y={360} color={C.green} start={t(3, 0.55)} out={t(4, 0)} size={52} tex="\dfrac{17^2}{2 \cdot 15} = \dfrac{289}{30}" />
      <Card x={1030} y={170} tag="A" start={t(4, 0.1)} size={52} tex="\dfrac{15^2}{17} \cdot \dfrac12 = \dfrac{225}{34}" />
      <Card x={1030} y={360} color={C.green} start={t(4, 0.5)} size={52} tex="\dfrac{17^2}{15} \cdot \dfrac12 = \dfrac{289}{30}" />
    </>
  );
};

const VM = mk(300, 760, 40);
const VK = 40;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const Mp = VM(GV.M);
  const Oc = VM([GV.M[0], GV.R]);
  const sides = ease(f, t(0, 0.3), 10);
  const circ = ease(f, t(1, 0.1), 30);
  const ro = ease(f, t(1, 0.6), 10);
  return (
    <>
      <Stage>
        <Fig m={VM} k={VK} g={GV} sides={sides} mLab={ease(f, t(1, 0.05), 8)} circ={circ} sideTxt={['13', '15', '14']} bcAt={11} />
        <Seg a={Oc} b={Mp} color={GOLD} w={8} dash="14 10" o={ro} />
        <Dot p={Oc} r={11} o={ro} />
        <RightMark at={Mp} toward={Oc} along={VM(GV.C)} o={ro} />
        <Lbl p={[Mp[0] + 78, Mp[1] - 120]} text="R = ?" color="#b97d00" o={ro} />
      </Stage>
      <QCard variant scene={scene} marks x={960} w={900} />
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const A = VM(GV.A);
  const D = VM(GV.D);
  const B = VM(GV.B);
  const Cc = VM(GV.C);
  const Mp = VM(GV.M);
  const hOn = ease(f, t(0, 0.2), 14);
  const l0 = ease(f, t(0, 0.5), 10);
  const l1 = ease(f, t(1, 0.2), 10);
  const l2 = ease(f, t(2, 0.2), 10);
  return (
    <>
      <Stage>
        <Fig m={VM} k={VK} g={GV} sides={1} circO={0.3} mLab={1} sideTxt={['13', '15', '14']} bcAt={11} />
        <Tri pts={[B, D, A]} color={GREEN} fillO={0.2} o={hOn} />
        <Tri pts={[D, Cc, A]} color={VIO} fillO={0.2} o={hOn} />
        <Seg a={A} b={D} color={C.ink} w={6} dash="12 9" p={hOn} />
        <RightMark at={D} toward={A} along={Cc} o={hOn} s={20} />
        <Dot p={D} r={8} o={hOn} />
        <Lbl p={[D[0] - 32, D[1] + 46]} text="D" o={hOn} />
        <Lbl p={[D[0] + 40, (A[1] + D[1]) / 2]} text="12" color={C.ink} o={hOn} />
        <Lbl p={[(B[0] + D[0]) / 2, D[1] - 36]} text="5" color={GREEN} o={l1} />
        <Lbl p={[(D[0] + Cc[0]) / 2 + 20, D[1] - 36]} text="9" color={VIO} o={l1} />
        <Seg a={D} b={Mp} color={BLUE} w={14} p={l2} />
        <Lbl p={[(D[0] + Mp[0]) / 2, D[1] - 36]} text="2" color={BLUE} o={l2} />
      </Stage>
      <Tag x={940} y={160} color={GREEN} start={t(0, 0.35)} size={42}>5-12-13</Tag>
      <Tag x={1230} y={160} color={VIO} start={t(0, 0.65)} size={42}>9-12-15</Tag>
      <Eq x={940} y={270} start={t(0, 0.8)} size={56} tex="h = 12" />
      <Eq x={940} y={360} start={t(1, 0.3)} size={54} tex="5 + 9 = 14,\ BD = 5,\ BM = 7" />
      <Eq x={940} y={450} start={t(2, 0.3)} size={54} tex="DM = 2" color={BLUE} />
      <Eq x={940} y={540} start={t(2, 0.55)} size={54} tex="AM^2 = 2^2 + 12^2 = 148" />
      <Eq x={940} y={640} start={t(3, 0.15)} size={56} tex="2R = \dfrac{148}{12}" />
      <Eq x={1400} y={640} start={t(3, 0.62)} size={64} color={C.green} tex="R = \dfrac{37}{6}" />
      <Sequence from={t(3, 0.93)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ display: 'none' }}>{l0}</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const Mp = MAIN(G.M);
  const Oc = MAIN(O_);
  const o = ease(f, 6, 14);
  return (
    <>
      <Stage>
        <Fig m={MAIN} k={KM} mLab={1} />
        <Seg a={Mp} b={Oc} color={GOLD} w={9} p={o} />
        <Dot p={Oc} r={11} o={o} />
        <Lbl p={[Oc[0] + 40, Oc[1] + 30]} text="O" o={o} />
        <RightMark at={Mp} toward={Oc} along={MAIN(G.C)} o={ease(f, t(0, 0.4), 10)} />
      </Stage>
      <Fade start={t(0, 0.5)} out={t(1, 0)}>
        <div style={{ position: 'absolute', left: 1000, top: 200, width: 840, fontSize: 56, fontWeight: 900, color: C.ink, lineHeight: 1.25 }}>center straight above the touch point</div>
      </Fade>
      <Fade start={t(1, 0.3)}>
        <div style={{ position: 'absolute', left: 1210, top: 190, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '20px 44px', boxShadow: '0 10px 34px rgba(12,194,129,0.2)', whiteSpace: 'nowrap', textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GREEN, marginBottom: 6 }}>shortcut</div>
          <Tex tex="2R = \dfrac{AM^2}{h}" size={78} />
        </div>
      </Fade>
      <SignOff start={t(2, 0.1)} text="You've got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-height': SolHeight,
  'sol1-m': SolM,
  'sol1-center': SolCenter,
  sol2: SolTwo,
  'sol2-when': SolWhen,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the triangle with the tangent circle. No answer, no choices.
export const Thumb: React.FC = () => {
  const m = mk(12, 530, 11);
  const k = 11;
  const A = m(G.A);
  const B = m(G.B);
  const Cc = m(G.C);
  const Mp = m(G.M);
  const Oc = m(O_);
  const r = k * R0;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="r" style={{ color: RED }}>17/2?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[B, Cc, A]} color={C.ink} width={8} fill={C.card} fillOpacity={1} />
        <circle cx={Oc[0]} cy={Oc[1]} r={r} fill={BLUE} fillOpacity={0.12} stroke={BLUE} strokeWidth={9} />
        <Seg a={Mp} b={Oc} color={GOLD} w={9} dash="14 10" />
        <Dot p={Oc} r={10} />
        <RightMark at={Mp} toward={Oc} along={Cc} o={1} s={20} />
        <Dot p={Mp} color={GOLD} r={13} />
        <SideLbl m={m} g={G} p={G.B} q={G.A} text="25" off={44} />
        <SideLbl m={m} g={G} p={G.A} q={G.C} text="39" off={44} t={0.74} />
        <Lbl p={[m([14, 0])[0], m([14, 0])[1] + 48]} text="56" />
        <Lbl p={[A[0] - 30, A[1] - 28]} text="A" size={46} />
        <Lbl p={[Mp[0], Mp[1] + 48]} text="M" size={46} />
        <Lbl p={[Mp[0] - 100, Oc[1] + 74]} text="R = ?" color="#b97d00" size={54} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
