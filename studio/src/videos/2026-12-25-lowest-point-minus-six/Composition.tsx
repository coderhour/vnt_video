import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolLeft, SolMiddle, SolRight, SolTurn, Try1 } from './scenes1';
import { Recap, Sol2Hits, Sol2Map, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-turn': SolTurn,
  'sol1-left': SolLeft,
  'sol1-middle': SolMiddle,
  'sol1-right': SolRight,
  'sol2-map': Sol2Map,
  'sol2-hits': Sol2Hits,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a thick violet U (a = 4 shape), amber posts + band over part of its left arm, the turning point outside the band. No numbers. */
export const Thumb: React.FC = () => {
  const yy = (x: number) => 540 - 500 * ((x - 430) / 400) ** 2;
  const pts = (x0: number, x1: number) => Array.from({ length: 41 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 40; return `${x.toFixed(1)},${yy(x).toFixed(1)}`; }).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where’s', 'the', <span key="d" style={{ color: C.red }}>dip?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <rect x={20} y={20} width={580} height={580} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <rect x={120} y={20} width={180} height={580} fill={C.amber} opacity={0.16} />
        <line x1={120} y1={20} x2={120} y2={600} stroke={C.amber} strokeWidth={12} />
        <line x1={300} y1={20} x2={300} y2={600} stroke={C.amber} strokeWidth={12} />
        <polyline points={pts(40, 600)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" opacity={0.4} />
        <polyline points={pts(120, 300)} fill="none" stroke={C.violet} strokeWidth={20} strokeLinecap="round" />
        <circle cx={430} cy={yy(430)} r={20} fill={C.violet} stroke="#fff" strokeWidth={5} />
      </svg>
    </ThumbFrame>
  );
};
