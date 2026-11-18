import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Formula, Intro, Proof1, Proof2, Proof3, Says } from './s1';
import { Summary, Traps } from './s3';
import { SLUG, PINK } from './parts';
import { PALE_PINK, SLATE, Stair } from './stair';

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
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the 1-5 staircase plus its pink upside-down copy one block up and one right of its place, with a pink arrow. No totals, no answers.
export const Thumb: React.FC = () => {
  const x0 = 110;
  const y0 = 215;
  const u = 64;
  const base = y0 + 6 * u;
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>1加到100</span>, <span key="t" style={{ color: PINK, fontFamily: ZH_FONT }}>怎么秒算？</span>]}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <rect x={x0} y={y0} width={5 * u} height={6 * u} fill="none" stroke={SLATE} strokeWidth={4} strokeDasharray="12 9" opacity={0.55} />
        <Stair x0={x0} base={base} bw={u} bh={u} hs={[1, 2, 3, 4, 5]} />
        <Stair x0={x0} base={base} bw={u} bh={u} hs={[1, 2, 3, 4, 5]} fill={PALE_PINK} stroke={PINK} tf={`translate(${u} ${-2 * u}) rotate(180 ${x0 + 2.5 * u} ${base - 2.5 * u})`} />
        <path d={`M ${x0 + 6.4 * u} ${y0 - 30} Q ${x0 + 6.5 * u} ${y0 + 20} ${x0 + 5.4 * u} ${y0 + 70}`} fill="none" stroke={PINK} strokeWidth={12} strokeLinecap="round" />
        <path d={`M ${x0 + 5.4 * u + 8} ${y0 + 36} L ${x0 + 5.4 * u} ${y0 + 76} L ${x0 + 5.4 * u + 44} ${y0 + 56}`} fill="none" stroke={PINK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        <text x={320} y={660} fontSize={42} fontWeight={900} textAnchor="middle" fill={C.ink}>
          1 + 5 = 2 + 4 = 6
        </text>
      </svg>
    </ThumbFrame>
  );
};
