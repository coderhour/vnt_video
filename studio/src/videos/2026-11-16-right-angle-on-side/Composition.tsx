import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-16-right-angle-on-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
// A (0,0) bottom-left, B (25,0), C (25,12), D (0,12). P = (9, 0) on AB, and (-9,12)·(16,12) = 0, so angle DPC is square.
const PX = 9;
const plane = (ox: number, oy: number, unit: number) => (p: Pt): Pt => [ox + p[0] * unit, oy - p[1] * unit];
const MP = plane(120, 560, 28); // main figure, 700 × 336 px
const PANEL = 940;
const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '14 12' : undefined} />
  );

const PolyFill: React.FC<{ pts: Pt[]; color: string; opacity: number }> = ({ pts, color, opacity }) =>
  opacity <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={opacity} />;

/** Bracket under (dy > 0) a stretch of the bottom side: line at +dy, end ticks pointing up, label below. */
const Under: React.FC<{ a: Pt; b: Pt; dy: number; color: string; opacity: number; label: string }> = ({ a, b, dy, color, opacity, label }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${a[0] + 3} ${a[1] + dy - 24} L ${a[0] + 3} ${a[1] + dy} L ${b[0] - 3} ${b[1] + dy} L ${b[0] - 3} ${b[1] + dy - 24}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[(a[0] + b[0]) / 2, a[1] + dy + 44]} text={label} color={color} size={50} />
    </g>
  );

