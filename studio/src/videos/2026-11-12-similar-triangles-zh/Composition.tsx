import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { BIG2, Piece, T, tiling } from './figs';
import { AMB, BLU, Lbl, Pg, SLUG, VIO, view } from './parts';
import { Check, Formula, Intro, Names, Proof1, Proof2 } from './scenesA';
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// YouTube thumbnail (`<slug>-thumb`): amber T above the blue x2 triangle tiled with its 4 copies (the gap copy darker). No example answers.
export const Thumb: React.FC = () => {
  const ms = view(10, 190, 62);
  const mb = view(10, 625, 62);
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="o" style={{ fontFamily: ZH_FONT, fontSize: 80, whiteSpace: 'nowrap' }}>一个三角形，</span>,
        <span key="a" style={{ fontFamily: ZH_FONT, fontSize: 80, whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>4</span> 个复制品？</span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <Piece p={T} m={ms} fo={0.3} stroke={AMB} w={7} />
        {tiling(2).map((p, i) => (
          <Piece key={i} p={p} m={mb} fo={i === 3 ? 0.6 : 0.3} stroke="#333" w={4} />
        ))}
        <Pg p={BIG2} m={mb} stroke={BLU} w={10} />
        <Lbl p={mb([5, -0.65])} text="×2" color={VIO} size={64} />
      </svg>
    </ThumbFrame>
  );
};
