import { Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-25-center-one-third-up';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; I: Pt; r: number };
const BIG: Geo = { B: [0, 0], C: [14, 0], A: [5, 12], D: [6.5, 0], I: [6, 4], r: 4 };
const VAR: Geo = { B: [0, 0], C: [9, 0], A: [0, 12], D: [4, 0], I: [3, 3], r: 3 };
const HP: Pt = [5, 0]; // foot of the height
const TP: Pt = [6, 0]; // incircle touch point on BC
const FP: Pt = [30 / 13, 72 / 13]; // touch point on AB
const EP: Pt = [9.2, 6.4]; // touch point on CA
const P1: Pt = [0.9615384615, 2.3076923077]; // foot of D's perpendicular on AB
const P2: Pt = [11.3, 3.6]; // foot of D's perpendicular on CA

type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];
const MV = view(200, 780, 55);
const MW = view(260, 780, 55);

const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const BLUE = C.blue;
const TINT = ['rgba(123,97,255,0.26)', 'rgba(12,194,129,0.30)', 'rgba(245,159,10,0.30)']; // IAB, IBC, ICA
const PX = 1060; // left edge of the right-hand panel

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mix = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => mix(p, q, 0.5);
const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');
const add = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Glow: React.FC<{ a: Pt; b: Pt; color: string; o: number; w?: number }> = ({ a, b, color, o, w = 26 }) =>
  o <= 0 ? null : (
    <>
      <Seg a={a} b={b} color={color} w={w} o={0.3 * o} />
      <Seg a={a} b={b} color={color} w={9} o={o} />
    </>
  );

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

/** Point `d` px off the side pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number, t = 0.5): Pt => {
  const mx = p[0] + (q[0] - p[0]) * t;
  const my = p[1] + (q[1] - p[1]) * t;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** Short perpendicular tick marks across the middle of pq (equal-length marks). */
