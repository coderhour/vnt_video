import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Coin, SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolSum, SolTable, Try1 } from './scenes1';
import { Recap, Sol2Steps, Sol2Ties, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': SolTable,
  'sol1-sum': SolSum,
  'sol1-answer': SolAnswer,
  'sol2-steps': Sol2Steps,
  'sol2-ties': Sol2Ties,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const THUMB = [1, 0, 1, 1, 0, 1, 0, 1, 1, 0]; // H T H H T H T H H T

/** Thumb: 10 big coins (6 H, 4 T), a red "D = ?" bracket under them. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How', 'Lopsided?']}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      {THUMB.map((h, k) => <Coin key={k} cx={72 + (k % 5) * 119} cy={110 + Math.floor(k / 5) * 128} r={54} h={h === 1} />)}
      <path d="M 20 320 v 28 H 600 v -28" stroke={C.red} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <text x={310} y={470} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.red}>D = ?</text>
    </svg>
  </ThumbFrame>
);
