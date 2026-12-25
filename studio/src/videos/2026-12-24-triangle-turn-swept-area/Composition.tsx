import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Fig, GRN, INK, O, Poly, RED, SLUG, TRI, END, TurnArrow, Tx, VIO, R, Dot } from './parts';
import { Answer, Asked, Corner, Fin, Gaps, Guess, Intro, Question, Recap, SlicesScene, Start2, StarScene, Total, Traps, Try1, Try2, Variant, VariantAnswer } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-corner': Corner,
  'sol1-slices': SlicesScene,
  'sol1-gaps': Gaps,
  'sol1-star': StarScene,
  'sol1-answer': Answer,
  'sol1-guess': Guess,
  'sol2-start': Start2,
  'sol2-fin': Fin,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: start triangle (side 6), faint end triangle, dashed red circle, 60° arrow. No pinwheel, slices or values. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['A Full', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>Circle?</span>]}>
    <svg width={640} height={640} viewBox="-400 -400 800 800">
      <circle r={R} fill="none" stroke={RED} strokeWidth={16} strokeDasharray="34 24" />
      <Poly u={1} p={END} fill={VIO} fo={0.1} stroke={VIO} sw={12} start={-99} op={0.5} />
      <Poly u={1} p={TRI} fill={GRN} fo={0.35} stroke={GRN} sw={18} start={-99} />
      <Dot u={1} p={O} r={14} start={-99} />
      <TurnArrow u={1} r={225} a0={-5} k={1} w={20} color={INK} />
      <Tx u={1} p={[-195, -115]} t="6" size={110} color={GRN} start={-99} />
    </svg>
  </ThumbFrame>
);

void Fig;
