import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { DKG, DKO, Pill, RED } from './kit';
import { SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1 } from './s2';
import { Ex2, Ex2Check, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Check, Ex3Solve, Try3 } from './s4';
import { Summary, Tips, Traps } from './s5';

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

// Thumbnail: the opening's game, all ten squares free; no mirror line and no marked middle (that is the answer).
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['Your', 'First', <span key="m" style={{ color: RED }}>Move?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 560, marginLeft: -40 }}>
      <Pill x={50} y={20} w={270} t="you" color={DKG} size={62} />
      <Pill x={360} y={20} w={270} t="friend" color={DKO} size={62} />
      <svg viewBox="0 0 680 90" width={680} height={90} style={{ position: 'absolute', left: 0, top: 190 }}>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={4 + 67.5 * i} y={13} width={62} height={62} rx={8} fill={C.card} stroke={C.ink} strokeWidth={5} />)}
      </svg>
      <div style={{ position: 'absolute', left: 0, width: 680, top: 330, textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.25 }}>Cross out 1<br />or 2 neighbors.<br /><span style={{ color: DKG }}>Last move wins!</span></div>
    </div>
  </ThumbFrame>
);
