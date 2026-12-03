import { Sequence } from 'remotion';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLU, BLU_D, GRN, GRN_D, SLUG, VIO, joinScenes } from './parts';
import { Intro, Proof, ProofB, Says, Formula } from './s1';
import { Ex1, Ex2, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const BASE: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof: Proof,
  'proof-b': ProofB,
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

// A scene split after a big reveal carries on from its predecessors: the same component re-renders on the joined scene,
// shifted back in time, so the figure continues exactly where it left off.
const CONT: Record<string, string[]> = {
  'ex2-check': ['ex2-solve', 'ex2-check'],
  'ex3-worst': ['ex3-solve', 'ex3-worst'],
  'ex3-check': ['ex3-solve', 'ex3-worst', 'ex3-check'],
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => {
  if (!timeline) return null;
  const scenes: Record<string, SceneComponent> = { ...BASE };
  for (const [bId, chain] of Object.entries(CONT)) {
    const Comp = BASE[chain[0]];
    scenes[bId] = ({ scene }) => {
      const list = chain.map((id) => (id === bId ? scene : timeline.scenes.find((s) => s.id === id))).filter(Boolean) as Scene[];
      const a = list[0];
      return (
        <Sequence from={-(scene.from - a.from)} layout="none">
          <Comp scene={joinScenes(list)} />
        </Sequence>
      );
    };
  }
  return <Explainer timeline={timeline} scenes={scenes} badge="AMC 8 核心公式" font={ZH_FONT} />;
};

// Thumbnail: 12 month boxes, one green kid in each, and the blue 13th dropping into one on a motion arc.
export const Thumb: React.FC = () => {
  const U = 150;
  const G = 12;
  const X0 = 12;
  const Y0 = 190;
  const bx = (m: number) => X0 + (m % 4) * (U + G);
  const by = (m: number) => Y0 + Math.floor(m / 4) * (U + G);
  const tx = bx(1) + U / 2 + 26;
  const ty = by(1) + U / 2 + 4;
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>两人</span>, <span key="b" style={{ color: VIO, fontFamily: ZH_FONT }}>必同月</span>]}>
      <svg viewBox="0 0 660 720" style={{ width: '100%', height: '100%' }}>
        {Array.from({ length: 12 }, (_, m) => (
          <g key={m}>
            <rect x={bx(m)} y={by(m)} width={U} height={U} rx={20} fill={C.violetSoft} stroke={VIO} strokeWidth={7} />
            <circle cx={m === 1 ? bx(m) + U / 2 - 26 : bx(m) + U / 2} cy={by(m) + U / 2 + 4} r={34} fill={GRN} stroke={GRN_D} strokeWidth={5} />
          </g>
        ))}
        <rect x={bx(1) - 6} y={by(1) - 6} width={U + 12} height={U + 12} rx={24} fill="none" stroke={C.amber} strokeWidth={9} />
        <circle cx={tx} cy={ty} r={34} fill={BLU} stroke={BLU_D} strokeWidth={5} />
        <path d={`M 590 120 Q 480 20 ${tx + 6} ${ty - 56}`} fill="none" stroke={BLU} strokeWidth={10} strokeDasharray="4 18" strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
