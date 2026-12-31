import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { BLU, Fig, Lbl, ORA, SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  signals: Signals,
  steps: Steps,
  demo: Demo,
  safe: Safe,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-check': Ex2Check,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the quarter circle and the triangle, "?" on the height. Never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={[<span key="a" style={{ color: ORA }}>Orange =</span>, <span key="b" style={{ color: BLU }}>Blue.</span>, 'How Tall?']}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <Fig ax={180} ay={552} u={28} or={1} pu={0.3} bl={1} sq={1} hl="?" size={96} />
      <Lbl p={[348, 602]} text="12" size={90} />
    </svg>
  </ThumbFrame>
);
