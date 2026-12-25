import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-sprinkler-dry-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths plane, y up) ----------
type V = { ox: number; oy: number; U: number };
type Pt = [number, number];
const VF: V = { ox: 700, oy: 735, U: 95 }; // full width
const VL: V = { ox: 330, oy: 715, U: 68 }; // figure left, rows right
const VV: V = { ox: 260, oy: 580, U: 62 }; // variant (wet circle on CA)
const VZ: V = { ox: 620, oy: 620, U: 40 }; // zoomed out (trap E)
const pf = (v: V) => (x: number, y: number): Pt => [v.ox + x * v.U, v.oy - y * v.U];

const BLUE = C.blue, WETF = 'rgba(60,131,246,0.18)', GRN = C.primary, PADF = 'rgba(12,194,129,0.28)', PURP = C.violet, RED = C.red, INK = C.ink;
const RX = 1000; // rows column
const AB = { A: [8, 0] as Pt, B: [0, 6] as Pt, M: [0, 3] as Pt, P: [4, 4 / 3] as Pt, I: [2, 2] as Pt, J: [36 / 13, 24 / 13] as Pt };
const TA: Pt = [4, 0], TAB: Pt = [4.8, 2.4];

const pulse = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.sin((Math.PI * (f - a)) / (b - a)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- svg pieces ----------
const Tx: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; op?: number; children: React.ReactNode }> = ({ x, y, size = 50, color = INK, anchor = 'middle', op = 1, children }) =>
  op <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" fill={color} paintOrder="stroke" stroke="#fff" strokeWidth={9} strokeLinejoin="round" opacity={op}>
      {children}
    </text>
  );

const Dt: React.FC<{ p: Pt; color?: string; r?: number; op?: number }> = ({ p, color = INK, r = 11, op = 1 }) => (op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />);

const Ring: React.FC<{ p: Pt; k: number; color?: string }> = ({ p, k, color = RED }) =>
  k <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={16 + 26 * k} fill="none" stroke={color} strokeWidth={6} opacity={0.9} />;

const Sg: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = INK, w = 7, dash, op = 1 }) =>
  p <= 0 || op <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;

