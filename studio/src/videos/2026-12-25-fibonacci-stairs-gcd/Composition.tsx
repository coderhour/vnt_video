import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { RED, SLUG } from './parts';
import { Asked, Big, Chain, Intro, Question, Shared, Small, Split, StairsScene, Try1 } from './scenes';
import { Loop, Recap, Test, ThumbFig, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Small,
  'sol1-stairs': StairsScene,
  'sol1-split': Split,
  'sol1-shared': Shared,
  'sol1-big': Big,
  'sol1-chain': Chain,
  'sol2-loop': Loop,
  'sol2-test': Test,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two giant Fibonacci places over a short staircase. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">What's</span>, <span key="b" style={{ color: RED }}>Shared?</span>]}>
    <ThumbFig />
  </ThumbFrame>
);
