import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolDisc, SolSlope, SolSolve, SolSpin, SolSub, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slope': SolSlope,
  'sol1-spin': SolSpin,
  'sol1-sub': SolSub,
  'sol1-disc': SolDisc,
  'sol1-solve': SolSolve,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// Thumb: u = 80 px, origin (60, 560). No tangent, no 4.23, no choices.
const tp = (x: number, y: number): [number, number] => [60 + 80 * x, 560 - 80 * y];
export const Thumb: React.FC = () => {
  const [ox, oy] = tp(0, 0);
  const [cx, cy] = tp(3, 4);
  const [lx, ly] = tp(1, 4);
  const [ex, ey] = tp(1.75, 7);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="a">It's <span style={{ color: C.red }}>4</span>?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <line x1={ox - 24} y1={oy} x2={600} y2={oy} stroke="#9aa1b2" strokeWidth={6} />
        <line x1={ox} y1={oy + 24} x2={ox} y2={6} stroke="#9aa1b2" strokeWidth={6} />
        <circle cx={cx} cy={cy} r={160} fill="rgba(12,194,129,0.1)" stroke={C.primary} strokeWidth={14} />
        <line x1={ox} y1={oy} x2={ex} y2={ey} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        <circle cx={lx} cy={ly} r={15} fill={C.red} stroke="#fff" strokeWidth={4} />
        <rect x={190} y={440} width={250} height={70} rx={35} fill="#fff" stroke={C.red} strokeWidth={6} />
        <text x={315} y={490} textAnchor="middle" fontSize={44} fontWeight={900} fill={C.red}>y/x = 4</text>
        <path d={`M ${lx} ${ly} A 160 160 0 0 1 ${tp(1.235, 4.941)[0]} ${tp(1.235, 4.941)[1]}`} stroke={C.primary} strokeWidth={26} fill="none" strokeLinecap="round" />
        <text x={92} y={236} textAnchor="middle" fontSize={140} fontWeight={900} fill={C.violet}>?</text>
      </svg>
    </ThumbFrame>
  );
};
