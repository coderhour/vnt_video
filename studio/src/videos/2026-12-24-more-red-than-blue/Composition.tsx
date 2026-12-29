import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Bag, BLUE, RED, Tray } from './parts';
import { Asked, Cases, Intro, Question, Total, Try1 } from './scenes1';
import { Sol2, Traps } from './scenes2';
import { Recap, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG } from './parts';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': Total,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

const Flag: React.FC<{ x: number; c: string; dir: 1 | -1 }> = ({ x, c, dir }) => (
  <g>
    <line x1={x} y1={430} x2={x} y2={610} stroke="#6b7280" strokeWidth={9} strokeLinecap="round" />
    <path d={`M${x} 430 L${x + dir * 52} 465 L${x} 500 Z`} fill={c} stroke={c} strokeWidth={6} strokeLinejoin="round" />
  </g>
);

/** Thumb: the bag, a tray of four gray "?" marbles between a red flag and a blue flag. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Who&apos;s</span>, <span key="b" style={{ color: '#7b61ff' }}>Ahead?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <Bag cx={320} cy={190} sc={0.72} />
      <Tray cx={320} cy={510} gap={100} r={36} hand="QQQQ" />
      <Flag x={44} c={RED} dir={1} />
      <Flag x={596} c={BLUE} dir={-1} />
    </svg>
  </ThumbFrame>
);
