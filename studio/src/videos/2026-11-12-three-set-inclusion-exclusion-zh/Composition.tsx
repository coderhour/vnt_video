import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Formula, Intro, ProofA, ProofB, ProofC, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Solve2, Ex3, Ex3Solve, Ex3Solve2, Try2, Try3 } from './s2';
import { Summary, Traps } from './s3';
import { SLUG, VIO, view } from './parts';
import { DOTS, MID, Venn3, T3, ringsOf, type DotSt } from './venn3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof: ProofA,
  proof2: ProofB,
  proof3: ProofC,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-solve2': Ex2Solve2,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the three-club dot Venn, pair kids with two stickers, the middle kid a dashed ghost with a red "?". No example answers.
export const Thumb: React.FC = () => {
  const k = 58;
  const m = view(320, 262, k);
  const dots = (i: number): DotSt => (i === MID ? { ghost: 1, s: 1.4 } : { s: 1.4, rings: ringsOf(i) });
  return (
    <ThumbFrame chip="AMC 10 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>谁</span>, <span key="t" style={{ color: VIO, fontFamily: ZH_FONT }}>消失了？</span>]}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Venn3 m={m} k={k} uid="th" dots={dots} names={0} />
        <T3 p={m([0, -0.85])} t="?" color={C.red} size={84} />
      </svg>
    </ThumbFrame>
  );
};
void DOTS;
