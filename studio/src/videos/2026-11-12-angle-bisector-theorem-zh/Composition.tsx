import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { AngMark, FA, FB, FC, FD, FM, apexOf } from './figs';
import { AMB, GRN, Lbl, SLUG, VIO, view } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve1, Ex3Solve2, Try2, Try3 } from './s2';
import { Check, Intro, Proof1, Proof2, Says } from './s1';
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
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure F big, green bisector, BD violet, DC amber, a grey dashed midpoint tick with a red cross. No numbers, no answers.
export const Thumb: React.FC = () => {
  // Lopsided triangle (AB = 4, AC = 8, BC = 7): D sits clearly left of the middle tick.
  const m = view(30, 560, 82);
  const A = m(apexOf(4, 8, 7));
  const B = m([0, 0]);
  const Cc = m([7, 0]);
  const D = m([(7 * 4) / 12, 0]);
  const M = m([3.5, 0]);
  const pts = [A, B, Cc].map((p) => p.join(',')).join(' ');
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a" style={{ fontFamily: ZH_FONT }}>不在</span>,
        <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>正中间！</span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <polygon points={pts} fill="none" stroke="#6b7385" strokeWidth={10} strokeLinejoin="round" />
        <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        <line x1={D[0]} y1={D[1]} x2={Cc[0]} y2={Cc[1]} stroke={AMB} strokeWidth={16} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
        <AngMark m={m} v={apexOf(4, 8, 7)} p={[0, 0]} q={[(7 * 4) / 12, 0]} r={80} color={GRN} w={9} />
        <AngMark m={m} v={apexOf(4, 8, 7)} p={[(7 * 4) / 12, 0]} q={[7, 0]} r={80} color={GRN} w={9} />
        <line x1={M[0]} y1={M[1] - 70} x2={M[0]} y2={M[1] + 40} stroke="#94a3b8" strokeWidth={8} strokeDasharray="12 9" strokeLinecap="round" />
        <g stroke={C.red} strokeWidth={14} strokeLinecap="round">
          <line x1={M[0] - 24} y1={M[1] - 135} x2={M[0] + 24} y2={M[1] - 87} />
          <line x1={M[0] + 24} y1={M[1] - 135} x2={M[0] - 24} y2={M[1] - 87} />
        </g>
        <Lbl p={[A[0] + 8, A[1] - 40]} text="A" size={52} />
        <Lbl p={[B[0] - 34, B[1] + 34]} text="B" size={52} />
        <Lbl p={[Cc[0] + 34, Cc[1] + 34]} text="C" size={52} />
        <text x={320} y={672} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.ink}>
          <tspan fill={VIO}>BD</tspan>/<tspan fill={AMB}>DC</tspan> = <tspan fill={VIO}>AB</tspan>/<tspan fill={AMB}>AC</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};
