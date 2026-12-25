import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRN, INK, SLUG, VIO } from './parts';
import { Asked, Count, Ends, Intro, Question, Shrink, Try1 } from './scenes1';
import { AnswerScene, Arith, Geo, List, Overlap, When } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-ends': Ends,
  's1-count': Count,
  's1-shrink': Shrink,
  's1-list': List,
  's1-overlap': Overlap,
  's1-answer': AnswerScene,
  's2-arith': Arith,
  's2-geo': Geo,
  's2-when': When,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two stacked trios, +2 green and ×2 purple, a faint 1…25 strip. No totals, no choices. */
export const Thumb: React.FC = () => {
  const xs = [110, 350, 590];
  const trio = (y: number, nums: number[], c: string, lab: string) => (
    <g>
      {[0, 1].map((i) => {
        const x1 = xs[i] + 60, x2 = xs[i + 1] - 66, m = (x1 + x2) / 2;
        return (
          <g key={i}>
            <path d={`M${x1} ${y - 70} Q${m} ${y - 135} ${x2} ${y - 70}`} stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />
            <text x={m} y={y - 124} textAnchor="middle" fontSize={50} fontWeight={900} fill={c}>{lab}</text>
          </g>
        );
      })}
      {nums.map((n, i) => (
        <g key={i}>
          <circle cx={xs[i]} cy={y} r={75} fill="#fff" stroke={c} strokeWidth={11} />
          <text x={xs[i]} y={y + 4} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={INK}>{n}</text>
        </g>
      ))}
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a"><span style={{ color: GRN }}>Add</span> or</span>, <span key="b" style={{ color: VIO }}>Multiply?</span>]}>
      <svg width={700} height={640} viewBox="0 0 700 640">
        <text x={350} y={612} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted} opacity={0.5}>1 … 25</text>
        {trio(190, [2, 4, 6], GRN, '+2')}
        {trio(430, [2, 4, 8], VIO, '×2')}
      </svg>
    </ThumbFrame>
  );
};