const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number; t?: number }> = ({ p, q, n, color, o, t = 0.5 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const c0 = mix(p, q, t);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = c0[0] + ux * c;
        const cy = c0[1] + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at P between directions to Q and R (pixels). */
const Arc: React.FC<{ p: Pt; q: Pt; r: Pt; rad: number; color: string; o: number }> = ({ p, q, r, rad, color, o }) => {
  if (o <= 0) return null;
  const u = [q[0] - p[0], q[1] - p[1]];
  const v = [r[0] - p[0], r[1] - p[1]];
  const lu = Math.hypot(u[0], u[1]);
  const lv = Math.hypot(v[0], v[1]);
  const a: Pt = [p[0] + (u[0] / lu) * rad, p[1] + (u[1] / lu) * rad];
  const b: Pt = [p[0] + (v[0] / lv) * rad, p[1] + (v[1] / lv) * rad];
  const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
  return <path d={`M ${a[0]} ${a[1]} A ${rad} ${rad} 0 0 ${sweep} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

type FigProps = {
  g: Geo;
  m: Map;
  tri?: number;
  circ?: number;
  ad?: number; // plain thin AD line
  ai?: number; // purple top piece
  id?: number; // green bottom piece
  idW?: number;
  idot?: number;
  dletter?: number;
  iletter?: number;
  letters?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
  dx?: number; // D letter shift
  aUp?: boolean; // A letter above the apex (small views)
};

/** Triangle, incircle, bisector AD (plain or in two coloured pieces), I and D. Overlays go in `children`. */
const Fig: React.FC<FigProps> = ({ g, m, tri = 1, circ = 1, ad = 0, ai = 0, id = 0, idW = 12, idot = 1, dletter = 1, iletter = 1, letters = 1, under, children, dx = 12, aUp = false }) => {
  const k = kOf(m);
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(m) as Pt[];
  const perim = Math.hypot(A[0] - B[0], A[1] - B[1]) + Math.hypot(B[0] - Cc[0], B[1] - Cc[1]) + Math.hypot(Cc[0] - A[0], Cc[1] - A[1]);
  return (
    <>
      <polygon points={poly([A, B, Cc])} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - tri)} opacity={tri > 0 ? 1 : 0} />
      {under}
      {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * k} fill={AMB} fillOpacity={0.06 * circ} stroke={AMB} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
      <Seg a={A} b={D} color={C.ink} w={5} o={ad} />
      <Seg a={A} b={I} color={VIO} w={12} o={ai} />
      <Seg a={I} b={D} color={GREEN} w={idW} o={id} />
      {children}
      <Dot p={I} color={C.ink} o={idot} />
      <Dot p={D} color={C.ink} r={9} o={dletter > 0 ? 1 : 0} />
      <Lbl p={aUp ? [A[0], A[1] - 44] : [A[0] + 56, A[1] + 20]} text="A" o={letters} />
      <Lbl p={[B[0] - 42, B[1] + 10]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 42, Cc[1] + 10]} text="C" o={letters} />
      <Lbl p={[D[0] + dx, D[1] + 48]} text="D" o={dletter * letters} />
      <Lbl p={[I[0] + 34, I[1] - 8]} text="I" o={iletter * letters} />
    </>
  );
};

/** Side-length labels on the triangle. */
const Sides: React.FC<{ g: Geo; m: Map; o: [number, number, number]; text?: [string, string, string]; color?: string; bcAt?: number }> = ({ g, m, o, text = ['13', '14', '15'], color = BLUE, bcAt = 0.8 }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  return (
    <>
      <Lbl p={away(A, B, I, 46, 0.5)} text={text[0]} color={color} o={o[0]} />
      <Lbl p={away(B, Cc, I, 46, bcAt)} text={text[1]} color={color} o={o[1]} />
      <Lbl p={away(Cc, A, I, 46, 0.5)} text={text[2]} color={color} o={o[2]} />
    </>
  );
};

/** The three pieces I-A-B, I-B-C, I-C-A as light fills. */
const Fills: React.FC<{ g: Geo; m: Map; o: [number, number, number] }> = ({ g, m, o }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  return (
    <>
      <polygon points={poly([I, A, B])} fill={TINT[0]} opacity={o[0]} />
      <polygon points={poly([I, B, Cc])} fill={TINT[1]} opacity={o[1]} />
      <polygon points={poly([I, Cc, A])} fill={TINT[2]} opacity={o[2]} />
    </>
  );
};

/** Three radii to the touch points, right-angle marks and labels. */
const Radii: React.FC<{ g: Geo; m: Map; o: number; label?: string; lo?: number; tl?: number }> = ({ g, m, o, label = 'r', lo = 1, tl = 1 }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  const [T, F, E] = [TP, FP, EP].map(m) as Pt[];
  void B;
  return (
    <>
      <Seg a={I} b={T} color={C.ink} w={6} o={o} />
      <Seg a={I} b={F} color={C.ink} w={6} o={o} />
      <Seg a={I} b={E} color={C.ink} w={6} o={o} />
      <RightMark at={T} toward={I} along={Cc} o={o} s={18} />
      <RightMark at={F} toward={I} along={A} o={o} s={18} />
      <RightMark at={E} toward={I} along={Cc} o={o} s={18} />
      <Lbl p={add(mid(I, T), 32, 6)} text={label} color={C.ink} o={o * lo * tl} />
      <Lbl p={add(mid(I, F), -4, -32)} text={label} color={C.ink} o={o * lo} />
      <Lbl p={add(mid(I, E), 6, -32)} text={label} color={C.ink} o={o * lo} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x = PX, y, w = 800, start, out, color = C.muted, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * o }}>
      {children}
    </Text>
  );
};

const Boxed: React.FC<{ x?: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x = PX - 30, y, w, h, start, color = C.green, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const CH = ['\\dfrac{\\sqrt{65}}{3}', '\\dfrac{\\sqrt{65}}{2}', '\\sqrt{65}', '\\dfrac{3\\sqrt{65}}{2}', '2\\sqrt{65}'];
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number }> = ({ x, y, w, start, size = 50 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: C.card, borderRadius: 18, padding: '4px 14px', fontSize: size + 2, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40, marginRight: 10 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

/** Zoomed, true-scale view of triangle I-T-D (x 5..7.5, y -0.7..4.5) in a card at the right. */
const IX = 1560;
const IY = 140;
const IK = 130;
const mz: Map = (p) => [IX + (p[0] - 5) * IK, IY + (4.5 - p[1]) * IK];
const Inset: React.FC<{ o: number; legR: string; legT: string; rc?: string; tc?: string }> = ({ o, legR, legT, rc = C.ink, tc = C.ink }) => {
  if (o <= 0) return null;
  const I = mz(BIG.I);
  const T = mz(TP);
  const D = mz(BIG.D);
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="insetclip">
          <rect x={IX} y={IY} width={325} height={676} rx={24} />
        </clipPath>
      </defs>
      <rect x={IX} y={IY} width={325} height={676} rx={24} fill={C.card} stroke={VIO} strokeWidth={6} />
      <g clipPath="url(#insetclip)">
        <circle cx={I[0]} cy={I[1]} r={4 * IK} fill={AMB} fillOpacity={0.06} stroke={AMB} strokeWidth={5} />
        <line x1={IX} y1={T[1]} x2={IX + 325} y2={T[1]} stroke={C.ink} strokeWidth={7} />
        <polygon points={poly([I, T, D])} fill={TINT[1]} />
        <Seg a={I} b={D} color={C.ink} w={5} />
        <Seg a={I} b={T} color={GREEN} w={9} />
        <Seg a={T} b={D} color={VIO} w={9} />
      </g>
      <RightMark at={T} toward={I} along={D} o={1} s={22} />
      <Dot p={I} color={C.ink} />
      <Dot p={T} color={C.ink} r={9} />
      <Dot p={D} color={C.ink} r={9} />
      <Lbl p={add(I, 38, -2)} text="I" />
      <Lbl p={add(T, -44, 28)} text="T" />
      <Lbl p={add(D, 42, 28)} text="D" />
      <Lbl p={add(mid(I, T), -38, 0)} text={legR} color={rc} />
      <Lbl p={add(mid(T, D), 0, 64)} text={legT} color={tc} />
    </g>
  );
};

const ZoomFrame: React.FC<{ m: Map; o: number }> = ({ m, o }) => {
  const a = m([5, 4.5]);
  const b = m([7.5, -0.7]);
  return o <= 0 ? null : <rect x={a[0]} y={a[1]} width={b[0] - a[0]} height={b[1] - a[1]} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="10 8" rx={10} opacity={o} />;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const col = ease(f, at(scene, 0, 0.55), 12);
  const pI = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.8));
  const glow = ease(f, at(scene, 1, 0.1), 10);
  const [A, I] = [g.A, g.I].map(MV) as Pt[];
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} ad={1 - col} ai={col} id={col}>
          <Ring p={I} color={AMB} o={pI} />
          <Glow a={A} b={I} color={VIO} o={glow * 0.9} />
          <Lbl p={add(mid(A, I), 68, 0)} text="× ?" color={VIO} size={60} o={glow} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PX + 40, top: 250, display: 'flex', flexDirection: 'column', gap: 34, fontSize: 60, fontWeight: 800, ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ width: 90, height: 18, borderRadius: 9, background: VIO, display: 'inline-block' }} /> top piece
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span style={{ width: 90, height: 18, borderRadius: 9, background: GREEN, display: 'inline-block' }} /> bottom piece
        </div>
      </div>
      <div style={{ position: 'absolute', left: PX + 40, top: 540, fontSize: 72, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        <span style={{ color: VIO }}>top</span> = <span style={{ color: GREEN }}>bottom</span> × <span style={{ color: C.red }}>?</span>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const o = [ease(f, at(scene, 1, 0.45), 10), ease(f, at(scene, 1, 0.65), 10), ease(f, at(scene, 1, 0.85), 10)] as [number, number, number];
  const [I, D] = [g.I, g.D].map(MV) as Pt[];
  const p2 = pulse(f, at(scene, 2, 0.5), at(scene, 2, 0.85));
  const idq = ease(f, at(scene, 2, 0.6), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 90, width: 810, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        In triangle ABC, <Mark on={at(scene, 1, 0.4)}>AB = 13, BC = 14, CA = 15</Mark>. The <Mark on={at(scene, 2, 0.2)}>bisector of angle A</Mark> meets BC at D, and I is the incenter. <Mark on={at(scene, 2, 0.6)}>What is ID?</Mark>
      </div>
      <Chips x={PX} y={530} w={810} start={(i) => (i < 3 ? at(scene, 3, 0.15 + i * 0.3) : at(scene, 4, 0.1 + (i - 3) * 0.4))} />
      <Stage>
        <Fig g={g} m={MV} ai={1} id={1}>
          <Ring p={I} color={AMB} o={p2} />
          <Ring p={D} color={AMB} o={p2} />
          <Lbl p={add(mid(I, D), 105, 4)} text="ID = ?" color={GREEN} size={52} o={idq} />
        </Fig>
        <Sides g={g} m={MV} o={o} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(MV) as Pt[];
  const arcs = ease(f, at(scene, 0, 0.35), 12);
  const circ = ease(f, at(scene, 1, 0.05), 24);
  const dots = ease(f, at(scene, 1, 0.45), 8);
  const pI = pulse(f, at(scene, 1, 0.7), at(scene, 1, 0.95));
  const two = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} circ={circ} ai={1 - 0.75 * two} id={1} idW={12 + 10 * two} iletter={1}>
          <Arc p={A} q={B} r={D} rad={95} color={AMB} o={arcs} />
          <Arc p={A} q={D} r={Cc} rad={95} color={AMB} o={arcs} />
          {[TP, FP, EP].map((p, i) => (
            <Dot key={i} p={MV(p)} color={AMB} o={dots} r={12} />
          ))}
          <Ring p={I} color={AMB} o={pI} />
        </Fig>
        <Sides g={g} m={MV} o={[1, 1, 1]} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 200, width: 800, display: 'flex', flexDirection: 'column', gap: 44, fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
        <div style={fadeUp(f, at(scene, 0, 0.1))}>
          The bisector cuts angle A into <Mark on={at(scene, 0, 0.5)}>two equal parts</Mark>
        </div>
        <div style={fadeUp(f, at(scene, 1, 0.1))}>
          The incenter I is the <Mark on={at(scene, 1, 0.5)}>circle's center</Mark>, on that bisector
        </div>
        <div style={fadeUp(f, at(scene, 2, 0.1))}>
          Goal: <Mark on={at(scene, 2, 0.4)}>bottom piece ID = ?</Mark>
        </div>
      </div>
      <Stage><g opacity={0}><circle cx={B[0]} cy={B[1]} r={1} /></g></Stage>
    </>
  );
};

const makePause = (prompt: string, g: Geo, m: Map, lab: [string, string, string], chips: boolean, bcAt = 0.8): SceneComponent => ({ scene }) => {
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ai={1} id={1}>
          <Lbl p={add(mid(m(g.I), m(g.D)), 105, 4)} text="ID = ?" color={GREEN} size={52} />
        </Fig>
        <Sides g={g} m={m} o={[1, 1, 1]} text={lab} bcAt={bcAt} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1450} y={370} tick={TICK} />
      {chips && <Chips x={PX} y={560} w={810} start={() => 4} size={48} />}
    </>
  );
};

// --- Solution 1 ---
const SolShare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(MV) as Pt[];
  const fill = ease(f, at(scene, 0, 0.45), 14);
  const rad = ease(f, at(scene, 1, 0.3), 14);
  const gl = (i: number) => pulse(f, at(scene, 2, 0.08 + i * 0.3), at(scene, 2, 0.3 + i * 0.3));
  const bar = ease(f, at(scene, 2, 0.05), 10);
  const sum = at(scene, 3, 0.1);
  const bic = pulse(f, at(scene, 3, 0.45), at(scene, 3, 0.95));
  const bcg = pulse(f, at(scene, 4, 0.08), at(scene, 4, 0.3)) + pulse(f, at(scene, 4, 0.35), at(scene, 4, 0.6));
  const dl = ease(f, at(scene, 4, 0.55), 12);
  const walk = ease(f, at(scene, 5, 0.2), 30);
  const adO = ease(f, at(scene, 5, 0.05), 10);
  const p6 = ease(f, at(scene, 6, 0.2), 12);
  const two = ease(f, at(scene, 6, 0.75), 8);
  const dashOut = 1 - ease(f, at(scene, 6, 0.5), 10);
  const yI = I[1];
  const yA = A[1];
  const y23 = MV([0, 8])[1];
  const dot: Pt = mix(D, I, walk);
  const Pm = MV([5.5, 8]);
  const cells = [
    { n: 13, c: VIO, k: 0 },
    { n: 14, c: GREEN, k: 1 },
    { n: 15, c: AMB, k: 2 },
  ];
  let xs = PX;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} circ={rad} idot={1} dletter={adO} ad={adO * (1 - p6)} ai={p6} id={p6} under={<Fills g={g} m={MV} o={[fill, fill, fill]} />}>
          <polygon points={poly([I, B, Cc])} fill={GREEN} fillOpacity={0.35 * bic} stroke={GREEN} strokeWidth={8} strokeOpacity={bic} strokeLinejoin="round" />
          <Radii g={g} m={MV} o={rad * (1 - adO)} />
          <Glow a={A} b={B} color={VIO} o={gl(0)} />
          <Glow a={B} b={Cc} color={GREEN} o={gl(1)} />
          <Glow a={Cc} b={A} color={AMB} o={gl(2)} />
          <Glow a={B} b={Cc} color={GREEN} o={Math.min(1, bcg)} />
          <Seg a={[90, yI]} b={[990, yI]} color={C.ink} w={4} dash="14 10" o={dl * dashOut} />
          <Seg a={[90, yA]} b={[990, yA]} color={C.ink} w={4} dash="14 10" o={dl * dashOut} />
          <Seg a={[90, y23]} b={[990, y23]} color={C.ink} w={4} dash="14 10" o={ease(f, at(scene, 5, 0.5), 10) * dashOut} />
          <Dot p={dot} color={GREEN} r={15} o={walk > 0 && walk < 1 ? 1 : 0} />
          <Dot p={Pm} color={VIO} o={ease(f, at(scene, 5, 0.55), 8) * dashOut} />
          <Ticks p={D} q={I} n={1} color={GREEN} o={p6} t={0.5} />
          <Ticks p={I} q={Pm} n={1} color={VIO} o={p6} t={0.5} />
          <Ticks p={Pm} q={A} n={1} color={VIO} o={p6} t={0.5} />
          <Lbl p={add(mid(A, I), 68, 0)} text={two > 0.5 ? '× 2' : '× ?'} color={VIO} size={60} o={p6} />
        </Fig>
      </Stage>
      {/* bar of equal cells */}
      <div style={{ position: 'absolute', left: PX, top: 120, display: 'flex', opacity: bar * (1 - ease(f, at(scene, 4, 0), 10)) }}>
        {cells.map((c) => {
          const w = c.n * 19.5 * ease(f, at(scene, 2, 0.08 + c.k * 0.3), 14);
          return (
            <div key={c.n} style={{ width: w, height: 80, overflow: 'hidden', background: `repeating-linear-gradient(90deg, ${c.c} 0 17.5px, #fff 17.5px 19.5px)`, position: 'relative' }}>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: '#fff', textShadow: '0 2px 6px rgba(0,0,0,0.35)', whiteSpace: 'nowrap' }}>{c.n}</div>
            </div>
          );
        })}
      </div>
      <Note y={215} start={at(scene, 2, 0.1)} out={at(scene, 4, 0)} size={48}>
        shares of AREA: one cell each
      </Note>
      <Eq y={290} start={sum} tex={'13 + 14 + 15 = 42'} out={at(scene, 4, 0)} />
      <Eq y={380} start={at(scene, 3, 0.5)} tex={'\\text{bottom piece: }\\dfrac{14}{42}=\\dfrac13'} out={at(scene, 5, 0)} />
      <Eq y={530} start={at(scene, 4, 0.5)} tex={'\\text{height of } I = \\dfrac13 \\cdot \\text{height of } A'} size={50} out={at(scene, 5, 0)} />
      <Eq y={420} start={at(scene, 5, 0.6)} out={at(scene, 6, 0)} tex={'\\dfrac13\\ \\text{up} = \\dfrac13\\ \\text{of the way}'} size={50} />
      <Eq y={420} start={at(scene, 6, 0.1)} tex={'ID = \\dfrac13\\, AD'} size={62} />
      <Boxed y={400} w={460} h={205} start={at(scene, 6, 0.4)} />
    </>
  );
};

