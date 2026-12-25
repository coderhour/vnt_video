import { type SceneComponent, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Dot, FLAT, FLATC, GRN, OUT, PATCH, PB, PC, Poly, q, RED, Rects, SLUG, Seg, VIO, AMB, DArrow } from './parts';
import { Answer, Asked, Intro, PatchWhy, Question, Recap, Solve, Total, Traps, Triangle, Try1, Try2, Variant, VariantSol, Walk } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Total,
  'sol1-triangle': Triangle,
  'sol1-solve': Solve,
  'sol1-answer': Answer,
  'sol2-walk': Walk,
  'sol2-patch': PatchWhy,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: crossed strips, tinted patch, one patch side in red, a "2" width arrow. No x, no 60 degrees, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where’s', <span key="a">the <span style={{ color: RED }}>edge</span>?</span>]}>
    <svg width={640} height={640} viewBox="-450 -450 900 900">
      <Rects u={1} w={12} fo={0.1} />
      <Poly u={1} p={PATCH} fill={AMB} fo={0.5} start={-99} />
      <Seg u={1} a={PB} b={PC} color={RED} w={26} start={-99} dur={1} />
      <DArrow u={1} a={q(-3.6, -1)} b={q(-3.6, 1)} start={-99} w={12} />
      <text x={-415} y={14} fontSize={90} fontWeight={900} fill={C.ink} textAnchor="middle">2</text>
    </svg>
  </ThumbFrame>
);
