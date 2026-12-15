import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-circle-on-the-median';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const GOLD = C.amber;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const mix = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
/** 0 -> 1 -> 0 bump over `dur` frames from `start` (a pulse). */
const bump = (f: number, start: number, dur = 16) => Math.sin(interpolate(f, [start, start + dur], [0, Math.PI], clamp));

const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke={C.card} strokeWidth={4} opacity={o} />;

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
  );

const Pg: React.FC<{ p: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ p, fill, fo = 1, stroke, w = 7, o = 1, dash }) =>
  o <= 0 ? null : (
    <polygon points={pts(p)} fill={fill ?? 'none'} fillOpacity={fill ? fo : 0} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />
  );

/** n little tick marks across the middle of a segment (equal-length marks). */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color?: string; o?: number; len?: number }> = ({ a, b, n, color = C.ink, o = 1, len = 24 }) => {
  if (o <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const s = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * s;
        const cy = my + uy * s;
        return <line key={i} x1={cx - uy * len / 2} y1={cy + ux * len / 2} x2={cx + uy * len / 2} y2={cy - ux * len / 2} />;
      })}
    </g>
  );
};

/** Label position beside segment ab, on the side away from `ref`. */
const side = (a: Pt, b: Pt, ref: Pt, d: number): Pt => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  let nx = -dy / L;
  let ny = dx / L;
  if (nx * (mx - ref[0]) + ny * (my - ref[1]) < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

/** Right-angle square at corner `a`, between the directions to `b` and `c`. */
const RMark: React.FC<{ a: Pt; b: Pt; c: Pt; s?: number; o?: number; color?: string }> = ({ a, b, c, s = 30, o = 1, color = C.ink }) => {
  if (o <= 0) return null;
  const u = [b[0] - a[0], b[1] - a[1]];
  const v = [c[0] - a[0], c[1] - a[1]];
  const lu = Math.hypot(u[0], u[1]);
  const lv = Math.hypot(v[0], v[1]);
  const p1: Pt = [a[0] + (u[0] / lu) * s, a[1] + (u[1] / lu) * s];
  const p3: Pt = [a[0] + (v[0] / lv) * s, a[1] + (v[1] / lv) * s];
  const p2: Pt = [p1[0] + p3[0] - a[0], p1[1] + p3[1] - a[1]];
  return <polyline points={pts([p1, p2, p3])} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number }> = ({ x, y, w, h, o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={22} fill={C.card} opacity={o} />;

/** A tex row on the right panel. */
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; strike?: number; pad?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 56, strike = 0, pad = 34, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      {children}
      {strike > 0 && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 7, background: C.red, borderRadius: 4, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />}
    </div>
  );
};

// ---------- the figures (same numbers as verify.py) ----------
// Main figure: x = 80 + 30u, y = 470 - 30v.
const P: Record<string, Pt> = {
  B: [80, 470], C: [945.3, 470], M: [512.7, 470], D: [379.6, 470], A: [379.6, 270.3],
  O: [446.1, 370.2], T: [462.8, 214.8], Ap: [645.8, 669.7],
};
const RAD = 120;
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const FigCard: React.FC = () => <Card x={30} y={185} w={965} h={575} />;

type MF = {
  fill?: number; circle?: number; circleO?: number; tang?: number; ab?: number; ac?: number; abP?: number; acP?: number; acOrange?: number;
  dm?: number; alt?: number; rD?: number; ticks?: number; O?: number; rad?: number; am?: number; rA?: number;
  ext?: number; apLbl?: number; ticksAM?: number; para?: number; ba?: number; altC?: string;
  children?: React.ReactNode;
};
/** The main triangle with everything that can be switched on, each prop 0..1. */
const MainFig: React.FC<MF> = ({
  fill = 0.07, circle = 0, circleO = 1, tang = 0, ab = 0, ac = 0, abP = 0, acP = 0, acOrange = 0, dm = 0, alt = 0, rD = 0, ticks = 0,
  O = 0, rad = 0, am = 0, rA = 0, ext = 0, apLbl = 0, ticksAM = 0, para = 0, ba = 0, altC = C.muted, children,
}) => {
  const { A, B, C: Cc, M, D, O: Oc, T, Ap } = P;
  const sz = 48;
  return (
    <>
      <FigCard />
      <Pg p={[A, B, Cc]} fill={C.ink} fo={fill} />
      <Pg p={[A, B, Cc]} stroke={C.ink} w={7} />
      {/* parallelogram A B A' C */}
      <Pg p={[A, B, P.Ap, Cc]} fill={GOLD} fo={0.16 * para} o={para} />
      <Seg a={P.Ap} b={Cc} color={C.muted} w={6} o={para} />
      {/* circle through A, D, M and the tangent at A */}
      <g opacity={circleO}>
        <circle cx={Oc[0]} cy={Oc[1]} r={RAD} fill={VIO} fillOpacity={0.05 * circle} />
        <circle cx={Oc[0]} cy={Oc[1]} r={RAD} fill="none" stroke={VIO} strokeWidth={7} transform={`rotate(-90 ${Oc[0]} ${Oc[1]})`} pathLength={1} strokeDasharray={circle >= 1 ? undefined : `${circle} 1`} opacity={circle > 0 ? 1 : 0} />
      </g>
      <Seg a={A} b={T} color={C.ink} w={6} p={tang} o={circleO} />
      {/* altitude AD */}
      <Seg a={A} b={D} color={altC} w={6} dash="12 9" p={alt} />
      <RMark a={D} b={A} c={Cc} s={30} o={rD} color={C.ink} />
      <Ticks a={B} b={M} n={1} o={ticks} len={26} />
      <Ticks a={M} b={Cc} n={1} o={ticks} len={26} />
      {/* median AM, doubled to A' */}
      <Seg a={A} b={M} color={GREEN} w={8} p={am} />
      <Seg a={M} b={Ap} color={GREEN} w={8} dash="14 11" p={ext} />
      <Ticks a={A} b={M} n={2} o={ticksAM} len={26} />
      <Ticks a={M} b={Ap} n={2} o={ticksAM * ext} len={26} />
      <Seg a={B} b={Ap} color={GOLD} w={8} p={ba} />
      <Seg a={A} b={Cc} color={GOLD} w={8} o={acOrange} />
      {/* centre O and radius OA */}
      <Seg a={Oc} b={A} color={VIO} w={9} p={rad} />
      <Dot p={Oc} color={VIO} r={12} o={O} />
      <Lbl p={[Oc[0] + 26, Oc[1] + 30]} text="O" size={44} color={VIO} o={O} />
      <RMark a={A} b={B} c={M} s={36} o={rA} color={GREEN} />
      {/* points and labels */}
      <Dot p={D} color={C.ink} r={10} o={dm} />
      <Dot p={M} color={GREEN} r={12} o={dm} />
      <Dot p={A} color={C.ink} r={10} />
      <Dot p={Ap} color={GREEN} r={12} o={ext} />
      <Lbl p={[A[0] - 34, A[1] - 38]} text="A" size={sz} />
      <Lbl p={[B[0] - 36, B[1] + 14]} text="B" size={sz} />
      <Lbl p={[Cc[0] + 20, Cc[1] + 46]} text="C" size={sz} />
      <Lbl p={[D[0] - 14, D[1] + 52]} text="D" size={sz} o={dm} />
      <Lbl p={[M[0], M[1] + 52]} text="M" size={sz} o={dm} />
      <Lbl p={[Ap[0] + 6, Ap[1] + 48]} text={"A′"} size={sz} color={GREEN} o={apLbl} />
      <Lbl p={side(A, B, Cc, 54)} text="12" size={sz * (1 + 0.3 * abP)} color={abP > 0.05 ? VIO : C.ink} o={ab} />
      <Lbl p={side(A, Cc, B, 54)} text="20" size={sz * (1 + 0.3 * acP)} color={acOrange > 0 ? GOLD : acP > 0.05 ? VIO : C.ink} o={ac} />
      {children}
    </>
  );
};

/** Variant figure: x = 110 + 50u, y = 470 - 50v. */
const VP: Record<string, Pt> = {
  B: [110, 470], C: [891, 470], M: [500.5, 470], D: [270.1, 470], A: [270.1, 278], O: [385.3, 374], T: [334.1, 201.2], Ap: [731, 662],
};
const VR = 150;
type VF = { tags?: number; tagP?: number; dm?: number; circle?: number; circleP?: number; rA?: number; ext?: number; ba?: number; apLbl?: number; children?: React.ReactNode };
const VarFig: React.FC<VF> = ({ tags = 0, tagP = 0, dm = 0, circle = 0, circleP = 0, rA = 0, ext = 0, ba = 0, apLbl = 0, children }) => {
  const { A, B, C: Cc, M, D, O, T, Ap } = VP;
  return (
    <>
      <Card x={30} y={185} w={965} h={575} />
      <Pg p={[A, B, Cc]} fill={C.ink} fo={0.07} />
      <Pg p={[A, B, Cc]} stroke={C.ink} w={7} />
      <circle cx={O[0]} cy={O[1]} r={VR} fill="none" stroke={VIO} strokeWidth={7 + 4 * circleP} transform={`rotate(-90 ${O[0]} ${O[1]})`} pathLength={1} strokeDasharray={circle >= 1 ? undefined : `${circle} 1`} opacity={circle > 0 ? 1 : 0} />
      <Seg a={A} b={T} color={C.ink} w={6} o={circle} />
      <Seg a={A} b={D} color={C.muted} w={6} dash="12 9" o={dm} />
      <RMark a={D} b={A} c={Cc} s={30} o={dm} color={C.ink} />
      <Seg a={A} b={M} color={GREEN} w={8} o={rA} />
      <Seg a={M} b={Ap} color={GREEN} w={8} dash="14 11" p={ext} />
      <Seg a={B} b={Ap} color={GOLD} w={8} p={ba} />
      <RMark a={A} b={B} c={M} s={36} o={rA} color={GREEN} />
      <Dot p={D} r={10} o={dm} />
      <Dot p={M} color={GREEN} r={12} o={dm} />
      <Dot p={A} r={10} />
      <Dot p={Ap} color={GREEN} r={12} o={ext} />
      <Lbl p={[A[0] - 34, A[1] - 38]} text="A" />
      <Lbl p={[B[0] - 36, B[1] + 14]} text="B" />
      <Lbl p={[Cc[0] + 20, Cc[1] + 46]} text="C" />
      <Lbl p={[D[0] - 14, D[1] + 52]} text="D" o={dm} />
      <Lbl p={[M[0], M[1] + 52]} text="M" o={dm} />
      <Lbl p={[Ap[0] + 6, Ap[1] + 48]} text={"A′"} color={GREEN} o={apLbl} />
      <Lbl p={side(A, B, Cc, 54)} text="5" size={48 * (1 + 0.3 * tagP)} color={tagP > 0.05 ? VIO : C.ink} o={tags} />
      <Lbl p={side(A, Cc, B, 54)} text="13" size={48 * (1 + 0.3 * tagP)} color={tagP > 0.05 ? VIO : C.ink} o={tags} />
      {children}
    </>
  );
};

// ---------- panel pieces ----------
const PX = 1010; // right panel x
const ANSWERS = ['48', '96', '120', '160', '192'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; size?: number }> = ({ x, y, start, hi = 0, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {ANSWERS.map((v, i) => {
        const on = i === 1 ? hi : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 16, padding: '8px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * on})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const AreaTag: React.FC<{ x: number; y: number; start: number; done?: number; value?: string; size?: number }> = ({ x, y, start, done = 0, value = '96', size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: done > 0 ? C.green : C.card, color: done > 0 ? '#fff' : VIO, border: `6px solid ${done > 0 ? C.green : VIO}`, borderRadius: 28, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 8px 26px rgba(123,97,255,0.16)', ...fadeUp(f, start) }}>
      {done > 0 ? `Area = ${value}` : 'Area = ?'}
    </div>
  );
};

const PromptCard: React.FC<{ f: number; start: number; scene: Scene }> = ({ f, start, scene }) => (
  <div style={{ position: 'absolute', left: PX, top: 125, width: 870, background: C.card, borderRadius: 30, padding: '24px 38px', fontSize: 38, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
    In triangle <Tex tex="ABC" size={42} />, <Tex tex="AB=12" size={42} /> and <Tex tex="AC=20" size={42} />. Let <Tex tex="D" size={42} /> be the foot of the altitude from <Tex tex="A" size={42} /> to line <Tex tex="BC" size={42} />, and let <Tex tex="M" size={42} /> be the midpoint of side <Tex tex="BC" size={42} />. Point <Tex tex="D" size={42} /> lies between <Tex tex="B" size={42} /> and <Tex tex="M" size={42} />, and the circle through <Tex tex="A" size={42} />, <Tex tex="D" size={42} />, and <Tex tex="M" size={42} /> is tangent to line <Tex tex="AB" size={42} />.{' '}
    <div style={{ marginTop: 6, fontWeight: 900 }}><Mark on={at(scene, 4, 0.1)}>What is the area of triangle <Tex tex="ABC" size={42} />?</Mark></div>
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <MainFig fill={0.07 + 0.12 * ease(f, at(scene, 1, 0.25), 20)} ab={ease(f, 8, 8)} ac={ease(f, 8, 8)} abP={bump(f, at(scene, 0, 0.28))} acP={bump(f, at(scene, 0, 0.5))} circle={ease(f, at(scene, 0, 0.62), 50)} />
      </Stage>
      <AreaTag x={1140} y={400} start={at(scene, 1, 0.25)} size={120} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [A, M, D] = [P.A, P.M, P.D];
  return (
    <>
      <PromptCard f={f} start={6} scene={scene} />
      <ChoiceRow x={PX} y={650} start={(i) => c(5, 0.1 + i * 0.13)} />
      <Stage>
        <MainFig fill={0.07 + 0.1 * ease(f, c(4, 0.1), 16)} ab={ease(f, 20, 8)} ac={ease(f, 20, 8)} abP={bump(f, c(1, 0.45))} acP={bump(f, c(1, 0.8))}
          alt={ease(f, c(2, 0.15), 18)} rD={ease(f, c(2, 0.3), 8)} dm={ease(f, c(2, 0.5), 10)} ticks={ease(f, c(2, 0.7), 10)}
          circle={ease(f, c(3, 0.45), 40)} tang={ease(f, c(3, 0.7), 14)}>
          <circle cx={A[0]} cy={A[1]} r={26 * bump(f, c(3, 0.75), 24)} fill={VIO} opacity={0.35} />
          <circle cx={D[0]} cy={D[1]} r={26 * bump(f, c(3, 0.2), 16)} fill={VIO} opacity={0.35} />
          <circle cx={M[0]} cy={M[1]} r={26 * bump(f, c(3, 0.3), 16)} fill={VIO} opacity={0.35} />
        </MainFig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const A = P.A;
  return (
    <>
      <Stage>
        <MainFig fill={0.17} ab={1} ac={1} abP={bump(f, c(0, 0.3))} acP={bump(f, c(0, 0.5))} alt={1} rD={1} dm={1} ticks={1} circle={1} tang={1}>
          <circle cx={A[0]} cy={A[1]} r={28 * bump(f, c(2, 0.45), 24)} fill={VIO} opacity={0.35} />
        </MainFig>
      </Stage>
      <TexRow x={PX} y={150} start={c(0, 0.1)} size={54} tex={'AB = 12,\\; AC = 20,\\; BC = ?'} />
      <TexRow x={PX} y={290} start={c(1, 0.1)} size={54} tex={'AD \\perp BC'} color={C.ink} />
      <TextRow x={PX} y={375} start={c(1, 0.6)} size={46} color={C.muted}>D between B and M</TextRow>
      <TextRow x={PX} y={490} start={c(2, 0.1)} size={46} color={VIO}>circle A-D-M touches AB at A</TextRow>
      <div style={{ position: 'absolute', left: PX, top: 610, whiteSpace: 'nowrap', border: `5px solid ${VIO}`, background: C.card, borderRadius: 24, padding: '8px 34px', ...fadeUp(f, c(2, 0.7)) }}>
        <span style={{ fontSize: 52, fontWeight: 900 }}>Find: area of <Tex tex="\triangle ABC" size={54} /></span>
      </div>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {variant ? <VarFig tags={1} dm={1} circle={1} /> : <MainFig fill={0.12} ab={1} ac={1} alt={1} rD={1} dm={1} ticks={1} circle={1} tang={1} />}
      </Stage>
      {variant ? (
        <div style={{ position: 'absolute', left: PX, top: 700, ...fadeUp(f, 6) }}>
          <AreaTag x={0} y={0} start={0} size={56} />
        </div>
      ) : (
        <ChoiceRow x={PX} y={730} start={() => 10} />
      )}
      <Countdown scene={scene} seconds={5} x={1440} y={460} tick={TICK} />
    </>
  );
};

const SketchCircle: React.FC<{ cx: number; cy: number; r: number; p: number; mark: number; dia: number; color?: string }> = ({ cx, cy, r, p, mark, dia, color = VIO }) => {
  const th = (62 * Math.PI) / 180;
  const R: Pt = [cx + r * Math.cos(th), cy - r * Math.sin(th)];
  const L: Pt = [cx - r, cy];
  const Rr: Pt = [cx + r, cy];
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.06 * p} stroke={color} strokeWidth={7} opacity={p} />
      <Seg a={L} b={R} color={C.ink} w={6} o={p} />
      <Seg a={Rr} b={R} color={C.ink} w={6} o={p} />
      <RMark a={R} b={L} c={Rr} s={30} o={mark} color={C.ink} />
      <Seg a={L} b={Rr} color={GREEN} w={9} p={dia} />
      <Dot p={L} color={GREEN} r={10} o={dia} />
      <Dot p={Rr} color={GREEN} r={10} o={dia} />
      <Dot p={R} r={10} o={p} />
    </g>
  );
};

const Sol1Diameter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, M } = P;
  const g = (i: number, t = 0) => ease(f, c(i, t), 12);
  return (
    <>
      <Stage>
        <MainFig fill={0.1} ab={1} ac={1} alt={1} rD={1} dm={1} ticks={1} circle={1} tang={1} am={g(2, 0.15)} O={g(3, 0.2)} rad={g(3, 0.5)} rA={ease(f, c(5, 0.55), 8)}>
          <Pg p={[A, D, M]} fill={VIO} fo={0.3 * g(0, 0.2) * fadeTo(f, c(2, 0.1), 0.3, 10)} stroke={VIO} w={6} o={g(0, 0.2) * fadeTo(f, c(2, 0.1), 0.3, 10)} />
          <circle cx={D[0]} cy={D[1]} r={30 * bump(f, c(0, 0.6), 24)} fill={C.ink} opacity={0.25} />
          <circle cx={A[0]} cy={A[1]} r={34 * bump(f, c(5, 0.35), 30)} fill={GREEN} opacity={0.4} />
          <Lbl p={[A[0] + 80, A[1] + 50]} text="" o={0} />
        </MainFig>
        <SketchCircle cx={1380} cy={290} r={115} p={g(1, 0.05)} mark={g(1, 0.35)} dia={g(1, 0.7)} />
      </Stage>
      <TextRow x={1040} y={440} start={c(1, 0.75)} size={42} color={C.muted}>right angle on a circle <span style={{ color: GREEN }}>→ diameter</span></TextRow>
      <TexRow x={PX} y={540} start={c(2, 0.2)} size={54} color={GREEN} tex={'AM = \\text{diameter}'} />
      <TexRow x={PX} y={630} start={c(4, 0.15)} size={54} color={VIO} tex={'\\text{tangent} \\perp \\text{radius}'} />
      <TexRow x={PX} y={720} start={c(5, 0.55)} size={58} color={GREEN} tex={'\\angle BAM = 90^\\circ'} />
    </>
  );
};

const Sol1Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, M, Ap } = P;
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const acO = ease(f, c(0, 0.15), 10);
  const ext = g(1, 0.3, 30);
  const sixteen = g(7, 0.25);
  const eight = g(8, 0.3);
  return (
    <>
      <Stage>
        <MainFig fill={0.1} ab={1} ac={1} acP={bump(f, c(0, 0.2), 24)} acOrange={acO} alt={1} rD={1} dm={1} ticks={1} circle={1} circleO={0.25} tang={1} am={1} rA={1}
          ext={ext} apLbl={g(1, 0.8)} ticksAM={g(1, 0.85)} para={g(3, 0.2, 18)} ba={g(4, 0.1, 22)} altC={C.muted}>
          {/* ticks glow at M */}
          <circle cx={M[0]} cy={M[1]} r={40 * bump(f, c(2, 0.4), 30)} fill={GREEN} opacity={0.35} />
          <circle cx={M[0]} cy={M[1]} r={40 * bump(f, c(2, 0.7), 30)} fill={GREEN} opacity={0.35} />
          {/* triangle B A A' */}
          <Pg p={[B, A, Ap]} fill={GOLD} fo={0.2 * g(5, 0.15)} stroke={GOLD} w={6} o={g(5, 0.15)} />
          <Lbl p={side(B, Ap, Cc, 50)} text="20" size={52} color={GOLD} o={g(4, 0.55)} />
          <Lbl p={side(M, Ap, B, 50)} text="?" size={52} color={GREEN} o={g(5, 0.6) * (1 - sixteen)} />
          <Lbl p={side(M, Ap, B, 50)} text="16" size={52} color={GREEN} o={sixteen} />
          <Lbl p={side(A, M, B, 44)} text="8" size={52} color={GREEN} o={eight} />
        </MainFig>
      </Stage>
      <TextRow x={PX} y={150} start={c(3, 0.55)} size={50} color={GOLD}>
        <Tex tex={"ABA^{\\prime}C"} size={54} color={GOLD} /> is a parallelogram
      </TextRow>
      <TexRow x={PX} y={250} start={c(4, 0.45)} size={56} tex={`B A^{\\prime} = ${cl(GOLD, 'AC = 20')}`} />
      <TexRow x={PX} y={360} start={c(6, 0.4)} size={52} tex={'20^2 - 12^2 = 400 - 144 = 256'} />
      <TexRow x={PX} y={460} start={c(7, 0.25)} size={58} color={GREEN} tex={"AA^{\\prime} = 16"} />
      <Chip x={PX + 400} y={460} start={c(7, 0.5)} color={VIO} size={44} pad={22}>3-4-5 × 4</Chip>
      <TexRow x={PX} y={590} start={c(8, 0.3)} size={58} color={GREEN} tex={'AM = \\dfrac{16}{2} = 8'} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: Cc, M, D } = P;
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const rev = c(4, 1) - 2;
  const done = f >= rev ? 1 : 0;
  return (
    <>
      <Stage>
        <MainFig fill={0.04} ab={1} ac={1} alt={1} rD={1} dm={1} ticks={1} am={1} rA={1} ext={0.0} circle={1} circleO={0.0} tang={0} altC={g(3, 0.1) > 0 ? GREEN : C.muted}>
          <Pg p={[A, B, M]} fill={GREEN} fo={0.3 * g(0, 0.2)} />
          <Pg p={[A, M, Cc]} fill={VIO} fo={0.3 * g(2, 0.2)} />
          <Lbl p={side(A, M, B, 44)} text="8" size={52} color={GREEN} o={g(0, 0.55)} />
          <Lbl p={[305, 420]} text="48" size={56} color={GREEN} o={g(1, 0.8)} />
          <Lbl p={[640, 425]} text="48?" size={56} color={VIO} o={g(2, 0.6) * (1 - g(3, 0.5))} />
          <Lbl p={[640, 425]} text="48" size={56} color={VIO} o={g(3, 0.5)} />
          <circle cx={D[0]} cy={D[1]} r={26 * bump(f, c(3, 0.2), 24)} fill={GREEN} opacity={0.35} />
          <circle cx={M[0]} cy={M[1]} r={32 * bump(f, c(3, 0.55), 24)} fill={GREEN} opacity={0.35} />
        </MainFig>
      </Stage>
      <AreaTag x={PX} y={120} start={4} done={done} />
      <TexRow x={PX} y={250} start={c(1, 0.35)} size={58} tex={'\\dfrac12 \\cdot 12 \\cdot 8 = 48'} />
      <TextRow x={PX} y={400} start={c(3, 0.2)} size={44} color={VIO}>same height, equal bases</TextRow>
      <div style={{ position: 'absolute', left: PX, top: 500, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, c(4, 0.12)) }}>
        <Tex tex={'2 \\times 48 ='} size={66} />
        <span style={{ fontSize: 100, fontWeight: 900, color: C.green, opacity: ease(f, rev, 8), transform: `scale(${0.6 + 0.4 * ease(f, rev, 10)})`, display: 'inline-block' }}>96</span>
      </div>
      <ChoiceRow x={PX} y={730} start={() => 4} hi={done ? ease(f, rev, 10) : 0} />
      <Answer x={1750} y={560} value="96" start={rev} chime={CHIME} />
      <Confetti x={1750} y={560} start={rev} seed={5} />
    </>
  );
};