/** The right-angle square at corner `p`, between the directions toward `a` and `b` (pixels). */
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; width?: number; opacity?: number }> = ({ p, a, b, size = 30, color = C.ink, width = 5, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const un = (q: Pt): Pt => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const u = un(a);
  const v = un(b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3 = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

type FigProps = {
  m?: (p: Pt) => Pt;
  W?: number;
  H?: number;
  px?: number;
  rect?: number;
  seg?: number;
  mark?: number;
  markHi?: number; // 0..1 pulse
  sideAB?: number;
  sideBC?: number;
  pLabel?: number;
  tintDAP?: number;
  tintPBC?: number;
  tintDPC?: number;
  glow?: number; // glow on the two slanted segments
  opacity?: number;
  labelAB?: string;
  labelBC?: string;
  children?: React.ReactNode;
};

/** The rectangle with P, DP and PC and the right-angle mark. Everything else is passed as children (drawn on top). */
const Fig: React.FC<FigProps> = ({
  m = MP, W = 25, H = 12, px = PX, rect = 1, seg = 1, mark = 1, markHi = 0, sideAB = 1, sideBC = 1, pLabel = 1,
  tintDAP = 0, tintPBC = 0, tintDPC = 0, glow = 0, opacity = 1, labelAB = String(W), labelBC = String(H), children,
}) => {
  const A = m([0, 0]);
  const B = m([W, 0]);
  const Cc = m([W, H]);
  const D = m([0, H]);
  const P = m([px, 0]);
  const rpts = [A, B, Cc, D];
  const d = `M ${rpts.map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <Stage>
      <g opacity={opacity}>
        <path d={d} fill={C.card} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rect} fillOpacity={Math.min(1, rect * 2)} />
        <PolyFill pts={[D, A, P]} color={C.violet} opacity={0.15 * tintDAP} />
        <PolyFill pts={[P, B, Cc]} color={C.primary} opacity={0.15 * tintPBC} />
        <PolyFill pts={[D, P, Cc]} color={C.amber} opacity={0.2 * tintDPC} />
        <Seg a={D} b={P} color={C.primary} width={22} progress={seg} opacity={0.3 * glow} />
        <Seg a={P} b={Cc} color={C.primary} width={22} progress={seg} opacity={0.3 * glow} />
        <Seg a={D} b={P} color={C.primary} width={9} progress={seg} />
        <Seg a={P} b={Cc} color={C.primary} width={9} progress={seg} />
        <RightMark p={P} a={D} b={Cc} size={30 + 8 * markHi} width={5 + 3 * markHi} opacity={mark} />
        <circle cx={P[0]} cy={P[1]} r={9} fill={C.ink} opacity={ease(seg, 0.2, 0.3)} />
        <Label p={[A[0] - 38, A[1] + 40]} text="A" />
        <Label p={[B[0] + 38, B[1] + 40]} text="B" />
        <Label p={[Cc[0] + 38, Cc[1] - 34]} text="C" />
        <Label p={[D[0] - 38, D[1] - 34]} text="D" />
        <Label p={[P[0], P[1] + 44]} text="P" opacity={pLabel} />
        <Label p={[(A[0] + B[0]) / 2, A[1] + 104]} text={labelAB} color={C.muted} opacity={sideAB} />
        <Label p={[Cc[0] + 52, (B[1] + Cc[1]) / 2]} text={labelBC} color={C.muted} opacity={sideBC} />
        {children}
      </g>
    </Stage>
  );
};

/** A maths line on the right panel. */
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 52, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; opacity?: number }> = ({ x, y, w, h, start, opacity = 1 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) * opacity }} />;
};

const DPPC = '\\text{DP} + \\text{PC}';

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig rect={1} seg={1} mark={1} markHi={pulse(f, 30)} sideAB={0} sideBC={0} />
      <div style={{ position: 'absolute', left: PANEL, top: 360, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '26px 48px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 34) }}>
        <Tex tex={`${DPPC} = \\,?`} size={84} />
      </div>
      <Text x={PANEL} y={560} w={900} size={50} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.55))}>
        Without finding P!
      </Text>
    </>
  );
};

const CHOICE_VALUES = ['24', '25', '35', '37', '50'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bump = (i: number) => pulse(f, at(scene, 4, 0.16 + i * 0.145), 16);
  return (
    <>
      <Fig
        sideAB={ease(f, at(scene, 1, 0.45), 10)}
        sideBC={ease(f, at(scene, 1, 0.45), 10)}
        markHi={pulse(f, at(scene, 2, 0.45), 30)}
        glow={Math.max(pulse(f, at(scene, 3, 0.1), 50), pulse(f, at(scene, 3, 0.1), 50))}
      />
      <Pill x={PANEL} y={130} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: PANEL, top: 215, width: 900, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Rectangle ABCD has{' '}
        <Mark on={at(scene, 1, 0.3)}>AB&nbsp;=&nbsp;25 and BC&nbsp;=&nbsp;12</Mark>. Point P is on side AB, and{' '}
        <Mark on={at(scene, 2, 0.3)}>angle DPC is a right angle</Mark>. What is <Mark on={at(scene, 3, 0.1)}>DP&nbsp;+&nbsp;PC</Mark>?
      </div>
      <div style={{ position: 'absolute', left: 170, top: 730, display: 'flex', gap: 24, ...fadeUp(f, 4) }}>
        {CHOICE_VALUES.map((v, i) => (
          <div key={v} style={{ background: bump(i) > 0.05 ? C.primarySoft : C.card, border: `4px solid ${bump(i) > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * bump(i)})` }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pulse(f, at(scene, 0, 0.3), 60);
  const P = MP([PX, 0]);
  const arrow = ease(f, at(scene, 1, 0.1), 12);
  return (
    <>
      <Fig glow={g} markHi={pulse(f, at(scene, 0, 0.55), 40)}>
        <g opacity={arrow}>
          <Seg a={[P[0] - 60, P[1] + 160]} b={[P[0] - 170, P[1] + 160]} color={C.amber} width={6} />
          <Seg a={[P[0] + 60, P[1] + 160]} b={[P[0] + 170, P[1] + 160]} color={C.amber} width={6} />
          <path d={`M ${P[0] - 170 + 18} ${P[1] + 160 - 12} L ${P[0] - 170} ${P[1] + 160} L ${P[0] - 170 + 18} ${P[1] + 160 + 12}`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${P[0] + 170 - 18} ${P[1] + 160 - 12} L ${P[0] + 170} ${P[1] + 160} L ${P[0] + 170 - 18} ${P[1] + 160 + 12}`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Label p={[P[0], P[1] + 160]} text="P = ?" color={C.amber} size={44} />
        </g>
      </Fig>
      <div style={{ position: 'absolute', left: PANEL, top: 360, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '26px 48px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.3)) }}>
        <Tex tex={`${DPPC} = \\,?`} size={84} />
      </div>
    </>
  );
};

const makePause = (seconds: number, y: number, fig: () => React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {fig()}
      <div style={{ position: 'absolute', left: PANEL, top: 160, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Tex tex={`\\text{What is } ${DPPC}\\,?`} size={64} />
      </div>
      <Countdown scene={scene} seconds={seconds} x={1400} y={y} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = MP([0, 0]);
  const B = MP([25, 0]);
  const D = MP([0, 12]);
  const Cc = MP([25, 12]);
  const P = MP([PX, 0]);
  const braces = ease(f, at(scene, 0, 0.3), 12);
  const rt = ease(f, at(scene, 1, 0.3), 12);
  const hiDAP = pulse(f, at(scene, 2, 0.1), 80);
  const hiPBC = pulse(f, at(scene, 3, 0.1), 80);
  const tri = ease(f, at(scene, 4, 0.15), 14);
  const dc = ease(f, at(scene, 4, 0.55), 12);
  return (
    <>
      <Fig sideAB={0} tintDAP={rt} tintPBC={rt} tintDPC={tri * 0.7} markHi={pulse(f, at(scene, 4, 0.5), 40)} glow={0}>
        <Under a={A} b={P} dy={96} color={C.violet} opacity={braces} label="x" />
        <Under a={P} b={B} dy={96} color={C.primary} opacity={braces} label="25 − x" />
        <RightMark p={A} a={[A[0] + 1, A[1]]} b={[A[0], A[1] - 1]} size={26} opacity={rt} />
        <RightMark p={B} a={[B[0] - 1, B[1]]} b={[B[0], B[1] - 1]} size={26} opacity={rt} />
        <Seg a={A} b={P} color={C.violet} width={14} opacity={hiDAP} />
        <Seg a={D} b={A} color={C.violet} width={14} opacity={hiDAP} />
        <Label p={[A[0] - 52, (A[1] + D[1]) / 2]} text="12" color={C.violet} size={50} opacity={ease(f, at(scene, 2, 0.2), 8)} />
        <Seg a={P} b={B} color={C.primary} width={14} opacity={hiPBC} />
        <Seg a={B} b={Cc} color={C.primary} width={14} opacity={hiPBC} />
        <Seg a={D} b={Cc} color={C.amber} width={13} progress={dc} />
        <Label p={[(D[0] + Cc[0]) / 2, D[1] - 46]} text="25" color={C.amber} size={52} opacity={dc} />
      </Fig>
      <Eq y={190} start={at(scene, 2, 0.45)} color={C.violet} tex="\text{DP}^2 = x^2 + 12^2" />
      <Eq y={310} start={at(scene, 3, 0.45)} color={C.primary} tex="\text{PC}^2 = (25 - x)^2 + 12^2" />
      <Eq y={460} start={at(scene, 5, 0.3)} size={58} tex="\text{DP}^2 + \text{PC}^2 = 25^2 = 625" />
      <Boxed x={PANEL - 24} y={440} w={820} h={112} start={at(scene, 5, 0.5)} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = MP([0, 0]);
  const B = MP([25, 0]);
  const D = MP([0, 12]);
  const Cc = MP([25, 12]);
  const P = MP([PX, 0]);
  const Pg = MP([16, 0]);
  const top = fadeTo(f, at(scene, 6, 0.02), 0); // the first block makes way for DP and PC
  const nine = ease(f, at(scene, 4, 0.55), 10);
  const ghost = pulse(f, at(scene, 5, 0.05), at(scene, 5, 0.95) - at(scene, 5, 0.05)) ;
  const l7 = ease(f, at(scene, 6, 0.7), 10);
  const l8 = ease(f, at(scene, 7, 0.7), 10);
  const done = at(scene, 8, 0.9);
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const Dm = mid(D, P);
  const Cm = mid(P, Cc);
  return (
    <>
      <Fig sideAB={0} tintDAP={0.6} tintPBC={0.6} markHi={0}>
        <Under a={A} b={P} dy={96} color={C.violet} opacity={1} label={nine > 0 ? '9' : 'x'} />
        <Under a={P} b={B} dy={96} color={C.primary} opacity={1} label={nine > 0 ? '16' : '25 − x'} />
        <g opacity={ghost * 0.55}>
          <Seg a={D} b={Pg} color={C.violet} width={7} dashed />
          <Seg a={Pg} b={Cc} color={C.violet} width={7} dashed />
          <circle cx={Pg[0]} cy={Pg[1]} r={9} fill={C.violet} />
          <Label p={[Pg[0], Pg[1] + 40]} text="16" color={C.violet} size={44} />
        </g>
        <Label p={[Dm[0] - 50, Dm[1] + 30]} text="15" color={C.primary} size={54} opacity={l7} />
        <Label p={[Cm[0] - 34, Cm[1] - 46]} text="20" color={C.primary} size={54} opacity={l8} />
      </Fig>
      <Eq y={170} start={at(scene, 0, 0.3)} size={50} opacity={top} tex="12^2 = 144" />
      <Eq y={170} x={PANEL + 330} start={at(scene, 0, 0.6)} size={50} opacity={top} tex="144 + 144 = 288" />
      <Eq y={255} start={at(scene, 1, 0.35)} size={50} opacity={top} tex="625 - 288 = 337" />
      <Eq y={340} start={at(scene, 1, 0.4)} size={50} color={C.violet} opacity={top} tex="x^2 + (25 - x)^2 = 337" />
      <Boxed x={PANEL - 20} y={324} w={620} h={96} start={at(scene, 1, 0.55)} opacity={top} />
      {/* guess table */}
      <div style={{ opacity: top }}>
      <div style={{ position: 'absolute', left: PANEL, top: 470, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 2, 0.55)) }}>
        <Tex tex="10,\ 15:\ \ 100 + 225 = 325" size={46} />
        <div style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 900 }}>too low</div>
      </div>
      <Text x={PANEL} y={560} w={900} size={38} weight={800} color={C.muted} style={fadeUp(f, at(scene, 3, 0.1))}>
        more uneven split → bigger total
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 620, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.7)) }}>
        <Tex tex={ease(f, at(scene, 4, 0.1), 6) > 0 ? '9,\\ 16:\\ \\ 81 + 256 = 337' : '9,\\ 16:\\ \\ ?'} size={46} />
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 900, opacity: ease(f, at(scene, 4, 0.45), 8) }}>✓</div>
      </div>
      </div>
      {/* DP, PC and the answer */}
      <Eq y={190} start={at(scene, 6, 0.1)} color={C.primary} tex="\text{DP}^2 = 81 + 144 = 225" />
      <Eq y={280} x={PANEL + 60} start={at(scene, 6, 0.65)} color={C.primary} tex="\text{DP} = 15" />
      <Eq y={400} start={at(scene, 7, 0.1)} color={C.primary} tex="\text{PC}^2 = 256 + 144 = 400" />
      <Eq y={490} x={PANEL + 60} start={at(scene, 7, 0.65)} color={C.primary} tex="\text{PC} = 20" />
      <Eq y={640} start={at(scene, 8, 0.35)} size={64} color={C.green} tex="15 + 20 = 35" />
      <Confetti x={1700} y={640} start={done} seed={7} />
      <Answer x={1700} y={640} value="35" chime={CHIME} start={done} />
      <Pill x={1580} y={790} color={C.green} style={{ ...fadeUp(f, done + 6), fontSize: 36 }}>Choice C</Pill>
    </>
  );
};