const SolFoot: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc] = [g.A, g.B, g.C].map(MV) as Pt[];
  const Hh = MV(HP);
  const hl = ease(f, at(scene, 0, 0.35), 18);
  const hp: Pt = [A[0], A[1] + (Hh[1] - A[1]) * hl];
  const done = hl >= 1 ? 1 : 0;
  const l1 = ease(f, at(scene, 1, 0.1), 12);
  const l1b = ease(f, at(scene, 1, 0.55), 12);
  const l2 = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.9));
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} circ={0} idot={0} ad={1} iletter={0} dx={22}>
          <polygon points={poly([A, B, Hh])} fill={TINT[1]} opacity={l1} />
          <polygon points={poly([A, Hh, Cc])} fill={TINT[2]} opacity={l1b} />
          <Seg a={A} b={hp} color={C.ink} w={6} dash="12 9" />
          <RightMark at={Hh} toward={A} along={Cc} o={done} />
          <Dot p={Hh} color={C.ink} r={9} o={done} />
          <Lbl p={[Hh[0] - 20, Hh[1] + 48]} text="H" o={done} />
          <Glow a={B} b={Cc} color={GREEN} o={l2} />
          <Lbl p={add(mid(A, MV(BIG.D)), 52, -6)} text="?" color={VIO} size={60} />
          <Lbl p={[Hh[0] - 40, (A[1] + Hh[1]) / 2]} text="12" color={GREEN} o={l1} />
          <Lbl p={[(B[0] + Hh[0]) / 2, B[1] + 48]} text="5" color={GREEN} o={l1} />
          <Lbl p={[(Hh[0] + Cc[0]) / 2 + 20, Hh[1] + 48]} text="9" color={AMB} o={l1b} />
        </Fig>
        <Lbl p={away(A, B, MV(g.I), 46)} text="13" color={GREEN} o={l1} />
        <Lbl p={away(Cc, A, MV(g.I), 46)} text="15" color={AMB} o={l1b} />
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.2)} tex={'5,\\ 12,\\ 13'} color={GREEN} />
      <Eq y={250} start={at(scene, 1, 0.6)} tex={'9,\\ 12,\\ 15'} color={AMB} />
      <Eq y={400} start={at(scene, 2, 0.15)} tex={'5 + 9 = 14'} />
      <Eq y={500} start={at(scene, 2, 0.6)} tex={'AH = 12'} color={GREEN} />
    </>
  );
};

