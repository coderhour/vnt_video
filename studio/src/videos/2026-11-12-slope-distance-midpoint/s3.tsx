import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { F, GridLines, Ln, MidDot, RAngle, RowT, TexAt, wt } from './fig';
import { GBase, GK, GM, GP, GQ, GV, Txt } from './figg';
import { QCard, T } from './s2';
import { AMB, BLU, Chime, GRN, MID, Mk, Say, Tag, TICK, Ticks, VIO, tD, tM, tMid, tRise, tRun, view, win } from './parts';

const RED = C.red;
const SLATE = '#94a3b8';

// =====================================================================================
// Figure E3: the crease (rectangle 8 x 4, 70 px per unit)
// =====================================================================================
export const E3V = view(200, 780, 80);
const E3A: Pt = [0, 0];
const E3B: Pt = [8, 0];
const E3C: Pt = [8, 4];
const E3D: Pt = [0, 4];
const CR1: Pt = [5, 0]; // crease ends
const CR2: Pt = [3, 4];
const NRM = [2 / Math.sqrt(5), 1 / Math.sqrt(5)];

/** Point p reflected over the crease by fraction s (a paper fold seen edge-on: the normal part scales by 1 - 2s). */
const fold = (p: Pt, s: number): Pt => {
  const d = (p[0] - CR1[0]) * NRM[0] + (p[1] - CR1[1]) * NRM[1];
  return [p[0] - s * 2 * d * NRM[0], p[1] - s * 2 * d * NRM[1]];
};

