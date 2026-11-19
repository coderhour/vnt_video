import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { AMB_D, GRN_D, PolyFig, VIO } from './figs';
import { SLUG } from './parts';
import { Asked, Intro, Question, Try1, Turns } from './s1';
import { Factor, Range, Share, Test } from './s2';
import { Pairs, Recap, Traps, Try2, Variant, VariantAnswer } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  turns: Turns,
  share: Share,
  range: Range,
  test: Test,
  factor: Factor,
  pairs: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3 / 7 / 42 fit around P, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[
      <span key="a">Do these</span>,
      <span key="b" style={{ color: VIO }}>really</span>,
      <span key="c" style={{ color: GRN_D }}>fit?</span>,
    ]}
  >
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      <PolyFig first={3} b={7} c={42} P={[390, 470]} s={172} uid="thumb" clip={[0, 0, 660, 640]} labelSize={84} ld={0.62} />
    </svg>
  </ThumbFrame>
);
void AMB_D;
