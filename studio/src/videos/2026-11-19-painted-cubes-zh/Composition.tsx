import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { SLUG } from './parts';
import { Check, Hello, Intro, Says } from './s1';
import { Proof } from './s2';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s3';
import { Summary, ThumbChip, ThumbFig, ThumbLines, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  check: Check,
  proof: Proof,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip={ThumbChip} lines={ThumbLines}>
    <ThumbFig />
  </ThumbFrame>
);
