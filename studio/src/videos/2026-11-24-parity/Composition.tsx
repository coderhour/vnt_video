import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { NumI, ODD, SEAT, SLUG, TokI, VIO, circPt, par } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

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

// Thumbnail: the circle of 1-11, half of them as odd/even tokens, one gap glowing with a "?". No answer.
export const Thumb: React.FC = () => {
  const [gx, gy] = circPt(320, 320, 135, 3, 11, 0.5);
  return (
    <ThumbFrame chip="AMC 8 Strategy" lines={['Can All 11', 'Sums Be', <span key="b" style={{ color: VIO }}>Odd?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        {SEAT.map((n, k) => {
          const [x, y] = circPt(320, 320, 245, k);
          return (
            <div key={k} style={{ position: 'absolute', left: x - 50, top: y - 50 }}>
              {k % 2 === 0 ? <TokI p={par(n)} size={100} /> : <NumI n={n} size={100} />}
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: gx - 55, top: gy - 55, width: 110, height: 110, borderRadius: '50%', background: '#fff', border: `10px solid ${ODD}`, boxSizing: 'border-box', boxShadow: `0 0 40px 14px ${ODD}99`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: ODD }}>?</div>
      </div>
    </ThumbFrame>
  );
};

void C;
