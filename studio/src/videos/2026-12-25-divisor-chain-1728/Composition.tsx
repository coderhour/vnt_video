import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CA, CB, CC, SLUG } from './parts';
import { Asked, Intro, Question, Sol1Primes, SolAnswer, SolThrees, SolTwos, Try1 } from './scenes1';
import { Recap, Sol2Build, Sol2Count, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
  'sol1-twos': SolTwos,
  'sol1-threes': SolThrees,
  'sol1-answer': SolAnswer,
  'sol2-build': Sol2Build,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Cd: React.FC<{ x: number; y: number; t: string; col: string; grey?: boolean }> = ({ x, y, t, col, grey }) => (
  <g>
    <rect x={x} y={y} width={170} height={150} rx={24} fill="#fff" stroke={grey ? '#b8bdc9' : col} strokeWidth={9} />
    <text x={x + 85} y={y + 100} textAnchor="middle" fontSize={84} fontWeight={900} fill={grey ? '#b8bdc9' : col}>{t}</text>
  </g>
);
const Ar: React.FC<{ x: number; y: number; grey?: boolean }> = ({ x, y, grey }) => (
  <path d={`M${x} ${y} h38 m-16 -16 l16 16 l-16 16`} stroke={grey ? '#b8bdc9' : C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
/** Thumb: 2 → 12 → 72 = 1728, and a grey row of three "?" boxes under it. No primes, no count. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find', 'Every', <span key="c" style={{ color: C.red }}>Chain</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560">
      <Cd x={10} y={20} t="2" col={CA} />
      <Cd x={235} y={20} t="12" col={CB} />
      <Cd x={460} y={20} t="72" col={CC} />
      <Ar x={186} y={95} />
      <Ar x={411} y={95} />
      <rect x={30} y={205} width={580} height={90} rx={45} fill={C.violet} />
      <text x={320} y={270} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">a × b × c = 1728</text>
      <Cd x={10} y={360} t="?" col={CA} grey />
      <Cd x={235} y={360} t="?" col={CB} grey />
      <Cd x={460} y={360} t="?" col={CC} grey />
      <Ar x={186} y={435} grey />
      <Ar x={411} y={435} grey />
    </svg>
  </ThumbFrame>
);
