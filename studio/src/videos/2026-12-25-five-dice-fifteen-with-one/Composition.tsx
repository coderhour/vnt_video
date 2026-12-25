import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { DieG, SLUG } from './parts';
import { Asked, Cap, Choose, Dots, Intro, NoOnes, Plan, Question, Total1, Try1 } from './scenes1';
import { Recap, Rest, Sol2One, Sol2Plan, Sol2Two, Total2, Traps, Try2, VAnswer, Variant } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-dots': Dots,
  'sol1-choose': Choose,
  'sol1-cap': Cap,
  'sol1-no-ones': NoOnes,
  'sol1-total': Total1,
  'sol2-plan': Sol2Plan,
  'sol2-one': Sol2One,
  'sol2-two': Sol2Two,
  'sol2-rest': Rest,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: dice 5, 4, 3, 2 and a blank die (red "?") = 15. Never the answer; the hidden die is a 1. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Where's the</span>, <span key="b" style={{ color: C.red }}>Dot?</span>]}>
    <svg width={640} height={680} viewBox="0 0 640 680">
      <DieG cx={105} cy={120} v={5} size={170} />
      <DieG cx={320} cy={120} v={4} size={170} />
      <DieG cx={535} cy={120} v={3} size={170} />
      <DieG cx={105} cy={340} v={2} size={170} />
      <DieG cx={320} cy={340} v={0} size={170} blank />
      <text x={535} y={375} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink}>= 15</text>
    </svg>
  </ThumbFrame>
);
