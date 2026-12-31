import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { PUR, GRN, SlotChip, WALL } from './kit';
import { SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Eight, Ex3Nine, Summary, Trap1, Trap2, Trap3, Try3 } from './s3';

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
  'ex3-nine': Ex3Nine,
  'ex3-eight': Ex3Eight,
  'ex3-check': Ex3Check,
  trap1: Trap1,
  trap2: Trap2,
  trap3: Trap3,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: seven slots with a big purple "?" in the first, and a green bar slamming into a dashed wall. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['How Big', <span key="b" style={{ color: PUR }}>Can It Be?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <SlotChip key={i} start={-100} x={i * 88} y={110} size={76} font={i === 0 ? 56 : 44} v={i === 0 ? '?' : i === 3 ? '9' : undefined} color={i === 0 ? PUR : i === 3 ? GRN : undefined} ring={i === 0 ? PUR : undefined} />
      ))}
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: 640, height: 640 }}>
        <rect x={20} y={380} width={502} height={96} rx={26} fill={GRN} />
        <line x1={530} y1={320} x2={530} y2={540} stroke={WALL} strokeWidth={14} strokeDasharray="28 18" strokeLinecap="round" />
      </svg>
    </div>
  </ThumbFrame>
);
