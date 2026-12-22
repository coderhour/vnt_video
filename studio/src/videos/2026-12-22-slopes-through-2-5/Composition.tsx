import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, AreaScene, Intercepts, Intro, Question, Try1 } from './scenes1';
import { AnswerScene, Beyond, Downhill, Table } from './scenes2';
import { Sol2Mirror, Sol2Setup, Traps } from './scenes3';
import { Recap, Try2, Variant, VarSolve } from './scenes4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-intercepts': Intercepts,
  'sol1-area': AreaScene,
  'sol1-table': Table,
  'sol1-beyond': Beyond,
  'sol1-downhill': Downhill,
  'sol1-answer': AnswerScene,
  'sol2-setup': Sol2Setup,
  'sol2-mirror': Sol2Mirror,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the plane, the point (2, 5), four purple lines through it, the slope -2 triangle shaded green with "<= 20?". No answer. */
export const Thumb: React.FC = () => {
  const ox = 70, oy = 600, u = 58;
  const X = (x: number) => ox + u * x, Y = (y: number) => oy - u * y;
  const line = (m: number) => `M${X(-1.2)} ${Y(5 + m * -3.2)} L${X(10)} ${Y(5 + m * 8)}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ color: C.violet }}>Slopes?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660" style={{ overflow: 'hidden' }}>
        <path d={`M${X(0)} ${Y(0)} L${X(4.5)} ${Y(0)} L${X(0)} ${Y(9)} Z`} fill={C.green} fillOpacity={0.3} stroke={C.green} strokeWidth={6} />
        <path d={`M${ox - 10} ${oy} L650 ${oy} M${ox} ${oy + 10} L${ox} 10`} stroke="#333" strokeWidth={7} strokeLinecap="round" />
        {[1, 3, -1, -2].map((m) => <path key={m} d={line(m)} stroke={C.violet} strokeWidth={9} strokeLinecap="round" />)}
        <circle cx={X(2)} cy={Y(5)} r={18} fill="#333" />
        <text x={X(2) + 26} y={Y(5) - 24} fontSize={56} fontWeight={900} fill="#333">(2, 5)</text>
        <text x={X(1.1)} y={Y(0.9)} fontSize={54} fontWeight={900} fill="#1b7a54">≤ 20?</text>
      </svg>
    </ThumbFrame>
  );
};