// ----- Solution 2 -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const D = MP([0, 12]);
  const Cc = MP([25, 12]);
  const P = MP([PX, 0]);
  const Pt: Pt = MP([PX, 12]);
  const dc = ease(f, at(scene, 0, 0.55), 12);
  const hgt = ease(f, at(scene, 1, 0.1), 14);
  const base = ease(f, at(scene, 3, 0.35), 10);
  return (
    <>
      <Fig tintDPC={ease(f, at(scene, 0, 0.15), 14)} sideAB={0.5} markHi={pulse(f, at(scene, 3, 0.4), 50)} glow={0}>
        <Seg a={D} b={Cc} color={C.amber} width={13} progress={dc} />
        <Label p={[(D[0] + Cc[0]) / 2, D[1] - 46]} text="25" color={C.amber} size={52} opacity={dc} />
        <Seg a={P} b={Pt} color={C.ink} width={5} progress={hgt} dashed />
        <Label p={[Pt[0] + 36, (P[1] + Pt[1]) / 2 - 40]} text="12" color={C.ink} size={50} opacity={ease(f, at(scene, 1, 0.3), 10)} />
        <Seg a={D} b={P} color={C.violet} width={14} opacity={base} />
        <Seg a={P} b={Cc} color={C.blue} width={14} opacity={base} />
        <Label p={[(D[0] + P[0]) / 2 - 42, (D[1] + P[1]) / 2 + 20]} text="DP" color={C.violet} size={46} opacity={base} />
        <Label p={[(P[0] + Cc[0]) / 2 + 52, (P[1] + Cc[1]) / 2 + 10]} text="PC" color={C.blue} size={46} opacity={base} />
      </Fig>
      <Eq y={165} start={at(scene, 2, 0.55)} tex="\text{Area} = \dfrac{1}{2} \times 25 \times 12 = 150" />
      <Eq y={330} start={at(scene, 4, 0.55)} tex="\text{Area} = \dfrac{1}{2} \times \text{DP} \times \text{PC} = 150" />
      <Eq y={500} start={at(scene, 5, 0.55)} size={56} color={C.primary} tex="\text{DP} \times \text{PC} = 2 \times 150 = 300" />
      <Eq y={620} start={at(scene, 6, 0.55)} size={56} tex="\text{DP}^2 + \text{PC}^2 = 625" />
      <Pill x={PANEL} y={715} color={C.violet} style={{ ...fadeUp(f, at(scene, 6, 0.6)), fontSize: 34, whiteSpace: 'nowrap' }}>from Pythagoras</Pill>
    </>
  );
};

