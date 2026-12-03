import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMB, BLU } from './geo';
import { FigP, SecLab } from './kit';
import { SLUG, view } from './parts';
import { Hello, Intro, Says } from './s1';
import { Proof } from './s2';
import { Ex1, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Try3 } from './s4';
import { Summary, Tips, Traps } from './s5';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  proof: Proof,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure P, four blue and four amber angles. No example answers.
const TM = view(58, 470, 44);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>8个角</span>, <span key="t" style={{ color: AMB, fontFamily: ZH_FONT }}>只2种</span>]}>
    <svg viewBox="0 0 640 720" style={{ width: '100%', height: '100%' }}>
      <FigP m={TM} arrows={1} ml={0} rU={1.4} />
      <SecLab m={TM} c="T" k="UL" text="a" size={64} color={BLU} rr={2.0} />
      <SecLab m={TM} c="T" k="UR" text="180° − a" size={40} rr={3.0} />
      {void [Stage, C]}
    </svg>
  </ThumbFrame>
);
