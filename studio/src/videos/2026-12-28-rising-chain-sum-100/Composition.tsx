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

const Card3: React.FC<{ x: number; y: number; w: number; h: number; col: string; fs: number }> = ({ x, y, w, h, col, fs }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={22} fill="#fff" stroke={col} strokeWidth={9} />
    <text x={x + w / 2} y={y + h / 2 + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={col}>?</text>
  </g>
);
/** Thumb: three cards [?] < [?] < [?] (the first biggest) and the possible starts 1-5, all alike. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which Starts <span style={{ color: C.red }}>Work?</span></span>]}>
    <svg width={640} height={520} viewBox="0 0 640 520">
      <Card3 x={5} y={30} w={200} h={270} col={CA} fs={170} />
      <Card3 x={265} y={80} w={150} h={200} col={CB} fs={120} />
      <Card3 x={485} y={80} w={150} h={200} col={CC} fs={120} />
      <text x={235} y={205} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.muted}>{'<'}</text>
      <text x={450} y={205} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.muted}>{'<'}</text>
      {[1, 2, 3, 4, 5].map((n, i) => (
        <g key={n}>
          <rect x={20 + i * 122} y={360} width={104} height={104} rx={18} fill="#e8eaf1" stroke={C.line} strokeWidth={4} />
          <text x={72 + i * 122} y={434} textAnchor="middle" fontSize={70} fontWeight={900} fill={C.muted}>{n}</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
