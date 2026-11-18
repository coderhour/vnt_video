import { useCurrentFrame } from 'remotion';
import { Countdown } from '../../lib/PauseCard';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import { BandFig, WEDGE_T, PA, PB, PC, BR } from './band';
import { AngleArc, F, Ln, PT, Sh, arcD, pul, wd } from './geo';
import { AMB, Chime, Chips, Eq, GRN, Lbl, Mk, RightMark, Say, Tag, TICK, VIO, tG, tT, tU, type ChipState } from './parts';

const CH = ['24 + 2π', '24 + 4π', '36 + 4π', '24 + 8π', '48 + 4π'];
const chips3 = (starts: number[], st: Partial<ChipState>[] = []): [ChipState[], ChipState[]] => {
  const all: ChipState[] = CH.map((label, i) => ({ label, start: starts[i], ...st[i] }));
  return [all.slice(0, 3), all.slice(3)];
};
const CX = 900;
const CY1 = 330;
const CY2 = 480;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pipeS = [0.0, 0.1, 0.2].map((t) => at(scene, 0, t));
  const bandS = at(scene, 0, 0.35);
  const rS = wd(scene, 0, 'radius two');
  const triS = at(scene, 1, 0.05);
  const [r1, r2] = chips3([at(scene, 2, 0.3), at(scene, 2, 0.5), at(scene, 2, 0.72), at(scene, 3, 0.15), at(scene, 3, 0.6)]);
  return (
    <>
      <Stage>
        <BandFig p={{ pipes: 1, band: F(f, bandS, 70), radB: F(f, rS, 14), tri: F(f, triS, 12), qm: F(f, at(scene, 1, 0.7), 10) }} />
      </Stage>
      <Say x={900} y={125} start={4} size={62} weight={900} w={950}>Three pipes, one tight band</Say>
      <Say x={900} y={215} start={rS} size={56} w={950}>
        each pipe: radius <span style={{ color: VIO }}>2</span>
      </Say>
      <Chips x={CX} y={CY1 + 20} items={r1} />
      <Chips x={CX} y={CY2 + 20} off={3} items={r2} />
      <Say x={900} y={700} start={triS} size={56} weight={900} w={950}>How long is the band?</Say>
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const [r1, r2] = chips3([0, 0, 0, 0, 0]);
  return (
    <>
      <Stage>
        <BandFig p={{ pipes: 1, band: 1, radB: 1, tri: 1, qm: 1 }} />
      </Stage>
      <Say x={900} y={120} start={0} size={58} weight={900} w={950}>How long is the band?</Say>
      <Chips x={CX} y={215} items={r1} />
      <Chips x={CX} y={310} off={3} items={r2} />
      <Countdown scene={scene} seconds={5} x={1400} y={660} tick={TICK} />
    </>
  );
};

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35);
  const t1 = at(scene, 1, 0.3);
  const t2 = at(scene, 2, 0.15);
  const t2b = wd(scene, 2, 'make a rectangle');
  const t3 = at(scene, 3, 0.05);
  const tSum = wd(scene, 3, 'Six plus');
  const green = F(f, t0, 18);
  return (
    <>
      <Stage>
        <BandFig
          p={{
            pipes: 1, band: 1, tri: 1 - F(f, t0, 10) * 0.65, green,
            rad1: F(f, t1, 14),
            rect1: F(f, t2, 14) * (1 - 0.5 * F(f, t2b + 40, 10)), two: F(f, t2 + 8, 10),
            rad2: F(f, t2b + 38, 14), rect2: 0.6 * F(f, t2b + 44, 14),
            rad3: F(f, t2b + 66, 14), rect3: 0.6 * F(f, t2b + 72, 14),
            sides: F(f, t3, 12),
          }}
        />
      </Stage>
      <Say x={900} y={125} start={t0} size={60} weight={900} w={950} color="#3b4252">straight parts</Say>
      <Say x={900} y={205} start={t0 + 12} size={60} weight={900} w={950} color={GRN}>curved parts (arcs)</Say>
      <Say x={900} y={330} start={t1} size={54} weight={800} w={950}>
        radius <span style={{ color: VIO }}>→</span> touching point: right angle
      </Say>
      <Tag x={900} y={440} start={t2b} color={VIO} size={48}>rectangle</Tag>
      <Tag x={1230} y={440} start={t2b} color={C.ink} size={48}>straight part = side</Tag>
      <Eq x={900} y={580} start={tSum} size={72} tex={`6 + 8 + 10 = 24`} />
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35);
  const t1 = at(scene, 1, 0.0);
  const t1rm = wd(scene, 1, 'The rectangles');
  const t1tri = wd(scene, 1, "Add the triangle");
  const t1arc = wd(scene, 1, "and the arc's");
  const t1full = wd(scene, 1, 'a full turn');
  const t2 = at(scene, 2, 0.02);
  const t2b = wd(scene, 2, "That's one hundred eighty");
  const t3 = at(scene, 3, 0.0);
  const t4 = at(scene, 4, 0.0);
  const t4tri = wd(scene, 4, 'which add up');
  const t5 = at(scene, 5, 0.0);
  const t5mv = at(scene, 5, 0.3);
  const t6 = at(scene, 6, 0.0);
  const t6hit = wd(scene, 6, 'The band is');
  const t7 = at(scene, 7, 0.0);
  const t8 = at(scene, 8, 0.0);
  const t9 = at(scene, 9, 0.0);
  const rowsOut = t6;
  const insetOut = t2;
  const mv = [0, 1, 2].map((i) => ease(f, t5mv + 4 + i * 36, 30));
  const mvShow = F(f, t5 + 4, 10) * (1 - F(f, t7, 10));
  const IC: Pt = [1400, 430];
  const IR = 170;
  const insetO = F(f, t1, 12) * (1 - F(f, insetOut, 10));
  const dirBA = 180;
  const dirBC = 143.13;
  const ringO = F(f, t1full, 10);
  const [r1, r2] = chips3([t6, t6, t6, t6, t6], [{}, { right: t6hit }, {}, { dim: t7 }, { dim: t8 }]);
  void [Ln];
  return (
    <>
      <Chime at={at(scene, 6, 0.95)} />
      <Stage>
        <BandFig
          p={{
            pipes: 1, band: 1, tri: 1 - 0.5 * F(f, t0, 10), green: 1,
            arcPulse: pul(f, t0, 30), arcQ: F(f, t0 + 20, 10) * (1 - F(f, t1, 8)),
            quarterA: F(f, t3, 10) * (1 - F(f, t4, 10)),
            triAng: pul(f, t4tri, 40),
            flashStraight: pul(f, t9 + 40, 30),
            sideTags: F(f, t9 + 40, 10),
            wedges: { show: mvShow, move: mv as [number, number, number] },
            arcHide: F(f, t5mv + 2, 10),
          }}
        />
        <circle cx={PB[0]} cy={PB[1]} r={BR + 8} fill="none" stroke={VIO} strokeWidth={9} opacity={insetO} />
        {/* inset on pipe B */}
        <g opacity={insetO}>
          <circle cx={IC[0]} cy={IC[1]} r={IR} fill="#e3e6ee" stroke="#b3b9c6" strokeWidth={4} />
          <circle cx={IC[0]} cy={IC[1]} r={IR + 34} fill="none" stroke={AMB} strokeWidth={5} strokeDasharray="10 10" opacity={ringO} />
          <Ln a={IC} b={PT(IC, IR + 20, dirBA)} color={C.muted} w={6} dash="12 8" />
          <Ln a={IC} b={PT(IC, IR + 20, dirBC)} color={C.muted} w={6} dash="12 8" />
          <Ln a={IC} b={PT(IC, IR, 270)} color={VIO} w={8} o={F(f, t1rm, 10)} />
          <Ln a={IC} b={PT(IC, IR, 53.13)} color={VIO} w={8} o={F(f, t1rm, 10)} />
          <RightMark at={IC} toward={PT(IC, 100, 270)} along={PT(IC, 100, 180)} s={30} o={F(f, t1rm, 10)} color={C.ink} />
          <RightMark at={IC} toward={PT(IC, 100, 53.13)} along={PT(IC, 100, 143.13)} s={30} o={F(f, t1rm + 10, 10)} color={C.ink} />
          <AngleArc c={IC} R={110} a0={dirBC} a1={dirBA} o={F(f, t1tri, 10)} dash="10 8" w={9} />
          <AngleArc c={IC} R={120} a0={270} a1={413.13} o={F(f, t1arc, 10)} w={11} />
        </g>
        {/* assembled circle label */}
      </Stage>
      <div style={{ opacity: insetO }}>
        <Say x={IC[0] - IR - 260} y={IC[1] - 110} start={t1tri} w={330} size={42} weight={900} color={AMB} align="left">triangle's angle</Say>
        <Say x={IC[0] - 80} y={IC[1] + IR + 45} start={t1arc} w={400} size={42} weight={900} color={AMB} align="left">arc's angle</Say>
        <Say x={IC[0] + IR + 55} y={IC[1] - 30} start={t1full} w={200} size={52} weight={900} color={AMB}>360°</Say>
      </div>
      <div style={{ opacity: insetO }}><Say x={IC[0] - 160} y={IC[1] - IR - 75} start={t1} w={320} size={42} weight={800} color={C.muted} align="center">pipe B</Say></div>
      <Eq x={880} y={118} start={t2} out={rowsOut} size={48} tex={`\\begin{aligned}${tT("\\text{arc's angle}")} &= ${tT('360^\\circ')} - ${tT('90^\\circ')} - ${tT('90^\\circ')} \\\\ &\\quad - ${tT("\\text{triangle's angle}")}\\end{aligned}`} />
      <Eq x={880} y={262} start={t2b} out={rowsOut} size={48} tex={`= ${tT('180^\\circ')} - ${tT("\\text{triangle's angle}")}`} />
      <Eq x={880} y={350} start={t3 + 10} out={rowsOut} size={50} tex={`${tT('180^\\circ')} - ${tT('90^\\circ')} = ${tT('90^\\circ')}`} />
      <Mk x={1320} y={362} ok start={t3 + 50} out={rowsOut} />
      <Tag x={110} y={748} start={t3 + 30} out={t4} color={GRN} size={40}>quarter circle</Tag>
      <Eq x={880} y={485} start={t4} out={rowsOut} size={48} tex={`3\\times ${tT('180^\\circ')} - (\\text{triangle's 3 angles})`} />
      <Tag x={880} y={600} start={t4tri + 20} out={rowsOut} color={AMB} size={44}>triangle: 180°</Tag>
      <Eq x={880} y={685} start={t5} out={rowsOut} size={52} tex={`${tT('540^\\circ')} - ${tT('180^\\circ')} = ${tT('360^\\circ')}`} />
      <Say x={WEDGE_T[0] - 200} y={WEDGE_T[1] + 98} start={at(scene, 5, 0.72)} out={t7} w={400} size={40} weight={900} color={GRN} align="center">one full circle</Say>
      <Eq x={880} y={118} start={t6 + 6} out={t7} size={60} tex={`2\\pi\\cdot ${tT("2").replace('f59f0a', '7b61ff')} = ${tG('4\\pi')}`} />
      <Eq x={880} y={222} start={t6hit} out={t7} size={68} tex={`24 + ${tG('4\\pi')}`} />
      <Chips x={CX} y={CY1 + 200} items={r1} tags={{ 2: { text: '24 + 3 × 4', start: t9 + 10 } }} />
      <Chips x={CX} y={CY2 + 190} off={3} items={r2} tags={{ 0: { text: 'r = 4 (diameter)', start: t7 + 40 }, 1: { text: 'sides twice', start: t8 + 10 } }} />
      <Say x={CX} y={CY1 + 290} start={t7 + 8} w={300} size={38} weight={800} color={C.muted}>r = 1</Say>
    </>
  );
};
void [PA, PB, PC, Sh, arcD, tU, Chime];
