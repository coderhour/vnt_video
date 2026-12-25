import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Scale, SLUG } from './parts';
import { Asked, Intro, Question, SolBig, SolMid, SolRule, SolSmall, SolTotal, Try1 } from './scenes1';
import { Recap, Sol2Count, Sol2Flip, Sol2Pairs, Traps, Try2, VariantQ, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-small': SolSmall,
  'sol1-mid': SolMid,
  'sol1-big': SolBig,
  'sol1-total': SolTotal,
  'sol2-flip': Sol2Flip,
  'sol2-pairs': Sol2Pairs,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a balance scale tipped down on the green 1s (four tiles) against three purple 0s. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Just', <span key="h" style={{ color: C.red }}>half?</span>]}>
    <svg width={660} height={600} viewBox="0 0 680 600">
      <Scale cx={340} cy={90} ang={0} nl={4} nr={4} R={215} ts={72} drop={360} pw={170} />
    </svg>
  </ThumbFrame>
);
