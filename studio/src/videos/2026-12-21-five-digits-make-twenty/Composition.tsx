import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { MARBLE, RED, SLUG } from './parts';
import { Answer1, Asked, Intro, Jars, Overflow, Pad, Question, Try1, Twice } from './scenes1';
import { Recap, Sol2, Traps, Try2, VAnswer, Variant } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pad': Pad,
  'sol1-jars': Jars,
  'sol1-overflow': Overflow,
  'sol1-twice': Twice,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: five jars filled 10,10,0,0,0 (two overflow in red above the 9-line) under "□□□□□ = 20". Never the answer. */
const JX = [96, 208, 320, 432, 544];
const JW = 100, MS = 31, TOP = 190, BOT = 640;
const mp = (x: number, i: number): [number, number] => [x - MS + MS * (i % 3), BOT - 24 - MS * Math.floor(i / 3)];
export const Thumb: React.FC = () => {
  const capY = BOT - 8 - 3 * MS - 3;
  const counts = [10, 10, 0, 0, 0];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>5621?</span>]}>
      <svg width={640} height={680} viewBox="0 0 640 680">
        <text x={320} y={92} textAnchor="middle" fontSize={78} fontWeight={900} fill={C.ink}>□□□□□ = 20</text>
        {JX.map((x, j) => (
          <g key={j}>
            <path d={`M ${x - JW / 2} ${TOP} V ${BOT - 14} Q ${x - JW / 2} ${BOT} ${x - JW / 2 + 14} ${BOT} H ${x + JW / 2 - 14} Q ${x + JW / 2} ${BOT} ${x + JW / 2} ${BOT - 14} V ${TOP}`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            <line x1={x - JW / 2 - 8} x2={x + JW / 2 + 8} y1={capY} y2={capY} stroke={RED} strokeWidth={5} strokeDasharray="12 8" />
            {Array.from({ length: counts[j] }, (_, i) => {
              const [cx, cy] = mp(x, i);
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r={14} fill={i >= 9 ? RED : MARBLE} stroke="#fff" strokeWidth={2} />
                  <circle cx={cx - 4} cy={cy - 5} r={4} fill="#fff" opacity={0.55} />
                </g>
              );
            })}
          </g>
        ))}
        <text x={14} y={capY + 14} textAnchor="start" fontSize={0} fill={RED}>9</text>
      </svg>
    </ThumbFrame>
  );
};
