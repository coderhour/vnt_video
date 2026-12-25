import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolHigh, SolIdea, SolLow, SolSum, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-idea': SolIdea,
  'sol1-low': SolLow,
  'sol1-high': SolHigh,
  'sol1-sum': SolSum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const TCOL: Record<number, [string, string, string]> = { 4: [C.violet, C.violet, '#fff'], 5: ['rgba(12,194,129,0.25)', C.primary, C.ink], 9: ['rgba(239,67,67,0.14)', C.red, C.red] };

/** Thumb: tiles 4-9 big (4 purple, 5 green, 9 red), a bold x2 arc from 4 to 8. No counts, choices or check. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['4, 5, 9:', <span key="a" style={{ color: C.red }}>Allowed?</span>]}>
    <svg width={650} height={440} viewBox="0 0 650 440">
      <path d="M 56 190 Q 272 20 488 190" fill="none" stroke={C.violet} strokeWidth={16} strokeLinecap="round" />
      <circle cx={488} cy={190} r={16} fill={C.violet} />
      <text x={272} y={90} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.violet}>×2</text>
      {[4, 5, 6, 7, 8, 9].map((n) => {
        const [fill, stroke, text] = TCOL[n] ?? ['#fff', '#b8bdcc', C.ink];
        const cx = 56 + 108 * (n - 4);
        return (
          <g key={n}>
            <rect x={cx - 50} y={220} width={100} height={100} rx={18} fill={fill} stroke={stroke} strokeWidth={6} />
            <text x={cx} y={272} textAnchor="middle" dominantBaseline="central" fontSize={64} fontWeight={900} fill={text}>{n}</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
