import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Asked, Intro, Question, SolCount, SolTen, SolTwo, SolZero, Try1 } from './scenes1';
import { Recap, Sol2Pin, Sol2Slide, Traps, Try2, VariantA, VariantQ } from './scenes2';
import { GOLD, SLUG } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-zero': SolZero,
  'sol1-two': SolTwo,
  'sol1-ten': SolTen,
  'sol1-count': SolCount,
  'sol2-pin': Sol2Pin,
  'sol2-slide': Sol2Slide,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// Thumb: the k = 11 curve dipping between two gold posts (0 and 10), two green root dots, no values.
const TX = (x: number) => 60 + 48 * x;
const TY = (h: number) => 70 + (24 - h) * 14;
export const Thumb: React.FC = () => {
  const pts: string[] = [];
  for (let x = -1; x <= 12; x += 0.1) pts.push(`${TX(x)},${Math.min(TY(x * x - 11 * x + 22), 560)}`);
  const d = Math.sqrt(33);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How many', <span key="k" style={{ color: C.red }}>k?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <clipPath id="thumbcard"><rect x={10} y={10} width={600} height={600} rx={24} /></clipPath>
        <rect x={10} y={10} width={600} height={600} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <line x1={20} y1={TY(0)} x2={600} y2={TY(0)} stroke={C.muted} strokeWidth={5} />
        <rect x={TX(0) - 8} y={40} width={16} height={540} rx={7} fill={GOLD} />
        <rect x={TX(10) - 8} y={40} width={16} height={540} rx={7} fill={GOLD} />
        <text x={TX(0) + 22} y={600} fontSize={56} fontWeight={900} fill={C.muted}>0</text>
        <text x={TX(10) - 90} y={600} fontSize={56} fontWeight={900} fill={C.muted}>10</text>
        <polyline clipPath="url(#thumbcard)" points={pts.join(' ')} fill="none" stroke={C.violet} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={TX((11 - d) / 2)} cy={TY(0)} r={20} fill={C.primary} stroke="#fff" strokeWidth={5} />
        <circle cx={TX((11 + d) / 2)} cy={TY(0)} r={20} fill={C.primary} stroke="#fff" strokeWidth={5} />
      </svg>
    </ThumbFrame>
  );
};
