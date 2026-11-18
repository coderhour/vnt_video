import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { AB, DimM, FigP, DOWN, R2Dims } from './figp';
import { Backwards, Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';
import { SLUG, view } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, says: Says, backwards: Backwards, proof1: Proof1, proof2: Proof2,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve,
  traps: Traps, tips: Tips, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure P mid-move (R2 turned, halfway to its slot), dashed green target. No example answers.
export const Thumb: React.FC = () => {
  const m = view(30, 585, 56);
  const mv = [1, 1, 0.5, 0];
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={['21 × 19', <span key="h" style={{ color: C.violet, fontFamily: ZH_FONT }}>怎么心算？</span>]}>
      <svg viewBox="0 0 640 740" style={{ width: '100%', height: '100%' }}>
        <FigP m={m} s={{ o: 1, tint: 1, sq: 0, l: 1, amb: 1, ks: 1, ko: 0, ghost: 0, cut: 1, cut2: 1, mv, blue: 1, green: 0, gridO: 1, count: 0.4, rows: [0, 0, 0, 0] }} sw={4} />
        <rect x={m([0, 4])[0]} y={m([0, 4])[1]} width={560} height={224} fill="none" stroke={C.green} strokeWidth={8} strokeDasharray="20 14" strokeLinejoin="round" />
        <R2Dims m={m} mv={mv} size={50} />
        <AB p={[320, 705]} t="a²-b²=(a-b)(a+b)" size={54} />
      </svg>
    </ThumbFrame>
  );
};
