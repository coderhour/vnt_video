import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolSeven, SolSplit, Try1 } from './scenes1';
import { Recap, SolParity, SolSquare, SolTable, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SolSplit,
  'sol1-seven': SolSeven,
  'sol1-table': SolTable,
  'sol2-square': SolSquare,
  'sol2-parity': SolParity,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the dip of x² − 3x + 2 between its zeros at 1 and 2, shaded red, with a "?". Never the answer. */
export const Thumb: React.FC = () => {
  const px = (x: number) => 60 + 190 * (x - 0.1);
  const py = (y: number) => 330 - 150 * y;
  const g = (x: number) => (x - 1) * (x - 2);
  const pts = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1)).map((x) => `${px(x)},${py(g(x))}`).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Whole x', <span key="s" style={{ color: C.red }}>Inside?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <rect x={10} y={10} width={600} height={600} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        <line x1={30} y1={py(0)} x2={590} y2={py(0)} stroke={C.muted} strokeWidth={5} />
        <polygon points={`${px(1)},${py(0)} ${pts(1, 2, 21)} ${px(2)},${py(0)}`} fill={C.red} opacity={0.75} />
        <polyline points={pts(0.1, 2.9, 60)} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        {[1, 2].map((r) => (
          <g key={r}>
            <circle cx={px(r)} cy={py(0)} r={16} fill="#fff" stroke={C.red} strokeWidth={8} />
            <text x={px(r)} y={py(0) + 88} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.muted}>{r}</text>
          </g>
        ))}
        <text x={px(1.5)} y={py(0) + 230} textAnchor="middle" fontSize={190} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
