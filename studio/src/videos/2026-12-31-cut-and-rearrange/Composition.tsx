import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLU, BLU_T, figR, T } from './kit';
import { SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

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

// Thumbnail: the bite-and-bump shape alone. No cut line, arrow or ghost: they give the slide away.
const R = figR(80, 460, 42);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={["What's", 'the', <span key="a" style={{ color: BLU }}>Area?</span>]}>
    <svg viewBox="-26 -10 668 668" width={640} height={640}>
      <path d={R.full} fill={BLU_T} stroke={BLU} strokeWidth={12} strokeLinejoin="round" />
      <T x={290} y={160} s={84}>10</T>
      <path d="M 52 208 V 460" stroke={C.muted} strokeWidth={8} strokeDasharray="18 13" />
      <T x={4} y={334} s={84}>6</T>
      <T x={360} y={334} s={170} c={BLU}>?</T>
    </svg>
  </ThumbFrame>
);
