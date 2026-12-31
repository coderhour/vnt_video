import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { half, plot, zig, ZB } from './graphs';
import { Axes, BLU, Draw, map, T, Win } from './kit';
import { EqZ, SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  signals: Signals,
  steps: Steps,
  demo: Demo,
  safe: Safe,
  ex1: Ex1,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-check': Ex2Check,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the opening question. The picture stops at x = 3.6, so the meetings can't be counted from it.
const m = map(110, 380, 140);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['Just', <span key="a" style={{ color: BLU }}>Draw It!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <EqZ x={0} y={0} w={660} size={76} />
      <svg viewBox="0 0 660 440" width={660} height={440} style={{ position: 'absolute', left: 0, top: 130 }}>
        <Win id="th" x={0} y={0} w={620} h={440}>
          <Axes ox={110} oy={380} u={140} x={[-0.7, 3.65]} y={[-0.35, 2.6]} lab={0} names={false} />
          <Draw pts={plot(zig, -0.75, 3.6, ZB).map(m)} p={1} c={BLU} w={13} />
          <Draw pts={plot(half, -0.75, 3.6).map(m)} p={1} c={C.ink} w={9} />
        </Win>
        <T x={330} y={90} s={150} c={BLU}>?</T>
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 660, top: 580, textAlign: 'center', fontSize: 62, fontWeight: 900 }}>How many solutions?</div>
    </div>
  </ThumbFrame>
);
