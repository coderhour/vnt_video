import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { AMB, GRN, INK, Poly, RED, SLUG, VIO, mkGeo, Circ, Tx, Seg, RA, Tri } from './parts';
import { Intro, Question, Asked, Try1 } from './scenes1';
import { Tangents, AreaS } from './scenes2';
import { Ratio, Pieces } from './scenes3';
import { Square, Slide } from './scenes4';
import { Traps, Variant, Try2, VariantSol, Recap } from './scenes5';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tangents': Tangents,
  'sol1-area': AreaS,
  'sol1-ratio': Ratio,
  'sol1-pieces': Pieces,
  'sol2-square': Square,
  'sol2-slide': Slide,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: trapezoid with its incircle; bottom and top pieces filled, side pieces white. No letters, no answer. */
export const Thumb: React.FC = () => {
  const g = mkGeo(12, 18, 3, 26, 200, 400);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Enough', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>clues?</span>]}>
      <svg width={680} height={460} viewBox="0 0 680 460" style={{ overflow: 'visible' }}>
        <Tri p={[g.C, g.D, g.E]} color={GRN} fo={0.5} start={-99} />
        <Tri p={[g.A, g.B, g.E]} color={VIO} fo={0.4} start={-99} />
        <Poly u={1} p={[g.A, g.B, g.C, g.D]} stroke={INK} sw={9} start={-99} />
        <Seg u={1} a={g.A} b={g.C} color={INK} w={8} start={-99} />
        <Seg u={1} a={g.B} b={g.D} color={INK} w={8} start={-99} />
        <Circ c={g.I} r={g.R} start={-99} color={AMB} sw={11} fill="#ffffff" fo={0.7} />
        <RA c={g.E} a={g.D} b={g.C} start={-99} s={26} />
        <Tx u={1} p={g.I} t="3" size={56} start={-99} />
        <Tx u={1} p={[(g.A[0] + g.B[0]) / 2, g.A[1] - 40]} t="12" size={64} start={-99} />
        <Tx u={1} p={[(g.D[0] + g.C[0]) / 2, g.D[1] + 46]} t="18" size={64} start={-99} />
      </svg>
    </ThumbFrame>
  );
};
