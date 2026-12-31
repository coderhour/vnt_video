import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Bubble, Person } from './kit';
import { Stamp } from './kit';
import { RED, SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Reveal, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-reveal': Ex3Reveal,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the four suspects with their clues (no types, no answer) and a CONTRADICTION stamp.
const TQ = ['Bob = Cora', 'Dan lies!', 'Trust Ava!', '1 is honest'];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={["Who's", <span key="b" style={{ color: RED }}>Lying?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      {['Ava', 'Bob', 'Cora', 'Dan'].map((n, i) => (
        <div key={n}>
          <Person x={(i % 2) * 330} y={10 + Math.floor(i / 2) * 270} w={310} name={n} i={i} size={48} />
          <Bubble x={(i % 2) * 330} y={10 + Math.floor(i / 2) * 270 + 135} w={310} tail={140} size={44} text={TQ[i]} />
        </div>
      ))}
      <Stamp x={310} y={590} start={-10} size={50} rot={-9} />
    </div>
  </ThumbFrame>
);