type E3P = { eightX?: number; draw?: number; fs?: number; coords?: boolean; crease?: number; q?: number; creaseColor?: string; creaseW?: number; sides?: number; labelsO?: number };
export const E3Base: React.FC<E3P> = ({ eightX = 4, draw = 1, fs = 0, coords = false, crease = 0, q = 0, creaseColor = C.ink, creaseW = 6, sides = 1, labelsO = 1 }) => {
  const m = E3V;
  const f = useCurrentFrame();
  const flap = [E3A, CR1, CR2, E3D].map((p) => m(fold(p, fs)).join(',')).join(' ');
  const Ap = m(fold(E3A, fs));
  const Dp = m(fold(E3D, fs));
  const Cp = m(E3C);
  return (
    <>
      <Stage>
        <polygon points={[E3A, E3B, E3C, E3D].map((p) => m(p).join(',')).join(' ')} fill={C.card} opacity={Math.min(1, draw * 2)} />
        <Ln m={m} a={E3A} b={E3B} p={Math.min(1, draw * 4)} color={C.ink} w={7} />
        <Ln m={m} a={E3B} b={E3C} p={Math.max(0, Math.min(1, draw * 4 - 1))} color={C.ink} w={7} />
        <Ln m={m} a={E3C} b={E3D} p={Math.max(0, Math.min(1, draw * 4 - 2))} color={C.ink} w={7} />
        <Ln m={m} a={E3D} b={E3A} p={Math.max(0, Math.min(1, draw * 4 - 3))} color={C.ink} w={7} />
        {fs > 0.001 && <polygon points={flap} fill={AMB} fillOpacity={0.4} stroke={AMB} strokeWidth={6} strokeLinejoin="round" />}
        <Ln m={m} a={CR1} b={CR2} p={crease} color={creaseColor} w={creaseW} dash={creaseColor === C.ink ? '16 11' : undefined} />
        {fs > 0.001 && <Txt p={[Dp[0], Dp[1] - 4]} text="" />}
        <g opacity={sides}>
          <Txt p={[m([eightX, 0])[0], m([eightX, 0])[1] + 40]} text="8" size={48} o={Math.min(1, draw * 3)} />
          <Txt p={[m([0, 2])[0] - 36, m([0, 2])[1]]} text="4" size={48} o={Math.min(1, draw * 3)} />
        </g>
        {!coords && labelsO > 0 && (
          <>
            <Txt p={[Ap[0] - 26, Ap[1] + 30]} text="A" size={52} o={Math.min(1, draw * 3) * labelsO} color={fs > 0.5 ? AMB : C.ink} />
            <Txt p={[Cp[0] + 30, Cp[1] - 26]} text="C" size={52} o={Math.min(1, draw * 3) * labelsO} />
          </>
        )}
        {coords && (
          <>
            <Txt p={[m(E3A)[0], m(E3A)[1] + 44]} text="A(0, 0)" size={44} />
            <Txt p={[Cp[0], Cp[1] - 40]} text="C(8, 4)" size={44} />
          </>
        )}
      </Stage>
      {q > 0 && <TexAt p={[m([4.75, 2.1])[0], m([4.75, 2.1])[1]]} tex="\color{#333333}?" size={80} o={q} />}
      {void f}
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFold = wt(scene, 1, 'Fold it');
  const tUn = wt(scene, 1, 'How long is');
  const s = F(f, tFold + 4, 45) - F(f, tUn, 45);
  const land = pulse2(f, tFold + 44, 22);
  const Cp = E3V(E3C);
  return (
    <>
      <E3Base draw={F(f, at(scene, 0, 0.05), 40)} fs={s} crease={F(f, tFold + 4, 14)} q={F(f, tFold + 60, 12)} />
      {land > 0 && (
        <Stage>
          <circle cx={Cp[0]} cy={Cp[1]} r={14 + 40 * land} fill={AMB} opacity={0.4 * (1 - land)} />
        </Stage>
      )}
      <QCard size={42}>
        A paper rectangle is {T('8', 42)} wide and {T('4', 42)} tall. Fold it so corner A lands exactly on the opposite corner, C. How long is the crease?
      </QCard>
    </>
  );
};
const pulse2 = (f: number, a: number, d: number) => (f < a || f > a + d ? 0 : (f - a) / d);

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <E3Base crease={1} q={1} />
    <QCard y={150} size={42}>
      A paper rectangle is {T('8', 42)} wide and {T('4', 42)} tall. Fold it so corner A lands exactly on the opposite corner, C. How long is the crease?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = E3V;
  const A = m(E3A);
  const C_ = m(E3C);
  const Mp = m([4, 2]);
  const t3 = at(scene, 3, 0);
  const t5 = at(scene, 5, 0);
  const t8 = at(scene, 8, 0);
  const t10 = at(scene, 10, 0);
  const t11 = at(scene, 11, 0);
  const t7 = at(scene, 7, 0);
  const t12b = 99999;
  const tAns = wt(scene, 12, 'two root five', 0.04);
  const axes = F(f, at(scene, 0, 0.55), 14);
  const eq = F(f, at(scene, 2, 0.1), 12) * (1 - F(f, t3, 10));
  const acO = F(f, at(scene, 3, 0.1), 14);
  const fade10 = 1 - 0.9 * F(f, t10, 10);
  const fade11 = 1 - F(f, t11, 10);
  const checkO = F(f, t10, 10) * fade11;
  const mp = pop(f, wt(scene, 5, 'the point four'));
  const hit1 = pop(f, wt(scene, 8, 'x equals five'));
  const hit2 = pop(f, wt(scene, 9, 'three, four'));
  const dotT = (p: Pt, s: number, col = C.ink) => (s > 0 ? <circle cx={m(p)[0]} cy={m(p)[1]} r={10 * s} fill={col} /> : null);
  const green = F(f, wt(scene, 11, 'rise four'), 12);
  const ansP = pop(f, tAns);
  const q1 = F(f, wt(scene, 7, 'one right'), 8);
  return (
    <>
      <E3Base coords eightX={7} crease={1} q={0} creaseColor={mixc(green)} creaseW={6 + 5 * green} />
      <Stage>
        {/* axes under the rectangle */}
        <g opacity={axes}>
          <Ln m={m} a={[-0.7, 0]} b={[8.7, 0]} color={C.ink} w={3} o={0.5} />
          <Ln m={m} a={[0, -0.7]} b={[0, 4.7]} color={C.ink} w={3} o={0.5} />
        </g>
        {/* line 3: every crease point is as far from A as from C */}
        <g opacity={eq}>
          <Ln m={m} a={[4.5, 1]} b={E3A} color={C.ink} w={5} dash="10 9" />
          <Ln m={m} a={[4.5, 1]} b={E3C} color={C.ink} w={5} dash="10 9" />
          <Ticks p={m([4.5, 1])} q={A} n={2} color={C.ink} />
          <Ticks p={m([4.5, 1])} q={C_} n={2} color={C.ink} />
          <circle cx={m([4.5, 1])[0]} cy={m([4.5, 1])[1]} r={10} fill={C.ink} />
        </g>
        {/* line 4: AC, right angle, equal halves */}
        <Ln m={m} a={E3A} b={E3C} p={acO} color={SLATE} w={8} o={0.9} />
        <RAngle m={m} c={[4, 2]} a={[6, 3]} b={[3, 4]} o={pop(f, at(scene, 3, 0.45)) > 0.3 ? 1 : 0} s={20} />
        <g opacity={F(f, at(scene, 3, 0.55), 10)}>
          <Ticks p={A} q={Mp} n={2} color={C.ink} />
          <Ticks p={Mp} q={C_} n={2} color={C.ink} />
        </g>
        <MidDot p={Mp} color={MID} s={mp} />
        {mp > 0 && <Txt p={[m([4.05, 2.75])[0], m([4.05, 2.75])[1]]} text="M" color={MID} size={52} o={Math.min(1, mp)} />}
        {/* lines 8-9: steps of the crease slope from M */}
        <g opacity={fade10}>
          <Ln m={m} a={[4, 2]} b={[5, 2]} p={F(f, at(scene, 8, 0.05), 14)} color={VIO} w={9} arrow />
          <Ln m={m} a={[5, 2]} b={[5, 0]} p={F(f, at(scene, 8, 0.25), 18)} color={AMB} w={9} arrow />
          <Txt p={[m([4.5, 1.6])[0], m([4.5, 1.6])[1]]} text="1" color={VIO} size={44} o={F(f, at(scene, 8, 0.05), 8)} />
          <Txt p={[m([5.35, 1.0])[0], m([5.35, 1.0])[1]]} text="2" color={AMB} size={44} o={F(f, at(scene, 8, 0.25), 8)} />
          <Ln m={m} a={[4, 2]} b={[3, 2]} p={F(f, at(scene, 9, 0.05), 14)} color={VIO} w={9} arrow />
          <Ln m={m} a={[3, 2]} b={[3, 4]} p={F(f, at(scene, 9, 0.25), 18)} color={AMB} w={9} arrow />
          <Txt p={[m([3.5, 1.6])[0], m([3.5, 1.6])[1]]} text="1" color={VIO} size={44} o={F(f, at(scene, 9, 0.05), 8)} />
          <Txt p={[m([2.62, 3.0])[0], m([2.62, 3.0])[1]]} text="2" color={AMB} size={44} o={F(f, at(scene, 9, 0.25), 8)} />
        </g>
        {dotT([5, 0], hit1)}
        {dotT([3, 4], hit2)}
        {hit1 > 0 && <Txt p={[m([5, 0])[0], m([5, 0])[1] + 40]} text="(5, 0)" anchor="middle" size={44} o={Math.min(1, hit1) * fade11} />}
        {hit2 > 0 && <Txt p={[m([3, 4])[0], m([3, 4])[1] - 40]} text="(3, 4)" size={44} o={Math.min(1, hit2) * fade11} />}
        {/* line 10: check */}
        <g opacity={checkO}>
          <Ln m={m} a={[5, 0]} b={[0, 0]} p={F(f, wt(scene, 10, 'five from A') - 10, 16)} color={GRN} w={9} o={0.8} />
          <Txt p={[m([2.5, 0])[0], m([2.5, 0])[1] + 44]} text="5" color={GRN} size={48} o={F(f, wt(scene, 10, 'five from A'), 8)} />
          <Ln m={m} a={[5, 0]} b={[8, 0]} p={F(f, wt(scene, 10, 'three across') - 6, 14)} color={VIO} w={9} arrow />
          <Ln m={m} a={[8, 0]} b={[8, 4]} p={F(f, wt(scene, 10, 'four up') - 6, 16)} color={AMB} w={9} arrow />
          <Txt p={[m([6.5, 0])[0], m([6.5, 0])[1] - 34]} text="3" color={VIO} size={44} o={F(f, wt(scene, 10, 'three across'), 8)} />
          <Txt p={[m([7.6, 2])[0], m([7.6, 2])[1]]} text="4" color={AMB} size={44} o={F(f, wt(scene, 10, 'four up'), 8)} />
          <Ln m={m} a={[5, 0]} b={E3C} p={F(f, wt(scene, 10, 'five again') - 14, 18)} color={GRN} w={9} o={0.9} />
          <Txt p={[m([5.8, 1.9])[0], m([5.8, 1.9])[1]]} text="5" color={GRN} size={48} o={F(f, wt(scene, 10, 'five again'), 8)} />
        </g>
        {/* line 11: the crease staircase */}
        <g opacity={F(f, t11, 6)}>
          <Ln m={m} a={[5, 0]} b={[3, 0]} p={F(f, wt(scene, 11, 'run two') - 4, 14)} color={VIO} w={10} arrow />
          <Ln m={m} a={[3, 0]} b={[3, 4]} p={F(f, wt(scene, 11, 'rise four') - 4, 16)} color={AMB} w={10} arrow />
          <Txt p={[m([4, 0])[0], m([4, 0])[1] - 34]} text="2" color={VIO} size={44} o={F(f, wt(scene, 11, 'run two'), 8)} />
          <Txt p={[m([2.62, 2])[0], m([2.62, 2])[1] + 0]} text="4" color={AMB} size={44} o={F(f, wt(scene, 11, 'rise four'), 8)} />
        </g>
        {ansP > 0 && <Txt p={[m([4.3, 3.3])[0] + 50, m([4.3, 3.3])[1]]} text="" />}
      </Stage>
      {ansP > 0 && <TexAt p={[m([1.6, 3.15])[0], m([1.6, 3.15])[1]]} tex={`${tD('2\\sqrt{5}')}`} size={70 * (0.85 + 0.15 * Math.min(1, ansP))} o={Math.min(1, ansP)} bg />}
      {void [q1, Confetti]}
      {/* panel rows */}
      <RowT
        x={940}
        y={120}
        size={68}
        out={t11}
        tex={(ff) => `\\Bigl( \\dfrac{0 + 8}{2}, ${ff >= wt(scene, 5, 'four over two') ? '\\dfrac{0 + 4}{2}' : '\\phantom{\\dfrac{0 + 4}{2}}'} \\Bigr) ${ff >= wt(scene, 5, 'is four') ? '= (4,' : '\\phantom{= (4,}'} ${ff >= wt(scene, 5, 'is two') ? '2)' : '\\phantom{2)}'}`}
        start={t5 + 4}
      />
      <RowT x={940} y={350} size={72} out={t7} parts={[[`${tM('m_{AC}')} = \\dfrac{${tRise('4')}}{${tRun('8')}}`, wt(scene, 6, 'rise four over run eight')], ['= \\dfrac{1}{2}', wt(scene, 6, 'one half', 0.09)]]} />
      <RowT x={940} y={580} size={76} out={t7} parts={[[`${tM('m')} = -2`, wt(scene, 6, 'negative two', 0.095)]]} />
      <RowT x={940} y={400} size={84} out={t8} parts={[[`${tM('-2')} = \\dfrac{${tRise('-2')}}{${tRun('1')}}`, wt(scene, 7, 'one right')]]} />
      <RowT x={940} y={300} size={80} out={t12b} start={at(scene, 12, 0.03)}
        tex={(ff) => `\\sqrt{${tRun('2^2')} + ${tRise('4^2')}} ${ff >= wt(scene, 12, 'is twenty') ? '= \\sqrt{20}' : '\\phantom{= \\sqrt{20}}'}`} />
      <RowT x={940} y={470} size={128} parts={[[`= ${tD('2\\sqrt{5}')}`, tAns]]} sc={1 + 0.15 * Math.max(0, 1 - (f - tAns) / 20)} />
      <Chime at={at(scene, 12, 1) - 6} />
      <Confetti x={m([4.3, 3.3])[0] + 40} y={m([4.3, 3.3])[1]} start={tAns + 4} seed={21} />
      {void [BLU, win, ease, MID, GBase, GK, GM, GP, GQ, GV, GridLines, Tag, Mk, tMid]}
    </>
  );
};
const mixc = (g: number) => (g <= 0.01 ? C.ink : `rgb(${Math.round(51 + (12 - 51) * g)},${Math.round(51 + (194 - 51) * g)},${Math.round(51 + (129 - 51) * g)})`);

