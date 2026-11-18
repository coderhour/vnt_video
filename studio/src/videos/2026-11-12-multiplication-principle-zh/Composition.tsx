import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Add, Intro, Proof, Says } from './s1';
import { Summary, Tips, Traps } from './s3';
import { AMB, BLU, Edge, GRN, Icon, SLUG, TextAt, VIO } from './parts';
import type { Pt } from '../../lib/grid';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  add: Add,
  proof: Proof,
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

// Thumbnail: the outfit tree with 2 shirts and 6 pants (no hats), green 2 x 3 under the leaves. No answers.
export const Thumb: React.FC = () => {
  const root: Pt = [40, 300];
  const sh: Pt[] = [[250, 170], [250, 430]];
  const pa: Pt[] = [[470, 80], [470, 170], [470, 260], [470, 340], [470, 430], [470, 520]];
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="w" style={{ fontFamily: ZH_FONT }}>计数为什么</span>,
        <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>要相乘？</span>,
      ]}
    >
      <svg viewBox="0 0 600 700" style={{ width: '100%', height: '100%' }}>
        <g transform="translate(0 40)">
          {sh.map((p, i) => <Edge key={i} a={root} b={p} color={BLU} p={1} w={7} />)}
          {pa.map((p, i) => <Edge key={i} a={sh[i < 3 ? 0 : 1]} b={p} color={VIO} p={1} w={7} />)}
          <circle cx={root[0]} cy={root[1]} r={14} fill={C.ink} />
          {sh.map((p, i) => <Icon key={i} kind="shirt" x={p[0]} y={p[1]} size={104} color={BLU} v={i * 2} />)}
          {pa.map((p, i) => <Icon key={i} kind="pants" x={p[0]} y={p[1]} size={78} color={VIO} v={i % 3} />)}
          <TextAt x={470} y={620} text="2 × 3" size={84} color={GRN} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

void AMB;
