import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GOLD, SLUG } from './parts';
import { Asked, Intro, Question, Recap, SolMiddle, SolRest, SolSix, SolSlide, Sol2Height, Sol2Map, Traps, Try1, Try2, VariantA, VariantQ } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-middle': SolMiddle,
  'sol1-slide': SolSlide,
  'sol1-six': SolSix,
  'sol1-rest': SolRest,
  'sol2-height': Sol2Height,
  'sol2-map': Sol2Map,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// Thumb: number line, gold fences at 1 and 5, two big green roots, the equation on top. No choices or answer.
const TX = (v: number) => 40 + 90 * v;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Whole or', <span key="m" style={{ color: C.red }}>messy?</span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      <rect x={10} y={10} width={600} height={600} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <line x1={30} y1={400} x2={590} y2={400} stroke={C.muted} strokeWidth={14} strokeLinecap="round" />
      <rect x={TX(1) - 11} y={150} width={22} height={290} rx={10} fill={GOLD} />
      <rect x={TX(5) - 11} y={150} width={22} height={290} rx={10} fill={GOLD} />
      <text x={TX(1)} y={520} textAnchor="middle" fontSize={72} fontWeight={900} fill={GOLD}>1</text>
      <text x={TX(5)} y={520} textAnchor="middle" fontSize={72} fontWeight={900} fill={GOLD}>5</text>
      <text x={310} y={106} textAnchor="middle" fontSize={60} fontWeight={900} fill={C.ink}>x² − bx + c = 0</text>
      <circle cx={TX(1.6)} cy={400} r={34} fill={C.primary} stroke="#fff" strokeWidth={7} />
      <circle cx={TX(4.4)} cy={400} r={34} fill={C.primary} stroke="#fff" strokeWidth={7} />
    </svg>
  </ThumbFrame>
);