const SolD: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(MV) as Pt[];
  const Hh = MV(HP);
  const [q1, q2] = [P1, P2].map(MV) as Pt[];
  const per = ease(f, at(scene, 0, 0.3), 14) * (1 - ease(f, at(scene, 2, 0.05), 12));
  const sh = ease(f, at(scene, 1, 0.1), 12);
  const hg = ease(f, at(scene, 2, 0.05), 10);
  const slide = ease(f, at(scene, 2, 0.4), 22);
  const lbl13: Pt = mix(MV([3.83, 4]), add(MV([3.25, 0]), 0, 52), slide);
  const lbl15: Pt = mix(MV([8.5, 4]), add(MV([10.25, 0]), 0, 52), slide);
  const six = ease(f, at(scene, 4, 0.55), 10);
  void I; void Cc;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} circ={0} idot={0} ad={1} iletter={0} dx={22}>
          <polygon points={poly([A, B, D])} fill={TINT[0]} opacity={sh} />
          <polygon points={poly([A, D, Cc])} fill={TINT[2]} opacity={sh} />
          <Seg a={A} b={Hh} color={C.ink} w={3 + 5 * hg} dash="12 9" o={0.45 + 0.55 * hg} />
          <Dot p={Hh} color={C.ink} r={9} />
          <Lbl p={[Hh[0] - 22, Hh[1] + 48]} text="H" />
          <Seg a={D} b={q1} color={C.ink} w={6} o={per} />
          <Seg a={D} b={q2} color={C.ink} w={6} o={per} />
          <RightMark at={q1} toward={D} along={A} o={per} s={18} />
          <RightMark at={q2} toward={D} along={A} o={per} s={18} />
          <Ticks p={D} q={q1} n={2} color={C.red} o={per} />
          <Ticks p={D} q={q2} n={2} color={C.red} o={per} />
          <Lbl p={add(mid(A, D), 52, -6)} text="?" color={VIO} size={60} />
          <Lbl p={add(MV([3.25, 0]), 0, 52)} text="?" color={BLUE} o={1 - ease(f, at(scene, 2, 0.4), 6)} />
          <Lbl p={lbl13} text="13" color={VIO} o={sh * (1 - six)} />
          <Lbl p={lbl15} text="15" color={AMB} o={sh} />
          <Lbl p={add(MV([3.25, 0]), 0, 52)} text="6½" color={VIO} o={six} />
        </Fig>
      </Stage>
      <Eq y={120} start={at(scene, 1, 0.45)} tex={'\\text{area}=\\dfrac12\\cdot \\text{side}\\cdot \\text{same distance}'} size={48} out={at(scene, 3, 0)} />
      <Note y={240} start={at(scene, 1, 0.45)} out={at(scene, 2, 0.3)} size={48}>
        13 and 15 shares of area
      </Note>
      <Note y={240} start={at(scene, 2, 0.5)} out={at(scene, 3, 0)} size={48}>
        13 and 15 shares of BC
      </Note>
      <Eq y={330} start={at(scene, 3, 0.2)} tex={'13 + 15 = 28'} />
      <Eq y={430} start={at(scene, 3, 0.55)} tex={'\\dfrac{14}{28} = \\dfrac12'} />
      <Eq y={570} start={at(scene, 4, 0.3)} tex={'BD = 13\\cdot\\dfrac12 = \\dfrac{13}{2} = 6\\dfrac12'} />
    </>
  );
};

