import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Grid, PURPLE, SLUG, V1 } from './parts';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Double, Mix, Rule, Table, Total, Types } from './scenes2';
import { Idea, None, One, Recap, Sol2Total, Traps, Try2, Two, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-types': Types,
  'sol1-double': Double,
  'sol1-mix': Mix,
  'sol1-rule': Rule,
  'sol1-table': Table,
  'sol1-total': Total,
  'sol2-idea': Idea,
  'sol2-none': None,
  'sol2-one': One,
  'sol2-two': Two,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 2 × 4 grid, columns 1-2 painted, columns 3-4 grey "?", the first block outlined. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Paint</span>, <span key="b">Every</span>, <span key="c" style={{ color: C.red }}>Block?</span>]}>
    <svg width={660} height={400} viewBox="0 0 660 400">
      <Grid x={30} y={50} s={150} cols={[V1[0], V1[1], '??', '??']} />
      <rect x={25} y={45} width={310} height={310} rx={8} fill="none" stroke={PURPLE} strokeWidth={14} />
    </svg>
  </ThumbFrame>
);
