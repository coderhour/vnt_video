import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Formula, Intro, Says } from './s1';
import { Proof1, Proof2 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Summary, Tips, Traps, Try3 } from './s4';
import { GRN, Ring, SLUG } from './parts';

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
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the 7-ring 7 -> 9 -> 3 -> 1 with glowing arrows (no pointer, no R tags, no example answers).
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[
      <span key="w" style={{ fontFamily: ZH_FONT }}>为什么是</span>,
      <span key="t" style={{ color: GRN }}>
        7, 9, 3, 1?
      </span>,
    ]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <Ring cx={320} cy={350} k={1} digits={[7, 9, 3, 1]} glow={[1, 1, 1, 1]} />
    </svg>
  </ThumbFrame>
);
void C;
