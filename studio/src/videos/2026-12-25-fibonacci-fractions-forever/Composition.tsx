import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLUG, SUM3 } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Cents, Sol1Jump, Sol1Tail, Try1 } from './scenes1';
import { Recap, Sol2Cancel, Sol2Split, Sol2Why, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cents': Sol1Cents,
  'sol1-jump': Sol1Jump,
  'sol1-tail': Sol1Tail,
  'sol1-answer': Sol1Answer,
  'sol2-split': Sol2Split,
  'sol2-why': Sol2Why,
  'sol2-cancel': Sol2Cancel,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the endless sum in the three colours, the dots inside the frame. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stopped', <span key="a" style={{ color: C.red }}>too soon?</span>]}>
    <div style={{ width: 700, overflow: 'visible', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', marginLeft: -40 }}>
      <Tex tex={SUM3} size={52} />
    </div>
  </ThumbFrame>
);
