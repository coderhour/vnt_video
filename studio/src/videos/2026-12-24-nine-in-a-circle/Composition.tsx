import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Arr, Disc, Ring, ringPos, SLUG, two, zero, type D } from './parts';
import { Asked, Intro, Question, SolCases, SolCount, SolEnds, SolSlide, Try1 } from './scenes1';
import { Recap, Sol2Bound, Sol2Chance, Sol2Coins, Traps, TrapsMore, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slide': SolSlide,
  'sol1-ends': SolEnds,
  'sol1-cases': SolCases,
  'sol1-count': SolCount,
  'sol2-coins': Sol2Coins,
  'sol2-chance': Sol2Chance,
  'sol2-bound': Sol2Bound,
  traps: Traps,
  'traps-more': TrapsMore,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the ring 2, 0, 2, 0, 2, 0, 2, 0 and a dashed "?" on disc 9. No totals, no choices. */
export const Thumb: React.FC = () => {
  const discs: D[] = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i % 2 === 0 ? two : zero)), { k: 'q', t: '?' }];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Highest</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Total?</span>]}>
      <svg width={640} height={640} viewBox="130 120 700 700">
        <Ring discs={discs} />
      </svg>
    </ThumbFrame>
  );
};
void [Arr, Disc, ringPos];
