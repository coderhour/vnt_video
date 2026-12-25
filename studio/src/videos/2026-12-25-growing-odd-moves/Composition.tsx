import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RIGHT, Route, ROUTE, Robot, SLUG, UP } from './parts';
import { Asked, Intro, Question, SolTotal, Try1 } from './scenes1';
import { SolAnswer, SolSlide, SolSmall, Sol2Flip } from './scenes2';
import { Recap, Sol2Build, Sol2Count, Traps, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-small': SolSmall,
  'sol1-slide': SolSlide,
  'sol1-answer': SolAnswer,
  'sol2-flip': Sol2Flip,
  'sol2-build': Sol2Build,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the growing staircase of one route, a robot at the start and a "?" at the end. No answer, no holes. */
export const Thumb: React.FC = () => {
  const X = (x: number) => 50 + 9 * x;
  const Y = (y: number) => 610 - 9 * y;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Stops?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {range6.map((i) => (
          <g key={i} stroke={C.line} strokeWidth={2}>
            <line x1={X(i * 10)} y1={30} x2={X(i * 10)} y2={610} />
            <line x1={50} y1={Y(i * 10)} x2={570} y2={Y(i * 10)} />
          </g>
        ))}
        <Route pts={ROUTE} p={10} w={16} X={X} Y={Y} />
        <Robot x={X(0) + 6} y={Y(0) - 6} s={1.6} />
        <text x={X(45) + 25} y={Y(55)} fontSize={170} fontWeight={900} fill="#ef4343" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
const range6 = [0, 1, 2, 3, 4, 5];
void RIGHT; void UP;
