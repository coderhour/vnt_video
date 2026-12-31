import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { range } from '../../lib/anim';
import { ThumbFrame } from '../../lib/Thumb';
import { Crown, GRN, path, PUR, RED, SLUG } from './kit';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, signals: Signals, steps: Steps, demo: Demo, safe: Safe,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, 'ex2-check': Ex2Check,
  ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve, 'ex3-check': Ex3Check,
  traps: Traps, tips: Tips, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the opening's question. All 100 players look alike (no loser greyed), so nothing counts the answer out.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['How Many', <span key="g" style={{ color: PUR }}>Games?</span>]}>
    <svg viewBox="0 0 640 660" width={640} height={660}>
      {range(10).map((i) => <path key={i} d={path([[50 + 60 * i, 240], [50 + 60 * i, 200 - 14 * Math.floor(i / 2)], [320 + 6 * (i - 4.5), 150 - 8 * (i % 4)], [320, 104]], false)} fill="none" stroke={PUR} strokeWidth={7} strokeLinejoin="round" />)}
      {range(100).map((i) => <circle key={i} cx={50 + 60 * (i % 10)} cy={240 + 29 * Math.floor(i / 10)} r={13} fill={GRN} />)}
      <Crown p={[320, 66]} s={1.9} />
      <text x={320} y={584} fontSize={60} fontWeight={900} fill="#333" textAnchor="middle">100 players</text>
      <text x={320} y={644} fontSize={54} fontWeight={900} fill={RED} textAnchor="middle">lose once = out</text>
    </svg>
  </ThumbFrame>
);
