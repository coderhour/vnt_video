import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { INK, GRN, OCT, Outline, Poly, RED, SLUG, SQA, SQB, UNION, VIO } from './parts';
import { Asked, Center, Edge, Facts, Intro, Question, Recap, Slices, Solve, Tips, Traps, Try1, Try2, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-center': Center,
  'sol1-slices': Slices,
  'sol1-edge': Edge,
  'sol2-tips': Tips,
  'sol2-facts': Facts,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: both squares, the light-green octagon and the heavy union outline. No numbers, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>24 + 24?</span>]}>
    <svg width={640} height={640} viewBox="-400 -400 800 800">
      <Poly u={1} p={OCT} fill={GRN} fo={0.35} start={-99} />
      <Poly u={1} p={SQB} stroke={VIO} sw={18} start={-99} />
      <Poly u={1} p={SQA} stroke={GRN} sw={18} start={-99} />
      <Outline u={1} p={UNION} color={INK} w={30} />
    </svg>
  </ThumbFrame>
);
