import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { ALL, GRN, Grid100, SLUG, P1, tB, tT } from './parts';
import { Check, Intro, Says } from './s1';
import { Proof, Proof2 } from './s1b';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof: Proof,
  proof2: Proof2,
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

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>因数个数</span>, <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>秒数出！</span>]}
  >
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', height: '100%', justifyContent: 'center' }}>
      <svg viewBox="0 0 660 470" style={{ width: '100%' }}>
        <Grid100 ox={200} oy={150} s={0.78} words vals={ALL(-100)} zero={[-10, 100000]} />
      </svg>
      <Tex tex={`(${tB('a')}${P1})(${tT('b')}${P1})`} size={64} />
    </div>
  </ThumbFrame>
);
