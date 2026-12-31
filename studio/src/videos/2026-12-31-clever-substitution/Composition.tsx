import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { In, PUR, SLUG } from './kit';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, signals: Signals, steps: Steps, demo: Demo, safe: Safe,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, 'ex2-check': Ex2Check,
  ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve, 'ex3-check': Ex3Check,
  traps: Traps, tips: Tips, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the opening equation and the new letter. Never what t stands for, never the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['One', 'New', <span key="l" style={{ color: PUR }}>Letter</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44, whiteSpace: 'nowrap', fontWeight: 900 }}>
      <div style={{ background: '#fff', borderRadius: 40, padding: '40px 36px', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.12)', lineHeight: 1.5 }}>
        <div><In t="x^4+(x-4)^4" s={82} /></div><div><In t="=136" s={82} /></div>
      </div>
      <div style={{ background: PUR, borderRadius: 36, padding: '6px 54px', transform: 'rotate(-4deg)', boxShadow: '0 12px 26px rgba(30,40,80,0.25)' }}><In t="t=\text{?}" s={100} col="#fff" /></div>
    </div>
  </ThumbFrame>
);