/** The big square of side DP + PC (pieces 3:4), cut into DP², PC² and two DP × PC rectangles. */
const BigSquare: React.FC<{ ox: number; oy: number; s: number; cut: number; light?: number; num?: number; sideLabels?: number; size?: number }> = ({ ox, oy, s, cut, light = 0, num = 0, sideLabels = 1, size = 46 }) => {
  const a = (3 / 7) * s;
  const lab = (x: number, y: number, t: string, color: string, o: number) => <Label p={[x, y]} text={t} color={color} size={t.length > 4 ? size - 12 : size} opacity={o} />;
  return (
    <Stage>
      <g>
        <rect x={ox} y={oy} width={s} height={s} fill={C.card} stroke={C.ink} strokeWidth={6} />
        <rect x={ox} y={oy} width={a} height={a} fill={C.primary} opacity={(0.18 + 0.22 * light) * cut} />
        <rect x={ox + a} y={oy + a} width={s - a} height={s - a} fill={C.blue} opacity={(0.18 + 0.22 * light) * cut} />
        <rect x={ox + a} y={oy} width={s - a} height={a} fill={C.amber} opacity={(0.2 + 0.2 * light) * cut} />
        <rect x={ox} y={oy + a} width={a} height={s - a} fill={C.amber} opacity={(0.2 + 0.2 * light) * cut} />
        <line x1={ox + a} y1={oy} x2={ox + a} y2={oy + s * cut} stroke={C.ink} strokeWidth={5} />
        <line x1={ox} y1={oy + a} x2={ox + s * cut} y2={oy + a} stroke={C.ink} strokeWidth={5} />
        {lab(ox + a / 2, oy + a / 2, 'DP²', C.primary, cut)}
        {lab(ox + a + (s - a) / 2, oy + a + (s - a) / 2, 'PC²', C.blue, cut)}
        {lab(ox + a + (s - a) / 2, oy + a / 2, num > 0 ? '300' : 'DP × PC', C.amber, cut)}
        {lab(ox + a / 2, oy + a + (s - a) / 2, num > 0 ? '300' : 'DP × PC', C.amber, cut)}
        <g opacity={sideLabels}>
          <path d={`M ${ox} ${oy - 22} L ${ox} ${oy - 36} L ${ox + s} ${oy - 36} L ${ox + s} ${oy - 22}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Label p={[ox + s / 2, oy - 84]} text="DP + PC" size={size + 4} />
          <Label p={[ox + a / 2, oy - 8 - 0]} text="" />
          <path d={`M ${ox - 22} ${oy} L ${ox - 36} ${oy} L ${ox - 36} ${oy + s} L ${ox - 22} ${oy + s}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text transform={`translate(${ox - 80} ${oy + s / 2}) rotate(-90)`} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size + 4} textAnchor="middle" dominantBaseline="middle">DP + PC</text>
        </g>
      </g>
    </Stage>
  );
};

