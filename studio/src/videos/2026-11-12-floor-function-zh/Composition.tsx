import { AbsoluteFill } from 'remotion';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { M } from './parts';
import type { Line, Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { NumLine, Walk, XDot, type NLView } from './NL';
import { SLUG, VIO, AMB, BLU } from './parts';
import { Check, Intro, Method, Proof, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Try2, Try3 } from './s2';
import { Ex3Solve, Summary, Traps } from './s3';

export { SLUG };

/** Narration lines that were split for caption length are merged back for the scene code. */
const wrap = (Comp: SceneComponent, groups: number[]): SceneComponent => ({ scene }) => <Comp scene={M(scene, groups)} />;

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  proof: wrap(Proof, [1, 1, 2, 1, 2, 1, 1, 1, 2]),
  method: wrap(Method, [1, 2]),
  ex1: Ex1,
  'ex1-solve': wrap(Ex1Solve, [1, 1, 2, 1, 1]),
  ex2: wrap(Ex2, [2, 1]),
  try2: Try2,
  'ex2-solve': wrap(Ex2Solve, [1, 1, 1, 1, 1, 1, 1, 2, 2]),
  ex3: wrap(Ex3, [2, 1]),
  try3: Try3,
  'ex3-solve': wrap(Ex3Solve, [1, 2, 1, 1, 2, 1, 1, 2, 2, 3]),
  'ex3-wrong': Ex3Solve, // replaced in Video (needs the previous scene's lines)
  traps: wrap(Traps, [2, 1, 2, 1, 1]),
  summary: wrap(Summary, [2, 1, 1]),
};

/** ex3-wrong continues the ex3-solve figure: give it ex3-solve's lines at negative times, so every earlier cue is already past. */
const withPrev = (timeline: Timeline): Record<string, SceneComponent> => ({
  ...SCENES,
  'ex3-wrong': ({ scene }) => {
    const prev = timeline.scenes.find((s) => s.id === 'ex3-solve')!;
    const shifted: Line[] = prev.lines.map((l) => ({ ...l, from: l.from + prev.from - scene.from }));
    const virt: Scene = { ...scene, lines: [...shifted, ...scene.lines] };
    return <Ex3Solve scene={M(virt, [1, 2, 1, 1, 2, 1, 1, 2, 2, 3])} />;
  },
});

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={withPrev(timeline)} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: Figure N cropped to -4 ... 1, dot at -2.7 on the step [-3, -2), amber walk. No answer beyond the question.
export const Thumb: React.FC = () => {
  const v: NLView = { ox: 380, oy: 330, k: 128, c: -1.5, bh: 140, ts: 58 };
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[
        <span key="a" style={{ fontSize: 84 }}>⌊−2.7⌋ = ?</span>,
        <span key="b" style={{ color: C.red, fontFamily: ZH_FONT }}>不是 −2！</span>,
      ]}
    >
      <svg viewBox="0 0 760 640" style={{ width: '100%', height: '100%' }}>
        <NumLine v={v} lo={-4} hi={1} lit={(n) => (n === -3 ? 1 : 0)} />
        <XDot v={v} x={-2.7} r={18} />
        <Walk v={v} a={-3} b={-2.7} yOff={0} />
        <text x={380} y={520} textAnchor="middle" fontSize={58} fontWeight={900} fill={C.ink}>
          <tspan fill={BLU}>x</tspan> = <tspan fill={VIO}>⌊x⌋</tspan> + <tspan fill={AMB}>{'{x}'}</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};

void [AbsoluteFill, Stage, Ex2, Ex3];
