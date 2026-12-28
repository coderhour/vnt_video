import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolCount, SolGrid, SolPrimes, SolRepeat, SolRule, SolTwo, Try1 } from './scenes1';
import { Recap, Sol2Cap, Sol2Targets, Traps, Try2, Variant, VarSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-grid': SolGrid,
  'sol1-rule': SolRule,
  'sol1-two': SolTwo,
  'sol1-repeat': SolRepeat,
  'sol1-primes': SolPrimes,
  'sol1-count': SolCount,
  'sol2-cap': Sol2Cap,
  'sol2-targets': Sol2Targets,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

const chip = (x: number, v: string) => (
  <g key={v}>
    <rect x={x} y={270} width={86} height={86} rx={16} fill="#fff" stroke={C.muted} strokeWidth={5} />
    <text x={x + 43} y={315} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={C.ink}>{v}</text>
  </g>
);

/** Thumb: a 27 tile, its divisors added up, a purple "?". No answer, no list of hits. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Does', <span key="a"><span style={{ color: C.red }}>27</span> Fit?</span>]}>
    <svg width={620} height={460} viewBox="0 0 620 460">
      <rect x={200} y={20} width={220} height={190} rx={32} fill="#fff" stroke={C.violet} strokeWidth={8} />
      <text x={310} y={118} textAnchor="middle" dominantBaseline="central" fontSize={128} fontWeight={900} fill={C.ink}>27</text>
      <path d="M 310 210 V 245 M 60 245 H 396 M 60 245 V 270 M 172 245 V 270 M 284 245 V 270 M 396 245 V 270" stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" />
      {['1', '3', '9', '27'].map((v, i) => chip(17 + 112 * i, v))}
      {[0, 1, 2].map((i) => <text key={i} x={116 + 112 * i} y={315} textAnchor="middle" dominantBaseline="central" fontSize={32} fontWeight={900} fill={C.muted}>+</text>)}
      <text x={487} y={315} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={C.muted}>=</text>
      <rect x={520} y={265} width={90} height={100} rx={18} fill={C.violet} />
      <text x={565} y={316} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);