// ---------- sol2: coordinates (x = 420 + 22u, y = 700 - 22v) ----------
const Q: Record<string, Pt> = { A: [420, 700], B: [684, 700], M: [420, 524], C: [156, 348], F: [156, 700] };
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p: number }> = ({ a, b, color, p }) => {
  if (p <= 0) return null;
  const e: Pt = mix(a, b, p);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 26;
  const l: Pt = [e[0] - h * Math.cos(ang - 0.5), e[1] - h * Math.sin(ang - 0.5)];
  const r: Pt = [e[0] - h * Math.cos(ang + 0.5), e[1] - h * Math.sin(ang + 0.5)];
  return (
    <g>
      <Seg a={a} b={e} color={color} w={9} />
      <polyline points={[l, e, r].map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const { A, B, M, C: Cc, F } = Q;
  const k8 = g(5, 0.5);
  const rev = c(7, 1) - 2;
  return (
    <>
      <Stage>
        <Card x={40} y={215} w={940} h={590} />
        {/* axes */}
        <Seg a={[120, 700]} b={[800, 700]} color={C.muted} w={4} p={g(0, 0.05, 18)} />
        <Seg a={[420, 740]} b={[420, 280]} color={C.muted} w={4} p={g(0, 0.1, 18)} />
        <Seg a={A} b={B} color={C.ink} w={9} p={g(0, 0.5)} />
        <Seg a={B} b={Cc} color={C.muted} w={6} p={g(2, 0.1, 40)} />
        <Seg a={A} b={M} color={GREEN} w={8} dash="14 11" p={g(1, 0.3)} />
        <Seg a={A} b={Cc} color={ease(f, c(4, 0.1), 10) > 0 ? GOLD : C.ink} w={ease(f, c(4, 0.1), 10) > 0 ? 10 : 8} p={g(3, 0.3, 14)} />
        <RMark a={A} b={B} c={M} s={32} o={g(1, 0.55, 8)} color={GREEN} />
        <Arrow a={B} b={M} color={GREEN} p={g(2, 0.25, 36)} />
        <Arrow a={M} b={Cc} color={VIO} p={ease(f, c(2, 0.6), 36)} />
        <Seg a={Cc} b={F} color={RED} w={8} dash="12 9" p={g(5, 0.75, 20)} />
        <Seg a={F} b={A} color={GOLD} w={10} o={g(6, 0.1) * 0.0} />
        <RMark a={F} b={Cc} c={A} s={26} o={g(5, 0.95, 8)} color={RED} />
        <Dot p={A} r={11} /><Dot p={B} r={11} o={g(0, 0.5)} />
        <Dot p={M} color={GREEN} r={12} o={g(1, 0.3)} />
        <Dot p={Cc} color={VIO} r={12} o={g(3, 0.3)} />
        <Dot p={F} color={RED} r={11} o={g(6, 0.3)} />
        <Lbl p={[A[0] - 62, A[1] + 48]} text="A" o={g(0, 0.1)} />
        <Lbl p={[B[0] + 40, B[1] + 6]} text="B" size={50} o={g(0, 0.5)} />
        <Lbl p={[M[0] - 40, M[1] - 10]} text="M" size={50} color={GREEN} o={g(1, 0.4)} />
        <Lbl p={[Cc[0] - 40, Cc[1] + 12]} text="C" size={50} color={VIO} o={g(3, 0.3)} />
        <Lbl p={[A[0] + 8, A[1] + 50]} text="(0, 0)" size={44} color={C.muted} anchor="start" o={g(0, 0.1)} />
        <Lbl p={[B[0], B[1] + 50]} text="(12, 0)" size={46} o={g(0, 0.5)} />
        <Lbl p={[M[0] + 44, M[1] - 22]} text={k8 > 0.5 ? '(0, 8)' : '(0, k)'} size={46} color={GREEN} anchor="start" o={g(1, 0.4)} />
        <Lbl p={[Cc[0] - 20, Cc[1] - 46]} text={k8 > 0.5 ? '(-12, 16)' : '(-12, 2k)'} size={46} color={VIO} anchor="start" o={g(3, 0.3)} />
        <Lbl p={[Cc[0] - 66, (Cc[1] + F[1]) / 2]} text="16" size={52} color={RED} o={g(5, 0.9)} />
        <Lbl p={[F[0], F[1] + 50]} text="(-12, 0)" size={42} color={RED} o={g(6, 0.5)} />
        <Lbl p={[600, 585]} text="left 12, up k" size={40} color={GREEN} anchor="start" o={g(2, 0.5)} />
        <Lbl p={[250, 498]} text="again" size={40} color={VIO} o={g(2, 0.8)} />
        <Lbl p={[B[0] - 132, B[1] - 36]} text="12" size={50} color={ease(f, c(6, 0.15), 10) > 0 ? GREEN : C.ink} o={g(0, 0.55)} />
        <Lbl p={[(A[0] + Cc[0]) / 2 + 52, (A[1] + Cc[1]) / 2 + 52]} text="20" size={50} color={GOLD} o={g(4, 0.2)} />
      </Stage>
      <TexRow x={PX} y={130} start={c(4, 0.3)} size={52} tex={'12^2 + (2k)^2 = 20^2 = 400'} />
      <TexRow x={PX} y={240} start={c(5, 0.12)} size={54} tex={'(2k)^2 = 256'} />
      <TexRow x={PX} y={340} start={c(5, 0.4)} size={54} tex={'2k = 16'} />
      <TextRow x={PX} y={450} start={c(6, 0.3)} size={42} color={C.muted}>height lands outside the base</TextRow>
      <TexRow x={PX} y={530} start={c(7, 0.15)} size={58} color={C.ink} tex={'\\dfrac12 \\cdot 12 \\cdot 16 = 96'} />
      <Answer x={1730} y={610} value="96" start={rev} chime={CHIME} />
      <div style={{ position: 'absolute', left: PX, top: 690, width: 570, background: C.card, border: `5px solid ${GREEN}`, borderRadius: 26, padding: '10px 30px', fontSize: 42, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 8px 26px rgba(12,194,129,0.16)', ...fadeUp(f, c(8, 0.3)) }}>
        Right angle at a corner? <span style={{ color: GREEN }}>Try coordinates.</span>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ i: number; letter: string; start: number; tex: string; note: string; noteStart: number; extra?: React.ReactNode }> = ({ i, letter, start, tex, note, noteStart, extra }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: 120 + i * 182, width: 870, height: 170, background: C.card, borderRadius: 26, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 34, top: 8, fontSize: 36, fontWeight: 900, color: RED }}>Choice {letter}</div>
      <div style={{ position: 'absolute', left: 30, top: 60, whiteSpace: 'nowrap' }}><Tex tex={tex} size={46} /></div>
      <div style={{ position: 'absolute', left: 610, top: 34, width: 240, fontSize: 32, fontWeight: 800, color: C.muted, lineHeight: 1.25, opacity: ease(f, noteStart, 12) }}>{note}</div>
      {extra}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, M, Ap } = P;
  // unit vectors at A for the arc between AC and AB (angle BAC, 126.9 deg)
  const ang = (q: Pt) => Math.atan2(q[1] - A[1], q[0] - A[0]);
  const a1 = ang(Cc);
  const a2 = ang(B);
  const r = 78;
  const arcP = (a: number): Pt => [A[0] + r * Math.cos(a), A[1] + r * Math.sin(a)];
  const crossO = g(2, 0.3, 8) * (1 - g(3, 0.12, 8));
  const greenO = 1 - g(2, 0.25, 8) * (1 - g(3, 0.12, 8));
  const brA = (o: number): Pt => [A[0] + 120 + o, A[1] + 150];
  const bracket = (off: number, a: Pt, b: Pt) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
    const nx = dy / L, ny = -dx / L; // points to the right of the line (away from B)
    return [[a[0] + nx * off, a[1] + ny * off], [b[0] + nx * off, b[1] + ny * off]] as [Pt, Pt];
  };
  const [m1, m2] = bracket(46, A, M);
  const [n1, n2] = bracket(120, A, Ap);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <>
      <Stage>
        <MainFig fill={0.05} ab={1} ac={1} abP={bump(f, c(5, 0.6), 24)} alt={1} rD={0} dm={1} ticks={1} am={1} rA={greenO} ext={1} apLbl={1} circle={1} circleO={0.15} tang={0} acOrange={g(4, 0.2) * (1 - g(5, 0.9))} ba={g(5, 0.2)} para={0} ticksAM={0}>
          {/* A: ABM, then both halves */}
          <Pg p={[A, B, M]} fill={RED} fo={0.28 * g(0, 0.5) * (1 - g(1, 0.5))} />
          <Pg p={[A, B, M]} fill={GREEN} fo={0.3 * g(1, 0.4)} />
          <Pg p={[A, M, Cc]} fill={VIO} fo={0.3 * g(1, 0.6)} />
          {/* C: crossed right-angle mark between AB and AC, then the wider arc */}
          <RMark a={A} b={B} c={Cc} s={62} o={crossO} color={RED} />
          <g opacity={crossO}>
            <Seg a={[A[0] - 16, A[1] + 62]} b={[A[0] + 30, A[1] + 12]} color={RED} w={9} />
            <Seg a={[A[0] - 16, A[1] + 12]} b={[A[0] + 30, A[1] + 62]} color={RED} w={9} />
          </g>
          <path d={`M ${arcP(a1)[0]} ${arcP(a1)[1]} A ${r} ${r} 0 0 1 ${arcP(a2)[0]} ${arcP(a2)[1]}`} fill="none" stroke={RED} strokeWidth={8} opacity={g(3, 0.5) * (1 - g(4, 0.0))} />
          <Lbl p={[A[0] + 118, A[1] + 78]} text="> 90°" size={46} color={RED} o={g(3, 0.55) * (1 - g(4, 0.0))} anchor="start" />
          {/* D: the 12-20 triangle B A A' */}
          <Pg p={[B, A, Ap]} fill={GOLD} fo={0.16 * g(5, 0.2)} />
          <Lbl p={side(B, Ap, Cc, 50)} text="20" size={52} color={GOLD} o={g(5, 0.3)} />
          {/* E: AM vs AA' */}
          <g opacity={g(6, 0.35)}>
            <Seg a={m1} b={m2} color={GREEN} w={7} />
            <Seg a={n1} b={n2} color={RED} w={7} />
          </g>
          <Lbl p={[mid(m1, m2)[0] + 40, mid(m1, m2)[1]]} text="8" size={52} color={GREEN} o={g(6, 0.4)} />
          <Lbl p={[mid(n1, n2)[0] + 50, mid(n1, n2)[1]]} text="16" size={52} color={RED} o={g(6, 0.55)} />
        </MainFig>
      </Stage>
      <TrapCard i={0} letter="A" start={c(0, 0.1)} tex={'\\dfrac12 \\cdot 12 \\cdot 8 = 48'} note="only half" noteStart={c(0, 0.7)}
        extra={<div style={{ position: 'absolute', right: 30, bottom: 14, fontSize: 40, fontWeight: 900, color: GREEN, opacity: ease(f, c(1, 0.3), 12) }}>× 2</div>} />
      <TrapCard i={1} letter="C" start={c(2, 0.1)} tex={'\\dfrac12 \\cdot 12 \\cdot 20 = 120'} note="needs a right angle at A" noteStart={c(2, 0.6)} />
      <TrapCard i={2} letter="D" start={c(4, 0.1)} tex={'\\dfrac12 \\cdot 20 \\cdot 16 = 160'} note="20 is the long side" noteStart={c(5, 0.3)} />
      <TrapCard i={3} letter="E" start={c(6, 0.1)} tex={'2 \\cdot \\dfrac12 \\cdot 12 \\cdot 16 = 192'} note="AM is only half of AA′" noteStart={c(6, 0.5)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, M } = VP;
  return (
    <>
      <Stage>
        <VarFig tags={ease(f, c(0, 0.3), 8)} tagP={Math.max(bump(f, c(0, 0.45)), bump(f, c(0, 0.75)))} dm={ease(f, c(1, 0.1), 10)} circle={ease(f, c(1, 0.4), 40)}>
          <circle cx={A[0]} cy={A[1]} r={26 * bump(f, c(1, 0.8), 24)} fill={VIO} opacity={0.35} />
          <circle cx={D[0]} cy={D[1]} r={26 * bump(f, c(1, 0.2), 16)} fill={VIO} opacity={0.35} />
          <circle cx={M[0]} cy={M[1]} r={26 * bump(f, c(1, 0.3), 16)} fill={VIO} opacity={0.35} />
        </VarFig>
      </Stage>
      <Pill x={PX} y={130} color={VIO} style={fadeUp(f, 4)}>same setup, new numbers</Pill>
      <TexRow x={PX} y={260} start={c(0, 0.3)} size={60} tex={'AB = 5'} />
      <TexRow x={PX} y={360} start={c(0, 0.6)} size={60} tex={'AC = 13'} />
      <TextRow x={PX} y={480} start={c(1, 0.3)} size={44} color={VIO}>D between B and M,<br />circle A-D-M touches AB</TextRow>
      <AreaTag x={PX} y={600} start={c(2, 0.2)} size={72} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const { A, B, C: Cc, M, Ap } = VP;
  const rev = c(3, 1) - 2;
  const done = f >= rev ? 1 : 0;
  const mid = (a: Pt, b: Pt, t: number): Pt => mix(a, b, t);
  return (
    <>
      <Stage>
        <VarFig tags={1} dm={1} circle={1} rA={g(0, 0.2, 8)} ext={g(0, 0.5, 30)} apLbl={g(0, 0.85)} ba={g(1, 0.1, 20)}>
          <Pg p={[A, B, M]} fill={GREEN} fo={0.28 * g(3, 0.15)} />
          <Lbl p={side(B, Ap, Cc, 50)} text="13" size={52} color={GOLD} o={g(1, 0.2)} />
          <Lbl p={side(M, Ap, B, 50)} text="12" size={52} color={GREEN} o={g(2, 0.2)} />
          <Lbl p={side(A, M, B, 44)} text="6" size={52} color={GREEN} o={g(2, 0.7)} />
        </VarFig>
      </Stage>
      <AreaTag x={PX} y={120} start={4} done={done} value="30" size={60} />
      <TexRow x={PX} y={240} start={c(1, 0.45)} size={52} tex={'13^2 - 5^2 = 169 - 25 = 144'} />
      <TexRow x={PX} y={350} start={c(2, 0.2)} size={58} color={GREEN} tex={"AA^{\\prime} = 12"} />
      <TexRow x={PX} y={440} start={c(2, 0.7)} size={58} color={GREEN} tex={'AM = 6'} />
      <TexRow x={PX} y={540} start={c(3, 0.25)} size={56} tex={'\\dfrac12 \\cdot 5 \\cdot 6 = 15'} />
      <div style={{ position: 'absolute', left: PX, top: 670, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, c(3, 0.55)) }}>
        <Tex tex={'2 \\times 15 ='} size={62} />
        <span style={{ fontSize: 90, fontWeight: 900, color: C.green, opacity: ease(f, rev, 8), display: 'inline-block', transform: `scale(${0.6 + 0.4 * ease(f, rev, 10)})` }}>30</span>
      </div>
      <Answer x={1730} y={560} value="30" start={rev} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t = 0, d = 12) => ease(f, c(i, t), d);
  const A: Pt = [1110, 330], B: Pt = [1020, 490], Cc: Pt = [1768, 490], M: Pt = [1394, 490], Ap: Pt = [1678, 650];
  const acM = mix(A, Cc, 0.5), baM = mix(B, Ap, 0.5);
  return (
    <>
      <Stage>
        <Card x={80} y={170} w={800} h={620} o={g(0, 0.05)} />
        <SketchCircle cx={480} cy={420} r={175} p={g(0, 0.1)} mark={g(0, 0.4)} dia={g(0, 0.7)} />
        <Card x={940} y={170} w={900} h={620} o={g(1, 0.05)} />
        <g opacity={g(1, 0.05)}>
          <Pg p={[A, B, Ap, Cc]} fill={GOLD} fo={0.14} stroke={C.ink} w={6} />
          <Pg p={[A, B, Cc]} stroke={C.ink} w={6} />
          <Seg a={A} b={M} color={GREEN} w={8} />
          <Seg a={M} b={Ap} color={GREEN} w={8} dash="14 11" p={g(1, 0.2, 24)} />
          <Seg a={A} b={Cc} color={GOLD} w={9} />
          <Seg a={B} b={Ap} color={GOLD} w={9} p={g(1, 0.5, 24)} />
          <RMark a={A} b={B} c={M} s={30} color={GREEN} />
          <Arrow a={mix(acM, baM, 0.0)} b={mix(acM, baM, 0.9)} color={GOLD} p={g(1, 0.55, 30)} />
          <Lbl p={[A[0] - 6, A[1] - 44]} text="A" />
          <Lbl p={[B[0] - 40, B[1] + 10]} text="B" />
          <Lbl p={[Cc[0] + 36, Cc[1] + 10]} text="C" />
          <Lbl p={[M[0] - 62, M[1] + 36]} text="M" />
          <Lbl p={[Ap[0] + 10, Ap[1] + 48]} text={"A′"} color={GREEN} />
        </g>
      </Stage>
      <TextRow x={140} y={650} start={c(0, 0.3)} size={42} color={C.ink}>right angle on a circle <span style={{ color: GREEN }}>→ diameter</span></TextRow>
      <TextRow x={975} y={190} start={c(1, 0.4)} size={42} color={GOLD}>copy the far side next to the right angle</TextRow>
      <SignOff start={c(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-diameter': Sol1Diameter,
  'sol1-double': Sol1Double,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: ({ scene }) => <Pause scene={scene} variant />,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the main figure with 12, 20, the tangent circle, altitude and M ticks. No A', no mark at A, no answer.
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, M, D, O, T } = P;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span style={{ color: RED }}>120?</span>]}>
      <svg viewBox="30 170 980 600" style={{ position: 'absolute', left: 500, top: 120, width: 790, height: 484 }}>
        <Pg p={[A, B, Cc]} fill={C.ink} fo={0.07} />
        <circle cx={O[0]} cy={O[1]} r={RAD} fill={VIO} fillOpacity={0.08} stroke={VIO} strokeWidth={13} />
        <Pg p={[A, B, Cc]} stroke={C.ink} w={13} />
        <Seg a={A} b={T} color={C.ink} w={11} />
        <Seg a={A} b={D} color={C.muted} w={11} dash="22 16" />
        <RMark a={D} b={A} c={Cc} s={44} color={C.ink} />
        <Ticks a={B} b={M} n={1} len={40} />
        <Ticks a={M} b={Cc} n={1} len={40} />
        <Dot p={M} color={GREEN} r={15} />
        <Dot p={A} r={14} />
        <Lbl p={side(A, B, Cc, 74)} text="12" size={110} />
        <Lbl p={side(A, Cc, B, 74)} text="20" size={110} />
        <text x={540} y={690} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={190} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
