import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLUE, Boxes, SLUG } from './kit';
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

const wall = { width: 18, height: 420, borderRadius: 9, background: C.ink } as const;
// Thumbnail: the opening question between two walls. Never the three numbers, the wall's value or the answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['How', 'Small', <span key="c">Can It</span>, <span key="g" style={{ color: BLUE }}>Get?</span>]}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={wall} />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, whiteSpace: 'nowrap', fontWeight: 900 }}>
        <Boxes s={62} />
        <div style={{ fontSize: 38, lineHeight: 1.25, textAlign: 'center' }}>3 different positive<br />whole numbers</div>
        <div style={{ background: BLUE, color: '#fff', borderRadius: 30, padding: '10px 32px', fontSize: 60 }}>smallest LCM = ?</div>
      </div>
      <div style={wall} />
    </div>
  </ThumbFrame>
);
