import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { FigP } from './fig';
import { AMB, SLUG, VIO } from './parts';
import { Check, Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve1, Ex3Solve2, Summary, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// YouTube thumbnail (`<slug>-thumb`): "Why add ab?" + the rectangle missing a corner. No example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[
      <span key="w" style={{ fontFamily: ZH_FONT }}>为什么要加</span>,
      <span key="ab">
        <span style={{ color: VIO }}>a</span>
        <span style={{ color: AMB }}>b</span><span style={{ fontFamily: ZH_FONT }}>？</span>
      </span>,
    ]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <FigP ox={95} oy={560} k={82} r0={1} r1={1} r2={1} lx={1} ly={1} la={1} lb={1} p0={1} p1={1} p2={1} dash={1} q={1} c3={0.9} es={54} ps={50} />
    </svg>
  </ThumbFrame>
);
