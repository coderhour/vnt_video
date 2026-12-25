import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { RED, SLUG } from './parts';
import { Asked, Intro, Question, Sew, Try1, Why } from './scenes';
import { End, Five, Loop, Odd, Recap, ThumbFig, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sew': Sew,
  'sol1-why': Why,
  'sol1-five': Five,
  'sol1-odd': Odd,
  'sol2-loop': Loop,
  'sol2-end': End,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: five separate patches, never joined. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Does</span>, <span key="b">It <span style={{ color: RED }}>End?</span></span>]}>
    <ThumbFig />
  </ThumbFrame>
);
