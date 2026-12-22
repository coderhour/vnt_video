import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Answer, Sol2, Square } from './scenes2';
import { Asked, Intro, Question, Split, Tilt, Tri, Try1 } from './scenes1';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': Split,
  'sol1-tri': Tri,
  'sol1-tilt': Tilt,
  'sol1-square': Square,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: axes, the point (3, 4), the 45-degree line in red with a and b, two faint tilts, a "?". Never the answer. */
export const Thumb: React.FC = () => {
  const ox = 70, oy = 590, u = 60;
  const X = (x: number) => ox + u * x, Y = (y: number) => oy - u * y;
  const faint = [9, 4.5].map((a) => ({ a, b: (4 * a) / (a - 3) }));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 90, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>14?</span>]}>
      <svg width={660} height={660} viewBox="0 0 660 660" style={{ overflow: 'hidden' }}>
        <path d={`M${ox - 10} ${oy} L650 ${oy} M${ox} ${oy + 10} L${ox} 10`} stroke="#333" strokeWidth={7} strokeLinecap="round" />
        {faint.map(({ a, b }) => (
          <path key={a} d={`M${X(a + 0.5)} ${Y(-(b / a) * 0.5)} L${X(0)} ${Y(b)} L${X(-0.2)} ${Y(b + (b / a) * 0.2)}`} stroke="#b9bfcc" strokeWidth={8} fill="none" strokeLinecap="round" />
        ))}
        <path d={`M${X(7)} ${Y(0)} L${X(0)} ${Y(7)}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        <circle cx={X(7)} cy={Y(0)} r={13} fill={C.red} />
        <circle cx={X(0)} cy={Y(7)} r={13} fill={C.red} />
        <circle cx={X(3)} cy={Y(4)} r={19} fill="#333" />
        <text x={X(3) + 26} y={Y(4) - 26} fontSize={60} fontWeight={900} fill="#333">(3, 4)</text>
        <text x={X(7) + 6} y={Y(0) - 22} fontSize={64} fontWeight={900} fill={C.red} fontStyle="italic">a</text>
        <text x={X(0) + 26} y={Y(7) - 6} fontSize={64} fontWeight={900} fill={C.red} fontStyle="italic">b</text>
        <text x={X(1.3)} y={Y(1.2)} fontSize={110} fontWeight={900} fill={C.violet}>?</text>
      </svg>
    </ThumbFrame>
  );
};
