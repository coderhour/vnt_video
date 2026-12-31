import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CC, Fork, Lb, Roll, SLUG } from './kit';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, signals: Signals, steps: Steps, demo: Demo, safe: Safe,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, 'ex2-check': Ex2Check,
  ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve, 'ex3-check': Ex3Check,
  traps: Traps, tips: Tips, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the opening's question. Two blank cases, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['216 Rolls,', <span key="c" style={{ color: C.violet }}>2 Cases!</span>]}>
    <svg viewBox="0 0 660 640" width={660} height={640}>
      <Lb x={330} y={40} s={46}>one = product of the others</Lb>
      <Roll v={[2, 3, 6]} x={330} y={190} s={180} step={215} />
      <Fork x={330} y={300} to={[[165, 385], [495, 385]]} p={1} />
      {[30, 360].map((x) => <CC key={x} x={x} y={385} w={270} h={140} o={1}><Lb x={135} y={75} s={90} col={C.muted}>?</Lb></CC>)}
      <Lb x={330} y={590} s={64} col={C.violet}>How many rolls?</Lb>
    </svg>
  </ThumbFrame>
);
