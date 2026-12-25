import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, WHO } from './base';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Sol2, SolLast, SolParts, SolRounds } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-parts': SolParts,
  'sol1-rounds': SolRounds,
  'sol1-last': SolLast,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: three workers with their hours, one half-painted plain wall (no tiles, no timeline, no one finishing it). */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', 'Finishes', <span key="e" style={{ color: C.red }}>It?</span>]}>
    <svg width={640} height={620} viewBox="0 0 640 620">
      <rect x={60} y={40} width={520} height={300} rx={22} fill="#fff" stroke={C.line} strokeWidth={8} />
      <rect x={66} y={46} width={170} height={288} rx={16} fill={WHO[0]} />
      <rect x={236} y={46} width={130} height={288} fill={WHO[1]} />
      <rect x={366} y={46} width={80} height={288} fill={WHO[2]} />
      {['A', 'B', 'C'].map((n, i) => (
        <g key={n}>
          <circle cx={130 + i * 190} cy={430} r={50} fill={WHO[i]} />
          <text x={130 + i * 190} y={450} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{n}</text>
          <text x={130 + i * 190} y={565} textAnchor="middle" fontSize={56} fontWeight={900} fill={C.ink}>{['6 h', '8 h', '12 h'][i]}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
