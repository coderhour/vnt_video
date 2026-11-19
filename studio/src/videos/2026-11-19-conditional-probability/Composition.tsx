import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { DiceGrid, Die, AMB, GRN } from './fig';
import { SLUG } from './parts';
import { Intro, Why, Says, Proof } from './s1';
import { Tree } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Try3 } from './s4';
import { Summary, Traps } from './s5';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  why: Why,
  says: Says,
  proof: Proof,
  tree: Tree,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Formula"
    lines={[
      <span key="b" style={{ fontSize: 72 }}>Both Sixes</span>,
      <span key="a" style={{ color: C.red }}>1 in 6?</span>,
    ]}
  >
    <svg viewBox="0 0 660 720" style={{ width: '100%', height: '100%' }}>
      <DiceGrid
        ox={30}
        oy={20}
        cell={92}
        pitch={100}
        st={(c, r) => ({ am: c === 6 || r === 6 ? 1 : 0, gr: c === 6 && r === 6 ? 1 : 0 })}
      />
      <Die x={330} y={665} s={90} face={6} />
    </svg>
  </ThumbFrame>
);

void [Stage, AMB, GRN];
