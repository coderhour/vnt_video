import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Solid } from './parts';
import { Asked, Intro, Question, Sol1Rest, Sol1Small, Sol1Top, Sol1Total, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Sol1Small,
  'sol1-top': Sol1Top,
  'sol1-rest': Sol1Rest,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the bank's solid, every visible face painted, on a table. No layers, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Which stay</span>, <span key="b" style={{ color: C.red }}>clean?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: -170, top: -110 }}>
        <Solid n={4} m={2} u={56} ox={500} oy={420} paint={1} />
      </div>
    </div>
  </ThumbFrame>
);
