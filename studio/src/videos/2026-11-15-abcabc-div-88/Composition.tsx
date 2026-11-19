import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Strip, TexRow } from './parts';
import { Asked, Factor, Intro, Question, Split, Try1 } from './scenes1';
import { Count, Recap, Rules, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  split: Split,
  factor: Factor,
  count: Count,
  rules: Rules,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the big digit strip abc abc with its two brackets, ÷ 88 under it. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think it's</span>, <span key="b" style={{ color: C.red }}>125?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Strip x={0} y={70} s={0.8} br={{ a: -30, b: -30 }} />
      <TexRow x={330} w={660} y={380} size={120} start={-30} tex="\div 88" />
    </div>
  </ThumbFrame>
);
