import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AF, AM, Bar, Brace, GR, V, VF } from './figs';
import { Lbl, SLUG } from './parts';
import { Check, Formula, Intro, Names, Proof1, Proof2 } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve1, Ex3Solve2, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// YouTube thumbnail (`<slug>-thumb`): boys 3 blocks over girls 5 blocks, 40 kids, "?" over the boys.
export const Thumb: React.FC = () => {
  const x0 = 140;
  const bw = 76;
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="a" style={{ fontFamily: ZH_FONT }}>
          比 <span style={{ color: GR }}>=</span>
        </span>,
        <span key="b" style={{ color: V, fontFamily: ZH_FONT }}>相等的</span>,
        <span key="c" style={{ color: AM, fontFamily: ZH_FONT }}>方块</span>,
      ]}
    >
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Lbl p={[x0 + 1.5 * bw, 185]} text="?" color={V} size={130} />
        <Bar x={x0} y={240} w={3 * bw} h={110} color={V} fill={VF} sw={5} divs={[1, 2].map((i) => ({ x: x0 + i * bw, p: 1 }))} />
        <Bar x={x0} y={380} w={5 * bw} h={110} color={AM} fill={AF} sw={5} divs={[1, 2, 3, 4].map((i) => ({ x: x0 + i * bw, p: 1 }))} />
        <Lbl p={[x0 - 14, 295]} text="男生" color={V} size={44} anchor="end" />
        <Lbl p={[x0 - 14, 435]} text="女生" color={AM} size={44} anchor="end" />
        <Brace x1={x0 + 5 * bw + 18} y1={240} y2={490} dir="right" color={GR} d={30} />
        <Lbl p={[x0 + 5 * bw + 62, 365]} text="40" color={GR} size={72} anchor="start" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void C;
