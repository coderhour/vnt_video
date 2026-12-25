import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolFives, SolJump, Try1 } from './scenes1';
import { SolCount, SolLast, SolList, SolSix } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fives': SolFives,
  'sol1-jump': SolJump,
  'sol1-list': SolList,
  'sol1-last': SolLast,
  'sol2-six': SolSix,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a staircase 1, 2, 3, 4, [dashed empty level], 6. No answer, no choices. */
export const Thumb: React.FC = () => {
  const H = [1, 2, 3, 4, 5, 6];
  const w = 92, gap = 10, u = 66, base = 500;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where Did', <span key="s"><span style={{ color: C.red }}>5</span> Go?</span>]}>
      <svg width={650} height={640} viewBox="0 0 650 640">
        {H.map((h, i) => {
          const x = i * (w + gap);
          const ghost = i === 4;
          return (
            <g key={i}>
              <rect x={x} y={base - u * h} width={w} height={u * h} rx={14} fill={ghost ? 'none' : C.primary} stroke={ghost ? C.red : 'none'} strokeWidth={7} strokeDasharray={ghost ? '16 12' : undefined} opacity={ghost ? 1 : 0.92} />
              <text x={x + w / 2} y={base - 18} fontSize={60} fontWeight={900} fill={ghost ? C.red : '#fff'} textAnchor="middle">{ghost ? '?' : [1, 2, 3, 4, 0, 6][i]}</text>
            </g>
          );
        })}
        <line x1={0} x2={640} y1={base + 20} y2={base + 20} stroke={C.muted} strokeWidth={6} />
        <text x={0} y={base + 90} fontSize={56} fontWeight={900} fill={C.ink}>zeros of n!</text>
      </svg>
    </ThumbFrame>
  );
};
