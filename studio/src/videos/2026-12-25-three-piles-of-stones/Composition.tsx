import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { PileG, RED, SLUG, SvgChip, OK } from './parts';
import { Asked, ClockScene, Finish, Gap, GapLine, Intro, Play, Question, Recap, Rows, Traps, Try1, Try2, Unstick, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-play': Play,
  'sol1-unstick': Unstick,
  'sol1-gap': Gap,
  'sol1-gap-line': GapLine,
  'sol2-rows': Rows,
  'sol2-clock': ClockScene,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the three piles 5, 7, 9 and the move chips. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How <span style={{ color: RED }}>High?</span></span>]}>
    <svg width={640} height={477} viewBox="120 130 980 730">
      <PileG init={[5, 7, 9]} />
      <SvgChip x={260} y={170} t="−1" color={RED} />
      <SvgChip x={620} y={170} t="−1" color={RED} />
      <SvgChip x={980} y={170} t="+2" color={OK} />
    </svg>
  </ThumbFrame>
);
