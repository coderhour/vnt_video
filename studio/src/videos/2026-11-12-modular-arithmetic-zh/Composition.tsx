import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { Clock } from './clock';
import { SLUG } from './parts';
import { Formula, Intro, Proof1, Says } from './s1';
import { Ex1, Ex1Solve, Proof2, Proof3 } from './s2';
import { Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the 12-clock, hand on 3, green trail 7 -> 3. No example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>7 + 8 = 3？</span>, <span key="t" style={{ color: C.primary, fontFamily: ZH_FONT }}>钟面算术！</span>]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <Clock cx={320} cy={320} s={1.1} m={12} spot={15} trail={[7, 15]} hl={[{ k: 3, o: 1 }]} labelSize={58} />
      <text x={320} y={668} fontSize={46} fontWeight={900} textAnchor="middle" fill={C.ink}>
        <tspan fill={C.blue}>a</tspan> ≡ <tspan fill={C.primary}>b</tspan> (mod <tspan fill={C.violet}>m</tspan>)
      </text>
    </svg>
  </ThumbFrame>
);