const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, D] = [g.A, g.B, g.C, g.D].map(MV) as Pt[];
  const Hh = MV(HP);
  const hd = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.9));
  const sk = ease(f, at(scene, 0, 0.35), 12);
  const out4 = at(scene, 4, 0);
  const fin = ease(f, at(scene, 4, 0.2), 10);
  const a: Pt = [870, 200];
  const h: Pt = [870, 440];
  const d: Pt = [990, 440];
  void B; void Cc;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} circ={0} ad={1} id={fin} idW={14} idot={fin} iletter={fin} dx={22}>
          <Seg a={A} b={Hh} color={C.ink} w={5} dash="12 9" o={0.5} />
          <Dot p={Hh} color={C.ink} r={9} />
          <Lbl p={[Hh[0] - 22, Hh[1] + 48]} text="H" />
          <Glow a={Hh} b={D} color={GREEN} o={hd} />
          <Lbl p={add(mid(A, D), 52, -6)} text="?" color={VIO} size={60} o={1 - ease(f, at(scene, 3, 0.5), 8)} />
          <Lbl p={add(mid(A, D), 100, -6)} text="AD" color={VIO} size={52} o={ease(f, at(scene, 3, 0.55), 8)} />
        </Fig>
        <g opacity={sk}>
          <Lbl p={[930, 150]} text="not to scale" color={C.muted} size={36} />
          <polygon points={poly([a, h, d])} fill={TINT[1]} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightMark at={h} toward={a} along={d} o={1} s={22} />
          <Lbl p={[828, 320]} text="12" color={GREEN} />
          <Lbl p={[930, 492]} text="3/2" color={VIO} />
          <Lbl p={[978, 310]} text="AD" color={C.ink} size={48} />
        </g>
      </Stage>
      <Eq y={105} start={at(scene, 0, 0.3)} tex={'HD = 6\\dfrac12 - 5 = 1\\dfrac12 = \\dfrac32'} size={48} out={out4} />
      <Eq y={225} start={at(scene, 1, 0.3)} tex={'AD^2 = 12^2 + \\left(\\dfrac32\\right)^2 = 144 + \\dfrac94'} size={48} out={out4} />
      <Eq y={375} start={at(scene, 2, 0.15)} tex={'= \\dfrac{576}{4} + \\dfrac94 = \\dfrac{585}{4}'} size={48} out={out4} />
      <Eq y={505} start={at(scene, 2, 0.65)} tex={'585 = 9\\cdot 65'} size={48} out={out4} />
      <Eq y={580} start={at(scene, 3, 0.25)} tex={'AD = \\dfrac{\\sqrt{9\\cdot 65}}{2} = \\dfrac{3\\sqrt{65}}{2}'} size={50} />
      <Eq x={1110} y={740} start={at(scene, 4, 0.2)} tex={'ID = \\dfrac13\\cdot\\dfrac{3\\sqrt{65}}{2} = \\dfrac{\\sqrt{65}}{2}'} size={50} />
      <Answer x={1700} y={330} value="B" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// --- Solution 2 ---
