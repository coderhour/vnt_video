import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { gridCubes, Cubes, type CubeSpec } from './solids';
import { proj } from './iso';
import { AMB, GRN, SLUG, VIO } from './parts';
import { Proof1, Proof2 } from './proof';
import { Check, Formula, Intro, Names } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Wrong, Try2 } from './s2';
import { Ex3, Ex3Solve1, Ex3Solve2, Ex3Wrong, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-wrong': Ex2Wrong,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the box of cubes with four layers landed and the fifth slab hovering. No numbers, no answers.
export const Thumb: React.FC = () => {
  const p = proj(120, 640, 74);
  const cubes: CubeSpec[] = [];
  for (let k = 0; k < 5; k++) for (const c of gridCubes(4, 1, 3)) cubes.push({ ...c, y: k, dy: k === 4 ? 0.9 : 0, tint: k === 0 || k === 4 ? 1 : 0, sw: k === 4 ? 4 : undefined });
  const x = p(0, 0, 0)[0] - 40;
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[<span key="w" style={{ fontFamily: ZH_FONT }}>为什么</span>, <span key="t"><span style={{ color: GRN }}>V</span> = <span style={{ color: VIO }}>B</span> × <span style={{ color: AMB }}>h</span>?</span>]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Cubes p={p} cubes={cubes} />
        <line x1={x} x2={x} y1={p(0, 0, 0)[1]} y2={p(0, 4, 0)[1]} stroke={AMB} strokeWidth={10} strokeLinecap="round" />
        {[0, 1, 2, 3, 4].map((k) => <line key={k} x1={x - 16} x2={x + 16} y1={p(0, k, 0)[1]} y2={p(0, k, 0)[1]} stroke={AMB} strokeWidth={8} strokeLinecap="round" />)}
      </svg>
    </ThumbFrame>
  );
};
void C;
