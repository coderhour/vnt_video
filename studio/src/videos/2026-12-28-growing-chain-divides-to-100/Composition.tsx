import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CA, CB, CC, SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolFour, SolOne, SolRest, SolStart, SolTwo, Try1 } from './scenes1';
import { Recap, Sol2All, Sol2Blocks, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-start': SolStart,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol1-four': SolFour,
  'sol1-rest': SolRest,
  'sol1-answer': SolAnswer,
  'sol2-blocks': Sol2Blocks,
  'sol2-all': Sol2All,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

const Card3: React.FC<{ x: number; t: string; col: string }> = ({ x, t, col }) => (
  <g>
    <rect x={x} y={120} width={150} height={210} rx={22} fill="#fff" stroke={col} strokeWidth={9} />
    <text x={x + 75} y={260} textAnchor="middle" fontSize={130} fontWeight={900} fill={col}>{t}</text>
  </g>
);
/** Thumb: cards [4] [?] [?] with + signs, "= 100" and "each divides the next". No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Can You</span>, <span key="b">Chain <span style={{ color: C.red }}>It?</span></span>]}>
    <svg width={640} height={520} viewBox="0 0 640 520">
      <Card3 x={10} t="4" col={CA} />
      <Card3 x={245} t="?" col={CB} />
      <Card3 x={480} t="?" col={CC} />
      <text x={197} y={255} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.muted}>+</text>
      <text x={432} y={255} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.muted}>+</text>
      <text x={320} y={440} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.ink}>= 100</text>
      <text x={320} y={505} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>each divides the next</text>
    </svg>
  </ThumbFrame>
);