const SolRadius: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(MV) as Pt[];
  const [T, D] = [TP, g.D].map(MV) as Pt[];
  const itl = ease(f, at(scene, 1, 0.3), 14);
  const it: Pt = mix(I, T, itl);
  const done = itl >= 1 ? 1 : 0;
  const zoom = ease(f, at(scene, 2, 0.3), 14);
  const whole = ease(f, at(scene, 3, 0.1), 12);
  const hgt = ease(f, at(scene, 3, 0.25), 14);
  const three = ease(f, at(scene, 4, 0.1), 12);
  const four = ease(f, at(scene, 5, 0.6), 10);
  const hx = 128;
  const L = (p: Pt): Pt => p;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} ad={0.35} dx={22} under={<><polygon points={poly([A, B, Cc])} fill="rgba(51,51,51,0.10)" opacity={whole * (1 - three)} /><Fills g={g} m={MV} o={[three, three, three]} /></>}>
          <Seg a={I} b={it} color={GREEN} w={9} />
          <RightMark at={T} toward={I} along={Cc} o={done} s={20} />
          <Dot p={T} color={GREEN} r={11} o={itl > 0 ? 1 : 0} />
          <Lbl p={[T[0] - 24, T[1] + 48]} text="T" o={done} />
          <Lbl p={add(mid(I, T), 34, 0)} text="r" color={GREEN} o={done * (1 - four)} />
          <Lbl p={add(mid(I, T), 34, 0)} text="4" color={GREEN} o={four} />
          <ZoomFrame m={MV} o={zoom} />
          <Seg a={[hx, A[1]]} b={[hx, B[1]]} color={C.ink} w={5} dash="12 9" o={hgt} />
          <Seg a={[hx - 14, A[1]]} b={[hx + 14, A[1]]} color={C.ink} w={5} o={hgt} />
          <Seg a={[hx - 14, B[1] - 4]} b={[hx + 14, B[1] - 4]} color={C.ink} w={5} o={hgt} />
          <Seg a={[hx, A[1]]} b={A} color={C.muted} w={3} dash="6 8" o={hgt * 0.7} />
          <Lbl p={[hx + 40, 450]} text="12" color={GREEN} o={hgt} />
          <Radii g={g} m={MV} o={three * 0.9} label="r" lo={1} tl={0} />
        </Fig>
        <Inset o={zoom} legR={four > 0.5 ? '4' : 'r'} legT="?" rc={GREEN} tc={VIO} />
      </Stage>
      <Note y={680} start={at(scene, 0, 0.35)} out={at(scene, 1, 0.1)} color={VIO} size={52}>
        no AD needed
      </Note>
      <Eq y={130} start={at(scene, 3, 0.55)} tex={'\\dfrac{14\\cdot 12}{2} = 84'} />
      <Eq y={300} start={at(scene, 4, 0.55)} tex={'\\dfrac{42\\cdot r}{2} = 21r'} />
      <Eq y={470} start={at(scene, 5, 0.2)} tex={'21r = 84'} />
      <Eq y={580} start={at(scene, 5, 0.55)} tex={'r = 4'} color={GREEN} />
      <Stage><g opacity={0}><circle cx={D[0]} cy={D[1]} r={1} /><circle cx={L(A)[0]} cy={A[1]} r={1} /></g></Stage>
    </>
  );
};

