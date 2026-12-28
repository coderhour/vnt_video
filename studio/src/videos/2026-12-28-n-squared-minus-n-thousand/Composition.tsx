import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { P, SLUG, tx } from './parts';
import { Asked, Intro, Question, Sol1Check, Sol1Idea, Sol1Split, Try1 } from './scenes1';
import { Recap, Sol2Five, Sol2Ones, Sol2Six, Sol2Sum, Sol2Three, Sol2TwoLeft, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': Sol1Idea,
  'sol1-split': Sol1Split,
  'sol1-check': Sol1Check,
  'sol2-ones': Sol2Ones,
  'sol2-five': Sol2Five,
  'sol2-six': Sol2Six,
  'sol2-two-left': Sol2TwoLeft,
  'sol2-three': Sol2Three,
  'sol2-sum': Sol2Sum,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

const Box: React.FC = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 84, height: 104, margin: "0 6px", border: `8px dashed ${C.violet}`, borderRadius: 18, boxSizing: 'border-box', verticalAlign: 'middle', fontSize: 64, color: C.amber }}>?</span>
);

/** Thumb: the empty equation □² − □ = …000 (zeros purple). No n, no neighbors, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Hunt the', <span key="t" style={{ color: C.red }}>Thousands</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Box />
        <Tex tex={tx`^2-`} size={96} />
        <Box />
      </div>
      <Tex tex={tx`=\ldots${P('000')}`} size={110} />
    </div>
  </ThumbFrame>
);
