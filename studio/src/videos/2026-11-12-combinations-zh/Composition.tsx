import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Chp, Ln } from './fig';
import { SLUG, GRN, TEAL } from './parts';
import { Hands, Proof, Proof2 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Solve2, Try2 } from './s3';
import { Ex3, Ex3Solve, Ex3Solve2, Summary, Traps, Try3 } from './s4';
import { Formula, Intro, Says } from './s1';

export { SLUG };

// Proof is one component shared by all twelve lines of the scene; the other scenes are one component each.
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof: Proof,
  proof2: Proof2,
  hands: Hands,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-solve2': Ex2Solve2,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the six lists of A B C converge on one team. No numbers from the examples, no 10.
export const Thumb: React.FC = () => {
  const six = ['A B C', 'A C B', 'B A C', 'B C A', 'C A B', 'C B A'];
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="w" style={{ fontFamily: ZH_FONT }}>6 种排列 =</span>, <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>1 个队？</span>]}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        {six.map((s, i) => (
          <g key={s}>
            <Chp cx={105 + 215 * (i % 3)} cy={90 + 110 * Math.floor(i / 3)} w={196} h={86} t={s} stroke={TEAL} fs={46} sw={6} />
            <Ln a={[105 + 215 * (i % 3), 135 + 110 * Math.floor(i / 3)]} b={[320, 420]} color={TEAL} w={6} o={0.7} />
          </g>
        ))}
        <Chp cx={320} cy={520} w={440} h={130} t="{A, B, C}" stroke={GRN} fill="rgba(12,194,129,0.16)" fs={72} sw={9} color={C.ink} />
      </svg>
    </ThumbFrame>
  );
};
