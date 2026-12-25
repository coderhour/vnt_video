import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CandyI, KC, LolliI, SLUG } from './parts';
import { Asked, Intro, Question, SolAll, SolAnswer, SolRemove, SolTwice, Try1 } from './scenes1';
import { Recap, Sol2A, Sol2Answer, Sol2B, Sol2C, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-all': SolAll,
  'sol1-remove': SolRemove,
  'sol1-twice': SolTwice,
  'sol1-answer': SolAnswer,
  'sol2-a': Sol2A,
  'sol2-b': Sol2B,
  'sol2-c': Sol2C,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a pile of 6 candies + 3 lollipops, three kids, a dashed empty hand under each. No answer. */
export const Thumb: React.FC = () => {
  const cs: [number, number][] = [[150, 60], [250, 100], [350, 56], [450, 104], [200, 150], [400, 150]];
  const ls: [number, number][] = [[300, 175], [95, 120], [505, 60]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Nobody</span>, <span key="b" style={{ color: C.red }}>Left Out?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        {cs.map(([x, y], i) => <CandyI key={i} x={x + 20} y={y + 20} s={1.8} rot={i * 25} />)}
        {ls.map(([x, y], i) => <LolliI key={i} x={x + 20} y={y + 20} s={1.7} />)}
        {[110, 310, 510].map((x, i) => (
          <g key={i}>
            <rect x={x - 80} y={310} width={160} height={110} rx={20} fill="none" stroke={C.red} strokeWidth={7} strokeDasharray="16 12" />
            <circle cx={x} cy={500} r={64} fill={KC[i]} stroke="#fff" strokeWidth={5} />
            <circle cx={x - 20} cy={488} r={8} fill="#fff" /><circle cx={x + 20} cy={488} r={8} fill="#fff" />
            <path d={`M ${x - 22} 514 Q ${x} 538 ${x + 22} 514`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
