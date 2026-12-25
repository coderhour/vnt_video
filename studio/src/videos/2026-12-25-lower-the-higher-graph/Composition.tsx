import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { FA, FB, GRN, PUR, SLUG } from './parts';
import { Asked, Intro, Question, SolCheck, SolGraph, SolSolve, SolZoom, Try1 } from './scenes1';
import { Recap, Sol2Limit, Sol2Solve, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': SolGraph,
  'sol1-zoom': SolZoom,
  'sol1-solve': SolSolve,
  'sol1-check': SolCheck,
  'sol2-limit': Sol2Limit,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// Thumb: the zoom graph, no numbers; purple and green thick, a red ring at (t, height) = (2, 1) with "1?". No crossing, no answer.
const TX = (t: number) => 30 + 330 * (t - 0.8);
const TY = (h: number) => 560 - 165 * h;
const d = (fn: (t: number) => number) => {
  const ts: number[] = [];
  for (let i = 0; i <= 160; i++) ts.push(0.8 + (1.6 * i) / 160);
  [1, 2].forEach((k) => ts.push(k));
  ts.sort((a, b) => a - b);
  return 'M' + ts.map((t) => `${TX(t).toFixed(1)},${TY(fn(t)).toFixed(1)}`).join('L');
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lowest', <span key="s">Spot<span style={{ color: C.red }}>?</span></span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      <clipPath id="tc"><rect x={20} y={20} width={580} height={580} rx={24} /></clipPath>
      <rect x={20} y={20} width={580} height={580} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <line x1={20} y1={TY(0)} x2={600} y2={TY(0)} stroke={C.muted} strokeWidth={4} />
      <g clipPath="url(#tc)" fill="none" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
        <path d={d(FB)} stroke={GRN} />
        <path d={d(FA)} stroke={PUR} />
      </g>
      <circle cx={TX(2)} cy={TY(1)} r={34} fill="none" stroke={C.red} strokeWidth={12} />
      <text x={TX(2) - 10} y={250} fontSize={104} fontWeight={900} fill={C.red}>1?</text>
    </svg>
  </ThumbFrame>
);
