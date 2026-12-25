import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { col, EQC, LineCircle, SLUG, U, V } from './parts';
import { Asked, Intro, Question, Sol1Count, Sol1Name, Sol1Slide, Try1 } from './scenes1';
import { Recap, Sol2Grow, Sol2Picture, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': Sol1Name,
  'sol1-slide': Sol1Slide,
  'sol1-count': Sol1Count,
  'sol2-picture': Sol2Picture,
  'sol2-grow': Sol2Grow,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the equation, the circle just reaching both segment ends, a red "?" at each. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>37:</span>, 'In or', 'Out?']}>
    <div style={{ width: 640, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={EQC} size={50} />
      <svg width={640} height={470} viewBox="0 0 640 470" style={{ display: 'block', marginTop: 6, overflow: 'visible' }}>
        <LineCircle ox={110} oy={430} s={62} R2={36} ends={0} dots={0} q fs={44} />
      </svg>
    </div>
  </ThumbFrame>
);
void [col, U, V];