/** Horizontal bracket from px x1 to x2 at px y, label below. */
const HB: React.FC<{ x1: number; x2: number; y: number; label: string; color?: string; op?: number; size?: number }> = ({ x1, x2, y, label, color = INK, op = 1, size = 46 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <path d={`M ${x1} ${y - 11} V ${y} H ${x2} V ${y - 11}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Tx x={(x1 + x2) / 2} y={y + 36} size={size} color={color}>{label}</Tx>
    </g>
  );

/** Vertical bracket at px x from y1 to y2 (opens to the right), label on the left. */
const VB: React.FC<{ x: number; y1: number; y2: number; label: string; color?: string; op?: number; size?: number }> = ({ x, y1, y2, label, color = INK, op = 1, size = 46 }) =>
  op <= 0 ? null : (
    <g opacity={op}>
      <path d={`M ${x + 11} ${y1} H ${x} V ${y2} H ${x + 11}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <Tx x={x - 30} y={(y1 + y2) / 2} size={size} color={color} anchor="end">{label}</Tx>
    </g>
  );

/** Right-angle mark at px point `o`, along math directions u1, u2 (unit vectors, y up), side s px. */
const RM: React.FC<{ o: Pt; u1: Pt; u2: Pt; s?: number; color?: string; op?: number }> = ({ o, u1, u2, s = 22, color = INK, op = 1 }) =>
  op <= 0 ? null : (
    <path d={`M ${o[0] + u1[0] * s} ${o[1] - u1[1] * s} L ${o[0] + (u1[0] + u2[0]) * s} ${o[1] - (u1[1] + u2[1]) * s} L ${o[0] + u2[0] * s} ${o[1] - u2[1] * s}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />
  );

type FigProps = {
  v: V; tri?: number; wet?: number; pad?: number; padDash?: boolean; wetGlow?: number; padGlow?: number; lab?: number; n8?: number; n6?: number; n10?: number; spr?: number;
  wetC?: Pt; wetR?: number; padC?: Pt; padR?: number; padOnly?: boolean; children?: React.ReactNode; under?: React.ReactNode;
};
/** The yard: whole wet circle, pad, triangle, right angle at C, side labels. */
const Fig: React.FC<FigProps> = ({ v, tri = 1, wet = 1, pad = 1, padDash = false, wetGlow = 0, padGlow = 0, lab = 1, n8 = 1, n6 = 1, n10 = 0, spr = 1, wetC = AB.M, wetR = 3, padC = AB.P, padR = 4 / 3, children, under }) => {
  const p = pf(v);
  const W = p(...wetC), Pd = p(...padC), c = p(0, 0), a = p(8, 0), b = p(0, 6);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {wet > 0 && <circle cx={W[0]} cy={W[1]} r={wetR * v.U} fill={WETF} stroke={BLUE} strokeWidth={6} opacity={wet} style={wetGlow ? { filter: `drop-shadow(0 0 ${22 * wetGlow}px ${BLUE})` } : undefined} />}
      {pad > 0 && <circle cx={Pd[0]} cy={Pd[1]} r={padR * v.U} fill={padDash ? 'none' : PADF} stroke={GRN} strokeWidth={7} strokeDasharray={padDash ? '16 12' : undefined} opacity={pad} style={padGlow ? { filter: `drop-shadow(0 0 ${22 * padGlow}px ${GRN})` } : undefined} />}
      {under}
      <path d={`M ${c.join(' ')} L ${a.join(' ')} L ${b.join(' ')} Z`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      <RM o={c} u1={[1, 0]} u2={[0, 1]} s={Math.max(18, v.U * 0.26)} op={tri} />
      {spr > 0 && wet > 0 && <><circle cx={p(...AB.M)[0]} cy={p(...AB.M)[1]} r={13} fill={BLUE} stroke="#fff" strokeWidth={4} opacity={spr * wet} /><circle cx={p(...AB.M)[0]} cy={p(...AB.M)[1]} r={4} fill="#fff" opacity={spr * wet} /></>}
      <Tx x={a[0] + 38} y={a[1] + 4} op={lab}>A</Tx>
      <Tx x={b[0]} y={b[1] - 40} op={lab}>B</Tx>
      <Tx x={c[0] - 40} y={c[1] + 30} op={lab}>C</Tx>
      <Tx x={p(4, 0)[0]} y={c[1] + 50} op={n8 * lab} color={INK} size={52}>8</Tx>
      <Tx x={p(0, 4.7)[0] + 34} y={p(0, 4.7)[1]} op={n6 * lab} size={52}>6</Tx>
      <Tx x={p(4.4, 3.5)[0]} y={p(4.4, 3.5)[1]} op={n10} size={52}>10</Tx>
      {children}
    </svg>
  );
};

// ---------- html pieces ----------
const Rw: React.FC<{ y: number; tex: string; start: number; end?: number; color?: string; size?: number; x?: number }> = ({ y, tex, start, end, color = INK, size = 54, x = RX }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; w?: number; size?: number; start: number; end?: number; color?: string; bg?: string; children: React.ReactNode }> = ({ x = RX, y, w = 860, size = 44, start, end, color = INK, bg = C.card, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, color, borderRadius: 22, padding: '10px 26px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; bg?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, end, color = '#fff', bg = BLUE, children, size = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: bg, color, borderRadius: 999, padding: '22px 34px', lineHeight: 1, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.9 + 0.1 * o})` }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

const CH = ['1', '\\dfrac{6}{5}', '\\dfrac{4}{3}', '2', '\\dfrac{16}{3}'];
const SmallChoices: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: C.card, borderRadius: 18, padding: '12px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
        <Tex tex={c} size={48} />
      </div>
    ))}
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VF);
  const wet = ease(f, 40, 40);
  const padO = ease(f, l(1, 0.05), 20);
  const M = p(...AB.M);
  return (
    <>
      <Fig v={VF} wet={wet} pad={padO} padGlow={0} spr={1}
        under={Array.from({ length: 16 }, (_, i) => {
          const ang = (i / 16) * Math.PI * 2, s = ease(f, 4 + (i % 4) * 4, 36);
          const d = 3.05 * s * VF.U;
          return s > 0 && s < 1 ? <circle key={i} cx={M[0] + Math.cos(ang) * d} cy={M[1] - Math.sin(ang) * d - 120 * s * (1 - s)} r={9} fill={BLUE} opacity={1 - s * 0.7} /> : null;
        })}>
        <Tx x={p(...AB.P)[0]} y={p(...AB.P)[1]} size={64} color="#0a6e4a" op={padO}>{'r = ?'}</Tx>
        {[TA, TAB, AB.J].map((t, i) => <Ring key={i} p={p(...t)} k={pulse(f, l(1, 0.4), l(1, 0.95))} color={GRN} />)}
        {[TA, TAB, AB.J].map((t, i) => <Dt key={i} p={p(...t)} color={GRN} r={10} op={padO} />)}
      </Fig>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const tri = ease(f, 4, 26);
  const padG = pulse(f, l(1, 0.1), l(1, 0.9));
  const wetG = pulse(f, l(2, 0.1), l(2, 0.9));
  const padO = 0.4 + 0.6 * ease(f, l(1, 0.1), 14);
  const wetO = 0.4 + 0.6 * ease(f, l(2, 0.1), 14);
  const diam = ease(f, l(2, 0.2), 16);
  const lit = [l(4, 0.1), l(4, 0.45), l(4, 0.75), l(5, 0.1), l(5, 0.5)];
  return (
    <>
      <Fig v={VL} tri={tri} wet={wetO} pad={padO} wetGlow={wetG} padGlow={padG} lab={ease(f, l(0, 0.5), 10)} n8={ease(f, l(0, 0.6), 10)} n6={ease(f, l(0, 0.8), 10)}>
        <Sg a={p(0, 0)} b={p(0, 6)} p={diam} color={BLUE} w={11} />
        <Dt p={p(0, 0)} color={BLUE} op={diam} /><Dt p={p(0, 6)} color={BLUE} op={diam} />
        {[TA, TAB].map((t, i) => <Dt key={i} p={p(...t)} color={GRN} r={10} op={ease(f, l(1, 0.3), 10)} />)}
        <Dt p={p(...AB.J)} color={RED} r={10} op={ease(f, l(2, 0.5), 10)} />
        <Ring p={p(...AB.J)} k={pulse(f, l(2, 0.5), l(2, 0.95))} />
      </Fig>
      <div style={{ position: 'absolute', left: 960, top: 120, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: 38, fontWeight: 800, lineHeight: 1.45, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
        Right triangle <Tex tex="ABC" size={38} /> has <Tex tex="\angle C=90^\circ" size={38} />, <Tex tex="CA=8" size={38} /> and <Tex tex="CB=6" size={38} />. A circle inside the triangle is tangent to <Tex tex="\overline{CA}" size={38} /> and to <Tex tex="\overline{AB}" size={38} />, and it is externally tangent to the circle with diameter <Tex tex="\overline{CB}" size={38} />. <Mark on={l(2, 0.6)}>What is its radius?</Mark>
      </div>
      {CH.map((c, i) => {
        const t = ease(f, lit[i], 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + i * 182, top: 500, width: 170, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: C.card, borderRadius: 22, opacity: t, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
          </div>
        );
      })}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const dots: [Pt, number, string, string][] = [[TA, 0.2, 'CA', GRN], [TAB, 0.4, 'AB', GRN], [AB.J, 0.6, 'wet circle', BLUE]];
  const ang = (125 * Math.PI) / 180;
  const rr = ease(f, l(0, 0.78), 14);
  const P = p(...AB.P);
  return (
    <>
      <Fig v={VL} padGlow={0.4}>
        {dots.map(([t, s, , col], i) => (
          <g key={i}><Ring p={p(...t)} k={pulse(f, l(0, s), l(0, s + 0.15))} color={col} /><Dt p={p(...t)} color={col} r={11} op={ease(f, l(0, s), 8)} /></g>
        ))}
        <Sg a={P} b={[P[0] + Math.cos(ang) * (4 / 3) * VL.U, P[1] - Math.sin(ang) * (4 / 3) * VL.U]} p={rr} color={PURP} w={8} />
        <Dt p={P} color={PURP} op={rr} r={9} />
        <Tx x={P[0] + Math.cos(ang) * 0.5 * VL.U - 30} y={P[1] - Math.sin(ang) * 0.5 * VL.U - 8} color={PURP} size={56} op={rr}>r</Tx>
      </Fig>
      {dots.map(([, s, label, col], i) => <Chip key={i} x={RX} y={150 + i * 120} start={l(0, s)} bg={col}>{label}</Chip>)}
      <Rw y={520} tex="\text{goal: } r" start={l(0, 0.78)} color="#0a6e4a" size={80} />
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Fig v={VL} />
    <Note y={108} start={0} size={42}>CA = 8, CB = 6. How big is the pad?</Note>
    <SmallChoices x={RX} y={200} />
    <Countdown scene={scene} seconds={5} x={1420} y={612} tick={TICK} />
  </>
);

// ---------- sol1-corner ----------
const SLICES: [string, Pt[]][] = [
  ['rgba(245,159,10,0.28)', [[2, 2], [8, 0], [0, 0]]],
  ['rgba(12,194,129,0.22)', [[2, 2], [0, 0], [0, 6]]],
  ['rgba(236,72,153,0.20)', [[2, 2], [8, 0], [0, 6]]],
];
const Sol1Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  // k: radius of the corner circle (center (8 - 3k, k))
  const k0 = 0.8, e1 = ease(f, l(1, 0.02), 70), e2 = ease(f, l(1, 0.45), 90), e3 = ease(f, l(2, 0.1), 60);
  const k = k0 + 0.9 * e1 - 1.2 * e2 + 1.5 * e3;
  const cen = p(8 - 3 * k, k);
  const touches: Pt[] = [[8 - 3 * k, 0], [0, k], [8 - 3 * k + 0.6 * k, k + 0.8 * k]];
  const slices = ease(f, l(3, 0.2), 14) * (1 - ease(f, l(7, 0.1), 10));
  const rad = ease(f, l(4, 0.05), 20);
  const sq = ease(f, l(7, 0.1), 14);
  const b = ease(f, l(7, 0.45), 14);
  const ghost = ease(f, l(8, 0.3), 14);
  const I = p(2, 2);
  const gk = 0.95;
  const feet: [Pt, Pt, Pt][] = [[[2, 0], [1, 0], [0, 1]], [[0, 2], [0, 1], [1, 0]], [[3.2, 3.6], [-0.8, 0.6], [-0.6, -0.8]]];
  const y0 = p(0, 0)[1] + 40;
  return (
    <>
      <Fig v={VL} wet={0} pad={0} spr={0} n10={ease(f, l(3, 0.05), 12)} n8={1 - b}
        under={slices > 0 ? SLICES.map(([fill, pts], i) => <path key={i} d={`M ${pts.map((q) => p(...q).join(' ')).join(' L ')} Z`} fill={fill} opacity={slices} />) : null}>
        <Sg a={p(8, 0)} b={p(8 - 3 * 2.6, 2.6)} p={ease(f, l(0, 0.5), 20)} color="#777" w={5} dash="14 10" />
        {k > 0 && <circle cx={cen[0]} cy={cen[1]} r={k * VL.U} fill="rgba(123,97,255,0.16)" stroke={PURP} strokeWidth={8} opacity={ease(f, 4, 14)} />}
        {f >= l(2, 0.55) && touches.map((t, i) => <Dt key={i} p={p(...t)} color={PURP} r={11} op={ease(f, l(2, 0.55) + i * 6, 8)} />)}
        {/* radii to the three sides */}
        {feet.map(([ft, u1, u2], i) => (
          <g key={i}>
            <Sg a={I} b={p(...ft)} p={rad} color={PURP} w={6} />
            <RM o={p(...ft)} u1={u1} u2={u2} s={20} color={INK} op={rad} />
          </g>
        ))}
        <Tx x={p(2.3, 0.9)[0]} y={p(2.3, 0.9)[1]} color={PURP} size={52} op={rad}>R</Tx>
        <Tx x={p(0.8, 2.3)[0]} y={p(0.8, 2.3)[1]} color={PURP} size={52} op={rad}>R</Tx>
        <Tx x={p(2.95, 3.1)[0] - 6} y={p(2.95, 3.1)[1] + 6} color={PURP} size={52} op={rad}>R</Tx>
        {/* little square C, (2,0), I, (0,2) */}
        {sq > 0 && <path d={`M ${p(0, 0).join(' ')} L ${p(2, 0).join(' ')} L ${I.join(' ')} L ${p(0, 2).join(' ')} Z`} fill="rgba(245,159,10,0.30)" stroke={C.amber} strokeWidth={5} opacity={sq} />}
        <HB x1={p(0, 0)[0]} x2={p(2, 0)[0]} y={y0 + 22} label="2" color="#b45309" op={b} />
        <HB x1={p(2, 0)[0]} x2={p(8, 0)[0]} y={y0 + 22} label="6" color="#b45309" op={b} />
        <Dt p={p(2, 2)} color={PURP} r={9} op={ease(f, l(2, 0.6), 8)} />
        {/* ghost copy: radius r, 3r from A */}
        {ghost > 0 && (
          <g opacity={ghost}>
            <circle cx={p(8 - 3 * gk, gk)[0]} cy={p(8 - 3 * gk, gk)[1]} r={gk * VL.U} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={7} />
            <Sg a={p(8 - 3 * gk, gk)} b={p(8 - 3 * gk, 0)} color={GRN} w={6} />
            <Tx x={p(8 - 3 * gk, 0.5)[0] - 28} y={p(8 - 3 * gk, 0.5)[1]} size={48} color="#0a6e4a">r</Tx>
            <HB x1={p(8 - 3 * gk, 0)[0]} x2={p(8, 0)[0]} y={y0 + 22} label="3r" color="#0a6e4a" />
          </g>
        )}
      </Fig>
      <Rw y={150} tex="8^2+6^2=100=10^2" start={l(3, 0.2)} end={l(7, 0)} size={52} />
      <Rw y={265} tex="\text{slice}=\dfrac12\cdot\text{side}\cdot R" start={l(4, 0.3)} end={l(7, 0)} size={52} />
      <Rw y={420} tex="\text{Area}=\dfrac12(8+6+10)\cdot R=12R" start={l(5, 0.3)} end={l(7, 0)} size={48} />
      <Rw y={575} tex="\text{Area}=\dfrac12\cdot8\cdot6=24" start={l(6, 0.1)} end={l(7, 0)} size={52} />
      <Rw y={730} tex="12R=24\ \Rightarrow\ R=2" start={l(6, 0.5)} end={l(7, 0)} size={60} color="#6d28d9" />
      <Rw y={300} tex="\text{radius }2\to6\text{ from }A" start={l(8, 0.1)} end={l(9, 0)} size={54} />
      <Rw y={440} tex="\text{radius }r\to3r\text{ from }A" start={l(8, 0.45)} end={l(9, 0)} size={62} color="#0a6e4a" />
    </>
  );
};

// ---------- sol1-equation ----------
const Sol1Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const P = p(...AB.P), M = p(...AB.M), Q = p(0, 4 / 3), c = p(0, 0);
  const y0 = c[1] + 62;
  const wet = ease(f, 4, 20);
  const down = ease(f, l(0, 0.1), 16);
  const b3r = ease(f, l(0, 0.5), 14);
  const pl = ease(f, l(1, 0.1), 10);
  const b8 = ease(f, l(1, 0.35), 14);
  const ml = ease(f, l(2, 0.1), 10);
  const cm = ease(f, l(2, 0.35), 14) * (1 - ease(f, l(4, 0.05), 10));
  const mp = ease(f, l(3, 0.15), 24);
  const tri = ease(f, l(4, 0.1), 14);
  const rq = ease(f, l(4, 0.35), 14);
  return (
    <>
      <Fig v={VL} wet={wet} pad={wet} n8={0}>
        <Sg a={P} b={p(4, 0)} p={down} color={GRN} w={6} dash="10 8" />
        <Tx x={P[0] - 34} y={(P[1] + p(4, 0)[1]) / 2} size={52} color="#0a6e4a" op={down}>r</Tx>
        <Dt p={p(4, 0)} color={GRN} op={down} />
        <HB x1={p(4, 0)[0]} x2={p(8, 0)[0]} y={y0} label="3r" color="#0a6e4a" op={b3r} />
        <HB x1={p(0, 0)[0]} x2={p(4, 0)[0]} y={y0} label="8 − 3r" color="#b45309" op={b8 * (1 - ease(f, l(4, 0.1), 10))} />
        <Dt p={P} color={GRN} op={pl} r={9} /><Tx x={P[0] + 8} y={P[1] - 46} size={52} color="#0a6e4a" op={pl}>P</Tx>
        <Tx x={M[0] + 42} y={M[1] - 38} size={52} color="#1d4ed8" op={ml}>M</Tx>
        <VB x={M[0] - 70} y1={M[1]} y2={c[1]} label="3" color="#1d4ed8" op={cm} />
        <VB x={M[0] - 70} y1={p(0, 6)[1]} y2={M[1]} label="3" color="#1d4ed8" op={cm} />
        {/* M -> J -> P */}
        <Sg a={M} b={P} p={mp} color={PURP} w={7} />
        <Dt p={p(...AB.J)} color={PURP} op={mp} r={10} />
        <Tx x={lerp(M, p(...AB.J), 0.5)[0] - 24} y={lerp(M, p(...AB.J), 0.5)[1] - 28} size={46} color="#1d4ed8" op={mp}>3</Tx>
        <Tx x={lerp(p(...AB.J), P, 0.5)[0] + 6} y={lerp(p(...AB.J), P, 0.5)[1] - 34} size={46} color="#0a6e4a" op={mp}>r</Tx>
        {/* right triangle M-Q-P */}
        {tri > 0 && <path d={`M ${M.join(' ')} L ${Q.join(' ')} L ${P.join(' ')} Z`} fill="rgba(123,97,255,0.18)" stroke={PURP} strokeWidth={6} opacity={tri} />}
        <RM o={Q} u1={[0, 1]} u2={[1, 0]} s={18} op={tri} />
        <Tx x={lerp(Q, P, 0.5)[0]} y={Q[1] + 40} size={46} color="#b45309" op={rq}>8 − 3r</Tx>
        <VB x={M[0] - 70} y1={Q[1]} y2={c[1]} label="r" color="#0a6e4a" op={rq} />
        <VB x={M[0] - 70} y1={M[1]} y2={Q[1]} label="3 − r" color={PURP} op={rq} />
      </Fig>
      <Rw y={140} tex="P:\ (8-3r)\text{ right},\ r\text{ up}" start={l(1, 0.5)} />
      <Rw y={260} tex="M:\ 0\text{ right},\ 3\text{ up}" start={l(2, 0.5)} />
      <Rw y={380} tex="MP=3+r" start={l(3, 0.5)} size={62} color="#6d28d9" />
      <Rw y={530} tex="(8-3r)^2+(3-r)^2=(3+r)^2" start={l(5, 0.2)} size={50} />
    </>
  );
};

// ---------- sol1-solve ----------
const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const P = p(...AB.P), M = p(...AB.M), Q = p(0, 4 / 3), c = p(0, 0);
  const s5 = ease(f, l(5, 0.05), 14) * (1 - ease(f, l(7, 0), 12));
  const triO = (1 - ease(f, l(5, 0.0), 10)) + ease(f, l(7, 0), 14);
  const circ = ease(f, l(5, 0.1), 16) * (1 - ease(f, l(7, 0), 12));
  const cancel = f >= l(1, 0.1);
  const crossed = ease(f, l(6, 0.1), 10);
  const win = f >= l(6, 0.55);
  const endChime = l(6, 1) - 8;
  const side = (txt: string, a: Pt, b: Pt, dx: number, dy: number, col: string, op: number) => <Tx x={(a[0] + b[0]) / 2 + dx} y={(a[1] + b[1]) / 2 + dy} size={44} color={col} op={op}>{txt}</Tx>;
  const lab7 = ease(f, l(7, 0.2), 12);
  const lab0 = (1 - lab7);
  return (
    <>
      <Fig v={VL} wet={0.5 * (1 - s5)} pad={0.5 * (1 - s5)} spr={1 - s5} n8={0} n6={1}>
        <g opacity={triO}>
          <path d={`M ${M.join(' ')} L ${Q.join(' ')} L ${P.join(' ')} Z`} fill="rgba(123,97,255,0.18)" stroke={PURP} strokeWidth={6} />
          <RM o={Q} u1={[0, 1]} u2={[1, 0]} s={18} />
          {side('8 − 3r', Q, P, 0, 40, '#b45309', lab0)}
          {side('3 − r', M, Q, -92, 0, PURP, lab0)}
          {side('12/3', Q, P, 0, 40, '#b45309', lab7)}
          {side('5/3', M, Q, -62, 0, PURP, lab7)}
          {side('13/3', M, P, 12, -48, '#6d28d9', lab7)}
        </g>
        {circ > 0 && (
          <g opacity={circ}>
            <circle cx={p(2, 2)[0]} cy={p(2, 2)[1]} r={2 * VL.U} fill="rgba(123,97,255,0.16)" stroke={PURP} strokeWidth={8} />
            <Tx x={p(2, 2)[0]} y={p(2, 2)[1]} size={52} color="#6d28d9">r = 2</Tx>
          </g>
        )}
      </Fig>
      <Note x={RX} y={640} w={700} start={l(5, 0.1)} end={l(6, 0)} size={42}>biggest that fits: radius 2</Note>
      <Rw y={130} tex="(8-3r)^2=(3+r)^2-(3-r)^2" start={l(0, 0.1)} end={l(4, 0)} size={50} />
      {!cancel && <Rw y={220} tex="=(9+6r+r^2)-(9-6r+r^2)" start={l(0, 0.5)} end={l(4, 0)} size={50} />}
      {cancel && <Rw y={220} tex="=(\cancel{9}+6r+\cancel{r^2})-(\cancel{9}-6r+\cancel{r^2})" start={l(1, 0.1)} end={l(4, 0)} size={50} />}
      <Rw y={320} tex="(8-3r)^2=12r" start={l(1, 0.5)} end={l(4, 0)} size={58} color="#6d28d9" />
      <Rw y={430} tex="64-48r+9r^2=12r" start={l(2, 0.15)} end={l(4, 0)} size={50} />
      <Rw y={530} tex="9r^2-60r+64=0" start={l(2, 0.55)} end={l(4, 0)} size={54} />
      <Rw y={650} tex="(3r-4)(3r-16)=0" start={l(3, 0.15)} end={l(4, 0)} size={58} />
      <Rw y={750} tex="-48r-12r=-60r,\ \ 4\times16=64" start={l(3, 0.6)} end={l(4, 0)} size={44} color="#6b7280" />
      {/* two roots */}
      <Chip x={RX} y={200} start={l(4, 0.15)} end={l(7, 0)} bg={win ? C.green : '#475569'} size={50}><Tex tex="r=\dfrac43" size={56} color="#fff" /></Chip>
      <Chip x={RX + 360} y={200} start={l(4, 0.5)} end={l(7, 0)} bg={f >= l(6, 0.1) ? '#9ca3af' : '#475569'} size={50}><Tex tex="r=\dfrac{16}{3}" size={56} color="#fff" /></Chip>
      <Rw y={410} tex="\dfrac{16}{3}=5\tfrac13>5>2" start={l(6, 0.05)} end={l(7, 0)} size={58} color={RED} />
      {crossed > 0 && <div style={{ position: 'absolute', left: RX + 640, top: 400, fontSize: 90, fontWeight: 900, color: RED, opacity: crossed * (1 - ease(f, l(7, 0), 10)), transform: `scale(${0.7 + 0.3 * crossed})` }}>✗</div>}
      <Badge x={1540} y={620} start={l(6, 0.8)} chime={endChime} tex="\dfrac43" letter="C ·" />
      <Confetti x={1350} y={640} start={endChime} seed={7} />
      <Rw y={100} tex="8-3r=4=\dfrac{12}{3}" start={l(7, 0.2)} size={52} />
      <Rw y={255} tex="3-r=\dfrac53" start={l(7, 0.4)} size={52} />
      <Rw y={410} tex="3+r=\dfrac{13}{3}" start={l(7, 0.6)} size={52} />
      <Rw y={580} tex="5^2+12^2=13^2" start={l(7, 0.8)} size={58} color="#0a6e4a" />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const P = p(...AB.P), M = p(...AB.M), Q = p(0, 4 / 3), c = p(0, 0);
  const y0 = c[1] + 62;
  const padO = ease(f, l(1, 0.1), 16);
  const mc = ease(f, l(0, 0.4), 16);
  const g1 = pulse(f, l(1, 0.1), l(1, 0.6)), g2 = pulse(f, l(1, 0.4), l(1, 0.95));
  const gap = ease(f, l(2, 0.1), 12);
  const tri = ease(f, l(2, 0.3), 14);
  const split = ease(f, l(4, 0.1), 10);
  const u = ease(f, l(7, 0.2), 14) * (1 - ease(f, l(8, 0), 10));
  const S = 130, st = 44, ux = 1450, uy = 440;
  const sc = f >= l(7, 0.2);
  const r8 = l(8, 0);
  const endChime = l(8, 1) - 8;
  return (
    <>
      <Fig v={VL} pad={padO} n8={0}
        under={<Sg a={c} b={p(8, 0)} color="#555" w={14} op={0.9} />}>
        <Sg a={M} b={c} p={mc} color={BLUE} w={7} />
        <RM o={c} u1={[0, 1]} u2={[1, 0]} s={22} color={RED} op={mc} />
        <Tx x={M[0] + 40} y={(M[1] + c[1]) / 2} size={48} color="#1d4ed8" op={mc * (1 - tri)}>3</Tx>
        <Dt p={c} color={BLUE} op={mc} />
        <Ring p={c} k={g1} color={BLUE} /><Ring p={p(...TA)} k={g2} color={GRN} />
        <Dt p={p(...TA)} color={GRN} op={ease(f, l(1, 0.35), 8)} />
        <HB x1={c[0]} x2={p(4, 0)[0]} y={y0} label={split < 0.5 ? 'gap' : '√(12r)'} color="#b45309" op={gap} />
        <HB x1={p(4, 0)[0]} x2={p(8, 0)[0]} y={y0} label="3r" color="#0a6e4a" op={split} />
        {tri > 0 && (
          <g opacity={tri}>
            <path d={`M ${M.join(' ')} L ${Q.join(' ')} L ${P.join(' ')} Z`} fill="rgba(123,97,255,0.18)" stroke={PURP} strokeWidth={6} />
            <Tx x={lerp(Q, P, 0.5)[0]} y={Q[1] + 40} size={46} color="#b45309">gap</Tx>
            <Tx x={lerp(M, Q, 0.5)[0] - 92} y={lerp(M, Q, 0.5)[1]} size={46} color={PURP}>3 − r</Tx>
            <Tx x={lerp(M, P, 0.5)[0] + 12} y={lerp(M, P, 0.5)[1] - 48} size={46} color="#6d28d9">3 + r</Tx>
          </g>
        )}
      </Fig>
      <Rw y={140} tex="MC=3=\text{radius}" start={l(0, 0.5)} end={l(3, 0)} size={52} />
      <Rw y={140} tex="\text{gap}^2=(3+r)^2-(3-r)^2" start={l(3, 0.15)} end={l(4, 0.15)} size={52} />
      <Rw y={250} tex="=12r" start={l(3, 0.5)} end={l(4, 0.15)} size={58} />
      <Note y={370} w={760} start={l(3, 0.75)} end={l(4, 0.15)} size={42}>as before: the 9s and r² cancel</Note>
      <Rw y={140} tex="\text{gap}=\sqrt{12r}" start={l(4, 0.3)} size={52} end={l(7, 0)} />
      <Rw y={250} tex="\sqrt{12r}+3r=8" start={l(4, 0.55)} size={58} end={l(7, 0)} />
      <Rw y={390} tex="u=\sqrt{3r}" start={l(5, 0.3)} size={58} color="#6d28d9" end={l(7, 0)} />
      <Rw y={520} tex="3r=u^2,\ \ \sqrt{12r}=\sqrt{4\cdot3r}=2u" start={l(6, 0.2)} size={48} end={l(7, 0)} />
      <Rw y={640} tex="u^2+2u=8" start={l(6, 0.6)} size={62} end={l(7, 0)} />
      <Rw y={140} tex="u^2+2u+1=9" start={l(7, 0.2)} end={r8} size={56} />
      <Rw y={250} tex="(u+1)^2=9" start={l(7, 0.5)} end={r8} size={62} color="#6d28d9" />
      {sc && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: u }}>
          <rect x={ux} y={uy} width={S} height={S} fill="rgba(123,97,255,0.25)" stroke={PURP} strokeWidth={5} />
          <rect x={ux + S} y={uy} width={st} height={S} fill="rgba(245,159,10,0.35)" stroke={C.amber} strokeWidth={5} />
          <rect x={ux} y={uy + S} width={S} height={st} fill="rgba(245,159,10,0.35)" stroke={C.amber} strokeWidth={5} />
          <rect x={ux + S} y={uy + S} width={st} height={st} fill="rgba(12,194,129,0.4)" stroke={GRN} strokeWidth={5} />
          <Tx x={ux + S / 2} y={uy + S / 2} size={48} color="#6d28d9">u²</Tx>
          <Tx x={ux + S / 2} y={uy - 34} size={48} color="#6d28d9">u</Tx>
          <Tx x={ux - 34} y={uy + S / 2} size={48} color="#6d28d9">u</Tx>
          <Tx x={ux + S + st / 2} y={uy - 34} size={44} color="#b45309">1</Tx>
          <Tx x={ux - 34} y={uy + S + st / 2} size={44} color="#b45309">1</Tx>
        </svg>
      )}
      <Rw y={140} tex="u+1=3" start={l(8, 0.15)} end={l(9, 0)} size={62} />
      <Rw y={250} tex="u+1=-3\ \to\ u=-4<0" start={l(8, 0.3)} end={l(9, 0)} size={50} color={RED} />
      {f >= l(8, 0.3) + 6 && <div style={{ position: 'absolute', left: RX + 800, top: 238, fontSize: 80, fontWeight: 900, color: RED, opacity: ease(f, l(8, 0.3) + 6, 8) * (1 - ease(f, l(9, 0), 10)) }}>✗</div>}
      <Rw y={370} tex="u=2" start={l(8, 0.5)} end={l(9, 0)} size={62} />
      <Rw y={480} tex="3r=u^2=4" start={l(8, 0.65)} end={l(9, 0)} size={58} />
      <Rw y={600} tex="r=\dfrac43" start={l(8, 0.82)} end={l(9, 0)} size={74} color="#0a6e4a" />
      <Badge x={RX + 330} y={605} start={l(8, 0.88)} chime={endChime} tex="\checkmark" />
      <Note y={220} start={l(9, 0.1)} size={44}>Both circles rest on one line: gap + rest = whole.</Note>
      <Note y={400} start={l(9, 0.5)} size={44} bg="#eef0f6">Otherwise: coordinates.</Note>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; tex: string; start: number; end?: number }> = ({ letter, tex, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: RX, top: 120, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '4px 36px', display: 'flex', alignItems: 'center', gap: 22, color: RED, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <span style={{ fontSize: 76, fontWeight: 900 }}>{letter}</span>
      <Tex tex={tex} size={84} color={RED} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL), z = pf(VZ);
  const show0 = ease(f, l(0, 0.05), 10) * (1 - ease(f, l(1, 0), 10));
  const showE = ease(f, l(1, 0.05), 10) * (1 - ease(f, l(2, 0), 10));
  const wrongCircle = (cx: number, cy: number, r: number, op: number, key: string) => (
    <g key={key} opacity={op}>
      <circle cx={p(cx, cy)[0]} cy={p(cx, cy)[1]} r={r * VL.U} fill="rgba(239,67,67,0.14)" stroke={RED} strokeWidth={7} />
      <Dt p={p(cx, cy)} color={RED} r={9} />
    </g>
  );
  const gapSeg = (cx: number, cy: number, r: number, op: number, s: number) => {
    const dx = cx - 0, dy = cy - 3, d = Math.hypot(dx, dy);
    const a: Pt = [(dx / d) * 3, 3 + (dy / d) * 3], b: Pt = [cx - (dx / d) * r, cy - (dy / d) * r];
    return (
      <g opacity={op * s}>
        <Sg a={p(0, 3)} b={p(cx, cy)} color="#777" w={5} dash="10 8" />
        <Sg a={p(...a)} b={p(...b)} color={RED} w={16} />
      </g>
    );
  };
  const t2 = ease(f, l(2, 0.05), 10) * (1 - ease(f, l(3, 0), 10));
  const t3 = ease(f, l(3, 0.05), 10);
  // zoomed view: extended lines clipped to the view
  const zl = ease(f, l(1, 0.2), 20);
  return (
    <>
      {show0 > 0 && (
        <Fig v={VL} pad={0} wet={1} spr={1}>
          {/* overlap = circle clipped to the wet circle */}
          <defs><clipPath id="wc"><circle cx={p(0, 3)[0]} cy={p(0, 3)[1]} r={3 * VL.U} /></clipPath></defs>
          {wrongCircle(2, 2, 2, show0, 'd')}
          <circle cx={p(2, 2)[0]} cy={p(2, 2)[1]} r={2 * VL.U} fill="rgba(239,67,67,0.55)" clipPath="url(#wc)" opacity={show0 * ease(f, l(0, 0.45), 12)} />
        </Fig>
      )}
      {showE > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: showE }}>
          <defs><clipPath id="zc"><rect x={z(-14, 0)[0]} y={z(0, 11.5)[1]} width={23 * VZ.U} height={12.5 * VZ.U} /></clipPath></defs>
          <g clipPath="url(#zc)">
            <circle cx={z(0, 3)[0]} cy={z(0, 3)[1]} r={3 * VZ.U} fill={WETF} stroke={BLUE} strokeWidth={5} />
            <Sg a={z(0, 0)} b={z(-14, 0)} p={zl} color="#777" w={4} dash="10 8" />
            <Sg a={z(0, 6)} b={z(-14, 16.5)} p={zl} color="#777" w={4} dash="10 8" />
            <circle cx={z(-8, 16 / 3)[0]} cy={z(-8, 16 / 3)[1]} r={(16 / 3) * VZ.U} fill="rgba(239,67,67,0.14)" stroke={RED} strokeWidth={6} opacity={zl} />
            <path d={`M ${z(0, 0).join(' ')} L ${z(8, 0).join(' ')} L ${z(0, 6).join(' ')} Z`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          </g>
          <Tx x={z(8, 0)[0] + 30} y={z(8, 0)[1]} size={44}>A</Tx>
          <Tx x={z(0, 6)[0] + 34} y={z(0, 6)[1] - 24} size={44}>B</Tx>
          <Tx x={z(0, 0)[0] + 24} y={z(0, 0)[1] + 34} size={44}>C</Tx>
          <Tx x={z(-8, 16 / 3)[0]} y={z(-8, 16 / 3)[1]} size={56} color={RED} op={zl}>r = 16/3</Tx>
        </svg>
      )}
      {t2 > 0 && (
        <Fig v={VL} pad={0} wet={1} n8={0}>
          {wrongCircle(5, 1, 1, t2, 'a')}
          {gapSeg(5, 1, 1, t2, ease(f, l(2, 0.45), 14))}
          <VB x={p(0, 3)[0] - 70} y1={p(0, 3)[1]} y2={p(0, 1)[1]} label="2" color="#555" op={t2 * ease(f, l(2, 0.35), 10)} />
          <HB x1={p(0, 0)[0]} x2={p(5, 0)[0]} y={p(0, 0)[1] + 62} label="5" color="#555" op={t2 * ease(f, l(2, 0.35), 10)} />
        </Fig>
      )}
      {t3 > 0 && (
        <Fig v={VL} pad={0} wet={1} n8={0}>
          {wrongCircle(4.4, 1.2, 1.2, t3, 'b')}
          {gapSeg(4.4, 1.2, 1.2, t3, ease(f, l(3, 0.4), 14))}
          <VB x={p(0, 3)[0] - 70} y1={p(0, 3)[1]} y2={p(0, 1.2)[1]} label="1.8" color="#555" op={t3 * ease(f, l(3, 0.3), 10)} />
          <HB x1={p(0, 0)[0]} x2={p(4.4, 0)[0]} y={p(0, 0)[1] + 62} label="4.4" color="#555" op={t3 * ease(f, l(3, 0.3), 10)} />
        </Fig>
      )}
      <TrapCard letter="D" tex="2" start={l(0, 0.05)} end={l(1, 0)} />
      <Rw y={290} tex="MP^2=2^2+1^2=5" start={l(0, 0.5)} end={l(1, 0)} size={54} />
      <Rw y={410} tex="\text{touching needs }(3+2)^2=25" start={l(0, 0.75)} end={l(1, 0)} size={50} color={RED} />
      <TrapCard letter="E" tex="\dfrac{16}{3}" start={l(1, 0.05)} end={l(2, 0)} />
      <Rw y={400} tex="r>5>2:\ \text{outside the triangle}" start={l(1, 0.45)} end={l(2, 0)} size={50} color={RED} />
      <TrapCard letter="A" tex="1" start={l(2, 0.05)} end={l(3, 0)} />
      <Rw y={290} tex="MP^2=5^2+2^2=29" start={l(2, 0.45)} end={l(3, 0)} size={54} />
      <Rw y={410} tex="\text{touching needs }(3+1)^2=16" start={l(2, 0.7)} end={l(3, 0)} size={50} color={RED} />
      <TrapCard letter="B" tex="\dfrac65" start={l(3, 0.05)} />
      <Rw y={390} tex="MP^2=4.4^2+1.8^2=22.6" start={l(3, 0.4)} size={54} />
      <Rw y={510} tex="\text{touching needs }4.2^2=17.64" start={l(3, 0.65)} size={50} color={RED} />
    </>
  );
};