const XC = GREEN;
const YC = VIO;
const ZC = AMB;
const SolTouch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(MV) as Pt[];
  const [T, F, E, D] = [TP, FP, EP, g.D].map(MV) as Pt[];
  const pts = ease(f, at(scene, 0, 0.1), 12);
  const all = ease(f, at(scene, 0, 0.4), 12);
  const gAB = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  const gCA = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.45));
  const six = ease(f, at(scene, 2, 0.8), 10);
  const l3 = ease(f, at(scene, 3, 0.3), 10);
  const ins = ease(f, at(scene, 3, 0.4), 12);
  const out6 = at(scene, 6, 0);
  const out5 = at(scene, 5, 0);
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} ad={0.35} dx={24} iletter={1} dletter={l3}>
          <Seg a={B} b={F} color={XC} w={13} o={all} />
          <Seg a={B} b={T} color={XC} w={13} o={all} />
          <Seg a={Cc} b={T} color={YC} w={13} o={all} />
          <Seg a={Cc} b={E} color={YC} w={13} o={all} />
          <Seg a={A} b={F} color={ZC} w={13} o={all} />
          <Seg a={A} b={E} color={ZC} w={13} o={all} />
          <Ticks p={B} q={F} n={1} color={XC} o={all} t={0.3} />
          <Ticks p={B} q={T} n={1} color={XC} o={all} t={0.3} />
          <Ticks p={Cc} q={T} n={2} color={YC} o={all} t={0.3} />
          <Ticks p={Cc} q={E} n={2} color={YC} o={all} t={0.3} />
          <Ticks p={A} q={F} n={3} color={ZC} o={all} t={0.3} />
          <Ticks p={A} q={E} n={3} color={ZC} o={all} t={0.3} />
          {[T, F, E].map((p, i) => (
            <Dot key={i} p={p} color={C.ink} o={pts} r={12} />
          ))}
          <Glow a={A} b={B} color={BLUE} o={gAB} />
          <Glow a={B} b={Cc} color={BLUE} o={gAB} />
          <Glow a={Cc} b={A} color={BLUE} o={gCA} />
          <Lbl p={[mix(B, T, 0.5)[0], B[1] + 48]} text="x" color={XC} o={all * (1 - six)} />
          <Lbl p={[mix(B, T, 0.5)[0], B[1] + 48]} text="6" color={XC} o={six} />
          <Lbl p={away(B, F, I, 40)} text="x" color={XC} o={all} />
          <Lbl p={[mix(Cc, T, 0.5)[0], B[1] + 48]} text="y" color={YC} o={all} />
          <Lbl p={away(Cc, E, I, 40)} text="y" color={YC} o={all} />
          <Lbl p={away(A, F, I, 40)} text="z" color={ZC} o={all} />
          <Lbl p={away(A, E, I, 40)} text="z" color={ZC} o={all} />
          <Lbl p={[T[0] - 24, T[1] + 48]} text="T" o={pts} />
        </Fig>
        <Sides g={g} m={MV} bcAt={0.92} o={[gAB > 0.01 ? 1 : 0, gAB > 0.01 ? 1 : 0, gCA > 0.01 ? 1 : 0]} />
        <Inset o={ins * (1 - ease(f, out5, 10))} legR="4" legT="½" rc={GREEN} tc={VIO} />
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.3)} tex={'(x + z) + (x + y) = 13 + 14'} out={at(scene, 3, 0.1)} />
      <Eq y={240} start={at(scene, 1, 0.65)} tex={'2x + y + z = 27'} out={at(scene, 3, 0.1)} />
      <Eq y={350} start={at(scene, 2, 0.12)} tex={'y + z = 15'} out={at(scene, 3, 0.1)} />
      <Eq y={450} start={at(scene, 2, 0.4)} tex={'2x = 27 - 15 = 12'} out={at(scene, 3, 0.1)} />
      <Eq y={550} start={at(scene, 2, 0.75)} tex={'x = 6'} color={GREEN} out={at(scene, 3, 0.1)} />
      <Eq y={100} start={at(scene, 3, 0.15)} tex={'BD = 6\\dfrac12'} size={48} color={C.muted} out={out5} />
      <Eq y={225} start={at(scene, 3, 0.4)} tex={'TD = 6\\dfrac12 - 6 = \\dfrac12'} size={48} out={out5} />
      <Eq y={340} start={at(scene, 4, 0.2)} tex={'ID^2 = 4^2 + \\left(\\dfrac12\\right)^2'} size={48} out={out6} />
      <Eq y={485} start={at(scene, 4, 0.5)} tex={'= 16 + \\dfrac14 = \\dfrac{65}{4}'} size={48} out={out6} />
      <Eq x={1100} y={645} start={at(scene, 5, 0.25)} tex={'ID = \\dfrac{\\sqrt{65}}{2}'} />
      <Boxed x={1070} y={625} w={440} h={195} start={at(scene, 5, 0.5)} />
      <Answer x={1660} y={560} value="B" start={at(scene, 5, 0.97)} chime={CHIME} />
      <Note y={250} w={760} start={at(scene, 6, 0.3)} color={VIO} size={54}>
        Friendly radius? Use the touch point.
      </Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const m = view(150, 700, 42);
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(m) as Pt[];
  const P = m([5.5, 8]);
  const h = (i: number) => pulse(f, at(scene, i, 0.15), at(scene, i + 1, 0.05));
  const hE = ease(f, at(scene, 3, 0.2), 14);
  // bar parallel to CA, 2*sqrt(65) long, pushed outside
  const ux = (Cc[0] - A[0]) / Math.hypot(Cc[0] - A[0], Cc[1] - A[1]);
  const uy = (Cc[1] - A[1]) / Math.hypot(Cc[0] - A[0], Cc[1] - A[1]);
  const len = 2 * Math.sqrt(65) * 42;
  const s0: Pt = [A[0] + 64, A[1] - 48];
  const s1: Pt = [s0[0] + ux * len * hE, s0[1] + uy * len * hE];
  const card = (i: number, y: number, h2: number, letter: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 880, top: y, width: 990, height: h2, background: C.card, borderLeft: `12px solid ${C.red}`, borderRadius: 24, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6, paddingLeft: 40, ...fadeUp(f, at(scene, i, 0.12)) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 999, width: 64, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, flex: 'none' }}>{letter}</span>
        {children}
      </div>
    </div>
  );
  return (
    <>
      <Stage>
        <Fig g={g} m={m} ai={1} id={1} dx={20} aUp>
          <Glow a={A} b={D} color={C.red} o={h(0)} />
          <Glow a={A} b={I} color={C.red} o={h(1)} />
          <Dot p={P} color={VIO} r={9} />
          <Ticks p={D} q={I} n={1} color={GREEN} o={1} />
          <Ticks p={I} q={P} n={1} color={VIO} o={1} />
          <Ticks p={P} q={A} n={1} color={VIO} o={1} />
          <Glow a={Cc} b={A} color={C.red} o={hE * (1 - ease(f, at(scene, 4, 0), 10))} w={16} />
          <Seg a={s0} b={s1} color={C.red} w={12} o={hE} />
          <Lbl p={add(mix(s0, s1, 0.5), 66, -48)} text="2√65" color={C.red} o={hE} />
          <Lbl p={add(mid(Cc, A), -52, 38)} text="15" color={BLUE} o={hE} />
        </Fig>
      </Stage>
      {card(0, 90, 165, 'D', <Tex tex={'AD = \\dfrac{3\\sqrt{65}}{2}'} size={52} />)}
      {card(1, 267, 105, 'C', <Tex tex={'AI = \\sqrt{65}'} size={52} />)}
      {card(2, 384, 290, 'A', (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Tex tex={'\\dfrac13\\cdot AI = \\dfrac{\\sqrt{65}}{3}'} size={52} color={C.red} />
          <div style={{ ...fadeUp(f, at(scene, 2, 0.6)) }}>
            <Tex tex={'\\text{but we need } \\dfrac13\\cdot AD'} size={50} color={C.green} />
          </div>
        </div>
      ))}
      {card(3, 686, 120, 'E', <Tex tex={'\\sqrt{65} > 8 \\Rightarrow 2\\sqrt{65} > 16 > 15'} size={50} />)}
    </>
  );
};

