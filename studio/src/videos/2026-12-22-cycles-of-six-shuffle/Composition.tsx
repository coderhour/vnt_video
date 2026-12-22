import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CG, CO, CP, FigG, SLUG, type ArrSpec, type Geo } from './parts';
import { Asked, Check, Intro, Question, Start, Sum, Try1, Walk } from './scenes1';
import { Length, Recap, Total, Traps, Try2, Variant, VariantAnswer, Weights } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-start': Start,
  'sol1-walk': Walk,
  'sol1-sum': Sum,
  'sol1-check': Check,
  'sol2-weights': Weights,
  'sol2-length': Length,
  'sol2-total': Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the six-node arrow circle (1>4>2>1 green, 3 loop orange, 5<>6 purple) and an "average = ?" tag. Never the answer. */
const TG: Geo = { cx: 330, cy: 285, R: 195, nr: 44, n: 6, a0: -90 };
const TA: ArrSpec[] = [
  { a: 1, b: 4, color: CG, start: -99, w: 12 },
  { a: 4, b: 2, color: CG, start: -99, w: 12 },
  { a: 2, b: 1, color: CG, start: -99, w: 12 },
  { a: 3, b: 3, color: CO, start: -99, w: 12 },
  { a: 5, b: 6, color: CP, start: -99, w: 12 },
  { a: 6, b: 5, color: CP, start: -99, w: 12 },
];
const tc = (k: number) => (k === 3 ? CO : k === 5 || k === 6 ? CP : CG);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count', 'The', <span key="l" style={{ color: CG }}>Loops</span>]}>
    <svg width={660} height={650} viewBox="0 0 660 650">
      <FigG g={TG} arrows={TA} node={(k) => ({ fill: `${tc(k)}2e`, stroke: tc(k) })} />
      <g transform="translate(330 585)">
        <rect x={-190} y={-46} width={380} height={92} rx={46} fill="#fff" stroke={C.violet} strokeWidth={7} />
        <text textAnchor="middle" dominantBaseline="central" y={3} fontSize={52} fontWeight={900} fill={C.violet}>average = ?</text>
      </g>
    </svg>
  </ThumbFrame>
);