// =====================================================================================
// Traps
// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = GV;
  const P = m(GP);
  const K = m(GK);
  const Q = m(GQ);
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const t4 = at(scene, 4, 0);
  const gO = 1 - F(f, t1, 10) + F(f, t2, 10) * (1 - F(f, t4, 10));
  const lines2 = F(f, t1, 10) * (1 - F(f, t2, 10)) + F(f, t4, 10);
  const lines2a = F(f, t1, 10) * (1 - F(f, t2, 10));
  const flat = F(f, t4, 10);
  const c1 = (hex: string, s: string) => `\\colorbox{${hex}}{$${s}$}`;
  return (
    <>
      {/* Figure G: traps 1 and 3 */}
      <Stage>
        <g opacity={Math.min(1, gO)}>
          <GBase />
          <Ln m={m} a={GP} b={GK} color={VIO} o={1 - F(f, t2, 10)} arrow />
          <Ln m={m} a={GK} b={GQ} color={AMB} o={1 - F(f, t2, 10)} arrow />
          <Ln m={m} a={GP} b={GQ} color={BLU} w={8} />
          <Txt p={[(P[0] + K[0]) / 2, P[1] - 44]} text="run 6" color={VIO} o={1 - F(f, t1, 6)} />
          <Txt p={[K[0] + 22, (K[1] + Q[1]) / 2]} text="rise 8" color={AMB} anchor="start" o={1 - F(f, t1, 6)} />
        </g>
        {/* trap 2: a line of slope 2 and its perpendicular */}
        <g opacity={lines2a}>
          <GridLines m={m} x0={0} x1={10} y0={0} y1={10} />
          <Ln m={m} a={[3.5, 1]} b={[6.5, 7]} color={BLU} w={9} />
          <Ln m={m} a={[1, 6]} b={[9, 2]} color={BLU} w={9} dash="18 12" o={F(f, wt(scene, 1, 'negative one half') - 8, 10)} />
          <RAngle m={m} c={[5, 4]} a={[6.5, 7]} b={[1, 6]} s={26} o={F(f, wt(scene, 1, 'negative one half'), 10)} />
          <Txt p={[m([6.9, 7.2])[0], m([6.9, 7.2])[1]]} text="slope 2" color={BLU} anchor="start" size={50} />
        </g>
        {/* trap 4: flat and straight-up lines */}
        <g opacity={flat}>
          <GridLines m={m} x0={0} x1={10} y0={0} y1={10} />
          <Ln m={m} a={[1, 5]} b={[9, 5]} color={BLU} w={9} />
          <Ln m={m} a={[5, 1]} b={[5, 9]} color={BLU} w={9} />
          <RAngle m={m} c={[5, 5]} a={[9, 5]} b={[5, 9]} s={28} />
        </g>
      </Stage>
      <Tag x={m([5, 8.6])[0] + 30} y={m([5, 8.6])[1] - 30} start={wt(scene, 4, 'no slope')} color={RED} size={46}>
        no slope
      </Tag>
      {/* right column */}
      <RowT x={960} y={170} size={150} out={t1} parts={[['\\color{#ef4343}\\dfrac{6}{8}', wt(scene, 0, 'six over eight', 0.11)]]} />
      <Mk x={1000} y={620} ok={false} start={wt(scene, 0, 'six over eight', 0.17)} out={t1} />
      <RowT x={1380} y={170} size={150} out={t1} parts={[['\\color{#21c45d}\\dfrac{8}{6}', wt(scene, 0, 'rise goes on top')]]} />
      <Mk x={1420} y={620} ok start={wt(scene, 0, 'rise goes on top', 0.04)} out={t1} />
      <Tag x={1250} y={720} start={wt(scene, 0, 'rise goes on top')} color={AMB} size={60} out={t1}>
        rise on top
      </Tag>
      {/* trap 2 */}
      <RowT x={920} y={120} size={92} out={t2} parts={[[`${tM('m')} = 2`, t1 + 4]]} />
      <RowT x={920} y={235} size={90} out={t2} parts={[['\\color{#ef4343}-2', wt(scene, 1, 'NOT negative two')]]} />
      <Mk x={1130} y={262} ok={false} start={wt(scene, 1, 'NOT negative two', 0.05)} out={t2} />
      <RowT x={920} y={375} size={90} out={t2} parts={[['\\color{#21c45d}-\\dfrac{1}{2}', wt(scene, 1, 'negative one half')]]} />
      <Mk x={1170} y={435} ok start={wt(scene, 1, 'negative one half', 0.05)} out={t2} />
      <RowT x={920} y={650} size={64} out={t2} parts={[['2 \\times \\left(-\\dfrac{1}{2}\\right) = -1', wt(scene, 1, 'negative one half', 0.12)]]} />
      {/* trap 3 */}
      <RowT x={920} y={120} size={96} out={t4} parts={[[`\\color{#ef4343}\\dfrac{${c1('#d9f7e8', '9 - 1')}}{${c1('#fde0e0', '1 - 7')}}`, wt(scene, 2, 'Nine minus one', 0.07)], ['\\color{#ef4343}= -\\dfrac{4}{3}', wt(scene, 2, 'negative four thirds', 0.03)]]} />
      <Mk x={1640} y={235} ok={false} start={wt(scene, 2, 'negative four thirds', 0.03)} out={t4} />
      <RowT x={920} y={520} size={96} out={t4} parts={[[`\\color{#21c45d}\\dfrac{${c1('#d9f7e8', '9 - 1')}}{${c1('#d9f7e8', '7 - 1')}} = \\dfrac{4}{3}`, wt(scene, 3, 'same order')]]} />
      <Mk x={1640} y={635} ok start={wt(scene, 3, 'same order', 0.15)} out={t4} />
      {/* trap 4 */}
      <RowT x={920} y={170} size={120} parts={[['\\color{#ef4343}m_1 \\times m_2 = -1', t4 + 6]]} />
      <div style={{ position: 'absolute', left: 920, top: 262, width: 900 * F(f, wt(scene, 4, 'rule'), 14), height: 12, background: RED, borderRadius: 6, opacity: flat }} />
      <Say x={920} y={440} w={950} size={56} start={wt(scene, 4, 'straight-up')} color={C.ink}>
        a straight-up line has <span style={{ color: RED }}>no slope</span>
      </Say>
      <Say x={920} y={600} w={950} size={56} start={wt(scene, 4, 'rule')} color={C.ink}>
        so the −1 rule can't use it
      </Say>
      {void [lines2, TexAt, MidDot, tD, Chime, VIO, GRN, tMid, tRise, tRun, ease]}
    </>
  );
};

