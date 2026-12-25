import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RootCard, SLUG, rt } from './parts';
import { Asked, Intro, Question, Sol1AB, Sol1BC, Sol1DE, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ab': Sol1AB,
  'sol1-bc': Sol1BC,
  'sol1-de': Sol1DE,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the five roots at equal size, no powers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who Climbs</span>, <span key="b" style={{ color: C.red }}>Highest?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
      {([['a', 2, 2], ['b', 3, 3], ['c', 4, 5], ['d', 5, 6], ['e', 6, 7]] as const).map(([k, n, m], i) => (
        <div key={k} style={{ position: 'relative', width: 340, height: 108 }}>
          <RootCard k={k} tex={rt(n, m)} x={0} y={0} w={340} h={108} size={64} instant letter=" " />
        </div>
      ))}
    </div>
  </ThumbFrame>
);
