import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { FigG, SLUG } from './kit';
import { Hello, Intro, Says } from './s1';
import { Count, Proof } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Wrong, Ex3, Ex3Shortcut, Ex3Solve, Ex3Wrong, Try2, Try3 } from './s3';
import { ProTip, Summary, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  proof: Proof,
  count: Count,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-wrong': Ex2Wrong,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-shortcut': Ex3Shortcut,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  protip: ProTip,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// Thumbnail: Figure G with its final colours, opener rings and the 23 ring. No example answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Formula" lines={['5¢ + 7¢:', <span key="b" style={{ fontSize: 84, color: C.red }}>Why not 23¢?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 676, transform: 'scale(0.9)' }}>
      <div style={{ position: 'absolute', left: -110, top: -170 }}>
        <FigG />
      </div>
    </div>
  </ThumbFrame>
);
