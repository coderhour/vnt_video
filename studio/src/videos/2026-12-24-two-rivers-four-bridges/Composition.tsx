import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { CR, Fig, MAIN, SLUG, type BSpec } from './parts';
import { Asked, Blocks, Fill, First, Forced, Intro, Question, Recap, Rule, Second, Traps, Try1, Try2, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-blocks': Blocks,
  'sol1-forced': Forced,
  'sol1-first': First,
  'sol1-second': Second,
  'sol2-rule': Rule,
  'sol2-fill': Fill,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: rivers + 4 bridges, start and finish. Hook "Not 924!". No routes, axis numbers or other numbers. */
const TB: Record<string, BSpec> = {};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Which</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Way?</span>]}>
    <Fig cfg={MAIN} g={{ u: 92, ox: 640, oy: 655 }} axis={false} bridges={TB} />
  </ThumbFrame>
);
