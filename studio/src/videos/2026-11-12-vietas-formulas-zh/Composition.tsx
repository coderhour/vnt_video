import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { BoxFig, Eqb } from './kit';
import { B, BLU, Cc, MAG, R, S, SLUG } from './parts';
import { Check, Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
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

// Thumbnail: the proof's box (headers x, -r / x, -s; four tinted cells) with the two results under it. No example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>两根和与积</span>, <span key="w" style={{ color: C.red, fontFamily: ZH_FONT }}>不用解</span>, <span key="b" style={{ fontFamily: ZH_FONT }}>方程！</span>]}
  >
    <div style={{ position: 'relative', width: 640, height: 680 }}>
      <BoxFig x={145} y={95} cw={175} ch={105} hs={56} cs={44} hdr={undefined} cells={[-99, -99, -99, -99]} />
      <Eqb centre={320} x={0} y={318} start={-30} tex={`${R()} + ${S()} = -\\dfrac{${B()}}{a}`} box={BLU} size={54} />
      <Eqb centre={320} x={0} y={500} start={-30} tex={`${R()}\\,${S()} = \\dfrac{${Cc()}}{a}`} box={MAG} size={54} />
    </div>
  </ThumbFrame>
);
