import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { AMB, BLU, GRN, SLUG, VIO } from './parts';
import { Formula, Intro, Powers, Primes, Says } from './s1';
import { Proof1, Proof2 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Ex3Solve2, Summary, Traps, Try3 } from './s4';
import { VennBase, VennCards } from './venn';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  primes: Primes,
  formula: Formula,
  powers: Powers,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the prime-card Venn (12 / 18) with cards 2 | 2, 3 | 3. No 6, no 36, no example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[
      <span key="w" style={{ fontFamily: ZH_FONT }}>为什么</span>,
      <span key="a" style={{ fontSize: 84 }}>
        <span style={{ color: GRN }}>GCD</span> × <span style={{ color: VIO }}>LCM</span>
      </span>,
      <span key="b" style={{ fontSize: 84 }}>
        = <span style={{ color: BLU }}>a</span> × <span style={{ color: AMB }}>b</span>?
      </span>,
    ]}
  >
    <svg viewBox="290 110 880 640" style={{ width: '100%', height: '100%' }}>
      <VennBase labels={['12', '18']} labelSize={84} />
      <VennCards l={['2']} m={['2', '3']} r={['3']} />
    </svg>
  </ThumbFrame>
);
