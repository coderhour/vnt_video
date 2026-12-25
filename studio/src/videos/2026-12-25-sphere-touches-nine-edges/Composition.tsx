import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { mkPj, mid, Prism, SLUG } from './parts';
import { Asked, Intro, Question, SolBase, SolCorner, SolHeight, Try1 } from './scenes1';
import { SolAbove, SolHeight2, SolVolume } from './scenes2';
import { Recap, Traps, Try2, VariantA, VariantQ } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': SolCorner,
  'sol1-base': SolBase,
  'sol1-height': SolHeight,
  'sol1-volume': SolVolume,
  'sol2-above': SolAbove,
  'sol2-height': SolHeight2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 3D view, green ball bulging between the nine sticks, PQ red with "6". No splits, no x/y/z, no other number. */
export const Thumb: React.FC = () => {
  const g = { cx: 310, cy: 295, s: 70 };
  const m = mkPj(g)(mid('PQ'));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is That', <span key="s"><span style={{ color: C.red }}>Enough</span>?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <Prism g={g} edge={(n) => (n === 'PQ' ? { c: C.red, w: 18 } : { c: '#333', w: 10 })} />
        <text x={m[0]} y={m[1] + 84} textAnchor="middle" fontSize={100} fontWeight={900} fill={C.red}>6</text>
      </svg>
    </ThumbFrame>
  );
};