// ---------- variant ----------
const WV: Pt = [4, 0];
const VariantFig: React.FC<{ f: number; l: (i: number, t?: number) => number; sketch?: number; extra?: React.ReactNode; wet?: number; lab?: number }> = ({ sketch = 1, extra, wet = 1, lab = 1 }) => {
  const p = pf(VV);
  const sk = p(0.7, 4.6);
  return (
    <Fig v={VV} wetC={WV} wetR={4} wet={wet} pad={0} spr={0} n6={0} n8={0} lab={lab}>
      <Tx x={p(0, 3)[0] - 28} y={p(0, 3)[1]} size={52} op={lab}>6</Tx>
      {wet > 0 && <><circle cx={p(...WV)[0]} cy={p(...WV)[1]} r={13} fill={BLUE} stroke="#fff" strokeWidth={4} opacity={wet} /><circle cx={p(...WV)[0]} cy={p(...WV)[1]} r={4} fill="#fff" opacity={wet} /></>}
      {sketch > 0 && (
        <g opacity={sketch}>
          <circle cx={sk[0]} cy={sk[1]} r={0.7 * VV.U} fill="none" stroke={GRN} strokeWidth={7} strokeDasharray="12 9" />
          <Tx x={sk[0]} y={sk[1]} size={56} color="#0a6e4a">?</Tx>
        </g>
      )}
      {extra}
    </Fig>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const w = ease(f, 6, 24);
  const sk = ease(f, l(1, 0.1), 16);
  const chips = ['CB', 'AB', 'wet circle'];
  return (
    <>
      <VariantFig f={f} l={l} wet={w} sketch={sk} />
      <Note x={RX - 60} y={110} w={900} start={2} size={38}>
        Same yard, but now the wet circle has diameter CA, so its radius is 4. A pad INSIDE the triangle touches CB, AB, and the sprinkler circle from outside. Its radius?
      </Note>
      {chips.map((c, i) => <Chip key={c} x={RX} y={420 + i * 100} start={l(1, 0.35 + i * 0.15)} bg={i === 2 ? BLUE : GRN}>{c}</Chip>)}
      <Note x={RX} y={730} w={600} start={l(1, 0.3)} size={40} bg="#eef0f6">not to scale</Note>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantFig f={0} l={() => 0} sketch={1} />
    <Note x={RX - 60} y={110} w={900} start={0} size={38}>Wet circle: diameter CA, radius 4. Pad inside the triangle touching CB, AB and the wet circle. Its radius?</Note>
    <Countdown scene={scene} seconds={5} x={1420} y={612} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VV);
  const c = p(0, 0), I = p(2, 2);
  const x0 = c[0] - 62;
  const b0 = ease(f, l(0, 0.1), 16);
  const pur = ease(f, l(0, 0.05), 18);
  const floor = ease(f, l(2, 0.1), 12);
  const gapB = ease(f, l(2, 0.5), 12);
  const split = ease(f, l(3, 0.1), 12);
  const sketch = 1 - ease(f, l(5, 0.5), 14);
  const truePad = ease(f, l(5, 0.55), 16);
  const tri = ease(f, l(6, 0.1), 16);
  const endChime = l(5, 1) - 8;
  const G = (m: Pt) => p(...m);
  return (
    <>
      <VariantFig f={f} l={l} sketch={sketch}
        extra={
          <>
            {pur > 0 && (
              <g opacity={pur * (1 - ease(f, l(2, 0), 12))}>
                <circle cx={I[0]} cy={I[1]} r={2 * VV.U} fill="rgba(123,97,255,0.16)" stroke={PURP} strokeWidth={8} />
                <Dt p={p(0, 2)} color={PURP} r={10} /><Dt p={p(2, 0)} color={PURP} r={10} /><Dt p={p(1.6, 4.8)} color={PURP} r={10} />
              </g>
            )}
            <VB x={x0} y1={c[1]} y2={p(0, 2)[1]} label="2" color="#6d28d9" op={b0 * (1 - ease(f, l(2, 0), 12))} />
            <VB x={x0} y1={p(0, 2)[1]} y2={p(0, 6)[1]} label="4" color="#b45309" op={b0 * (1 - ease(f, l(2, 0), 12))} />
            <Sg a={c} b={p(0, 6)} p={floor} color="#555" w={14} op={0.9} />
            <Dt p={c} color={BLUE} op={floor} />
            <Ring p={c} k={pulse(f, l(2, 0.1), l(2, 0.5))} color={BLUE} />
            <VB x={x0} y1={c[1]} y2={p(0, 4.6)[1]} label={split < 0.5 ? 'gap' : '4√r'} color="#b45309" op={Math.max(gapB, split) * sketch} />
            <VB x={x0} y1={p(0, 4.6)[1]} y2={p(0, 6)[1]} label="2r" color="#0a6e4a" op={split * sketch} />
            {truePad > 0 && (
              <g opacity={truePad}>
                <circle cx={G([1, 4])[0]} cy={G([1, 4])[1]} r={VV.U} fill={PADF} stroke={GRN} strokeWidth={7} />
                {[[0, 4], [1.6, 4.8], [1.6, 3.2]].map((t, i) => <Dt key={i} p={G(t as Pt)} color={GRN} r={9} />)}
                <Tx x={G([1, 4])[0] + 5} y={G([1, 4])[1]} size={42} color="#0a6e4a" op={1 - tri}>r = 1</Tx>
                <Dt p={G([1, 4])} color={GRN} r={9} op={tri} />
              </g>
            )}
            {tri > 0 && (
              <g opacity={tri}>
                <path d={`M ${p(4, 0).join(' ')} L ${p(1, 0).join(' ')} L ${p(1, 4).join(' ')} Z`} fill="rgba(123,97,255,0.18)" stroke={PURP} strokeWidth={6} />
                <Tx x={lerp(p(4, 0), p(1, 0), 0.5)[0]} y={p(4, 0)[1] + 38} size={46} color="#6d28d9">3</Tx>
                <Tx x={p(1, 2)[0] + 34} y={p(1, 2)[1]} size={46} color="#6d28d9">4</Tx>
                <Tx x={lerp(p(4, 0), p(1, 4), 0.5)[0] + 38} y={lerp(p(4, 0), p(1, 4), 0.5)[1] - 6} size={46} color="#6d28d9">5</Tx>
              </g>
            )}
          </>
        } />
      <Rw y={140} tex="\text{radius }2\to4\text{ from }B" start={l(1, 0.15)} end={l(2, 0)} size={52} />
      <Rw y={260} tex="\text{radius }r\to2r\text{ from }B" start={l(1, 0.5)} end={l(2, 0)} size={56} color="#0a6e4a" />
      <Rw y={140} tex="\text{gap}^2=(4+r)^2-(4-r)^2=16r" start={l(2, 0.5)} end={l(5, 0)} size={50} />
      <Rw y={250} tex="\text{gap}=4\sqrt r" start={l(3, 0.15)} end={l(5, 0)} size={54} />
      <Rw y={360} tex="2r+4\sqrt r=6" start={l(3, 0.55)} end={l(5, 0)} size={58} />
      <Rw y={470} tex="r+2\sqrt r=3" start={l(4, 0.15)} end={l(5, 0)} size={58} />
      <Rw y={580} tex="u=\sqrt r:\ u^2+2u=3" start={l(4, 0.55)} end={l(5, 0)} size={58} />
      <Rw y={140} tex="(u+1)^2=4" start={l(5, 0.1)} size={60} />
      <Rw y={250} tex="u=1" start={l(5, 0.35)} size={60} />
      <Rw y={360} tex="r=u^2=1" start={l(5, 0.6)} size={62} color="#0a6e4a" />
      <Badge x={RX} y={500} start={l(5, 0.85)} chime={endChime} tex="1" />
      <Rw y={680} tex="5=4+1\ \checkmark" start={l(6, 0.35)} size={64} color="#0a6e4a" />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const p = pf(VL);
  const k = 1.15 + 0.65 * Math.sin((f / 60) * Math.PI * 2 * 0.5);
  const cen = p(8 - 3 * k, k);
  const s0 = 1 - ease(f, l(1, 0), 12);
  const s1 = ease(f, l(1, 0.05), 16);
  const mp = ease(f, l(1, 0.15), 22);
  const y0 = p(0, 0)[1] + 62;
  return (
    <>
      <Fig v={VL} wet={s1} pad={s1} spr={s1} n8={0} n6={1}>
        {s0 > 0 && (
          <g opacity={s0}>
            <Sg a={p(8, 0)} b={p(8 - 3 * 2.6, 2.6)} color="#777" w={5} dash="14 10" />
            <circle cx={cen[0]} cy={cen[1]} r={k * VL.U} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={8} />
            <Sg a={cen} b={p(8 - 3 * k, 0)} color={GRN} w={6} />
            <Tx x={cen[0] - 30} y={(cen[1] + p(8 - 3 * k, 0)[1]) / 2} size={46} color="#0a6e4a">r</Tx>
            <HB x1={p(8 - 3 * k, 0)[0]} x2={p(8, 0)[0]} y={y0} label="3r" color="#0a6e4a" />
          </g>
        )}
        <Sg a={p(...AB.M)} b={p(...AB.P)} p={mp} color={PURP} w={8} />
        <Tx x={lerp(p(...AB.M), p(...AB.P), 0.5)[0] + 10} y={lerp(p(...AB.M), p(...AB.P), 0.5)[1] - 40} size={50} color="#6d28d9" op={mp}>3 + r</Tx>
      </Fig>
      <Rw y={200} tex="\text{radius }r\to3r\text{ from }A" start={l(0, 0.3)} end={l(1, 0)} size={60} color="#0a6e4a" />
      <Rw y={200} tex="MP=3+r" start={l(1, 0.2)} size={72} color="#6d28d9" />
      <Chip x={RX} y={380} start={l(1, 0.6)} bg={PURP} size={60}>does it fit?</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Sol1Corner,
  'sol1-equation': Sol1Equation,
  'sol1-solve': Sol1Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): triangle, whole wet circle with a sprinkler dot, green pad at its true size with a white "?". No answer, no equations, no choices.
export const Thumb: React.FC = () => {
  const v: V = { ox: 188, oy: 570, U: 56 };
  const p = pf(v);
  const W = p(0, 3), P = p(...AB.P), c = p(0, 0), a = p(8, 0), b = p(0, 6);
  const lab = (x: number, y: number, t: string, col: string, size: number) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12} strokeLinejoin="round">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Squeeze', <span key="w">it <span style={{ color: C.red }}>in?</span></span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <circle cx={W[0]} cy={W[1]} r={3 * v.U} fill="rgba(60,131,246,0.30)" stroke={BLUE} strokeWidth={9} />
        <circle cx={P[0]} cy={P[1]} r={(4 / 3) * v.U} fill={GRN} stroke="#0a8f60" strokeWidth={6} />
        <path d={`M ${c.join(' ')} L ${a.join(' ')} L ${b.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        <circle cx={W[0]} cy={W[1]} r={15} fill={BLUE} stroke="#fff" strokeWidth={5} />
        {lab(P[0], P[1] + 4, '?', '#fff', 100)}
        {lab(p(4, 0)[0], c[1] + 52, '8', INK, 72)}
        {lab(p(0, 4.1)[0] + 40, p(0, 4.1)[1], '6', INK, 72)}
      </svg>
    </ThumbFrame>
  );
};
