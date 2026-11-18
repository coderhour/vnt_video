import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Proof3Fig } from './figs';
import { SLUG, VIO, AMB, view } from './parts';
import { Check, Formulas, Intro, Proof1, Proof2, Proof3 } from './scenesA';
import { Ex1, Ex1Solve, Ex2, Ex2Solve1, Ex2Solve2, Ex3, Ex3Solve1, Ex3Solve2, Try2, Try3 } from './scenesB';
import { Summary, Tips, Traps } from './scenesC';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  formulas: Formulas,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve1': Ex2Solve1,
  'ex2-solve2': Ex2Solve2,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook question + proof 3 mid-move, no answer.
export const Thumb: React.FC = () => {
  const m = view(70, 560, 70);
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a">
          <span style={{ color: VIO }}>101</span>² − <span style={{ color: AMB }}>99</span>²
        </span>,
        <span key="b" style={{ color: '#ef4343', fontFamily: ZH_FONT }}>
          10 秒内？
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Proof3Fig m={m} p={{ cut: 1, cfade: 1, s1: 1, s2: 1, s3: 0.5, green: 1, greenDash: true, edges: 1, fs: 50 }} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
