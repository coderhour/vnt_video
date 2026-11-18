import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { GRN, SLUG } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Range, Try2, Try3 } from './s2';
import { Intro, Proof, Says } from './s1';
import { Summary, Tips, Traps } from './s3';
import { Straws, sMap } from './straws';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof: Proof,
  range: Range,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: straws 3, 4, 8 lifted at 45 degrees, their dashed arcs never meeting, a red "?" between the tips. No 7, no answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>它们能组成</span>, <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>三角形吗？</span>]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <Straws m={sMap(26, 540, 74)} lb={4} th={45} ph={45} labels={{ a: '3', b: '4', c: '8' }} labelSize={56} hingeLabels={false} arcA={90} arcB={90} qMark={1} ts={1.15} />
    </svg>
  </ThumbFrame>
);

void [Stage, C];
