import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './base';
import { Asked, Intro, Question, SolBalance, SolLow, Try1 } from './scenes1';
import { SolFour, SolMatch } from './scenes2';
import { Recap, Sol2Big, Sol2Middle, Sol2Small, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-balance': SolBalance,
  'sol1-low': SolLow,
  'sol1-match': SolMatch,
  'sol1-four': SolFour,
  'sol2-small': Sol2Small,
  'sol2-middle': Sol2Middle,
  'sol2-big': Sol2Big,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 1-12 tiles in a 4x3 grid, 11 outlined in red, a green "average = 4" pill above (no solution idea on it). */
export const Thumb: React.FC = () => {
  const pos = (n: number) => [50 + ((n - 1) % 4) * 140, 130 + Math.floor((n - 1) / 4) * 140];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Keep It', <span key="e" style={{ color: C.red }}>Balanced</span>]}>
      <svg width={640} height={620} viewBox="0 0 640 620">
        <rect x={170} y={20} width={300} height={72} rx={36} fill={C.green} />
        <text x={320} y={69} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">average = 4</text>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
          const [x, y] = pos(n), red = n === 11;
          return (
            <g key={n}>
              <rect x={x} y={y} width={120} height={120} rx={22} fill={red ? '#fff' : '#7b61ff'} stroke={red ? C.red : 'none'} strokeWidth={red ? 10 : 0} />
              <text x={x + 60} y={y + 80} textAnchor="middle" fontSize={64} fontWeight={900} fill={red ? C.red : '#fff'}>{n}</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
