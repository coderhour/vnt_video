import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Grid, Rc, type G, AM } from './g';
import { SLUG } from './parts';
import { Formula, Hello, Intro, Says } from './s1';
import { Proof, Proof2, Squares } from './s2';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Ex3Wrong, Try2, Try3 } from './s3';
import { Summary, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  formula: Formula,
  proof: Proof,
  proof2: Proof2,
  squares: Squares,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the chessboard with one 2x2 and one 3x3 square outlined. No numbers, no answer.
export const Thumb: React.FC = () => {
  const g: G = { cols: 8, rows: 8, cell: 76, x: 16, y: 46 };
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="h" style={{ fontFamily: ZH_FONT }}>一共</span>, <span key="t" style={{ color: AM, fontFamily: ZH_FONT }}>几个？</span>]}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Grid g={g} board />
        <Rc g={g} c0={1} r0={1} c1={3} r1={3} color={AM} fill={AM} fo={0.25} w={10} />
        <Rc g={g} c0={4} r0={3} c1={7} r1={6} color={AM} fill={AM} fo={0.25} w={10} />
      </svg>
    </ThumbFrame>
  );
};