// =====================================================================================
// Summary
// =====================================================================================
const SM = view(110, 650, 40);
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = SM;
  const P = m(GP);
  const Q = m(GQ);
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const hl = win(f, at(scene, 2, 0.05), at(scene, 2, 0.5));
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 710, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <g opacity={g(0, 0.05)}>
          <GridLines m={m} x0={0} x1={10} y0={0} y1={10} />
          <Ln m={m} a={GP} b={GK} color={VIO} w={8} arrow head={16} />
          <Ln m={m} a={GK} b={GQ} color={AMB} w={8} arrow head={16} />
          <Ln m={m} a={GP} b={GQ} color={GRN} w={8} />
          <Ln m={m} a={GP} b={GK} color={VIO} w={22} o={0.3 * hl} />
          <Ln m={m} a={GK} b={GQ} color={AMB} w={22} o={0.3 * hl} />
          <circle cx={P[0]} cy={P[1]} r={9} fill={C.ink} />
          <circle cx={Q[0]} cy={Q[1]} r={9} fill={C.ink} />
          <MidDot p={m(GM)} color={MID} s={g(0, 0.7)} />
        </g>
      </Stage>
      <RowT x={600} y={130} size={60} parts={[[`${tM('m')} = \\dfrac{${tRise('y_2 - y_1')}}{${tRun('x_2 - x_1')}}`, at(scene, 0, 0.05)]]} />
      <RowT x={600} y={340} size={72} parts={[[`${tD('d')} = \\sqrt{${tRun('\\Delta x')}^2 + ${tRise('\\Delta y')}^2}`, wt(scene, 0, 'Distance is')]]} />
      <RowT x={600} y={480} size={62} parts={[[`${tMid('M')} = \\left(\\dfrac{x_1 + x_2}{2},\\ \\dfrac{y_1 + y_2}{2}\\right)`, wt(scene, 0, 'Midpoint is')]]} />
      <RowT x={600} y={700} size={80} parts={[[`${tM('m_1')} \\times ${tM('m_2')} = -1`, at(scene, 1, 0.05)]]} />
      <SignOff start={at(scene, 2, 0.6)} text="Happy graphing!" />
      {void [Q, TICK, T, BLU, pop]}
    </>
  );
};
