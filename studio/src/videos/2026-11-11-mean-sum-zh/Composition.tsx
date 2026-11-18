import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Formula, Intro, Proof1, Proof2, Proof3, Says } from './s1';
import { Summary, Tips, Traps } from './s3';
import { AMB, GRN, SLUG, VIO, view } from './parts';
import { Level, Towers } from './towers';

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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail towers: 3, 7, 4, 6 with the level line at 5 and two amber arrows (B's top blocks -> A). No numbers, no answers.
export const ThumbTowers: React.FC<{ m: ReturnType<typeof view> }> = ({ m }) => {
  const a = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) => {
    const ang = Math.atan2(y1 - cy, x1 - cx);
    const h = (q: number) => `${x1 - 24 * Math.cos(ang + q)} ${y1 - 24 * Math.sin(ang + q)}`;
    return (
      <g stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} />
        <path d={`M ${h(0.5)} L ${x1} ${y1} L ${h(-0.5)}`} />
      </g>
    );
  };
  const slot = (j: number) => {
    const [px, py] = m([0, j + 1]);
    return <rect key={j} x={px + 3} y={py + 3} width={54} height={54} rx={6} fill="none" stroke={AMB} strokeWidth={5} strokeDasharray="9 7" />;
  };
  return (
    <>
      <Towers m={m} heights={[3, 7, 4, 6]} style={(i, j) => (i === 1 && j >= 5 ? { fill: 'rgba(245,159,10,0.38)', stroke: C.amber, sw: 4 } : undefined)} />
      {slot(3)}
      {slot(4)}
      <Level m={m} y={5} x0={-0.4} x1={7.4} w={6} />
      {a(m([1.9, 6.5])[0], m([1.9, 6.5])[1], m([1.5, 4.8])[0] - 40, m([1.5, 4.8])[1], m([1.12, 3.55])[0], m([1.12, 3.55])[1])}
      {a(m([1.9, 5.5])[0], m([1.9, 5.5])[1], m([1.5, 4.8])[0] + 0, m([1.5, 4.8])[1] + 20, m([1.12, 4.5])[0], m([1.12, 4.5])[1])}
    </>
  );
};

export const Thumb: React.FC = () => {
  const m = view(110, 560, 60);
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="l" style={{ fontFamily: ZH_FONT }}>把积木塔</span>,
        <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>弄平！</span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <ThumbTowers m={m} />
        <text x={320} y={650} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={ZH_FONT}>
          <tspan fill={C.blue}>总和</tspan> = <tspan fill={C.primary}>平均数</tspan> × <tspan fill={C.violet}>个数</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};

void [Stage, VIO];
