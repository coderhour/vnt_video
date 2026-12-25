import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Grid, RED, SLUG } from './parts';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Addback, Remove, Rows, Total } from './scenes2';
import { Sol2 } from './scenes3';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rows': Rows,
  'sol1-remove': Remove,
  'sol1-addback': Addback,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: a 3x3 0/1 grid with column 1 (all 0s) outlined in red. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Fill the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Grid</span>]}>
    <svg width={600} height={600} viewBox="-10 -10 600 600">
      <Grid x={0} y={0} cell={190} rows={['011', '010', '001']} red={[0]} redT={-99} gap={14} />
    </svg>
  </ThumbFrame>
);
