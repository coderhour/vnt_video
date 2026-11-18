import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { QFig } from './fig';
import { Proof1 } from './p1';
import { Proof2 } from './p2';
import { SLUG } from './parts';
import { Formula, Intro, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve, Try3 } from './s3';
import { Summary, Traps } from './s4';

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
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the halving square (P1-P8 filled, the gap corner outlined). No example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[
      <span key="a" style={{ whiteSpace: 'nowrap' }}><Tex tex="\tfrac12{+}\tfrac14{+}\tfrac18{+}\cdots" size={78} /></span>,
      <span key="b">
        <span style={{ color: C.primary }}>= 1</span><span style={{ fontFamily: ZH_FONT }}>？</span>
      </span>,
      <span key="c" style={{ fontFamily: ZH_FONT }}>为什么？</span>,
    ]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <QFig ox={20} oy={40} S={600} starts={Array.from({ length: 8 }, () => -30)} gapN={8} gapO={1} />
    </svg>
  </ThumbFrame>
);
void Stage;
