import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Circles, Dots, Labs, pl, Pulses, QCard, RadLab } from './scenes1';
import {
  CHIME, Card, Chip, Circ, COL, Dt, FULL, FigSvg, GREEN, IC, K, L, Ln, M, ORANGE, PURPLE, Poly, RED, Reveal, Rt, SLATE, TICK, TP, TRI, TexRow, Tx, VAR, VCOL, VK, VRAD, VTP, VZ, XY, ZOOM, mid, win,
} from './parts';

const R_: XY = TP[2];

// ============================================================ sol1-square
export const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ZOOM;
  const n = (i: number, a: number) => L(scene, i, a);
  const sq = pl(f, n(2, 0.1), 40);
  const g = ease(f, n(4, 0.1), 20) * (1 - ease(f, n(4, 0.95), 10));
  return (
    <>
      <FigSvg clip="zoomclip">
        <Circles m={m} o={0.85} glow={[0, g * pl(f, n(4, 0.1), 60), 0]} />
        <Circ m={m} c={IC} r={2} color={PURPLE} w={9 + 6 * g * pl(f, n(4, 0.15), 60)} />
        <Poly m={m} pts={[K[0], TP[0], IC, TP[1]]} fill={PURPLE} op={0.25 * sq} start={n(2, 0.1)} />
        <Dots m={m} start={0} r={13} />
        <Dt m={m} p={K[0]} color={COL[0]} start={0} r={11} />
        <Ln m={m} a={IC} b={TP[0]} color={PURPLE} w={9 + 6 * pl(f, n(2, 0.15), 30)} start={n(0, 0.3)} />
        <Ln m={m} a={IC} b={TP[1]} color={PURPLE} w={9 + 6 * pl(f, n(2, 0.15), 30)} start={n(0, 0.55)} />
        <Dt m={m} p={IC} color={PURPLE} start={n(0, 0.2)} r={12} />
        <Tx m={m} p={mid(IC, TP[0])} dx={34} start={n(0, 0.5)} color={PURPLE}>r</Tx>
        <Tx m={m} p={mid(IC, TP[1])} dy={-40} start={n(0, 0.75)} color={PURPLE}>r</Tx>
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={4} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={4} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={TP[0]} color={COL[0]} w={8} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={TP[1]} color={COL[0]} w={8} start={0} dur={1} />
        <Rt m={m} p={TP[0]} d1={[0, 1]} d2={[-1, 0]} size={26} start={n(1, 0.2)} />
        <Rt m={m} p={TP[1]} d1={[1, 0]} d2={[0, -1]} size={26} start={n(1, 0.35)} />
        <Rt m={m} p={K[0]} d1={[1, 0]} d2={[0, 1]} size={26} start={n(0, 0.1)} />
        <Rt m={m} p={IC} d1={[0, -1]} d2={[-1, 0]} size={26} start={n(1, 0.8)} />
        <Tx m={m} p={mid(K[0], TP[0])} dy={46} start={n(3, 0.45)} size={56}>2</Tx>
      </FigSvg>
      <Card x={1080} y={250} w={800} size={40} start={n(1, 0.5)} end={n(3, 0)}>3 right angles, so the 4th is 90° too (360° in all)</Card>
      <Chip x={1080} y={410} start={n(2, 0.2)} color={PURPLE} solid size={60}>square</Chip>
      <TexRow x={1080} y={110} tex="r = 2" start={n(3, 0.7)} size={72} />
      <Reveal x={1080} y={545} w={300} text="B · 2" size={72} start={n(3, 0.8)} chimeAt={at(scene, 3, 1) - 12} />
      <Chip x={1080} y={690} start={n(4, 0.35)} color={ORANGE} size={64}>2 &lt; 3</Chip>
      <Chip x={1310} y={712} start={n(4, 0.6)} color={C.muted} size={34}>same size as the little circle!</Chip>
    </>
  );
};

