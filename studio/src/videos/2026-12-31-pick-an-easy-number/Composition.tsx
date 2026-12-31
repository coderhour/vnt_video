import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Bars, Coin, Fr, PUR, SLUG } from './kit';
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

// Thumbnail: the two bars and a gold "?" where they overlap. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['What', 'Fraction', <span key="k" style={{ color: PUR }}>Do Both?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620, fontWeight: 900, fontSize: 60 }}>
      <svg viewBox="0 0 640 620" style={{ position: 'absolute', inset: 0 }}><Bars x={14} u={36} y1={130} y2={390} h={100} /></svg>
      <div style={{ position: 'absolute', left: 14, top: -14, color: '#0c8f81', whiteSpace: 'nowrap' }}>singers: <Fr n={2} d={5} /> dance</div>
      <div style={{ position: 'absolute', right: 14, top: 506, color: PUR, whiteSpace: 'nowrap' }}>dancers: <Fr n={3} d={4} /> sing</div>
      <div style={{ position: 'absolute', left: 361, top: 225 }}><Coin n="?" s={170} /></div>
    </div>
  </ThumbFrame>
);
