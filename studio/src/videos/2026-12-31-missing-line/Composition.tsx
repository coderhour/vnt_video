import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { beside, BLU, FigQ, map, quad, T } from './kit';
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

// Thumbnail: the opening's question. "radius 10" belongs to the dimension bar; the missing radius is not drawn (it is the answer).
const m = map(50, 520, 48);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['How', 'long is', <span key="a" style={{ color: BLU }}>blue?</span>]}>
    <svg viewBox="20 10 560 620" width={600} height={664}>
      <FigQ m={m} w={8} ten={false} />
      <T at={beside(m(quad().R), m(quad().P), 0.36, 58)} s={110} c={BLU}>?</T>
      <path d="M 50 562 H 530 M 50 546 V 578 M 530 546 V 578" stroke="#8a91a0" strokeWidth={6} strokeLinecap="round" />
      <T x={290} y={603} s={62}>radius 10</T>
    </svg>
  </ThumbFrame>
);
