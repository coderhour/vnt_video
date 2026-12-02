import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { interpolate } from 'remotion';

export const SLUG = '2026-12-01-sphere-touches-cube-top';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLUE = C.blue;

const R1 = 97 / 12;
const SQ50 = Math.sqrt(50);

// ---------- projections ----------
type Proj = (x: number, y: number, z: number) => Pt;
/** Oblique cube view: screen = O + s*(40x + 22y, -14y - 40z), s = k*12/E so any edge fills the same box. */
const mk3 = (ox: number, oy: number, k: number, E = 12): Proj => {
  const s = (k * 12) / E;
  return (x, y, z) => [ox + s * (40 * x + 22 * y), oy + s * (-14 * y - 40 * z)];
};
const unit3 = (P: Proj) => P(1, 0, 0)[0] - P(0, 0, 0)[0];
/** Top view, maths y up. */
const mkTop = (ox: number, oy: number, u: number) => (x: number, y: number): Pt => [ox + u * x, oy - u * y];

const BIG = mk3(700, 740, 1); // intro + thumb
const SM = mk3(150, 785, 0.72); // cube on the left, panel on the right
const VSM = mk3(170, 740, 0.6, 16); // variant, edge 16
const T1 = mkTop(230, 750, 42); // floor view, 12x12
const T2 = mkTop(170, 740, 36); // floor view for the traps
const T3 = mkTop(260, 715, 24); // variant floor view, 16x16

const PX = 1040; // right panel x for the floor-view scenes
const P3X = 800; // right panel x for the small-cube scenes

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 6, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; fill?: string; fo?: number; o?: number; dash?: string; p?: number }> = ({ c, r, color, w = 5, fill, fo = 0.12, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const len = 2 * Math.PI * r;
  return (
    <g opacity={o}>
      {fill && <circle cx={c[0]} cy={c[1]} r={r} fill={fill} fillOpacity={fo * Math.min(1, p * 1.5)} />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash ?? (p < 1 ? `${len * p} ${len}` : undefined)} transform={`rotate(-90 ${c[0]} ${c[1]})`} />
    </g>
  );
};

const RightBox: React.FC<{ at: Pt; toward: Pt; along: Pt; o?: number; s?: number; color?: string }> = ({ at: t, toward, along, o = 1, s = 24, color = C.ink }) => {
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={4} opacity={o} />;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; p?: number; w?: number; both?: boolean }> = ({ a, b, color, o = 1, p = 1, w = 7, both }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  const head = (from: Pt, to: Pt) => {
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const h = (s: number) => `${to[0] - 22 * Math.cos(ang + s)} ${to[1] - 22 * Math.sin(ang + s)}`;
    return `M ${h(0.5)} L ${to[0]} ${to[1]} L ${h(-0.5)}`;
  };
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={head(a, e)} />
      {both && <path d={head(e, a)} />}
    </g>
  );
};

// ---------- the 3D cube ----------
const Cube: React.FC<{ P: Proj; E?: number; floor?: number; top?: number }> = ({ P, E = 12, floor = 0, top = 0 }) => {
  const A = P(0, 0, 0), B = P(E, 0, 0), Cc = P(E, E, 0), D = P(0, E, 0);
  const Ee = P(0, 0, E), F = P(E, 0, E), G = P(E, E, E), H = P(0, E, E);
  const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
  const solid = { stroke: C.ink, strokeWidth: 5, strokeLinecap: 'round' as const };
  const hid = { stroke: C.muted, strokeWidth: 4, strokeDasharray: '12 10', strokeLinecap: 'round' as const };
  const L = (a: Pt, b: Pt, st: object, key: string) => <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} {...st} />;
  return (
    <g>
      <polygon points={poly([A, B, Cc, D])} fill={C.card} fillOpacity={0.55} />
      <polygon points={poly([Ee, F, G, H])} fill={C.card} fillOpacity={0.35} />
      {floor > 0 && <polygon points={poly([A, B, Cc, D])} fill={GREEN} fillOpacity={0.3 * floor} />}
      {top > 0 && <polygon points={poly([Ee, F, G, H])} fill={VIO} fillOpacity={0.22 * top} />}
      {L(A, D, hid, 'AD')}
      {L(D, Cc, hid, 'DC')}
      {L(D, H, hid, 'DH')}
      {L(A, B, solid, 'AB')}
      {L(B, Cc, solid, 'BC')}
      {L(A, Ee, solid, 'AE')}
      {L(B, F, solid, 'BF')}
      {L(Cc, G, solid, 'CG')}
      {L(Ee, F, solid, 'EF')}
      {L(F, G, solid, 'FG')}
      {L(G, H, solid, 'GH')}
      {L(H, Ee, solid, 'HE')}
    </g>
  );
};

