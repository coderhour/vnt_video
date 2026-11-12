import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { CubeAt, CELLS, BoxOutline, SH_AMB, SH_WAT } from './figs';
import { SLUG, VIO, view } from './parts';
import { Check, Formula, Intro, Names, Proof1, Proof2, Proof3, Similar } from './scenesA';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve1, Ex3Solve2, Try2, Try3 } from './scenesB';
import { Summary, Tips, Traps } from './scenesC';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  similar: Similar,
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
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the unit cube beside the 2×2×2 cube made of 8 cubes, no answer from any example.
export const Thumb: React.FC = () => {
  const ms = view(30, 520, 120);
  const mb = view(230, 520, 120);
  return (
    <ThumbFrame
      chip="AMC 10 Formula"
      lines={[
        <span key="a" style={{ fontSize: 88 }}>2× the edge,</span>,
        <span key="b" style={{ fontSize: 88 }}>
          <span style={{ color: VIO }}>8×</span> the water?
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <CubeAt m={ms} x={0} y={0} z={0} sh={SH_AMB} w={4} />
        {CELLS(2).map(([x, y, z], i) => (
          <CubeAt key={i} m={mb} x={x} y={y} z={z} sh={SH_WAT} w={3.5} edge="#2563c9" />
        ))}
        <BoxOutline m={mb} n={[2, 2, 2]} color="#3c83f6" w={8} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
