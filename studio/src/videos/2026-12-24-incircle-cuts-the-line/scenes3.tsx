import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import {
  Base, Chip, Dt, FigSvg, G, GREEN, L, Ln, M, ORANGE, Pieces, PURPLE, QuestionCard, Reveal, RED, SLATE, Svg, TICK, TexRow, Tx, V, VM, XY, ZOOM, mid, pulse, P2,
} from './parts';

const VP: XY = [100, 0];
void VP;
const VFig: React.FC<{ colored?: number; m?: M; pStart?: number }> = ({ colored, m = VM, pStart }) => (
  <FigSvg>
    <Base m={m} v rt={0} />
    <Tx m={m} p={V.A} dy={-40} dx={-8} start={0} size={52}>A</Tx>
    <Tx m={m} p={V.C} dx={-36} dy={36} start={0} size={52}>C</Tx>
    <Tx m={m} p={V.B} dx={40} dy={8} start={0} size={52}>B</Tx>
    <Tx m={m} p={[0, 6]} dx={-46} start={0} end={pStart} size={56}>12</Tx>
    {pStart !== undefined && (
      <>
        <Ln m={m} a={V.A} b={[0, 5]} color={ORANGE} w={14} start={pStart} />
        <Dt m={m} p={[0, 5]} color={ORANGE} start={pStart} r={11} />
        <Tx m={m} p={[0, 5]} dx={-40} start={pStart} color={ORANGE} size={52}>P</Tx>
        <Tx m={m} p={[0, 8.5]} dx={-46} start={pStart} color={ORANGE} size={56}>7</Tx>
      </>
    )}
    <Tx m={m} p={[17.5, 0]} dy={50} start={0} size={56}>35</Tx>
    <Tx m={m} p={[17.5, 6]} dx={42} dy={-62} start={0} size={56}>37</Tx>
    <Dt m={m} p={V.D} color={C.ink} start={0} r={9} />
    <Tx m={m} p={V.D} dy={48} start={0} size={48}>D</Tx>
    <Ln m={m} a={V.A} b={V.D} color={C.ink} w={6} start={0} />
    {colored !== undefined && (
      <>
        <Ln m={m} a={V.A} b={V.X} color={PURPLE} w={9} start={colored} />
        <Ln m={m} a={V.X} b={V.D} color={GREEN} w={9} start={colored} />
      </>
    )}
    <Dt m={m} p={V.X} color={C.ink} start={0} r={9} />
    <Tx m={m} p={V.X} dx={34} dy={-24} start={0} size={48}>X</Tx>
  </FigSvg>
);

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={90} w={1760} size={42} variant />
    <VFig />
    <Chip x={1180} y={470} start={L(scene, 1, 0.6)} color={GREEN} solid size={64}>XD = ?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={80} y={90} w={1760} size={42} variant />
    <VFig />
    <Countdown scene={scene} seconds={5} x={1400} y={720} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const x = 1060;
  const g1 = L(scene, 2, 0) - 4;
  return (
    <>
      <VFig colored={L(scene, 3, 0.5)} pStart={L(scene, 2, 0.1)} />
      <TexRow x={x} y={115} tex="(12 - r) + (35 - r) = 37" start={L(scene, 0, 0.3)} end={g1} size={54} />
      <TexRow x={x} y={205} tex="47 - 2r = 37" start={L(scene, 0, 0.6)} end={g1} size={54} />
      <TexRow x={x} y={295} tex="r = 5" start={L(scene, 0, 0.85)} end={g1} size={60} color="#16a34a" />
      <TexRow x={x} y={395} tex="CD = 5" start={L(scene, 1, 0.15)} end={g1} size={54} />
      <TexRow x={x} y={485} tex="5^2 + 12^2 = 169" start={L(scene, 1, 0.4)} end={g1} size={54} />
      <TexRow x={x} y={575} tex="AD = 13" start={L(scene, 1, 0.75)} end={g1} size={60} color="#16a34a" />
      <TexRow x={x} y={115} tex="AP = 12 - 5 = 7" start={L(scene, 2, 0.35)} size={54} />
      <TexRow x={x} y={205} tex="AX \cdot 13 = 7^2 = 49" start={L(scene, 2, 0.7)} size={54} />
      <TexRow x={x} y={290} tex="AX = \dfrac{49}{13}" start={L(scene, 3, 0.15)} size={54} />
      <TexRow x={x} y={290 + 120} tex="AD = 13 = \dfrac{169}{13}" start={L(scene, 3, 0.55)} size={54} />
      <TexRow x={x} y={570} tex="XD = \dfrac{169}{13} - \dfrac{49}{13} = \dfrac{120}{13}" start={L(scene, 4, 0.3)} size={54} color="#16a34a" />
      <Reveal x={1400} y={720} w={360} text="120/13" size={64} start={L(scene, 4, 0.75)} chimeAt={at(scene, 4, 1) - 12} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // general picture, drawn in pixels
  const S: XY = [150, 720], Oc: XY = [700, 470], r = 200;
  const dx = Oc[0] - S[0], dy = Oc[1] - S[1];
  const d = Math.hypot(dx, dy), base = Math.atan2(dy, dx);
  const tl = Math.sqrt(d * d - r * r);
  const ta = base - Math.asin(r / d); // tangent direction (upper side)
  const T1: XY = [S[0] + tl * Math.cos(ta), S[1] + tl * Math.sin(ta)];
  const sa = base + 0.16; // secant direction
  const proj = d * Math.cos(sa - base), perp = d * Math.sin(sa - base), hh = Math.sqrt(r * r - perp * perp);
  const N: XY = [S[0] + (proj - hh) * Math.cos(sa), S[1] + (proj - hh) * Math.sin(sa)];
  const F: XY = [S[0] + (proj + hh) * Math.cos(sa), S[1] + (proj + hh) * Math.sin(sa)];
  const gen = 1 - ease(f, L(scene, 1, 0.02), 12);
  const gr = (a: number, b: number) => ease(f, L(scene, 0, a), b);
  const seg = (p: XY, q: XY, t: number, color: string, w: number) => <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * t} y2={p[1] + (q[1] - p[1]) * t} stroke={color} strokeWidth={w} strokeLinecap="round" />;
  const off = (p: XY, q: XY, k: number): [XY, XY] => {
    const L2 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = -(q[1] - p[1]) / L2, ny = (q[0] - p[0]) / L2;
    return [[p[0] + nx * k, p[1] + ny * k], [q[0] + nx * k, q[1] + ny * k]];
  };
  const [n1, n2] = off(S, N, 46);
  const [f1, f2] = off(S, F, 110);
  const lab = (p: XY, s: string, color: string, dx2 = 0, dy2 = 0) => (
    <text x={p[0] + dx2} y={p[1] + dy2} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={color} stroke="#fff" strokeWidth={10} paintOrder="stroke">{s}</text>
  );
  const bracket = (p: XY, q: XY, color: string, t: number) => {
    const L2 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const nx = -(q[1] - p[1]) / L2, ny = (q[0] - p[0]) / L2;
    return <polyline points={`${p[0] - nx * 12},${p[1] - ny * 12} ${p[0]},${p[1]} ${p[0] + (q[0] - p[0]) * t},${p[1] + (q[1] - p[1]) * t} ${p[0] + (q[0] - p[0]) * t - nx * 12 * (t > 0.99 ? 1 : 0)},${p[1] + (q[1] - p[1]) * t - ny * 12 * (t > 0.99 ? 1 : 0)}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <>
      <Svg o={gen}>
        <circle cx={Oc[0]} cy={Oc[1]} r={r} fill="rgba(60,131,246,0.07)" stroke={SLATE} strokeWidth={6} />
        <circle cx={S[0]} cy={S[1]} r={11} fill={C.ink} />
        {seg(S, T1, gr(0.15, 20), ORANGE, 10)}
        {seg(S, F, gr(0.4, 20), C.ink, 7)}
        {gr(0.4, 20) > 0.99 && <line x1={S[0]} y1={S[1]} x2={N[0]} y2={N[1]} stroke={PURPLE} strokeWidth={11} strokeLinecap="round" />}
        {gr(0.65, 14) > 0 && bracket(n1, n2, PURPLE, gr(0.65, 14))}
        {gr(0.8, 14) > 0 && bracket(f1, f2, C.ink, gr(0.8, 14))}
        <g opacity={gr(0.2, 10)}>{lab(mid(S, T1), 'tangent', ORANGE, -70, -50)}</g>
        <g opacity={gr(0.7, 10)}>{lab(mid(n1, n2), 'near', PURPLE, -10, 40)}</g>
        <g opacity={gr(0.85, 10)}>{lab(mid(f1, f2), 'far', C.ink, 30, 44)}</g>
      </Svg>
      <TexRow x={1000} y={200} tex="\text{tangent}^2 = \text{near} \times \text{far}" start={L(scene, 0, 0.5)} end={L(scene, 1, 0.02)} size={64} />
      <FigSvg o={1 - gen} cw={680}>
        <Base m={ZOOM} rt={0} />
        <Tx m={ZOOM} p={G.A} dy={-30} dx={-8} start={0}>A</Tx>
        <Tx m={ZOOM} p={G.C} dx={-38} dy={38} start={0}>C</Tx>
        <Tx m={ZOOM} p={G.D} dy={44} start={0}>D</Tx>
        <Pieces m={ZOOM} start={0} glowD={pulse(f, L(scene, 1, 0.3), 60)} />
        <Dt m={ZOOM} p={G.X} color={C.ink} start={0} />
        <Tx m={ZOOM} p={G.X} dx={-38} dy={-6} start={0}>X</Tx>
      </FigSvg>
      <Chip x={720} y={200} start={L(scene, 1, 0.3)} color={GREEN} solid size={64}>XD: the part inside</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      {void RED}{void ORANGE}{void P2}
    </>
  );
};