// ============================================================ sol2-area
export const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const n = (i: number, a: number) => L(scene, i, a);
  const tint = [GREEN, ORANGE, SLATE];
  const sides: [XY, XY][] = [[K[0], K[1]], [K[0], K[2]], [K[1], K[2]]];
  const feet: XY[] = [TP[0], TP[1], R_];
  const dirs: [XY, XY][] = [[[0, 1], [1, 0]], [[1, 0], [0, 1]], [[-1.846, -0.769], [-5, 12]]];
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.4} />
        <Circ m={m} c={IC} r={2} color={PURPLE} w={8} />
        {sides.map(([a, b], i) => <Ln key={i} m={m} a={a} b={b} color={C.ink} w={6} start={0} dur={1} />)}
        <Dots m={m} start={0} r={11} />
        {sides.map(([a, b], i) => <Poly key={i} m={m} pts={[IC, a, b]} fill={tint[i]} op={0.3} start={n(1, 0.1 + 0.15 * i)} />)}
        {K.map((k, i) => <Ln key={i} m={m} a={IC} b={k} color={C.ink} w={5} start={n(0, 0.45 + 0.15 * i)} dur={12} dash="10 8" />)}
        {feet.map((p, i) => <Ln key={i} m={m} a={IC} b={p} color={PURPLE} w={7} start={n(1, 0.4 + 0.12 * i)} dur={12} />)}
        {feet.map((p, i) => <Rt key={i} m={m} p={p} d1={dirs[i][0]} d2={dirs[i][1]} size={20} start={n(1, 0.6 + 0.1 * i)} />)}
        <Tx m={m} p={mid(IC, TP[0])} dx={30} start={n(2, 0.5)} color={PURPLE} size={52}>r</Tx>
      </FigSvg>
      <TexRow x={980} y={95} tex="5 + 12 + 13 = 30" start={n(2, 0.45)} size={56} />
      <TexRow x={980} y={175} tex="\text{Area} = \dfrac{1}{2}\cdot 5\cdot r + \dfrac{1}{2}\cdot 12\cdot r" start={n(2, 0.62)} size={48} />
      <TexRow x={1090} y={305} tex="+ \dfrac{1}{2}\cdot 13\cdot r = \dfrac{1}{2}\cdot 30\cdot r = 15r" start={n(2, 0.85)} size={48} />
      <TexRow x={980} y={445} tex="\text{Area} = \dfrac{1}{2}\cdot 5\cdot 12 = 30" start={n(3, 0.5)} size={52} />
      <TexRow x={980} y={575} tex="15r = 30" start={n(4, 0.25)} size={56} />
      <TexRow x={980} y={660} tex="r = 2" start={n(4, 0.55)} size={64} color={C.green} />
      <Chip x={1230} y={668} start={n(4, 0.7)} color={C.green} solid size={50}>✓ matches</Chip>
      <Sequence from={at(scene, 4, 1) - 14} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Chip x={980} y={768} start={n(5, 0.5)} color={PURPLE} solid size={40}>works for any triangle</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const n = (i: number, a: number) => L(scene, i, a);
  const w = (i: number, j: number) => ({ start: n(i, 0), end: n(j, 0) - 2 });
  const card = (i: number, j: number, tag: string, t1: string, t2: string) => (
    <>
      <Chip x={980} y={130} {...w(i, j)} color={RED} solid size={64}>{tag}</Chip>
      <Card x={980} y={270} w={880} size={46} start={n(i, 0.25)} end={n(j, 0) - 2} color={RED}>{t1}</Card>
      <Card x={980} y={420} w={880} size={46} start={n(i, 0.6)} end={n(j, 0) - 2}>{t2}</Card>
    </>
  );
  return (
    <>
      <FigSvg clip="triclip">
        <Circles m={m} w={3} o={0.3} />
        <Circ m={m} c={IC} r={2} color={PURPLE} w={7} />
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={5} start={0} dur={1} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={5} start={0} dur={1} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={5} start={0} dur={1} />
        <Dots m={m} start={0} r={10} />
        {/* E: circle through the three centers */}
        <Circ m={m} c={[2.5, 6]} r={6.5} color={RED} w={7} dash="16 12" draw={win(f, n(0, 0.05), n(1, 0) - 2)} o={win(f, n(0, 0.05), n(1, 0) - 2)} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={RED} start={n(0, 0.2)} end={n(1, 0) - 2} r={13} />)}
        {/* D: wrong corner pieces 3, 3 (red) vs 2, 2 (green) */}
        <Ln m={m} a={K[1]} b={TP[0]} color={RED} w={12} start={n(1, 0.3)} end={n(2, 0) - 2} />
        <Ln m={m} a={K[1]} b={TP[2]} color={RED} w={12} start={n(1, 0.3)} end={n(2, 0) - 2} />
        <Ln m={m} a={K[0]} b={TP[0]} color={GREEN} w={12} start={n(1, 0.65)} end={n(2, 0) - 2} />
        <Ln m={m} a={K[0]} b={TP[1]} color={GREEN} w={12} start={n(1, 0.65)} end={n(2, 0) - 2} />
        <Tx m={m} p={mid(K[1], TP[0])} dy={46} color={RED} start={n(1, 0.35)} end={n(2, 0) - 2}>3</Tx>
        <Tx m={m} p={mid(K[1], TP[2])} dx={44} dy={14} color={RED} start={n(1, 0.4)} end={n(2, 0) - 2}>3</Tx>
        <Tx m={m} p={mid(K[0], TP[0])} dy={46} color={GREEN} start={n(1, 0.7)} end={n(2, 0) - 2}>2</Tx>
        <Tx m={m} p={mid(K[0], TP[1])} dx={-40} color={GREEN} start={n(1, 0.72)} end={n(2, 0) - 2}>2</Tx>
        {/* C: the side of length 5 */}
        <Ln m={m} a={K[0]} b={K[1]} color={RED} w={12} start={n(2, 0.2)} end={n(3, 0) - 2} />
        <Tx m={m} p={mid(K[0], K[1])} dy={50} color={RED} start={n(2, 0.3)} end={n(3, 0) - 2}>5</Tx>
        {/* A: 3 is a radius */}
        <Ln m={m} a={K[1]} b={TP[0]} color={RED} w={12} start={n(3, 0.4)} />
        <Tx m={m} p={mid(K[1], TP[0])} dy={50} color={RED} start={n(3, 0.45)}>3</Tx>
      </FigSvg>
      {card(0, 1, 'E · 13/2', 'circle through the three CENTERS', 'wrong points: ours goes through the touch points')}
      {card(1, 2, 'D · 3', 'the piece at the wrong corner', 'at the right angle the piece is 2')}
      {card(2, 3, 'C · 5/2', '5/2 = half of the side 5', 'that side is not a diameter: our circle only touches it at one point')}
      <Chip x={980} y={130} start={n(3, 0)} color={RED} solid size={64}>A · 3/2</Chip>
      <Card x={980} y={270} w={880} size={46} start={n(3, 0.2)} color={RED}>3 ÷ 2 = 3/2: cutting 3 in half</Card>
      <Card x={980} y={420} w={880} size={46} start={n(3, 0.6)}>but 3 is already a radius</Card>
    </>
  );
};

