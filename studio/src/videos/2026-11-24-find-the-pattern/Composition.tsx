import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tile, Wheel } from './kit';
import { AMB, GRN, SLUG, VIO } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Jump, Ex3Remainders, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';
import { Stage } from '../../lib/grid';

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
  'ex3-remainders': Ex3Remainders,
  'ex3-jump': Ex3Jump,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the 8-spot remainder wheel (0 = a multiple of 3), the strip below. No answer.
const R8 = ['1', '0', '1', '1', '2', '0', '2', '2'];
export const Thumb: React.FC = () => {
  const W = { cx: 330, cy: 258, R: 180, sr: 62 };
  return (
    <ThumbFrame chip="AMC 8 Strategy" lines={['Spot the', <span key="b" style={{ color: VIO }}>Repeat</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: 640, height: 640 }}>
          <Wheel {...W} spots={R8.map((t) => ({ t, fill: t === '0' ? GRN : undefined, ink: t === '0' ? '#fff' : undefined }))} fs={64} />
        </svg>
        {R8.slice(0, 5).map((t, i) => (
          <Tile key={i} cx={70 + i * 130} cy={580} w={110} h={100} t={t} fs={64} fill="#eef0ff" ring={VIO} o={1 - i * 0.1} />
        ))}
      </div>
    </ThumbFrame>
  );
};
void [C, AMB, Stage];
