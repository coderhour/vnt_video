import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BIG, Coin, OBIG, SLUG, T1, TriFill, TriRim } from './parts';
import { Asked, Corner, Hole, Hug, Intro, Map, Question, Recap, Scale, Slice, Total, Traps, Try1, Try2, VariantA, VariantQ } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-map': Map,
  'sol1-corner': Corner,
  'sol1-slice': Slice,
  'sol1-hole': Hole,
  'sol1-total': Total,
  'sol2-hug': Hug,
  'sol2-scale': Scale,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the plain triangle, the coin snug in the bottom-left corner and a short paint trail behind it. The uncovered pieces are not shown. */
const [tx0, ty0] = T1(OBIG[0]);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Can&apos;t</span>, <span key="b" style={{ color: C.red, whiteSpace: 'nowrap' }}>Reach!</span>]}>
    <svg width={660} height={600} viewBox="60 120 800 720">
      <TriFill tr={T1} pts={BIG} />
      <line x1={tx0} y1={ty0} x2={tx0 + 230} y2={ty0} stroke="rgba(12,194,129,0.30)" strokeWidth={120} strokeLinecap="round" />
      <TriRim tr={T1} pts={BIG} w={16} />
      <Coin c={[tx0, ty0]} />
    </svg>
  </ThumbFrame>
);
