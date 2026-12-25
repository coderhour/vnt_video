import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolGaps, SolNeighbors, SolSquares, Try1 } from './scenes1';
import { SolBuild, SolHunt, SolLadder, SolWhy } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-squares': SolSquares,
  'sol1-gaps': SolGaps,
  'sol1-neighbors': SolNeighbors,
  'sol1-hunt': SolHunt,
  'sol1-build': SolBuild,
  'sol2-ladder': SolLadder,
  'sol2-why': SolWhy,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the solid 3-4-5 triangle in front of a larger pale triangle whose hypotenuse carries "?". */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Dozens or', <span key="s">a <span style={{ color: C.red }}>Few?</span></span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620" overflow="visible">
      <polygon points="40,580 560,580 40,60" fill="rgba(123,97,255,0.10)" stroke={C.violet} strokeWidth={8} strokeOpacity={0.5} strokeLinejoin="round" />
      <text x={360} y={290} fontSize={150} fontWeight={900} fill={C.red}>?</text>
      <polygon points="40,580 280,580 40,260" fill="rgba(12,194,129,0.30)" stroke={C.primary} strokeWidth={12} strokeLinejoin="round" />
      <path d="M40 540 h40 v40" fill="none" stroke={C.ink} strokeWidth={6} transform="translate(0 0)" />
      <text x={150} y={560} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle">3</text>
      <text x={22} y={440} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="end">4</text>
      <text x={185} y={400} fontSize={64} fontWeight={900} fill={C.ink}>5</text>
    </svg>
  </ThumbFrame>
);
