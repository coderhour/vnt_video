import type { SceneComponent } from '../../lib/Explainer';
import { Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { PC, SLUG, Tex } from './kit';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Cut, Ex3Lower, Ex3Upper, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-cut': Ex3Cut,
  'ex3-upper': Ex3Upper,
  'ex3-lower': Ex3Lower,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the long product of fractions and a "≈ ?" chip. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['Closest', <span key="b" style={{ color: PC }}>to What?</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ background: '#fff', borderRadius: 36, padding: '30px 20px', whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
        <Tex tex="\dfrac{1}{2}\times\dfrac{3}{4}\times\cdots\times\dfrac{99}{100}" size={54} />
      </div>
      <div style={{ background: PC, color: '#fff', borderRadius: 999, padding: '4px 50px', fontSize: 100, fontWeight: 900 }}>≈ ?</div>
    </div>
  </ThumbFrame>
);
