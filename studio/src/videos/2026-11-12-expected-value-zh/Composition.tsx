import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { SLUG, Spinner, tE, tP, tX } from './parts';
import { Tex } from '../../lib/Tex';
import { Intro, Proof1, Says } from './s1';
import { Proof2, Proof3 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Try3 } from './s4';
import { Summary, Traps } from './s5';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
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
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[
      <span key="a" style={{ fontFamily: ZH_FONT }}>值 <span style={{ color: C.red }}>5元</span> 吗？</span>,
      <span key="b" style={{ fontSize: 72, fontFamily: ZH_FONT }}>期望值</span>,
    ]}
  >
    <svg viewBox="0 0 660 700" style={{ width: '100%', height: '100%' }}>
      <Spinner cx={330} cy={320} r={260} size={78} />
      <g>
        <rect x={150} y={612} width={360} height={74} rx={37} fill="#64748b" />
        <text x={330} y={651} textAnchor="middle" dominantBaseline="central" fontSize={54} fontWeight={900} fill="#fff" fontFamily={ZH_FONT}>转一次 5元</text>
      </g>
    </svg>
  </ThumbFrame>
);

void [Stage, Tex, tE, tP, tX];
