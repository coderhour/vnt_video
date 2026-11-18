import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Spinner } from './figs';
import { BLU, GRN, NEUTRAL, SLUG, VIO, mix } from './parts';
import { Intro, Says, Formula, Proof1, Proof2 } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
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
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[
      <span key="w" style={{ fontFamily: ZH_FONT }}>反过来</span>,
      <span key="t" style={{ color: VIO, fontFamily: ZH_FONT }}>数一数！</span>,
    ]}
  >
    <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
      <Spinner cx={320} cy={310} r={280} hub={false} fill={(k) => (k < 3 ? GRN : mix(NEUTRAL, VIO, 0.95))} />
      <text x={150} y={380} fontSize={96} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" transform="rotate(-20 150 380)">1 −</text>
      <text x={320} y={655} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={ZH_FONT}>
        <tspan fill={VIO}>P(非A)</tspan> = <tspan fill={BLU}>1</tspan> − <tspan fill={GRN}>P(A)</tspan>
      </text>
    </svg>
  </ThumbFrame>
);
