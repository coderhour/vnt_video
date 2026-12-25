import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, mk } from './parts';
import { Asked, Intro, Question, SolHeight, SolPlan, SolRadius, Try1 } from './scenes1';
import { Recap, Sol2, SolDist, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': SolPlan,
  'sol1-height': SolHeight,
  'sol1-radius': SolRadius,
  'sol1-distances': SolDist,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 13-14-15 triangle in its circle, three fat purple paths to the sides, one red "?". No radius, no height, no numbers from the answer. */
export const Thumb: React.FC = () => {
  const P = mk(34, 78, 456);
  const A = P(5, 12), B = P(0, 0), Cc = P(14, 0), O = P(7, 33 / 8);
  const feet = [P(2.5, 6), P(7, 0), P(9.5, 6)];
  const lbl = (t: string, x: number, y: number) => <text key={t} x={x} y={y} fontSize={62} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{t}</text>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add the', <span key="s"><span style={{ color: C.red }}>Paths</span>?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <rect x={4} y={4} width={632} height={632} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
        <circle cx={O[0]} cy={O[1]} r={34 * 65 / 8} fill="none" stroke={C.primary} strokeWidth={5} />
        <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
        {feet.map((p, i) => <line key={i} x1={O[0]} y1={O[1]} x2={p[0]} y2={p[1]} stroke={C.violet} strokeWidth={13} strokeLinecap="round" />)}
        <polyline points={`${feet[1][0] - 22},${feet[1][1]} ${feet[1][0] - 22},${feet[1][1] - 22} ${feet[1][0]},${feet[1][1] - 22}`} fill="none" stroke={C.violet} strokeWidth={5} />
        <circle cx={O[0]} cy={O[1]} r={17} fill={C.primary} stroke="#fff" strokeWidth={4} />
        {lbl('13', 108, 224)}
        {lbl('14', 316, 520)}
        {lbl('15', 456, 214)}
        <text x={372} y={412} fontSize={120} fontWeight={900} fill={C.red} textAnchor="middle" dominantBaseline="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};