// --- Variant ---
const MVAR = MW;
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const o = [ease(f, at(scene, 0, 0.35), 10), ease(f, at(scene, 0, 0.6), 10), ease(f, at(scene, 0, 0.85), 10)] as [number, number, number];
  const [I, D] = [g.I, g.D].map(MVAR) as Pt[];
  const p1 = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.55));
  const idq = ease(f, at(scene, 1, 0.55), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={MVAR} ai={ease(f, at(scene, 1, 0.1), 10)} id={ease(f, at(scene, 1, 0.1), 10)} dletter={ease(f, at(scene, 1, 0.2), 8)} iletter={ease(f, at(scene, 1, 0.2), 8)} idot={ease(f, at(scene, 1, 0.2), 8)}>
          <Ring p={I} color={AMB} o={p1} />
          <Ring p={D} color={AMB} o={p1} />
          <Lbl p={add(mid(I, D), 100, 0)} text="ID = ?" color={GREEN} size={52} o={idq} />
        </Fig>
        <Sides g={g} m={MVAR} o={o} text={['12', '9', '15']} bcAt={0.75} />
      </Stage>
      <div style={{ position: 'absolute', left: PX + 60, top: 260, fontSize: 64, fontWeight: 800, lineHeight: 1.5, ...fadeUp(f, 4) }}>
        Same question,
        <br />
        new sides:
        <br />
        <span style={{ color: BLUE }}>12, 9, 15</span>
      </div>
    </>
  );
};

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const [A, B, Cc, D, I] = [g.A, g.B, g.C, g.D, g.I].map(MVAR) as Pt[];
  const strike = ease(f, at(scene, 0, 0.6), 10);
  const tk = ease(f, at(scene, 0, 0.7), 10);
  const rm = ease(f, at(scene, 1, 0.5), 10);
  const sh = ease(f, at(scene, 3, 0.1), 12);
  const out2 = at(scene, 2, 0);
  const out4 = at(scene, 4, 0);
  const P1v = mix(D, A, 0.5);
  const P2v = mix(D, A, 0.75);
  return (
    <>
      <Stage>
        <Fig g={g} m={MVAR} ai={1} id={1} under={<polygon points={poly([A, B, D])} fill={TINT[1]} opacity={sh} />}>
          <Ticks p={D} q={I} n={1} color={GREEN} o={tk} />
          <Ticks p={I} q={P1v} n={1} color={VIO} o={tk} />
          <Ticks p={P1v} q={P2v} n={1} color={VIO} o={tk} />
          <Ticks p={P2v} q={A} n={1} color={VIO} o={tk} />
          <RightMark at={B} toward={A} along={Cc} o={rm} s={26} />
        </Fig>
        <Sides g={g} m={MVAR} o={[1, 1, 1]} text={['12', '9', '15']} bcAt={0.75} />
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.1)} tex={'12 + 9 + 15 = 36'} out={out2} />
      <Eq y={240} start={at(scene, 0, 0.4)} tex={'\\dfrac{9}{36} = \\dfrac14'} out={out2} />
      <div style={{ position: 'absolute', left: PX + 330, top: 255, opacity: strike * (1 - ease(f, out2, 10)) }}>
        <Tex tex={'\\dfrac13'} size={54} color={C.red} />
        <div style={{ position: 'absolute', left: -12, top: '46%', width: 80, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-35deg)' }} />
      </div>
      <Eq y={420} start={at(scene, 1, 0.35)} tex={'9^2 + 12^2 = 15^2'} out={out2} />
      <Eq y={520} start={at(scene, 1, 0.6)} tex={'81 + 144 = 225'} out={out2} />
      <Eq y={130} start={at(scene, 2, 0.1)} tex={'12 + 15 = 27'} out={out4} />
      <Eq y={235} start={at(scene, 2, 0.4)} tex={'\\dfrac{9}{27} = \\dfrac13'} out={out4} />
      <Eq y={365} start={at(scene, 2, 0.65)} tex={'BD = 12\\cdot\\dfrac13 = 4'} out={out4} />
      <Eq y={500} start={at(scene, 3, 0.2)} tex={'AD^2 = 12^2 + 4^2'} size={52} out={out4} />
      <Eq y={600} start={at(scene, 3, 0.55)} tex={'= 144 + 16 = 160 = 16\\cdot 10'} size={52} out={out4} />
      <Eq y={130} start={at(scene, 4, 0.1)} tex={'AD = 4\\sqrt{10}'} />
      <Eq y={250} start={at(scene, 4, 0.45)} tex={'ID = \\dfrac14\\cdot 4\\sqrt{10} = \\sqrt{10}'} />
      <Answer x={1380} y={600} value="√10" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [B, Cc] = [g.B, g.C].map(MV) as Pt[];
  const [A, D, I] = [g.A, g.D, g.I].map(MV) as Pt[];
  const bc = pulse(f, at(scene, 0, 0.35), at(scene, 0, 0.6));
  const per = ease(f, at(scene, 0, 0.62), 14);
  const tk = ease(f, at(scene, 1, 0.45), 10);
  const P1v = MV([5.5, 8]);
  void D;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} ai={1} id={1} circ={1}>
          <Glow a={B} b={Cc} color={GREEN} o={bc} />
          <polygon points={poly([A, B, Cc])} fill="none" stroke={BLUE} strokeWidth={10} strokeLinejoin="round" opacity={per * (1 - ease(f, at(scene, 1, 0.1), 10))} />
          <Ticks p={D} q={I} n={1} color={GREEN} o={tk} />
          <Ticks p={I} q={P1v} n={1} color={VIO} o={tk} />
          <Ticks p={P1v} q={A} n={1} color={VIO} o={tk} />
        </Fig>
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.15)} tex={'\\dfrac{ID}{AD} = \\dfrac{BC}{AB + BC + CA}'} size={58} />
      <Eq y={380} start={at(scene, 1, 0.1)} tex={'\\dfrac{14}{42} = \\dfrac13'} size={62} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('ID = ?', BIG, MV, ['13', '14', '15'], true),
  'sol1-share': SolShare,
  'sol1-foot': SolFoot,
  'sol1-d': SolD,
  'sol1-length': SolLength,
  'sol2-radius': SolRadius,
  'sol2-touch': SolTouch,
  traps: Traps,
  'variant-q': VarQ,
  try2: makePause('ID = ?', VAR, MVAR, ['12', '9', '15'], false, 0.75),
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the figure and a "?" beside ID, no answer.
export const Thumb: React.FC = () => {
  const m = view(50, 570, 44);
  const g = BIG;
  const I = m(g.I);
  const D = m(g.D);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Guess the', <span key="s" style={{ color: C.red }}>Split!</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} m={m} letters={0} ai={1} id={1} idW={14}>
          <Lbl p={add(mid(I, D), 66, 0)} text="?" color={GREEN} size={96} />
        </Fig>
        <Sides g={g} m={m} o={[1, 1, 1]} bcAt={0.5} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Sequence;
