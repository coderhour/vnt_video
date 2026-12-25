import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ARROW, SLUG } from './parts';
import { Asked, Intro, Question, Square, Sum, Try1, Ways } from './scenes1';
import { Recap, Self, SwapScene, Traps, Try2, Variant, VariantAns } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ways': Ways,
  'sol1-square': Square,
  'sol1-sum': Sum,
  'sol2-self': Self,
  'sol2-swap': SwapScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four discs, 1 -> 2 solid, one dashed "?" arrow leaving 2 into empty space. Never the answer. */
const D: Record<number, [number, number]> = { 1: [130, 110], 2: [470, 110], 3: [470, 340], 4: [130, 340] };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Gets</span>, <span key="b" style={{ color: C.red }}>Home?</span>]}>
    <svg width={690} height={520} viewBox="0 0 690 520">
      {([1, 2, 3, 4] as const).map((n) => (
        <g key={n}>
          <circle cx={D[n][0]} cy={D[n][1]} r={62} fill="#fff" stroke="#b7bfd1" strokeWidth={8} />
          <text x={D[n][0]} y={D[n][1] + 24} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.ink}>{n}</text>
        </g>
      ))}
      <path d="M198 110 H398" stroke={ARROW} strokeWidth={14} strokeLinecap="round" fill="none" />
      <polygon points="0,0 -42,-24 -42,24" fill={ARROW} transform="translate(404 110)" />
      <path d="M520 150 Q640 230 620 300" stroke={C.violet} strokeWidth={14} strokeLinecap="round" fill="none" strokeDasharray="4 26" />
      <text x={628} y={400} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.violet}>?</text>
      <text x={300} y={500} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>f(f(x)) = x</text>
    </svg>
  </ThumbFrame>
);
