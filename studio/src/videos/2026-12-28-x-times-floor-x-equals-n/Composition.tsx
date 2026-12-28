import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolNeg, SolNegCount, SolPos, SolPosCount, Try1 } from './scenes1';
import { Recap, SolCount, SolGraph, SolJoin, SolWhy, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pos': SolPos,
  'sol1-poscount': SolPosCount,
  'sol1-neg': SolNeg,
  'sol1-negcount': SolNegCount,
  'sol1-join': SolJoin,
  'sol2-graph': SolGraph,
  'sol2-why': SolWhy,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

const T = (x: number, y: number): [number, number] => [50 + 130 * x, 520 - 36 * y];
const P: [string, [number, number], [number, number]][] = [['1', [1, 1], [2, 2]], ['2', [2, 4], [3, 6]], ['3', [3, 9], [4, 12]]];
/** Thumb: x⌊x⌋ = n over the graph's right half only (green pieces, filled and open dots). No numbers from the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which Ones', <span key="t"><span style={{ color: C.red }}>Work?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <Tex tex={'x\\lfloor x\\rfloor=n'} size={104} />
      <svg width={620} height={520} viewBox="0 0 620 540">
        <rect x={10} y={10} width={600} height={520} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <line x1={50} y1={520} x2={50} y2={30} stroke={C.muted} strokeWidth={4} />
        <line x1={50} y1={520} x2={590} y2={520} stroke={C.muted} strokeWidth={4} />
        {P.map(([k, a, b]) => (
          <g key={k}>
            <line x1={T(...a)[0]} y1={T(...a)[1]} x2={T(...b)[0]} y2={T(...b)[1]} stroke={C.primary} strokeWidth={16} strokeLinecap="round" />
            <circle cx={T(...a)[0]} cy={T(...a)[1]} r={17} fill={C.primary} />
            <circle cx={T(...b)[0]} cy={T(...b)[1]} r={15} fill="#fff" stroke={C.primary} strokeWidth={8} />
          </g>
        ))}
      </svg>
    </div>
  </ThumbFrame>
);
