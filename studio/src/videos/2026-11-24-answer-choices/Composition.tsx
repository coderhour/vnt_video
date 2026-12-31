import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Age, Row, VIO, OR } from './kit';
import { SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Cross, Ex3Test, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-cross': Ex3Cross,
  'ex3-test': Ex3Test,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the two age cards with the swap, and the choice row with only 72 crossed out. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['How Old', 'Is', <span key="b" style={{ color: VIO }}>Grandpa?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Age x={0} y={40} w={290} ns={40} name="Grandpa" v="??" color={VIO} />
      <Age x={350} y={40} w={290} ns={40} name="Grandson" v="??" color={OR} />
      <div style={{ position: 'absolute', left: 0, width: 640, top: 320, textAlign: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>⇄ swap</div>
      <Row y={470} x0={0} w={116} gap={12} h={110} size={50} ls={32} items={['60', '71', '72', '82', '93'].map((v, i) => ({ v, cross: i === 2 ? -30 : undefined }))} sound={false} />
    </div>
  </ThumbFrame>
);
