import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Badge, Bag, Marble, SLUG } from './parts';
import { Asked, Avg, Cases, Intro, Question, Total, Try1 } from './scenes1';
import { Sol2, Traps } from './scenes2';
import { Recap, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Total,
  'sol1-cases': Cases,
  'sol1-avg': Avg,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the bag of 12 marbles, an arrow, a 4-slot tray holding R, W, W and a big "?". No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">All</span>, <span key="b" style={{ color: '#7b61ff' }}>Three</span>, <span key="c">Show?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <Bag cx={320} cy={180} sc={0.8} st={(i) => ({ hide: [0, 1, 5].includes(i) })} />
      <path d="M320 345 L320 395" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
      <path d="M288 372 L320 408 L352 372" stroke={C.ink} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={14} y={430} width={612} height={170} rx={40} fill="#fff" stroke={C.line} strokeWidth={6} />
      {[0, 1, 2, 3].map((j) => {
        const x = 90 + j * 153;
        return (
          <g key={j}>
            <circle cx={x} cy={515} r={64} fill="#f1f3f9" stroke={C.line} strokeWidth={5} />
            {j < 3 ? <Marble cx={x} cy={515} r={56} c={'RWW'[j]} /> : <text x={x} y={548} textAnchor="middle" fontSize={110} fontWeight={900} fill="#7b61ff">?</text>}
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
void Badge;
