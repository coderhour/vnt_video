import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Check, Formula, Intro, Names, Para, Proof1, Proof2, Proof3 } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve1, Ex3Solve2, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';
import { AMB, GRN, Pg, PINK, BLUE, Lbl, Seg, SLUG, TEAL, VIO, view, D, SumLbl } from './parts';
import { C } from '../../lib/theme';
import { Poly } from '../../lib/grid';
import { TP } from './figs';
import { rotAll } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  para: Para,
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
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

/** The proof2 picture: blue trapezoid + pink copy = parallelogram. No numbers. */
export const ThumbFig: React.FC<{ m: ReturnType<typeof view>; fs?: number }> = ({ m, fs = 56 }) => {
  const copy = rotAll(TP, [6, 2], 180);
  return (
    <>
      <Pg p={copy} m={m} fill={PINK} fo={0.2} stroke={PINK} w={7} />
      <Pg p={TP} m={m} fill={BLUE} fo={0.2} stroke={BLUE} w={7} />
      <Poly pts={[[0, 0], [10, 0], [12, 4], [2, 4]].map((p) => m(p as [number, number]))} color={GRN} width={9} />
      <Seg a={m([3.5, 4])} b={m([3.5, 0])} color={VIO} w={8} dash={D} />
      <Seg a={m([0, 0])} b={m([7, 0])} color={AMB} w={13} />
      <Seg a={m([7, 0])} b={m([10, 0])} color={TEAL} w={13} />
      <Lbl p={[m([3.5, 0])[0], m([3.5, 0])[1] + 50]} text="b1" color={AMB} size={fs} />
      <Lbl p={[m([8.5, 0])[0], m([8.5, 0])[1] + 50]} text="b2" color={TEAL} size={fs} />
      <Lbl p={[m([3.5, 2])[0] + 22, m([3.5, 2])[1]]} text="h" color={VIO} size={fs} anchor="start" />
    </>
  );
};

// YouTube thumbnail (`<slug>-thumb`): the proof picture, no numbers.
export const Thumb: React.FC = () => {
  const m = view(30, 460, 49);
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="w" style={{ fontFamily: ZH_FONT }}>为什么</span>,
        <span key="f" style={{ whiteSpace: 'nowrap' }}>
          ½(<span style={{ color: AMB }}>b</span><sub style={{ fontSize: '0.6em', color: AMB }}>1</sub>+<span style={{ color: TEAL }}>b</span><sub style={{ fontSize: '0.6em', color: TEAL }}>2</sub>)<span style={{ color: VIO }}>h</span><span style={{ fontFamily: ZH_FONT }}>？</span>
        </span>,
      ]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <ThumbFig m={m} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void C;
