import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Stage } from '../../lib/grid';
import { CFig, T } from './figs';
import { SLUG, tBl } from './parts';
import { Tex } from '../../lib/Tex';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Summary, Traps, Try3 } from './s4';
import { Formula, Intro, ProofOdd, Says } from './s1';
import { ProofCubes, ProofSquares } from './s2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  'proof-odd': ProofOdd,
  'proof-squares': ProofSquares,
  'proof-cubes': ProofCubes,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure C big with the four layers labelled 1^3 .. 4^3 and the bottom brace 1+2+3+4. No 100, 3025 or any answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>立方数拼成</span>, <span key="t" style={{ color: C.violet, fontFamily: ZH_FONT }}>正方形？</span>]}>
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <CFig ox={100} oy={560} u={50} grid={0} />
      <T x={500} y={300} t="4³" size={60} color={C.ink} halo={false} />
      <T x={135 + 40} y={335} t="3³" size={50} color={C.ink} halo={false} />
      <T x={200} y={500} t="2³" size={40} color={C.ink} halo={false} />
      <path d="M 66 535 L 96 535" stroke={C.ink} strokeWidth={4} />
      <T x={40} y={535} t="1³" size={36} color={C.ink} halo={false} />
      <path d="M 100 590 L 600 590" stroke={C.blue} strokeWidth={6} />
      <T x={350} y={645} t="1 + 2 + 3 + 4" size={54} color={C.blue} halo={false} />
    </svg>
  </ThumbFrame>
);
void [Stage, Tex, tBl];
