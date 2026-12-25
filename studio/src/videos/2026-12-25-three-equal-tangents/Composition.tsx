import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLUE, CIRCS, OR, SLUG } from './parts';
import { Asked, Intro, Question, SolRead, SolTangent, Try1 } from './scenes1';
import { Recap, Sol2Answer, Sol2Line, SolAnswer, SolX, SolY, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-read': SolRead,
  'sol1-tangent': SolTangent,
  'sol1-x': SolX,
  'sol1-y': SolY,
  'sol1-answer': SolAnswer,
  'sol2-line': Sol2Line,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const U = 33;
const T = (x: number, y: number): [number, number] => [30 + U * (x + 6.5), 20 + U * (15.5 - y)];
/** Thumb: the three circles and three ticked low tangents meeting at a red dot with "?". No numbers. */
export const Thumb: React.FC = () => {
  const P = T(4, 3);
  const touch: [number, number][] = [[2.88, -0.84], [5.12, -0.84], [72 / 13, 87 / 13]];
  const cols = [C.primary, BLUE, C.violet];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Where's", <span key="p" style={{ color: C.red }}>P?</span>]}>
      <svg width={640} height={660} viewBox="0 0 640 660">
        <rect x={6} y={6} width={628} height={648} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
        {CIRCS.map((k, i) => {
          const [cx, cy] = T(k.c[0], k.c[1]);
          return <circle key={i} cx={cx} cy={cy} r={k.r * U} fill={cols[i]} fillOpacity={0.14} stroke={cols[i]} strokeWidth={9} />;
        })}
        {touch.map((t, i) => {
          const a = T(t[0], t[1]);
          const mx = (a[0] + P[0]) / 2, my = (a[1] + P[1]) / 2, dx = P[0] - a[0], dy = P[1] - a[1], n = Math.hypot(dx, dy);
          return (
            <g key={i}>
              <line x1={P[0]} y1={P[1]} x2={a[0]} y2={a[1]} stroke={OR} strokeWidth={12} strokeLinecap="round" />
              <line x1={mx + (dy / n) * 10} y1={my - (dx / n) * 10} x2={mx - (dy / n) * 10} y2={my + (dx / n) * 10} stroke={OR} strokeWidth={10} strokeLinecap="round" />
            </g>
          );
        })}
        <circle cx={P[0]} cy={P[1]} r={20} fill={C.red} stroke="#fff" strokeWidth={5} />
        <text x={P[0] + 60} y={P[1] - 20} fontSize={90} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
