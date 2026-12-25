import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { M_, P_, Q_, SLUG } from './parts';
import { Asked, Intro, Question, ShrinkJump, ShrinkMiddle, Sol1Answer, Sol1Line, Sol1Map, Sol1Touch, Try1 } from './scenes1';
import { Recap, Sol2Finish, Sol2Partner, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'shrink-middle': ShrinkMiddle,
  'shrink-jump': ShrinkJump,
  'sol1-map': Sol1Map,
  'sol1-line': Sol1Line,
  'sol1-touch': Sol1Touch,
  'sol1-answer': Sol1Answer,
  'sol2-partner': Sol2Partner,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the neutral ramp over 16 numbered posts, posts 3 and 8 each under a red cap, a big "?" over posts 10-16. No heights, no answer. */
export const Thumb: React.FC = () => {
  const x = (n: number) => 36 + 38 * (n - 1);
  const top = (n: number) => 330 - 6 * (n - 1);
  const G = 430;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two Are', <span key="a" style={{ color: C.red }}>Capped</span>]}>
      <svg width={650} height={560} viewBox="0 0 650 560" style={{ display: 'block', overflow: 'visible' }}>
        <line x1={10} y1={G} x2={640} y2={G} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />
        {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => {
          const c = n === 3 ? P_ : n === 8 ? Q_ : undefined;
          return (
            <g key={n}>
              <rect x={x(n) - 14} y={top(n)} width={28} height={G - top(n)} rx={5} fill={c ? `${c}66` : '#dfe3ee'} stroke={c ?? '#aab2c8'} strokeWidth={c ? 6 : 4} />
              <text x={x(n)} y={G + 36} textAnchor="middle" fontSize={22} fontWeight={800} fill={c ?? C.muted}>{n}</text>
              {(n === 3 || n === 8) && <path d={`M ${x(n) - 26} ${top(n) - 34} H ${x(n) + 26} M ${x(n) - 26} ${top(n) - 34} V ${top(n) - 8} M ${x(n) + 26} ${top(n) - 34} V ${top(n) - 8}`} stroke={C.red} strokeWidth={9} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
        <line x1={x(1)} y1={top(1)} x2={x(17)} y2={top(17)} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <text x={(x(10) + x(16)) / 2} y={190} textAnchor="middle" fontSize={230} fontWeight={900} fill={M_}>?</text>
      </svg>
    </ThumbFrame>
  );
};
