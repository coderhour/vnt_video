import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRAPH, SLUG } from './parts';
import { Asked, Intro, Question, SolGraph, SolSpin, Try1 } from './scenes1';
import { Recap, Sol2, SolAnswer, SolTop, SolTwo, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': SolGraph,
  'sol1-spin': SolSpin,
  'sol1-two': SolTwo,
  'sol1-top': SolTop,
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

const T = (x: number, y: number): [number, number] => [40 + 70 * (x + 0.6), 40 + 43 * (12 - y)];
/** Thumb: the green graph, a faint slope-3/2 line with two dots, a bold red slope-4 line with "?". No numbers from the answer. */
export const Thumb: React.FC = () => {
  const line = (m: number, x1: number) => { const a = T(-0.2, -0.2 * m), b = T(x1, m * x1); return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] }; };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Too', <span key="s"><span style={{ color: C.red }}>Steep</span>?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <rect x={20} y={20} width={580} height={580} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <polyline points={GRAPH.map((p) => T(p[0], p[1]).join(',')).join(' ')} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <line {...line(1.5, 7.2)} stroke={C.violet} strokeWidth={9} strokeLinecap="round" opacity={0.45} />
        <circle cx={T(2.8, 4.2)[0]} cy={T(2.8, 4.2)[1]} r={14} fill={C.violet} />
        <circle cx={T(6, 9)[0]} cy={T(6, 9)[1]} r={14} fill={C.violet} />
        <line {...line(4, 3)} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
        <text x={T(3, 12)[0] + 30} y={T(3, 12)[1] + 60} fontSize={130} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
