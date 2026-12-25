import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRN, PUR, SLUG } from './parts';
import { Asked, Intro, Question, Sol77, Sol78, SolAnswer, SolRest, Try1, Where } from './scenes1';
import { Count2, Recap, Share, Sizes, Traps, Try2, VariantQ, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-where': Where,
  'sol1-77': Sol77,
  'sol1-78': Sol78,
  'sol1-rest': SolRest,
  'sol1-answer': SolAnswer,
  'sol2-share': Share,
  'sol2-sizes': Sizes,
  'sol2-count': Count2,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Disc: React.FC<{ x: number; y: number; k: 'B' | 'G' }> = ({ x, y, k }) => (
  <g>
    <circle cx={x} cy={y} r={46} fill={k === 'B' ? PUR : GRN} stroke="#fff" strokeWidth={4} />
    <text x={x} y={y} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{k}</text>
  </g>
);
/** Thumb: a plain number line, 2 purple B discs over 72, 3 green G discs over 81, "?" chip floating between. No fulcrum, pack, ticks, 31 or choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Who's in", <span key="h">the <span style={{ color: C.red }}>room?</span></span>]}>
    <svg width={680} height={600} viewBox="0 0 680 600">
      <rect x={30} y={356} width={620} height={20} rx={10} fill="#4a5163" />
      <Disc x={110} y={310} k="B" /><Disc x={110} y={216} k="B" />
      <Disc x={570} y={310} k="G" /><Disc x={570} y={216} k="G" /><Disc x={570} y={122} k="G" />
      <text x={110} y={450} fontSize={76} fontWeight={900} fill={PUR} textAnchor="middle">72</text>
      <text x={570} y={450} fontSize={76} fontWeight={900} fill={GRN} textAnchor="middle">81</text>
      <rect x={270} y={250} width={140} height={80} rx={40} fill="#fff" stroke={C.violet} strokeWidth={7} />
      <text x={340} y={292} fontSize={72} fontWeight={900} fill={C.violet} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);
