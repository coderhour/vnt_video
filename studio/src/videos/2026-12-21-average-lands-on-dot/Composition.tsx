import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { NAVY, SLUG } from './parts';
import { Asked, Intro, Question, Rule, Try1 } from './scenes1';
import { Cases, FoldScene, Lines } from './scenes2';
import { Fix, Lists, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Rule,
  'sol1-fold': FoldScene,
  'sol1-cases': Cases,
  'sol1-lines': Lines,
  'sol2-lists': Lists,
  'sol2-fix': Fix,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: 5x5 dot grid, three friends, a dashed triangle and the average star with "?". Never the answer. */
const S = 110;
const pt = (x: number, y: number): [number, number] => [56 + S * x, 510 - S * y];
export const Thumb: React.FC = () => {
  const tri = [pt(0, 0), pt(4, 1), pt(2, 2)];
  const [sx, sy] = pt(2, 1);
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 54 : 24;
    return `${sx + r * Math.cos(a)},${sy + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>232?</span>]}>
      <svg width={560} height={580} viewBox="0 0 560 580">
        {[0, 1, 2, 3, 4].flatMap((x) => [0, 1, 2, 3, 4].map((y) => <circle key={`${x}${y}`} cx={pt(x, y)[0]} cy={pt(x, y)[1]} r={14} fill={C.ink} />))}
        <polygon points={tri.map((p) => p.join(',')).join(' ')} fill="none" stroke={NAVY} strokeWidth={7} strokeDasharray="16 12" strokeLinejoin="round" />
        {tri.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={32} fill={NAVY} stroke="#fff" strokeWidth={4} />)}
        <polygon points={star} fill="#f5b800" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        <text x={sx} y={sy + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