const Sphere3: React.FC<{ c: Pt; r: number; o?: number }> = ({ c, r, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={c[0]} cy={c[1]} r={r} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={5} />
      <ellipse cx={c[0]} cy={c[1]} rx={r} ry={r * 0.28} fill="none" stroke={VIO} strokeWidth={3} strokeDasharray="10 9" opacity={0.55} />
    </g>
  );

/** Circle on the floor (z = 0) of radius r around (cx, cy), projected: an ellipse-like curve. */
const FloorCircle: React.FC<{ P: Proj; c: [number, number]; r: number; color?: string; p?: number; o?: number; w?: number }> = ({ P, c, r, color = GREEN, p = 1, o = 1, w = 7 }) => {
  if (p <= 0 || o <= 0) return null;
  const pts = Array.from({ length: 73 }, (_, i) => {
    const th = (i / 72) * Math.PI * 2;
    return P(c[0] + r * Math.cos(th), c[1] + r * Math.sin(th), 0);
  });
  const d = pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0]} ${q[1]}`).join(' ');
  return <path d={d} fill={color} fillOpacity={0.14 * Math.min(1, p * 1.5)} stroke={color} strokeWidth={w} opacity={o} pathLength={1} strokeDasharray={`${p} 1`} strokeLinejoin="round" />;
};

/** Cube vertex letters (offsets in px, fixed so they read at any scale). */
const CubeLetters: React.FC<{ P: Proj; E?: number; bottom?: number; topf?: number; size?: number }> = ({ P, E = 12, bottom = 1, topf = 0, size = 52 }) => {
  const dx = (p: Pt, a: number, b: number): Pt => [p[0] + a, p[1] + b];
  return (
    <>
      <Lbl p={dx(P(0, 0, 0), -34, 26)} text="A" size={size} o={bottom} />
      <Lbl p={dx(P(E, 0, 0), 34, 26)} text="B" size={size} o={bottom} />
      <Lbl p={dx(P(E, E, 0), 36, 8)} text="C" size={size} o={bottom} />
      <Lbl p={dx(P(0, E, 0), -30, -8)} text="D" size={size} o={bottom} />
      <Lbl p={dx(P(0, 0, E), -34, -10)} text="E" size={size} o={topf} />
      <Lbl p={dx(P(E, 0, E), 34, -10)} text="F" size={size} o={topf} />
      <Lbl p={dx(P(E, E, E), 34, -12)} text="G" size={size} o={topf} />
      <Lbl p={dx(P(0, E, E), -30, -20)} text="H" size={size} o={topf} />
    </>
  );
};

// ---------- shared pieces ----------
const CH = ['\\dfrac{97}{12}', '\\dfrac{33}{4}', '\\dfrac{17}{2}', '9', '\\dfrac{39}{4}'];

const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number[]; green?: number; w?: number }> = ({ x, y, start, hi = [], green = -1, w = 1000 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CH.map((c, i) => {
        const g = i === green;
        const h = hi.includes(i);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g ? C.green : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: h ? `6px solid ${GREEN}` : 'none', display: 'flex', alignItems: 'center' }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 34, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

const PRow: React.FC<{ x: number; y: number; tex: string; start: number; color?: string; size?: number; o?: number }> = ({ x, y, tex, start, color = C.ink, size = 54, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: ease(f, start, 14) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, w = 1000, size = 46, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, lineHeight: 1.25, color, ...fadeUp(f, start) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------- common 3D points (maths coords, edge 12) ----------
const M3 = (P: Proj, E = 12): [number, number, number] => [E, E / 2, 0];
const Q_ = [5, 5, 0] as const;
const P_ = [5, 5, 47 / 12] as const;
const T_ = [5, 5, 12] as const;
const pt = (P: Proj, q: readonly number[]): Pt => P(q[0], q[1], q[2]);

// =====================================================================
// intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = BIG;
  const u = unit3(P);
  const strike = ease(f, at(scene, 0, 0.3), 10);
  const flash = pulse(f, at(scene, 0, 0.62), at(scene, 0, 0.9));
  const A = P(0, 0, 0), M = pt(P, M3(P)), N = P(6, 12, 0);
  return (
    <>
      <Stage>
        <Cube P={P} floor={flash} />
        <Sphere3 c={pt(P, P_)} r={R1 * u} />
        <Dot p={A} color={RED} r={12} />
        <Dot p={M} color={RED} r={12} />
        <Dot p={N} color={RED} r={12} />
        <Lbl p={[A[0] - 34, A[1] + 28]} text="A" />
        <Lbl p={[M[0] + 36, M[1] + 22]} text="M" />
        <Lbl p={[N[0] + 18, N[1] - 34]} text="N" />
        <Seg a={[1480, 395]} b={[1480 + 320 * strike, 395 - 125 * strike]} color={RED} w={12} o={strike} />
      </Stage>
      <div style={{ position: 'absolute', left: 1490, top: 270, background: C.card, border: `6px solid ${RED}`, color: RED, borderRadius: 999, padding: '10px 36px', fontSize: 68, fontWeight: 900, ...fadeUp(f, 6) }}>R = 9?</div>
    </>
  );
};

// question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = SM;
  const u = unit3(P);
  const A = P(0, 0, 0), M = pt(P, M3(P)), N = P(6, 12, 0);
  const l = (i: number, t = 0) => at(scene, i, t);
  const sph = ease(f, l(3, 0.5), 18);
  const pul = (p: Pt) => <Ring p={p} color={RED} o={pulse(f, l(3, 0.55), l(3, 0.95))} r={26} />;
  return (
    <>
      <Stage>
        <Cube P={P} />
        <Sphere3 c={pt(P, P_)} r={R1 * u} o={sph} />
        <CubeLetters P={P} bottom={ease(f, l(0, 0.3), 10)} topf={ease(f, l(1, 0.3), 10)} />
        <Seg a={P(0, 0, 0)} b={P(12, 0, 0)} color={AMB} w={8} o={pulse(f, l(0, 0.4), l(0, 0.9))} />
        <Lbl p={[mid(P(0, 0, 0), P(12, 0, 0))[0], mid(P(0, 0, 0), P(12, 0, 0))[1] + 38]} text="12" color={AMB} o={ease(f, l(0, 0.4), 10)} />
        <Dot p={M} color={RED} o={ease(f, l(2, 0.35), 8)} />
        <Dot p={N} color={RED} o={ease(f, l(2, 0.55), 8)} />
        <Dot p={A} color={RED} o={ease(f, l(3, 0.45), 8)} />
        <Lbl p={[M[0] + 38, M[1] + 20]} text="M" color={RED} o={ease(f, l(2, 0.35), 8)} />
        <Lbl p={[N[0] + 20, N[1] - 34]} text="N" color={RED} o={ease(f, l(2, 0.55), 8)} />
        {pul(A)}
        {pul(M)}
        {pul(N)}
        <Dot p={pt(P, T_)} color={VIO} r={11} o={ease(f, l(3, 0.8), 10)} />
        <Lbl p={[pt(P, T_)[0], pt(P, T_)[1] + 40]} text="touches" color={VIO} size={44} o={ease(f, l(3, 0.85), 10)} />
      </Stage>
      <Note x={P3X} y={110} start={2} w={1100}>A cube has edge 12, bottom face ABCD.</Note>
      <Note x={P3X} y={190} start={2} w={1100}>The top face EFGH sits right above it.</Note>
      <Note x={P3X} y={270} start={2} w={1100}>M is the midpoint of BC, N is the midpoint of CD.</Note>
      <Note x={P3X} y={350} start={2} w={1100}>A sphere passes through A, M, N and touches the plane of the top face.</Note>
      <Note x={P3X} y={500} start={2} w={1100}>What is the <Mark on={l(4, 0.3)}>radius</Mark> of the sphere?</Note>
      <ChoiceGrid x={P3X} y={600} start={() => 6} hi={f >= l(6) ? [3, 4] : f >= l(5) ? [0, 1, 2] : []} w={1060} />
    </>
  );
};

// asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = SM;
  const u = unit3(P);
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = P(0, 0, 0), M = pt(P, M3(P)), N = P(6, 12, 0);
  const Pc = pt(P, P_), Tt = pt(P, T_);
  const rad = ease(f, l(1, 0.1), 16);
  const fc = P(6, 6, 0);
  const tc = P(6, 6, 12);
  return (
    <>
      <Stage>
        <Cube P={P} floor={ease(f, l(0, 0.1), 14)} top={ease(f, l(0, 0.55), 14)} />
        <Sphere3 c={Pc} r={R1 * u} />
        <Dot p={A} color={RED} />
        <Dot p={M} color={RED} />
        <Dot p={N} color={RED} />
        <Lbl p={[A[0] - 34, A[1] + 26]} text="A" color={RED} />
        <Lbl p={[M[0] + 38, M[1] + 20]} text="M" color={RED} />
        <Lbl p={[N[0] + 20, N[1] - 34]} text="N" color={RED} />
        <Lbl p={[fc[0] + 10, fc[1] + 34]} text="floor" color={GREEN} size={50} o={ease(f, l(0, 0.1), 12)} />
        <Lbl p={[tc[0] + 110, tc[1] - 4]} text="ceiling" color={VIO} size={50} o={ease(f, l(0, 0.55), 12)} />
        <Dot p={Tt} color={VIO} r={12} o={ease(f, l(0, 0.7), 10)} />
        <Dot p={Pc} color={VIO} r={9} o={rad} />
        <Seg a={Pc} b={Tt} color={VIO} w={8} p={rad} />
        <Lbl p={[Pc[0] + 34, (Pc[1] + Tt[1]) / 2]} text="R" color={VIO} size={56} o={rad} />
      </Stage>
      <Note x={P3X} y={150} start={l(0)}>
        <span style={{ color: RED }}>3 points on the floor:</span> A, M, N
      </Note>
      <Note x={P3X} y={230} start={l(0, 0.5)}>
        <span style={{ color: VIO }}>The top of the ball</span> just kisses the ceiling
      </Note>
      <Note x={P3X} y={400} start={l(1)} size={72}>
        Radius <Tex tex="R" size={72} color={VIO} /> = ?
      </Note>
    </>
  );
};

// pause scenes
const makePause = (fig: 'main' | 'variant'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'main' ? (
          <>
            <Cube P={mk3(120, 720, 0.55)} />
            <Sphere3 c={pt(mk3(120, 720, 0.55), P_)} r={R1 * unit3(mk3(120, 720, 0.55))} />
          </>
        ) : (
          <>
            <Cube P={mk3(120, 720, 0.5, 16)} E={16} />
            <Sphere3 c={mk3(120, 720, 0.5, 16)(4, 12, 3)} r={13 * unit3(mk3(120, 720, 0.5, 16))} />
          </>
        )}
      </Stage>
      {fig === 'main' ? (
        <>
          <Note x={800} y={110} start={0}>Radius of the sphere through A, M, N?</Note>
          <ChoiceGrid x={800} y={200} start={() => 0} w={1060} />
        </>
      ) : (
        <>
          <Note x={800} y={110} start={0}>Edge 16: sphere through A, C, M, touching the top plane.</Note>
          <Note x={800} y={225} start={0} size={64}>Radius <Tex tex="R" size={64} color={VIO} /> = ?</Note>
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
    </>
  );
};

// =====================================================================
// sol1-slice
const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const demo = 1 - ease(f, l(2, 0), 8);
  const P = SM;
  const u = unit3(P);
  const Pc = pt(P, P_), Qp = pt(P, Q_);
  const bc: Pt = [520, 470];
  const cut: Pt = [520, 580];
  const cr = Math.sqrt(280 * 280 - 110 * 110);
  const fl = ease(f, l(2, 0.1), 14);
  return (
    <>
      <Stage>
        {demo > 0 && (
          <g opacity={demo}>
            <ellipse cx={cut[0]} cy={cut[1]} rx={380} ry={92} fill={C.line} fillOpacity={0.55} stroke={C.muted} strokeWidth={3} opacity={ease(f, l(0, 0.35), 16)} />
            <circle cx={bc[0]} cy={bc[1]} r={280} fill={VIO} fillOpacity={0.1} stroke={VIO} strokeWidth={6} opacity={ease(f, l(0, 0.05), 12)} />
            <ellipse cx={cut[0]} cy={cut[1]} rx={cr} ry={cr * 0.24} fill={GREEN} fillOpacity={0.3} stroke={GREEN} strokeWidth={7} opacity={ease(f, l(0, 0.6), 14)} />
            <Seg a={bc} b={cut} color={C.ink} w={5} dash="10 9" p={ease(f, l(1, 0.1), 14)} />
            <Dot p={bc} color={VIO} o={ease(f, l(1, 0.1), 8)} />
            <Dot p={cut} color={GREEN} o={ease(f, l(1, 0.1), 8)} />
            <RightBox at={cut} toward={bc} along={[cut[0] + 100, cut[1]]} o={ease(f, l(1, 0.5), 10)} />
            <Lbl p={[bc[0] + 18, bc[1] - 60]} text="ball's center" color={VIO} size={46} anchor="start" o={ease(f, l(1, 0.15), 10)} />
            <Lbl p={[cut[0] + 30, cut[1] + 118]} text="circle's center" color={GREEN} size={46} anchor="start" o={ease(f, l(1, 0.15), 10)} />
            <Lbl p={[150, cut[1] + 118]} text="the cut" color={GREEN} size={50} anchor="start" o={ease(f, l(0, 0.7), 10)} />
          </g>
        )}
        {fl > 0 && (
          <g opacity={fl}>
            <Cube P={P} floor={ease(f, l(2, 0.3), 12)} />
            <Sphere3 c={Pc} r={R1 * u} />
            <FloorCircle P={P} c={[5, 5]} r={SQ50} p={ease(f, l(2, 0.15), 40)} />
            <Dot p={P(0, 0, 0)} color={RED} />
            <Dot p={pt(P, M3(P))} color={RED} />
            <Dot p={P(6, 12, 0)} color={RED} />
            <Seg a={Qp} b={Pc} color={C.ink} w={5} dash="10 9" p={ease(f, l(2, 0.55), 14)} />
            <Dot p={Qp} color={GREEN} o={ease(f, l(2, 0.5), 8)} />
            <Dot p={Pc} color={VIO} o={ease(f, l(2, 0.6), 8)} />
            <CubeLetters P={P} />
            <Lbl p={[pt(P, M3(P))[0] + 38, pt(P, M3(P))[1] + 20]} text="M" color={RED} />
            <Lbl p={[P(6, 12, 0)[0] + 20, P(6, 12, 0)[1] - 34]} text="N" color={RED} />
          </g>
        )}
      </Stage>
      {f < l(2, 0) && <Note x={960} y={200} start={l(0, 0.3)} w={900}>A flat slice of a ball is a <span style={{ color: GREEN }}>circle</span>.</Note>}
      {f < l(2, 0) && <Note x={960} y={360} start={l(1, 0.2)} w={900}>The ball's center is straight above the circle's center.</Note>}
      <Chip x={P3X + 100} y={180} start={l(3, 0.15)} color={GREEN}>1 · floor circle</Chip>
      <Chip x={P3X + 100} y={300} start={l(3, 0.55)} color={VIO}>2 · go up to 3D</Chip>
    </>
  );
};

// sol1-floor
const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const T = T1;
  const A = T(0, 0), B = T(12, 0), Cc = T(12, 12), D = T(0, 12), M = T(12, 6), N = T(6, 12);
  const sq = `${[A, B, Cc, D].map((p) => p.join(',')).join(' ')}`;
  // the dot that slides along AC: hops between spots, parks at (7, 7)
  const stops = [2, 8, 3.2, 7];
  const hopAt = [l(3, 0.05), l(3, 0.28), l(3, 0.5), l(3, 0.72)];
  let tpos = stops[0];
  for (let i = 1; i < stops.length; i++) tpos = tpos + (stops[i] - stops[i - 1]) * ease(f, hopAt[i], 8);
  const done = f >= l(7, 0.1);
  const tfin = done ? 5 : tpos;
  const dot = T(tfin, tfin);
  const dotO = ease(f, l(3, 0), 8);
  const jump = ease(f, l(7, 0.1), 6);
  const diag = ease(f, l(2, 0.0), 16);
  const flip = ease(f, l(2, 0.45), 30);
  const O = T(5, 5);
  return (
    <>
      <Stage>
        <polygon points={sq} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Circ c={O} r={Math.sqrt(50) * 42} color={GREEN} fill={GREEN} fo={0.1} p={ease(f, l(7, 0.35), 50)} />
        <Seg a={A} b={Cc} color={C.muted} w={5} dash="14 10" p={diag} />
        <Lbl p={[A[0], A[1] + 46]} text="A (0, 0)" o={ease(f, l(0, 0.2), 8)} />
        <Lbl p={[B[0], B[1] + 46]} text="B (12, 0)" o={ease(f, l(0, 0.4), 8)} />
        <Lbl p={[D[0], D[1] - 44]} text="D (0, 12)" o={ease(f, l(0, 0.6), 8)} />
        <Lbl p={[Cc[0], Cc[1] - 44]} text="C (12, 12)" o={ease(f, l(1, 0.1), 8)} />
        <Lbl p={[M[0] + 20, M[1]]} text="M (12, 6)" anchor="start" o={ease(f, l(1, 0.35), 8)} color={RED} />
        <Lbl p={[N[0], N[1] - 44]} text="N (6, 12)" o={ease(f, l(1, 0.6), 8)} color={RED} />
        <Dot p={A} color={C.ink} o={ease(f, l(0, 0.2), 8)} />
        <Dot p={B} color={C.ink} o={ease(f, l(0, 0.4), 8)} />
        <Dot p={D} color={C.ink} o={ease(f, l(0, 0.6), 8)} />
        <Dot p={Cc} color={C.ink} o={ease(f, l(1, 0.1), 8)} />
        <Dot p={M} color={RED} o={ease(f, l(1, 0.35), 8)} />
        <Dot p={N} color={RED} o={ease(f, l(1, 0.6), 8)} />
        {/* M and N are mirror images across AC */}
        <Arrow a={M} b={N} color={VIO} both p={flip} o={ease(f, l(2, 0.45), 6) * (1 - ease(f, l(3, 0), 10))} w={6} />
        <Lbl p={[mid(M, N)[0] + 36, mid(M, N)[1] - 40]} text="mirror" color={VIO} size={44} o={flip * (1 - ease(f, l(3, 0), 10))} />
        {/* the sliding centre guess */}
        {!done && <Seg a={dot} b={A} color={GREEN} w={7} o={ease(f, l(4, 0.1), 10)} />}
        {!done && <Seg a={dot} b={M} color={VIO} w={7} o={ease(f, l(5, 0.1), 10)} />}
        {done && <Seg a={O} b={A} color={GREEN} w={7} o={1 - jump * 0} />}
        {done && <Seg a={O} b={M} color={VIO} w={7} />}
        <Dot p={dot} color={AMB} r={13} o={dotO} />
        {!done && <Lbl p={[dot[0] - 6, dot[1] - 46]} text="(t, t)" color={AMB} size={46} o={dotO * (1 - ease(f, l(4, 0), 8) * 0)} />}
        {done && <Lbl p={[O[0] + 70, O[1] + 44]} text="(5, 5)" color={AMB} size={46} />}
        <Lbl p={[mid(O, A)[0] - 8, mid(O, A)[1] - 46]} text="r" color={GREEN} size={48} o={done ? ease(f, l(7, 0.6), 8) : 0} />
      </Stage>
      <PRow x={PX} y={120} tex="d_A^2=t^2+t^2" start={l(4, 0.15)} color={GREEN} size={52} />
      <PRow x={PX} y={205} tex="d_M^2=(12-t)^2+(6-t)^2" start={l(5, 0.15)} color={VIO} size={52} />
      <PRow x={PX} y={300} tex="2t^2=(144-24t+t^2)+(36-12t+t^2)" start={l(6, 0.12)} size={48} />
      <PRow x={PX} y={395} tex="0=180-36t" start={l(6, 0.6)} size={52} />
      <PRow x={PX} y={480} tex="36t=180" start={l(6, 0.85)} size={52} />
      <PRow x={PX} y={565} tex="t=5" start={l(7, 0.15)} size={56} color={AMB} />
      <PRow x={PX} y={660} tex="r^2=5^2+5^2=50" start={l(7, 0.45)} size={60} color={C.green} />
    </>
  );
};

// sol1-3d
const ThreeD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = SM;
  const u = unit3(P);
  const Pc = pt(P, P_), Qp = pt(P, Q_), Tt = pt(P, T_), A = P(0, 0, 0);
  const up = ease(f, l(0, 0.35), 16);
  const rev = ease(f, l(7, 0.35), 8);
  const tri = ease(f, l(2, 0.3), 14);
  const shiftL = (p: Pt, dx: number): Pt => [p[0] + dx, p[1]];
  return (
    <>
      <Stage>
        <Cube P={P} />
        <Sphere3 c={Pc} r={R1 * u} />
        <FloorCircle P={P} c={[5, 5]} r={SQ50} w={5} />
        <polygon points={[A, Qp, Pc].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.22 * tri} />
        <Seg a={Qp} b={Pc} color={AMB} w={8} p={up} />
        <Seg a={Pc} b={Tt} color={VIO} w={8} p={ease(f, l(1, 0.4), 14)} />
        <Seg a={A} b={Qp} color={GREEN} w={7} o={tri} />
        <Seg a={Pc} b={A} color={VIO} w={7} o={tri} />
        <RightBox at={Qp} toward={Pc} along={A} o={ease(f, l(2, 0.6), 10)} s={26} />
        <Dot p={Qp} color={GREEN} o={ease(f, l(0, 0.2), 8)} />
        <Lbl p={[Qp[0] + 18, Qp[1] + 40]} text="(5, 5)" color={GREEN} size={48} anchor="start" o={ease(f, l(0, 0.3), 8)} />
        <Dot p={Pc} color={VIO} o={up} />
        <Dot p={Tt} color={VIO} r={12} o={ease(f, l(1, 0.2), 8)} />
        <Dot p={A} color={RED} />
        <Dot p={pt(P, M3(P))} color={RED} />
        <Dot p={P(6, 12, 0)} color={RED} />
        <Lbl p={[A[0] - 34, A[1] + 26]} text="A" />
        <Lbl p={[Pc[0] + 30, Pc[1] - 8]} text="P" color={VIO} o={up} anchor="start" />
        <Lbl p={[Tt[0] + 28, Tt[1] - 24]} text="T" color={VIO} o={ease(f, l(1, 0.2), 8)} anchor="start" />
        {/* brackets */}
        <Lbl p={[(Qp[0] + Pc[0]) / 2 + 20, (Qp[1] + Pc[1]) / 2 + 40]} text="12 − R" color={AMB} size={46} o={ease(f, l(1, 0.6), 10)} anchor="start" />
        <Lbl p={[(Pc[0] + Tt[0]) / 2 + 24, (Pc[1] + Tt[1]) / 2]} text="R" color={VIO} size={52} o={ease(f, l(1, 0.4), 10)} anchor="start" />
        <Seg a={shiftL(Qp, -36)} b={shiftL(Tt, -36)} color={C.ink} w={4} o={ease(f, l(1, 0.75), 10)} />
        <Lbl p={shiftL(mid(Qp, Tt), -86)} text="12" size={50} o={ease(f, l(1, 0.75), 10)} />
        <Lbl p={[mid(A, Qp)[0] - 6, mid(A, Qp)[1] + 52]} text="√50" color={GREEN} size={46} o={ease(f, l(3, 0.3), 10)} />
        <Lbl p={[mid(A, Pc)[0] - 58, mid(A, Pc)[1] - 20]} text="R" color={VIO} size={52} o={ease(f, l(3, 0.55), 10)} />
      </Stage>
      <Note x={P3X + 40} y={120} start={l(3, 0.1)} size={42} w={1000} color={C.muted}>
        legs <span style={{ color: AMB }}>12 − R</span> and <span style={{ color: GREEN }}>√50</span>, long side <span style={{ color: VIO }}>R</span>
      </Note>
      <PRow x={P3X + 40} y={200} tex="R^2=50+(12-R)^2" start={l(4, 0.3)} size={58} />
      <PRow x={P3X + 40} y={300} tex="R^2=50+144-24R+R^2" start={l(5, 0.3)} size={58} />
      <PRow x={P3X + 40} y={400} tex="\cancel{R^2}=194-24R+\cancel{R^2}" start={l(6, 0.15)} size={58} />
      <PRow x={P3X + 40} y={500} tex="24R=194" start={l(6, 0.6)} size={58} />
      <PRow x={P3X + 40} y={600} tex="R=\dfrac{194}{24}=\dfrac{97}{12}" start={l(7, 0.3)} size={62} color={C.green} />
      <Answer x={1640} y={700} value="A" start={l(7, 0.97)} chime={CHIME} />
      {rev > 0 && (
        <div style={{ position: 'absolute', left: P3X + 40, top: 772, ...fadeUp(f, l(7, 0.4)), background: C.green, color: '#fff', borderRadius: 18, padding: '8px 26px', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 34, marginRight: 14 }}>A</span>
          <Tex tex="\dfrac{97}{12}" size={44} />
        </div>
      )}
    </>
  );
};

// sol2-floor
const Chords: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const T = T1;
  const A = T(0, 0), B = T(12, 0), Cc = T(12, 12), D = T(0, 12), M = T(12, 6), N = T(6, 12);
  const sq = `${[A, B, Cc, D].map((p) => p.join(',')).join(' ')}`;
  const O = T(5, 5);
  const E10 = T(10, 10);
  const K = T(9, 9);
  const title = ease(f, 0, 10) * (1 - ease(f, l(1, 0), 8));
  const showDemo = f >= l(1, 0) && f < l(2, 0);
  const showFloor = f >= l(2, 0) - 4;
  // demo circle with two chords crossing at X
  const dc: Pt = [480, 470];
  const dr = 270;
  const on = (deg: number): Pt => [dc[0] + dr * Math.cos((deg * Math.PI) / 180), dc[1] - dr * Math.sin((deg * Math.PI) / 180)];
  const p1 = on(205), p2 = on(25), p3 = on(120), p4 = on(300);
  // crossing point of p1p2 and p3p4
  const det = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
  const tt = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / det;
  const X: Pt = [p1[0] + tt * (p2[0] - p1[0]), p1[1] + tt * (p2[1] - p1[1])];
  const fl = (a: Pt, b: Pt, d: number): Pt => { const m = mid(a, b); const n = Math.hypot(b[1] - a[1], b[0] - a[0]); return [m[0] + (-(b[1] - a[1]) / n) * d, m[1] + ((b[0] - a[0]) / n) * d]; };
  const dd = ease(f, l(1, 0.1), 12);
  return (
    <>
      <Stage>
        {showDemo && (
          <g>
            <circle cx={dc[0]} cy={dc[1]} r={dr} fill={VIO} fillOpacity={0.08} stroke={VIO} strokeWidth={6} opacity={dd} />
            <Seg a={p1} b={p2} color={GREEN} w={8} p={ease(f, l(1, 0.2), 14)} />
            <Seg a={p3} b={p4} color={AMB} w={8} p={ease(f, l(1, 0.3), 14)} />
            <Dot p={X} color={C.ink} o={ease(f, l(1, 0.35), 8)} />
            <Lbl p={[X[0] + 28, X[1] + 26]} text="X" size={46} o={ease(f, l(1, 0.35), 8)} />
            <Lbl p={fl(p1, X, 36)} text="a" color={GREEN} o={ease(f, l(1, 0.5), 10)} />
            <Lbl p={fl(X, p2, 36)} text="b" color={GREEN} o={ease(f, l(1, 0.55), 10)} />
            <Lbl p={fl(p3, X, -36)} text="c" color={AMB} o={ease(f, l(1, 0.6), 10)} />
            <Lbl p={fl(X, p4, -36)} text="d" color={AMB} o={ease(f, l(1, 0.65), 10)} />
          </g>
        )}
        {showFloor && (
          <g opacity={ease(f, l(2, 0) - 4, 8)}>
            <polygon points={sq} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <Circ c={O} r={SQ50 * 42} color={GREEN} fill={GREEN} fo={0.08} w={5} />
            <Seg a={A} b={Cc} color={C.muted} w={4} dash="14 10" />
            <Seg a={A} b={E10} color={GREEN} w={9} p={ease(f, l(2, 0.3), 24)} />
            <Dot p={E10} color={GREEN} o={ease(f, l(2, 0.8), 6)} />
            <Lbl p={[A[0], A[1] + 46]} text="A" />
            <Lbl p={[B[0], B[1] + 46]} text="B" />
            <Lbl p={[D[0], D[1] - 44]} text="D" />
            <Lbl p={[Cc[0], Cc[1] - 44]} text="C" />
            <Lbl p={[M[0] + 20, M[1]]} text="M" anchor="start" color={RED} />
            <Lbl p={[N[0], N[1] - 44]} text="N" color={RED} />
            <Dot p={A} color={C.ink} />
            <Dot p={M} color={RED} />
            <Dot p={N} color={RED} />
            <Lbl p={[O[0] - 90, O[1] - 90]} text="diameter" color={GREEN} size={44} o={ease(f, l(2, 0.7), 10)} />
            {/* chord MN with K */}
            <Seg a={M} b={N} color={VIO} w={8} p={ease(f, l(3, 0.15), 14)} />
            <Dot p={K} color={AMB} r={12} o={ease(f, l(3, 0.5), 8)} />
            <Lbl p={[K[0] - 24, K[1] + 4]} text="K (9, 9)" anchor="end" color={AMB} o={ease(f, l(3, 0.5), 8)} />
            <RightBox at={K} toward={M} along={E10} o={ease(f, l(3, 0.7), 10)} s={22} />
            <Seg a={A} b={K} color={AMB} w={9} o={ease(f, l(4, 0.1), 10)} />
            <Lbl p={[mid(A, K)[0] + 40, mid(A, K)[1] + 40]} text="9√2" color={AMB} size={46} o={ease(f, l(4, 0.15), 10)} />
            <Seg a={K} b={M} color={VIO} w={9} o={ease(f, l(4, 0.55), 10)} />
            <Lbl p={[mid(K, M)[0] + 70, mid(K, M)[1] - 8]} text="3√2" color={VIO} size={46} o={ease(f, l(4, 0.6), 10)} />
            <Seg a={K} b={N} color={VIO} w={9} o={ease(f, l(4, 0.75), 10)} />
            <Lbl p={[mid(K, N)[0] - 80, mid(K, N)[1] - 10]} text="3√2" color={VIO} size={46} o={ease(f, l(4, 0.8), 10)} />
            <Seg a={K} b={E10} color={RED} w={10} o={ease(f, l(5, 0.1), 10)} />
            <Lbl p={[E10[0] + 50, E10[1] + 26]} text="x" color={RED} size={52} o={ease(f, l(5, 0.1), 10)} />
          </g>
        )}
      </Stage>
      {title > 0 && (
        <div style={{ position: 'absolute', left: 360, top: 330, width: 1200, textAlign: 'center', opacity: title, fontSize: 108, fontWeight: 900 }}>
          Crossing <span style={{ color: VIO }}>chords</span>
        </div>
      )}
      <PRow x={PX} y={130} tex="a\cdot b=c\cdot d" start={l(1, 0.6)} size={80} color={VIO} />
      <PRow x={PX} y={300} tex="9\sqrt2\cdot x=(3\sqrt2)^2" start={l(5, 0.5)} size={56} />
      <PRow x={PX} y={400} tex="9\sqrt2\cdot x=18" start={l(6, 0.1)} size={56} />
      <PRow x={PX} y={495} tex="x=\sqrt2" start={l(6, 0.25)} size={56} color={RED} />
      <PRow x={PX} y={590} tex="\text{diameter}=9\sqrt2+\sqrt2=10\sqrt2" start={l(6, 0.45)} size={52} />
      <PRow x={PX} y={690} tex="r=5\sqrt2,\quad r^2=50" start={l(6, 0.7)} size={58} color={C.green} />
    </>
  );
};

// sol2-vertical (figure 3)
const Vertical: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const U = 30;
  const FY = 560; // floor line
  const X0 = 640;
  const Pc: Pt = [X0, FY - (47 / 12) * U];
  const R = R1 * U;
  const Tt: Pt = [X0, FY - 12 * U];
  const Bt: Pt = [X0, Pc[1] + R];
  const Q: Pt = [X0, FY];
  const h = SQ50 * U;
  const circ = ease(f, l(0, 0.1), 24);
  const diam = ease(f, l(1, 0.15), 18);
  const lines = ease(f, 0, 14);
  return (
    <>
      <Stage>
        <Seg a={[300, Tt[1]]} b={[980, Tt[1]]} color={VIO} w={5} o={lines} />
        <Lbl p={[310, Tt[1] - 36]} text="ceiling" color={VIO} size={44} anchor="start" o={lines} />
        <Seg a={[300, FY]} b={[980, FY]} color={GREEN} w={5} o={lines} />
        <Lbl p={[310, FY + 36]} text="floor" color={GREEN} size={44} anchor="start" o={lines} />
        <Circ c={Pc} r={R} color={VIO} fill={VIO} fo={0.1} p={circ} w={6} />
        <Dot p={Pc} color={VIO} o={circ} />
        <Lbl p={[Pc[0] + 26, Pc[1] - 8]} text="P" color={VIO} anchor="start" o={circ} />
        <Seg a={Pc} b={[Pc[0] + R * Math.cos(-0.55), Pc[1] + R * Math.sin(-0.55)]} color={VIO} w={5} o={ease(f, l(0, 0.5), 10)} />
        <Lbl p={[Pc[0] + R * 0.55 * Math.cos(-0.55) - 8, Pc[1] + R * 0.55 * Math.sin(-0.55) - 30]} text="R" color={VIO} size={52} o={ease(f, l(0, 0.5), 10)} />
        <Seg a={Tt} b={Bt} color={C.ink} w={7} p={diam} />
        <Dot p={Tt} color={VIO} r={11} o={diam} />
        <Lbl p={[Tt[0] + 32, Tt[1] + 34]} text="T" color={VIO} anchor="start" o={diam} />
        {/* bracket 2R */}
        <Seg a={[X0 + R + 50, Tt[1]]} b={[X0 + R + 50, Bt[1]]} color={VIO} w={5} p={diam} />
        <Lbl p={[X0 + R + 56, (Tt[1] + Bt[1]) / 2]} text="2R" color={VIO} size={52} anchor="start" o={diam} />
        {/* floor crossing */}
        <Dot p={Q} color={GREEN} o={ease(f, l(2, 0.1), 8)} />
        <Lbl p={[Q[0] - 26, Q[1] + 34]} text="(5, 5)" color={GREEN} anchor="start" o={ease(f, l(2, 0.1), 8)} />
        <Seg a={[X0 - R - 40, Tt[1]]} b={[X0 - R - 40, Q[1]]} color={AMB} w={5} o={ease(f, l(2, 0.3), 10)} />
        <Lbl p={[X0 - R - 90, (Tt[1] + Q[1]) / 2]} text="12" color={AMB} size={52} o={ease(f, l(2, 0.3), 10)} />
        <Seg a={[X0 + 40, Q[1]]} b={[X0 + 40, Bt[1]]} color={RED} w={7} o={ease(f, l(2, 0.6), 10)} />
        <Lbl p={[X0 + 52, (Q[1] + Bt[1]) / 2 + 4]} text="2R−12" color={RED} size={48} anchor="start" o={ease(f, l(2, 0.6), 10)} />
        {/* floor chord */}
        <Seg a={[X0 - h, FY]} b={[X0 + h, FY]} color={GREEN} w={9} o={ease(f, l(3, 0.2), 12)} />
        <Lbl p={[X0 - h / 2, FY - 34]} text="√50" color={GREEN} size={46} o={ease(f, l(3, 0.3), 10)} />
        <Lbl p={[X0 + h / 2, FY - 34]} text="√50" color={GREEN} size={46} o={ease(f, l(3, 0.4), 10)} />
      </Stage>
      <PRow x={1090} y={110} tex="12\,(2R-12)=50" start={l(3, 0.55)} size={62} />
      <PRow x={1090} y={220} tex="2R-12=\dfrac{25}{6}" start={l(4, 0.15)} size={58} />
      <PRow x={1090} y={370} tex="2R=\dfrac{97}{6}" start={l(4, 0.4)} size={58} />
      <PRow x={1090} y={520} tex="R=\dfrac{97}{12}" start={l(4, 0.65)} size={66} color={C.green} />
      <Note x={1470} y={560} start={l(4, 0.78)} w={400} color={C.green} size={50}>Same answer!</Note>
      <Chip x={1090} y={740} start={l(5, 0.45)} color={VIO}>symmetry → diameter → chords</Chip>
    </>
  );
};

// traps
const TRAP_ROWS: { r2: number; tex: string; first: number; color: string }[] = [
  { r2: 50, tex: 'r^2=50\\ \\Rightarrow\\ R=\\dfrac{97}{12}', first: 0, color: C.green },
  { r2: 54, tex: 'r^2=54\\ \\Rightarrow\\ R=\\dfrac{33}{4}', first: 5, color: RED },
  { r2: 60, tex: 'r^2=60\\ \\Rightarrow\\ R=\\dfrac{17}{2}', first: 3, color: RED },
  { r2: 72, tex: 'r^2=72\\ \\Rightarrow\\ R=9', first: 1, color: RED },
  { r2: 90, tex: 'r^2=90\\ \\Rightarrow\\ R=\\dfrac{39}{4}', first: 6, color: RED },
];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const T = T2;
  const A = T(0, 0), B = T(12, 0), Cc = T(12, 12), D = T(0, 12), M = T(12, 6), N = T(6, 12);
  const sq = `${[A, B, Cc, D].map((p) => p.join(',')).join(' ')}`;
  const W = T(6, 6);
  const figO = ease(f, l(1, 0), 10);
  const tri = ease(f, l(3, 0.5), 12);
  const triFill = f >= l(5, 0) && f < l(6, 0);
  const amnHi = f >= l(6, 0);
  return (
    <>
      <Stage>
        <g opacity={figO}>
          <polygon points={sq} fill={C.card} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          {f >= l(3, 0.5) && (
            <polygon points={[A, M, N].map((p) => p.join(',')).join(' ')} fill={triFill ? VIO : 'none'} fillOpacity={0.25} stroke={VIO} strokeWidth={6} strokeLinejoin="round" opacity={tri} />
          )}
          <Dot p={A} color={C.ink} r={9} />
          <Dot p={M} color={RED} r={9} />
          <Dot p={N} color={RED} r={9} />
          <Lbl p={[A[0], A[1] + 44]} text="A" size={46} />
          <Lbl p={[M[0] + 18, M[1]]} text="M" size={46} anchor="start" color={RED} />
          <Lbl p={[N[0], N[1] - 40]} text="N" size={46} color={RED} />
          {/* D: the face middle */}
          {f < l(3, 0) && (
            <>
              <Dot p={W} color={RED} r={13} o={ease(f, l(1, 0.5), 8)} />
              <Lbl p={[W[0] + 8, W[1] - 44]} text="(6, 6)" color={RED} size={46} o={ease(f, l(1, 0.5), 8)} />
              <Seg a={W} b={A} color={RED} w={7} o={ease(f, l(2, 0.1), 10)} />
              <Seg a={W} b={M} color={RED} w={7} o={ease(f, l(2, 0.35), 10)} />
              <Lbl p={[mid(W, A)[0] + 10, mid(W, A)[1] + 44]} text="√72" color={RED} size={46} o={ease(f, l(2, 0.15), 10)} />
              <Lbl p={[mid(W, M)[0] + 4, mid(W, M)[1] + 44]} text="6" color={RED} size={46} o={ease(f, l(2, 0.4), 10)} />
            </>
          )}
          {/* C: AMN sides */}
          {f >= l(4, 0) && f < l(5, 0) && (
            <>
              <Lbl p={[mid(A, M)[0] + 8, mid(A, M)[1] + 46]} text="√180" color={RED} size={48} o={ease(f, l(4, 0.1), 10)} />
              <Lbl p={[mid(A, N)[0] - 70, mid(A, N)[1] - 10]} text="√180" color={RED} size={48} o={ease(f, l(4, 0.1), 10)} />
              <Lbl p={[mid(M, N)[0] + 56, mid(M, N)[1] - 36]} text="√72" color={RED} size={48} o={ease(f, l(4, 0.55), 10)} />
            </>
          )}
          {/* B: corner triangles of the area */}
          {f >= l(5, 0) && f < l(6, 0) && (
            <>
              <Lbl p={mid(mid(A, B), M)} text="36" color={BLUE} size={40} o={ease(f, l(5, 0.4), 8)} />
              <Lbl p={mid(mid(A, D), N)} text="36" color={BLUE} size={40} o={ease(f, l(5, 0.5), 8)} />
              <Lbl p={[(Cc[0] * 2 + M[0] + N[0]) / 4 - 10, (Cc[1] * 2 + M[1] + N[1]) / 4 + 6]} text="18" color={BLUE} size={40} o={ease(f, l(5, 0.6), 8)} />
            </>
          )}
          {amnHi && <Seg a={A} b={M} color={VIO} w={10} />}
        </g>
      </Stage>
      <PRow x={1020} y={90} tex="R^2=r^2+(12-R)^2\;\Rightarrow\;24R=r^2+144" start={l(0, 0.1)} size={50} />
      <PRow x={1020} y={185} tex="R=\dfrac{r^2+144}{24}" start={l(0, 0.5)} size={54} />
      <div style={{ position: 'absolute', left: 1080, top: 130, ...fadeUp(f, l(0, 0.4)), display: 'none' }} />
      {/* table of r^2 -> R */}
      {TRAP_ROWS.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 1020, top: 290 + i * 118, whiteSpace: 'nowrap', ...fadeUp(f, l(r.first, 0.1)), background: r.first === 0 ? 'rgba(33,196,93,0.12)' : 'transparent', borderRadius: 16, padding: '0 14px' }}>
          <Tex tex={r.tex} size={50} color={r.color} />
          {r.first === 0 && <span style={{ marginLeft: 18, fontSize: 48, color: C.green, fontWeight: 900 }}>✓</span>}
          {r.first !== 0 && <span style={{ marginLeft: 18, fontSize: 48, color: RED, fontWeight: 900 }}>✗</span>}
        </div>
      ))}
      {/* left top texts */}
      {f < l(1, 0) && <Note x={120} y={290} start={l(0, 0.15)} w={780} size={52}>Only <Tex tex="r^2" size={56} color={AMB} /> changes between the choices.</Note>}
      <Note x={60} y={150} start={l(1, 0.1)} w={950} size={46} color={RED}>
        <span style={{ opacity: f >= l(1, 0) && f < l(3, 0) ? 1 : 0 }}>{f >= l(1, 0) && f < l(3, 0) ? <>D: center at the face middle?</> : null}</span>
      </Note>
      {f >= l(3, 0) && f < l(5, 0) && <Note x={60} y={125} start={l(3, 0.1)} w={950} size={48}><Tex tex="r^2=\dfrac{\text{side}^2}{3}=\dfrac{180}{3}=60" size={48} color={RED} /></Note>}
      {f >= l(5, 0) && f < l(6, 0) && (
        <>
          <Note x={60} y={150} start={l(5, 0.1)} w={950} size={46}><Tex tex="\text{area}=144-36-36-18=54" size={46} color={BLUE} /></Note>
          <Note x={680} y={420} start={l(5, 0.7)} w={330} size={40} color={RED}>area ≠ radius²</Note>
        </>
      )}
      {f >= l(6, 0) && (
        <>
          <Note x={60} y={160} start={l(6, 0.1)} w={400} size={40} color={RED}>what you'd get if…</Note>
          <Note x={470} y={125} start={l(6, 0.2)} w={600} size={46}><Tex tex="\dfrac{AM^2}{2}=\dfrac{180}{2}=90" size={46} color={RED} /></Note>
        </>
      )}
      {f >= l(2, 0.5) && f < l(3, 0) && <Note x={700} y={480} start={l(2, 0.55)} w={330} size={46} color={RED}>√72 ≠ 6 ✗</Note>}
      {f >= l(4, 0.7) && f < l(5, 0) && <Note x={680} y={560} start={l(4, 0.75)} w={340} size={48} color={RED}>not equilateral</Note>}
    </>
  );
};

// variant card
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = VSM;
  const u = unit3(P);
  const A = P(0, 0, 0), Cc = P(16, 16, 0), M = P(16, 8, 0);
  return (
    <>
      <Stage>
        <Cube P={P} E={16} />
        <Sphere3 c={P(4, 12, 3)} r={13 * u} o={ease(f, l(0, 0.55), 18)} />
        <Dot p={A} color={RED} r={12} />
        <Dot p={Cc} color={RED} r={12} />
        <Dot p={M} color={RED} r={12} />
        <Lbl p={[A[0] - 34, A[1] + 26]} text="A" />
        <Lbl p={[M[0] + 36, M[1] + 22]} text="M" />
        <Lbl p={[Cc[0] + 36, Cc[1] + 2]} text="C" />
        <Lbl p={[mid(A, P(16, 0, 0))[0], mid(A, P(16, 0, 0))[1] + 40]} text="16" color={AMB} />
      </Stage>
      <Pill x={P3X} y={120} color={VIO} style={{ ...fadeUp(f, 0) }}>Your turn</Pill>
      <Note x={P3X} y={230} start={l(0, 0.1)}>Cube edge <span style={{ color: AMB }}>16</span>.</Note>
      <Note x={P3X} y={310} start={l(0, 0.4)}>Sphere through A, C, M,</Note>
      <Note x={P3X} y={390} start={l(0, 0.55)}>M = midpoint of BC.</Note>
      <Note x={P3X} y={490} start={l(0, 0.75)} size={52}>It touches the top face's plane.</Note>
    </>
  );
};

// variant solution
const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const T = T3;
  const A = T(0, 0), B = T(16, 0), Cc = T(16, 16), D = T(0, 16), M = T(16, 8), H1 = T(0, 12), H2 = T(16, 12), O = T(4, 12);
  const sq = `${[A, B, Cc, D].map((p) => p.join(',')).join(' ')}`;
  const bis = ease(f, l(2, 0.1), 14);
  const pO = ease(f, l(2, 0.5), 6);
  return (
    <>
      <Stage>
        <polygon points={sq} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Circ c={O} r={Math.sqrt(160) * 24} color={GREEN} fill={GREEN} fo={0.08} w={5} p={ease(f, l(3, 0.35), 40)} />
        <Seg a={A} b={Cc} color={C.muted} w={4} dash="12 9" o={bis} />
        <Seg a={T(16, 0)} b={T(0, 16)} color={C.muted} w={4} dash="12 9" o={bis} />
        <Seg a={H1} b={H2} color={AMB} w={6} dash="14 9" p={ease(f, l(1, 0.1), 16)} />
        <Seg a={O} b={A} color={GREEN} w={7} o={ease(f, l(3, 0.1), 10)} />
        <Seg a={O} b={Cc} color={GREEN} w={7} o={ease(f, l(3, 0.15), 10)} />
        <Seg a={O} b={M} color={GREEN} w={7} o={ease(f, l(3, 0.2), 10)} />
        <Dot p={A} color={C.ink} />
        <Dot p={Cc} color={RED} />
        <Dot p={M} color={RED} />
        <Dot p={H2} color={AMB} r={8} o={ease(f, l(1, 0.15), 8)} />
        <Dot p={O} color={AMB} r={13} o={pO} />
        <Lbl p={[A[0], A[1] + 44]} text="A (0, 0)" size={48} />
        <Lbl p={[Cc[0] + 10, Cc[1] - 40]} text="C (16, 16)" size={48} color={RED} o={ease(f, l(0, 0.2), 8)} />
        <Lbl p={[M[0] + 18, M[1] + 36]} text="M (16, 8)" size={48} anchor="start" color={RED} o={ease(f, l(0, 0.6), 8)} />
        <Lbl p={[T3(11.5, 12)[0], T3(11.5, 12)[1] - 36]} text="y = 12" size={48} color={AMB} o={ease(f, l(1, 0.3), 8)} />
        <Lbl p={[O[0] - 10, O[1] - 44]} text="(4, 12)" size={48} color={AMB} o={pO} />
      </Stage>
      <PRow x={960} y={140} tex="r^2=4^2+12^2=16+144=160" start={l(3, 0.3)} size={56} />
      <PRow x={960} y={270} tex="16\,(2R-16)=160" start={l(4, 0.25)} size={58} />
      <PRow x={960} y={380} tex="2R-16=10" start={l(4, 0.5)} size={58} />
      <PRow x={960} y={490} tex="R=13" start={l(4, 0.9)} size={70} color={C.green} />
      <Answer x={1500} y={640} value="13" start={l(4, 0.98)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, background: C.card, borderRadius: 32, padding: '40px 56px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, l(0, 0.05)) }}>
        <div style={{ fontSize: 58, fontWeight: 900, color: GREEN, marginBottom: 20 }}>Remember</div>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, l(0, 0.2)) }}>
          <span style={{ color: GREEN }}>1.</span> Floor circle first
        </div>
        <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, l(0, 0.5)) }}>
          <span style={{ color: VIO }}>2.</span> One right triangle (or chords)
        </div>
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('main'),
  'sol1-slice': Slice,
  'sol1-floor': Floor,
  'sol1-3d': ThreeD,
  'sol2-floor': Chords,
  'sol2-vertical': Vertical,
  traps: Traps,
  variant: VariantQ,
  try2: makePause('variant'),
  'variant-sol': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, the sphere, three floor points, and a "?" at the face middle. No answer.
export const Thumb: React.FC = () => {
  const P = BIG;
  const u = unit3(P);
  const A = P(0, 0, 0), M = pt(P, M3(P)), N = P(6, 12, 0), W = P(6, 6, 0);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Where's", 'the', <span key="x" style={{ color: VIO }}>Center?</span>]}>
      <svg viewBox="640 60 860 820" style={{ width: '100%', height: '100%' }}>
        <Cube P={P} floor={0.6} />
        <Sphere3 c={pt(P, P_)} r={R1 * u} />
        <Dot p={A} color={RED} r={20} />
        <Dot p={M} color={RED} r={20} />
        <Dot p={N} color={RED} r={20} />
        <Lbl p={[A[0] - 44, A[1] + 34]} text="A" size={68} />
        <Lbl p={[M[0] + 46, M[1] + 28]} text="M" size={68} />
        <Lbl p={[N[0] + 24, N[1] - 44]} text="N" size={68} />
        <Lbl p={[W[0] + 6, W[1] - 4]} text="?" color={RED} size={150} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
