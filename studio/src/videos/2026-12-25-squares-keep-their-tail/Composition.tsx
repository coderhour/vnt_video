import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { P, SLUG, tx } from './parts';
import { Asked, Intro, Question, SolFive, SolOnes, SolSix, SolSum, SolThree, SolTwoLeft, Try1 } from './scenes1';
import { Recap, Sol2Check, Sol2Idea, Sol2Split, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ones': SolOnes,
  'sol1-five': SolFive,
  'sol1-six': SolSix,
  'sol1-two-left': SolTwoLeft,
  'sol1-three': SolThree,
  'sol1-sum': SolSum,
  'sol2-idea': Sol2Idea,
  'sol2-split': Sol2Split,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Box: React.FC = () => <span style={{ display: 'inline-block', width: 70, height: 96, margin: '0 5px', border: `8px dashed ${C.violet}`, borderRadius: 16, boxSizing: 'border-box', verticalAlign: 'middle' }} />;

/** Thumb: 25² = 625 big (tails purple), under it two empty purple boxes squared ending in two more. No 76, 376, answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="t" style={{ color: C.red }}>Tail?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 64 }}>
      <Tex tex={tx`${P('25')}^2=6${P('25')}`} size={130} />
      <div style={{ position: 'relative', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <div style={{ position: 'absolute', left: 0, top: -112, width: 170, textAlign: 'center', fontSize: 84, color: C.amber }}>?</div>
        <Box /><Box />
        <Tex tex={tx`^2=\ldots`} size={130} />
        <Box /><Box />
      </div>
    </div>
  </ThumbFrame>
);
