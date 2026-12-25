import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Bolt, Camper, COL, Icon, SheetCard } from './camp';
import { SLUG } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Camper, Sol1Remove, Sol1Twice, Try1 } from './scenes1';
import { Recap, Sol2Answer, Sol2More, Sol2None, Sol2One, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-camper': Sol1Camper,
  'sol1-remove': Sol1Remove,
  'sol1-twice': Sol1Twice,
  'sol1-answer': Sol1Answer,
  'sol2-none': Sol2None,
  'sol2-one': Sol2One,
  'sol2-more': Sol2More,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: three empty sign-up sheets A, B, C, five numbered campers, a bolt between A and B. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Goes</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Where?</span>]}>
    <svg width={660} height={313} viewBox="-30 -10 1240 560">
      {(['A', 'B', 'C'] as const).map((k, i) => <SheetCard key={k} k={k} cx={170 + i * 420} cy={165} />)}
      <Bolt x={380} y={165} s={2.2} start={-99} />
      {[1, 2, 3, 4, 5].map((n, i) => <Camper key={n} x={100 + i * 245} y={450} n={n} s={1.4} />)}
    </svg>
  </ThumbFrame>
);
void [COL, Icon];