// ============================================================ variant
const VQ = 'Circles with radii 6, 7 and 8 are each externally tangent to the other two. What is the radius of the circle through the three touch points?';
const VCIRC: React.FC<{ m: M; o?: number; w?: number; draw?: number[] }> = ({ m, o = 1, w = 6, draw = [1, 1, 1] }) => (
  <>{VK.map((k, i) => <Circ key={i} m={m} c={k} r={VRAD[i]} color={VCOL[i]} w={w} o={o} draw={draw[i]} />)}</>
);
const VDIRS = [225, -45, 90];
const VLabs: React.FC<{ m: M; start: number }> = ({ m, start }) => (
  <>{[0, 1, 2].map((i) => <RadLab key={i} m={m} i={i} start={start} k={VK} rad={VRAD} col={VCOL} dirs={VDIRS} />)}</>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = [pl(f, L(scene, 0, 0.35)), pl(f, L(scene, 0, 0.5)), pl(f, L(scene, 0, 0.65))];
  return (
    <>
      <QCard x={60} y={130} w={880} size={44} text={VQ} />
      <FigSvg>
        {VK.map((k, i) => <Circ key={i} m={VAR} c={k} r={VRAD[i]} color={VCOL[i]} w={6 + 8 * g[i]} fill={0.2 * g[i]} />)}
        <VLabs m={VAR} start={0} />
        <Dots m={VAR} pts={VTP} start={0} r={11} />
        <Pulses m={VAR} pts={VTP} start={L(scene, 1, 0.5)} gap={10} />
      </FigSvg>
      <Chip x={60} y={560} start={L(scene, 2, 0.5)} color={RED} size={60}>right angle?</Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={130} w={880} size={36} text={VQ} />
    <FigSvg>
      <VCIRC m={VAR} />
      <VLabs m={VAR} start={0} />
      <Dots m={VAR} pts={VTP} start={0} r={11} />
    </FigSvg>
    <Countdown scene={scene} seconds={5} x={470} y={590} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = VZ;
  const n = (i: number, a: number) => L(scene, i, a);
  const F: XY = [5, 0];
  const dotsOn = win(f, 0, n(1, 0)) + win(f, n(4, 0.1));
  const A: XY = VK[0], B: XY = VK[1], Cc: XY = VK[2];
  return (
    <>
      <FigSvg clip="varclip">
        <VCIRC m={m} w={3} o={0.35} />
        <Poly m={m} pts={[A, F, Cc]} fill={GREEN} op={0.3} start={n(2, 0.1)} />
        <Poly m={m} pts={[F, B, Cc]} fill={ORANGE} op={0.3} start={n(2, 0.5)} />
        <Ln m={m} a={A} b={B} color={C.ink} w={7} start={n(0, 0.1)} />
        <Ln m={m} a={A} b={Cc} color={C.ink} w={7} start={n(0, 0.2)} />
        <Ln m={m} a={B} b={Cc} color={C.ink} w={7} start={n(0, 0.3)} />
        {VK.map((k, i) => <Dt key={i} m={m} p={k} color={VCOL[i]} start={0} r={11} />)}
        <g opacity={Math.min(1, dotsOn)}><Dots m={m} pts={VTP} start={0} r={11} /></g>
        <Tx m={m} p={mid(A, Cc)} dx={-48} start={n(0, 0.3)} size={56}>13</Tx>
        <Tx m={m} p={mid(A, B)} dy={50} start={n(0, 0.4)} size={56}>14</Tx>
        <Tx m={m} p={mid(B, Cc)} dx={50} start={n(0, 0.5)} size={56}>15</Tx>
        <Ln m={m} a={Cc} b={F} color={C.muted} w={6} dash="12 10" start={n(1, 0.5)} />
        <Dt m={m} p={F} color={C.ink} start={n(1, 0.3)} r={10} />
        <Rt m={m} p={F} d1={[0, 1]} d2={[-1, 0]} size={24} start={n(1, 0.75)} />
        <Tx m={m} p={mid(A, F)} dy={-46} start={n(1, 0.35)} end={n(4, 0)} size={52}>5</Tx>
        <Tx m={m} p={mid(F, B)} dy={-46} start={n(1, 0.4)} end={n(4, 0)} size={52}>9</Tx>
        <Tx m={m} p={mid(F, Cc)} dx={44} start={n(1, 0.8)} size={52}>12</Tx>
        <Circ m={m} c={[6, 4]} r={4} color={PURPLE} w={9} draw={ease(f, n(4, 0.15), 40)} />
        <Ln m={m} a={[6, 4]} b={[6, 0]} color={PURPLE} w={8} start={n(4, 0.35)} />
        <Tx m={m} p={[6, 2]} dx={34} start={n(4, 0.4)} color={PURPLE}>r</Tx>
      </FigSvg>
      <TexRow x={980} y={90} tex="6 + 7 = 13" start={n(0, 0.5)} end={n(2, 0)} size={52} />
      <TexRow x={980} y={170} tex="6 + 8 = 14" start={n(0, 0.55)} end={n(2, 0)} size={52} />
      <TexRow x={980} y={250} tex="7 + 8 = 15" start={n(0, 0.6)} end={n(2, 0)} size={52} />
      <TexRow x={980} y={350} tex="13^2 + 14^2 = 365 \neq 15^2 = 225" start={n(0, 0.8)} end={n(2, 0)} size={52} />
      <Chip x={980} y={460} start={n(0, 0.9)} end={n(2, 0)} color={RED} size={50}>no right angle</Chip>
      <TexRow x={980} y={100} tex="5^2 + 12^2 = 13^2" start={n(2, 0.4)} size={56} />
      <TexRow x={980} y={190} tex="9^2 + 12^2 = 15^2" start={n(2, 0.75)} size={56} />
      <TexRow x={980} y={290} tex="\text{Area} = \dfrac{1}{2}\cdot 14\cdot 12 = 84" start={n(3, 0.4)} size={52} />
      <TexRow x={980} y={420} tex="13 + 14 + 15 = 42" start={n(4, 0.4)} size={52} />
      <TexRow x={980} y={510} tex="\dfrac{1}{2}\cdot 42\cdot r = 21r" start={n(4, 0.6)} size={52} />
      <TexRow x={980} y={640} tex="21r = 84" start={n(4, 0.85)} size={56} />
      <Reveal x={980} y={730} w={300} text="r = 4" size={72} start={n(5, 0.2)} chimeAt={at(scene, 5, 1) - 12} />
      <Card x={1320} y={715} w={560} size={34} start={n(5, 0.6)}>r = smallest radius only with a 90° angle</Card>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = TRI;
  const n = (i: number, a: number) => L(scene, i, a);
  const o1 = 1 - ease(f, n(2, 0.02), 12);
  return (
    <>
      <FigSvg clip="triclip" o={o1}>
        <Circles m={m} w={4} o={0.7} />
        <Ln m={m} a={K[0]} b={K[1]} color={C.ink} w={7} start={n(0, 0.15)} />
        <Ln m={m} a={K[0]} b={K[2]} color={C.ink} w={7} start={n(0, 0.25)} />
        <Ln m={m} a={K[1]} b={K[2]} color={C.ink} w={7} start={n(0, 0.35)} />
        {K.map((k, i) => <Dt key={i} m={m} p={k} color={COL[i]} start={n(0, 0.1)} r={12} />)}
        <Dots m={m} start={n(0, 0.55)} r={12} />
        <Circ m={m} c={IC} r={2} color={PURPLE} w={10} draw={ease(f, n(1, 0.15), 40)} />
      </FigSvg>
      <Chip x={980} y={300} start={n(0, 0.2)} color={C.muted} size={54} end={n(2, 0)}>connect the centers</Chip>
      <Chip x={980} y={440} start={n(1, 0.3)} color={PURPLE} solid size={54} end={n(2, 0)}>new circle = inscribed circle</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

void FULL; void Labs; void Card; void Circles;
