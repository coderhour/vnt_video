import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolDistance, SolExpand, SolSquares, SolTable, Try1 } from './scenes1';
import { Recap, Sol2Slope, Sol2Touch, Sol2Wall, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-distance': SolDistance,
  'sol1-table': SolTable,
  'sol1-expand': SolExpand,
  'sol1-squares': SolSquares,
  'sol1-answer': SolAnswer,
  'sol2-touch': Sol2Touch,
  'sol2-slope': Sol2Slope,
  'sol2-wall': Sol2Wall,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

// Thumb: land, water, boat and a red dashed trip straight left to the shore at (sqrt 3, 3) with "?". No (2, 4), no sqrt 17, no choices.
const T = (x: number, y: number): [number, number] => [40 + 62 * (x + 1), 560 - 62 * (y + 0.5)];
export const Thumb: React.FC = () => {
  const curve = Array.from({ length: 41 }, (_, i) => { const x = -1 + (i * 4.1) / 40; return T(x, x * x).join(','); }).join(' ');
  const [bx, by] = T(6, 3), [lx, ly] = T(Math.sqrt(3), 3);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Straight', <span key="s" style={{ color: C.red }}>left?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <clipPath id="tb"><rect x={20} y={20} width={580} height={560} rx={24} /></clipPath>
        <rect x={20} y={20} width={580} height={560} rx={24} fill="#e6f2fc" stroke={C.line} strokeWidth={4} />
        <g clipPath="url(#tb)">
          <path d={`M ${curve.replace(/ /g, ' L ')} L ${T(3.2, 12)[0]},${T(3.2, 12)[1]} L ${T(-1, 12)[0]},${T(-1, 12)[1]} Z`} fill="#eee3bf" />
          <polyline points={curve} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" />
        </g>
        <line x1={lx} y1={ly} x2={bx} y2={by} stroke={C.red} strokeWidth={14} strokeLinecap="round" strokeDasharray="22 20" />
        <circle cx={lx} cy={ly} r={16} fill={C.red} stroke="#fff" strokeWidth={4} />
        <g transform={`translate(${bx} ${by})`}>
          <path d="M-52 8 L52 8 L34 44 L-34 44 Z" fill="#a8663a" stroke="#fff" strokeWidth={4} />
          <path d="M-4 2 L-4 -62 L38 2 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <line x1={-4} y1={-66} x2={-4} y2={8} stroke={C.ink} strokeWidth={6} />
        </g>
        <circle cx={bx} cy={by} r={13} fill={C.ink} stroke="#fff" strokeWidth={4} />
        <text x={bx - 150} y={by + 100} fontSize={64} fontWeight={900} fill={C.ink}>(6, 3)</text>
        <text x={(lx + bx) / 2 - 30} y={ly - 36} fontSize={110} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
