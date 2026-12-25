import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C, Circ, GREEN, Lbl, PA, PURP, QB, R, Seg, Tri, SLUG, mk } from './parts';
import { Asked, Intro, Question, SolAdd, SolBig, SolGap, SolShrink, Try1 } from './scenes1';
import { Payoff, Recap, Sol2Slide, Sol2Solve, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-big': SolBig,
  'sol1-shrink': SolShrink,
  'sol1-gap': SolGap,
  'sol1-add': SolAdd,
  'sol2-slide': Sol2Slide,
  'sol2-solve': Sol2Solve,
  payoff: Payoff,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const u = 62;
const T = mk(86, 560, u);
/** Thumb: the triangle with both twins and one dashed radius marked "?". No answer, no touch points. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Twins vs', <span key="o" style={{ color: C.red }}>One?</span>]}>
    <svg width={640} height={660} viewBox="0 0 640 660">
      <rect x={6} y={6} width={628} height={648} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <Tri s={T} />
      <Circ c={T(PA)} r={R * u} color={GREEN} fill={0.4} w={9} />
      <Circ c={T(QB)} r={R * u} color={PURP} fill={0.4} w={9} />
      <Seg a={T(PA)} b={T([PA[0], 0])} color={C.red} w={8} dash />
      <Lbl p={[T(PA)[0] + 34, T(PA)[1] + 38]} t="?" color={C.red} size={72} />
    </svg>
  </ThumbFrame>
);
