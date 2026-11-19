import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRN, SLUG, Tower, TxtAt } from './parts';
import { Asked, Check, Cycle3, Cycle7, Intro, Question, Try1 } from './scenes1';
import { Eights, Fours, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  cycle7: Cycle7,
  cycle3: Cycle3,
  check: Check,
  eights: Eights,
  fours: Fours,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the power tower 2^(2^2026) with ÷ 7. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think it's</span>, <span key="b" style={{ color: C.red }}>4?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Tower cx={330} y={70} s={0.95} />
      <TxtAt x={330} y={380} size={110} w={660} start={-20}>
        <span style={{ color: GRN }}>÷ 7</span>
      </TxtAt>
    </div>
  </ThumbFrame>
);