const Sol2b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = ease(f, at(scene, 1, 0.1), 24);
  const lit = ease(f, at(scene, 2, 0.1), 12);
  const num = ease(f, at(scene, 2, 0.5), 8) > 0.5 ? 1 : 0;
  const done = at(scene, 4, 0.9);
  const collapse = ease(f, at(scene, 3, 0.45), 10);
  return (
    <>
      <BigSquare ox={250} oy={290} s={400} cut={cut} light={lit} num={num} sideLabels={ease(f, at(scene, 0, 0.1), 14)} />
      <Eq y={175} start={at(scene, 2, 0.15)} color={C.primary} tex="\text{two squares} = 625" />
      <Eq y={265} start={at(scene, 2, 0.5)} color={C.amber} tex="\text{each rectangle} = 300" />
      <div style={{ position: 'absolute', left: PANEL, top: 365, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.35)) }}>
        <span style={{ position: 'relative', display: 'inline-block' }}>
          <span style={{ opacity: 1 - collapse }}><Tex tex="(\text{DP}+\text{PC})^2 = 625 + 300 + 300" size={52} /></span>
          <span style={{ position: 'absolute', left: 0, top: 0, opacity: collapse }}><Tex tex="(\text{DP}+\text{PC})^2 = 625 + 600" size={52} /></span>
        </span>
      </div>
      <Eq y={450} x={PANEL + 36} start={at(scene, 3, 0.7)} color={C.ink} tex="= 1225" />
      <Eq y={555} start={at(scene, 4, 0.1)} tex="35 \times 35 = 1225" />
      <Eq y={645} start={at(scene, 4, 0.55)} color={C.green} size={58} tex="\text{DP} + \text{PC} = 35" />
      <Confetti x={1730} y={700} start={done} seed={4} />
      <Answer x={1730} y={700} value="35" chime={CHIME} start={done} />
      <Pill x={1480} y={470} color={C.green} style={{ ...fadeUp(f, done + 6), fontSize: 34, whiteSpace: 'nowrap' }}>Same answer!</Pill>
      <div style={{ position: 'absolute', left: 200, top: 740, whiteSpace: 'nowrap', background: C.primary, color: '#fff', borderRadius: 28, padding: '12px 30px', fontSize: 38, lineHeight: 1.2, fontWeight: 900, ...fadeUp(f, at(scene, 5, 0.1)) }}>
        Pick it when P sits somewhere messy
      </div>
    </>
  );
};

