import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GOLD, SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolDown, SolGraph, SolUp, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': SolGraph,
  'sol1-down': SolDown,
  'sol1-up': SolUp,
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

const T = (x: number, y: number): [number, number] => [30 + 50 * (x + 3), 460 - 50 * y];
/** Thumb: thick green V, flat purple line with its two hits, the gold pin, big arrows up and down. No limiting lines, no numbers. */
export const Thumb: React.FC = () => {
  const arrow = (dir: number) => {
    const sx = T(6, 1)[0], sy = T(6, 1)[1];
    return (
      <g fill="none" stroke={C.red} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
        <path d={`M ${sx} ${sy + dir * 14} Q ${sx + 70} ${sy + dir * 30} ${sx + 70} ${sy + dir * 130}`} />
        <path d={`M ${sx + 28} ${sy + dir * 100} L ${sx + 70} ${sy + dir * 140} L ${sx + 112} ${sy + dir * 100}`} />
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Tilt Which', <span key="w" style={{ color: C.red }}>Way?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <rect x={10} y={10} width={600} height={600} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <polyline points={[T(-3, 6), T(3, 0), T(7.4, 4.4)].map((p) => p.join(',')).join(' ')} fill="none" stroke={C.primary} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={T(-3, 1)[0]} y1={T(-3, 1)[1]} x2={T(7.4, 1)[0]} y2={T(7.4, 1)[1]} stroke={C.violet} strokeWidth={14} strokeLinecap="round" />
        <circle cx={T(2, 1)[0]} cy={T(2, 1)[1]} r={17} fill={C.ink} stroke="#fff" strokeWidth={4} />
        <circle cx={T(4, 1)[0]} cy={T(4, 1)[1]} r={17} fill={C.ink} stroke="#fff" strokeWidth={4} />
        <path d="M 0 -26 L 22 0 L 0 26 L -22 0 Z" fill={GOLD} stroke="#fff" strokeWidth={4} transform={`translate(${T(0, 1)[0]} ${T(0, 1)[1]})`} />
        {arrow(-1)}
        {arrow(1)}
      </svg>
    </ThumbFrame>
  );
};
