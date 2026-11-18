import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Bad, Ex3Good, Ex3Setup, Ex3Wrong, Try2, Try3 } from './s2';
import { Formula, Intro, Proof1, Proof2, Says } from './s1';
import { Summary, Tips, Traps } from './s3';
import { SLUG, VIO, GRN, BLU, AMB, view } from './parts';
import { DOTS_U, Venn, isBoth, type DotSt } from './venn';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-setup': Ex3Setup,
  'ex3-bad': Ex3Bad,
  'ex3-good': Ex3Good,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the dot Venn, lens dots glowing violet with a "x2" badge, formula small under it. No example answers.
export const Thumb: React.FC = () => {
  const m = view(335, 330, 54);
  const dots = (i: number): DotSt => (isBoth(i) ? { glow: 1, r: 0.28 } : { r: 0.24 });
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="w" style={{ fontFamily: ZH_FONT }}>被数了</span>, <span key="t" style={{ color: VIO, fontFamily: ZH_FONT }}>两遍？</span>]}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Venn m={m} k={54} uid="th" dots={dots} names={0} />
        <g transform={`translate(${m([0.2, 3.9])[0]} ${m([0.2, 3.9])[1]})`}>
          <rect x={-105} y={-44} width={210} height={88} rx={44} fill={VIO} />
          <text x={0} y={4} fill="#fff" fontFamily="inherit" fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">养两种</text>
        </g>
        <text x={320} y={650} fontSize={36} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={ZH_FONT}>
          <tspan fill={GRN}>A或B</tspan> = <tspan fill={BLU}>A</tspan> + <tspan fill={AMB}>B</tspan> − <tspan fill={VIO}>两者都</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};
void DOTS_U;
