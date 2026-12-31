import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { DARK, SLUG } from './kit';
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

// Thumbnail: the opening question. Never the digit sum, the divisor or "never".
const HEAP = [['7', -7], ['2', 4], ['9', 9], ['4', 5], ['1', -4], ['6', -9], ['3', -5], ['8', 8], ['5', -3]] as const;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['Shuffle', '1 to 9:', 'Ever', 'Prime?']}>
    <div style={{ position: 'relative', width: 620, height: 640 }}>
      {HEAP.map(([d, r], i) => (
        <div key={d} style={{ position: 'absolute', left: 82 + (i % 3) * 156, top: 92 + Math.floor(i / 3) * 156, width: 144, height: 144, borderRadius: 28, background: '#fff', border: `7px solid ${DARK}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 108, fontWeight: 900, transform: `rotate(${r}deg)`, boxShadow: '0 10px 22px rgba(30,40,80,0.2)' }}>{d}</div>
      ))}
      <svg viewBox="0 0 620 640" style={{ position: 'absolute', left: 0, top: 0 }} fill="none" stroke="#7b61ff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round">
        <path d="M 150 62 Q 310 -10 470 58 M 470 58 l -46 -36 M 470 58 l -54 18" />
        <path d="M 470 584 Q 310 654 150 588 M 150 588 l 46 36 M 150 588 l 54 -18" />
      </svg>
    </div>
  </ThumbFrame>
);