// ----- Traps -----

const TRAP_CARDS: { choice: string; tex: string }[] = [
  { choice: 'D · 37', tex: '25 + 12 = 37' },
  { choice: 'A · 24', tex: '12 + 12 = 24' },
  { choice: 'B · 25', tex: '\\text{AP} + \\text{PB} = 25' },
  { choice: 'E · 50', tex: '25 + 25 = 50' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = MP([0, 0]);
  const B = MP([25, 0]);
  const D = MP([0, 12]);
  const Cc = MP([25, 12]);
  const P = MP([PX, 0]);
  const cardAt = [at(scene, 0, 0.2), at(scene, 1, 0.2), at(scene, 2, 0.2), at(scene, 4, 0.2)];
  const crossAt = [at(scene, 0, 0.92), at(scene, 3, 0.7), at(scene, 3, 0.8), at(scene, 5, 0.12)];
  const sides = pulse(f, at(scene, 0, 0.3), at(scene, 1, 0.1) - at(scene, 0, 0.3));
  const tags = ease(f, at(scene, 1, 0.3), 10) * fadeTo(f, at(scene, 2, 0.1), 0);
  const flat = ease(f, at(scene, 2, 0.3), 10) * fadeTo(f, at(scene, 3, 0.1), 0);
  const chk = ease(f, at(scene, 3, 0.2), 12);
  const path = ease(f, at(scene, 5, 0.2), 40);
  const cut = ease(f, at(scene, 5, 0.62), 24);
  const sideHi = Math.max(sides, 0);
  const Dm: Pt = [(D[0] + P[0]) / 2 - 50, (D[1] + P[1]) / 2];
  const Cm: Pt = [(P[0] + Cc[0]) / 2 + 52, (P[1] + Cc[1]) / 2 - 10];
  return (
    <>
      <Fig sideAB={1} tintDPC={chk * 0.7} markHi={0}>
        <Seg a={A} b={B} color={C.red} width={13} opacity={sideHi} />
        <Seg a={B} b={Cc} color={C.red} width={13} opacity={Math.max(sideHi, tags * 0)} />
        <Label p={Dm} text="12?" color={C.red} size={46} opacity={tags} />
        <Label p={Cm} text="12?" color={C.red} size={46} opacity={tags} />
        <Seg a={B} b={Cc} color={C.red} width={13} opacity={tags} />
        <Seg a={A} b={P} color={C.red} width={14} opacity={flat} />
        <Seg a={P} b={B} color={C.red} width={14} opacity={flat * 0.7} />
        <g opacity={fadeTo(f, at(scene, 5, 0.62), 0.35)}>
          <Seg a={D} b={A} color={C.amber} width={9} progress={Math.min(1, path * 3)} dashed />
          <Seg a={A} b={B} color={C.amber} width={9} progress={Math.max(0, Math.min(1, path * 3 - 1))} dashed />
          <Seg a={B} b={Cc} color={C.amber} width={9} progress={Math.max(0, path * 3 - 2)} dashed />
        </g>
        <Seg a={D} b={P} color={C.primary} width={11} progress={cut} opacity={cut > 0 ? 1 : 0} />
        <Seg a={P} b={Cc} color={C.primary} width={11} progress={Math.max(0, cut * 2 - 1)} />
      </Fig>
      {TRAP_CARDS.map((c, i) => {
        const crossed = f >= crossAt[i];
        return (
          <div key={c.choice} style={{ position: 'absolute', left: PANEL, top: 160 + i * 108, width: 880, height: 92, display: 'flex', alignItems: 'center', gap: 34, background: C.card, borderRadius: 22, border: `5px solid ${crossed ? C.red : C.red}`, padding: '0 34px', boxShadow: '0 6px 20px rgba(239,67,67,0.12)', whiteSpace: 'nowrap', ...fadeUp(f, cardAt[i], 12) }}>
            <div style={{ width: 190, fontSize: 44, fontWeight: 900, color: C.red }}>{c.choice}</div>
            <Tex tex={c.tex} size={50} color={C.ink} />
            {crossed && <div style={{ marginLeft: 'auto', width: 56, height: 56, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>}
          </div>
        );
      })}
      <Eq y={610} start={at(scene, 3, 0.25)} size={46} color={C.ink} opacity={fadeTo(f, at(scene, 5, 0.1), 0)} tex={`${DPPC} > \\text{DC} = 25`} />
      <Eq y={610} start={at(scene, 5, 0.42)} size={50} color={C.amber} tex="12 + 25 + 12 = 49" />
      <Eq y={710} start={at(scene, 5, 0.78)} size={50} color={C.primary} tex={`${DPPC} < 49`} />
    </>
  );
};

// ----- Variant -----

const VW = 18;
const VH = 7;
const VPX = 9 - Math.sqrt(32); // x² − 18x + 49 = 0; about 3.34, never shown as a number
const MV = plane(190, 470, 28);

const VariantFig: React.FC<Partial<FigProps>> = (p) => <Fig m={MV} W={VW} H={VH} px={VPX} {...p} />;

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const show = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <VariantFig rect={ease(f, at(scene, 0, 0.3), 18)} seg={show} mark={show} sideAB={ease(f, at(scene, 0, 0.55), 10)} sideBC={ease(f, at(scene, 0, 0.55), 10)} pLabel={show} markHi={pulse(f, at(scene, 1, 0.25), 40)} />
      <Pill x={PANEL} y={200} color={C.violet} style={fadeUp(f, at(scene, 0, 0.1))}>Your turn!</Pill>
      <Text x={PANEL} y={300} w={900} size={48} weight={800} style={fadeUp(f, at(scene, 0, 0.5))}>
        New rectangle: AB = 18 and BC = 7
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 480, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '26px 48px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.55)) }}>
        <Tex tex={`${DPPC} = \\,?`} size={80} />
      </div>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = MV([0, 0]);
  const P = MV([VPX, 0]);
  const Pt: Pt = MV([VPX, VH]);
  const done = at(scene, 5, 0.9);
  const hgt = ease(f, at(scene, 1, 0.15), 14);
  return (
    <>
      <VariantFig>
        <Under a={A} b={P} dy={96} color={C.violet} opacity={ease(f, at(scene, 0, 0.2), 10)} label="x" />
        <Seg a={P} b={Pt} color={C.ink} width={5} progress={hgt} dashed />
        <Label p={[Pt[0] + 36, (P[1] + Pt[1]) / 2 - 20]} text="7" color={C.ink} size={50} opacity={ease(f, at(scene, 1, 0.3), 10)} />
      </VariantFig>
      <Text x={120} y={640} w={800} size={40} weight={800} color={C.amber} style={fadeUp(f, at(scene, 0, 0.3))}>
        x is not a whole number
      </Text>
      <Pill x={500} y={740} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.7)), fontSize: 36 }}>area trick</Pill>
      <Eq y={165} start={at(scene, 1, 0.55)} tex="\dfrac{1}{2} \times 18 \times 7 = 63" />
      <Eq y={310} start={at(scene, 2, 0.5)} color={C.primary} tex="\text{DP} \times \text{PC} = 2 \times 63 = 126" />
      <Eq y={410} start={at(scene, 3, 0.55)} tex="\text{DP}^2 + \text{PC}^2 = 18^2 = 324" />
      <Eq y={505} start={at(scene, 4, 0.2)} tex="(\text{DP} + \text{PC})^2 = 324 + 2 \times 126" />
      <Eq y={590} x={PANEL + 36} start={at(scene, 4, 0.6)} tex="= 324 + 252 = 576" />
      <Eq y={680} start={at(scene, 5, 0.15)} tex="24 \times 24 = 576" />
      <Eq y={765} x={PANEL} start={at(scene, 5, 0.6)} color={C.green} size={50} tex="\text{DP} + \text{PC} = 24" />
      <Confetti x={1740} y={715} start={done} seed={9} />
      <Answer x={1740} y={715} value="24" chime={CHIME} start={done} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cardOut = fadeTo(f, at(scene, 2, 0.02));
  const sq = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Eq y={200} start={at(scene, 0, 0.05)} color={C.primary} tex="\text{DP}^2 + \text{PC}^2" />
        <Text x={PANEL + 540} y={212} w={500} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.15))}>Pythagoras</Text>
        <Eq y={330} start={at(scene, 0, 0.5)} color={C.amber} tex="\text{DP} \times \text{PC}" />
        <Text x={PANEL + 540} y={342} w={500} size={42} weight={800} color={C.muted} style={fadeUp(f, at(scene, 0, 0.6))}>area, two ways</Text>
        <div style={{ opacity: sq }}>
          <BigSquare ox={250} oy={290} s={400} cut={1} light={0} sideLabels={sq} />
        </div>
        <Eq y={500} start={at(scene, 1, 0.5)} size={58} color={C.green} tex="(\text{DP} + \text{PC})^2" />
        <Eq y={610} start={at(scene, 1, 0.75)} size={50} tex="\text{side} = \text{DP} + \text{PC}" />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 520, () => <Fig />),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  sol2b: Sol2b,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 620, () => <VariantFig />),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the 25 × 12 rectangle with P, DP and PC. No answer, no 9 / 16 / 15 / 20.
export const Thumb: React.FC = () => {
  const m = plane(30, 390, 22);
  const A = m([0, 0]);
  const B = m([25, 0]);
  const Cc = m([25, 12]);
  const D = m([0, 12]);
  const P = m([9, 0]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['No need', <span key="p">to find <span style={{ color: C.primary }}>P</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${[A, B, Cc, D].map((p) => p.join(' ')).join(' L ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={D} b={P} color={C.primary} width={13} />
        <Seg a={P} b={Cc} color={C.primary} width={13} />
        <RightMark p={P} a={D} b={Cc} size={34} width={6} />
        <circle cx={P[0]} cy={P[1]} r={11} fill={C.ink} />
        <Label p={[(D[0] + Cc[0]) / 2, D[1] - 44]} text="25" size={60} />
        <Label p={[Cc[0] + 44, (B[1] + Cc[1]) / 2]} text="12" size={60} />
        <Label p={[P[0], P[1] + 48]} text="P" size={60} color={C.primary} />
        <g>
          <rect x={50} y={490} width={520} height={100} rx={26} fill={C.card} />
          <text x={310} y={542} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="middle">DP + PC = ?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
