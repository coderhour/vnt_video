import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, AMBER_D, GREEN, PURPLE, SLUG } from './parts';
import { Area, Asked, Corner, Fraction, Intro, Question, Solve, Test, Try1 } from './scenes1';
import { Double, Product, Recap, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': Test,
  'sol1-fraction': Fraction,
  'sol1-corner': Corner,
  'sol1-solve': Solve,
  'sol1-area': Area,
  'sol2-double': Double,
  'sol2-product': Product,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 6 by 4 card with E and F at their true places, three tinted corners pulled apart, "?" in the middle. */
export const Thumb: React.FC = () => {
  const s = 74, ox = 60, oy = 150;
  const P = (x: number, y: number): [number, number] => [ox + x * s, oy + y * s]; // unit coords, y down from top-left D
  const Aa = P(0, 4), Bb = P(6, 4), Cc = P(6, 0), Dd = P(0, 0), Ee = P(6, 4 - (6 - 2 * Math.sqrt(5))), Ff = P(9 - 3 * Math.sqrt(5), 0);
  const tri = (a: number[][], dx: number, dy: number) => a.map((p) => `${p[0] + dx},${p[1] + dy}`).join(' ');
  const ctr = [(Aa[0] + Ee[0] + Ff[0]) / 3, (Aa[1] + Ee[1] + Ff[1]) / 3];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Snip, snip,</span>, <span key="b" style={{ color: C.red }}>snip!</span>]}>
      <svg width={660} height={700} style={{ overflow: 'visible' }}>
        <polygon points={tri([Aa, Bb, Ee], 14, 16)} fill={GREEN} fillOpacity={0.5} stroke="#07845a" strokeWidth={8} strokeLinejoin="round" />
        <polygon points={tri([Ee, Cc, Ff], 18, -16)} fill={AMBER} fillOpacity={0.6} stroke={AMBER_D} strokeWidth={8} strokeLinejoin="round" />
        <polygon points={tri([Ff, Dd, Aa], -18, -4)} fill={PURPLE} fillOpacity={0.5} stroke="#4b35c9" strokeWidth={8} strokeLinejoin="round" />
        <polygon points={`${Aa} ${Ee} ${Ff}`} fill="#3c83f6" fillOpacity={0.25} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" strokeLinejoin="round" />
        <rect x={Dd[0]} y={Dd[1]} width={6 * s} height={4 * s} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        <text x={ctr[0]} y={ctr[1] + 6} textAnchor="middle" dominantBaseline="central" fontSize={110} fontWeight={900} fill={C.red} stroke="#fff" strokeWidth={14} paintOrder="stroke">?</text>
        <text x={(Aa[0] + Bb[0]) / 2} y={Aa[1] + 95} textAnchor="middle" fontSize={72} fontWeight={900} fill={C.ink}>6</text>
        <text x={Bb[0] + 60} y={(Bb[1] + Cc[1]) / 2} textAnchor="middle" dominantBaseline="central" fontSize={72} fontWeight={900} fill={C.ink}>4</text>
      </svg>
    </ThumbFrame>
  );
};
