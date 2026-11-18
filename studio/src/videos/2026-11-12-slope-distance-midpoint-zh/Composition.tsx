import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { GridLines } from './fig';
import { FigR } from './figr';
import { Intro, Midpoint, Proof, Distance, Slope } from './s1';
import { Ex1, Ex1Solve, Ex1Trap, Ex2, Ex2Solve, Ex2Trap, Try2 } from './s2';
import { Ex3, Ex3Solve, Summary, Traps, Try3 } from './s3';
import { SLUG, tM, view } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  slope: Slope,
  distance: Distance,
  midpoint: Midpoint,
  proof: Proof,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  'ex1-trap': Ex1Trap,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-trap': Ex2Trap,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure R after the quarter turn (ghost staircase, turned staircase, l1 solid, l2 dashed, arc, right angle). No numbers.
export const Thumb: React.FC = () => {
  const m = view(40, 560, 80);
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="w" style={{ fontFamily: ZH_FONT }}>为什么</span>,
        <Tex key="a" tex={`${tM('m_1')} \\times ${tM('m_2')}`} size={92} />,
        <Tex key="b" tex="= -1\,?" size={92} />,
      ]}
    >
      <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
        <GridLines m={m} x0={0} x1={8} y0={0} y1={6} />
        <FigR m={m} l1={1} l2={1} mark={1} runP={1} riseP={1} tint={1} turn={1} arc={1} w={11} />
      </svg>
    </ThumbFrame>
  );
};
