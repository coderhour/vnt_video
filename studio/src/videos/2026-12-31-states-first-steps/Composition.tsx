import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Flip, GREY, Go, PUR, RED, SLUG } from './kit';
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

// Thumbnail: the opening's question; the coin goes round and round between the two players. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['First Head', 'Wins. Your', <span key="k" style={{ color: RED }}>Chance?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620, fontWeight: 900, textAlign: 'center' }}>
      <svg viewBox="0 0 660 620" style={{ position: 'absolute', inset: 0 }}>
        <Go a={[135, 310]} b={[525, 310]} p={1} way={{ k: 190 }} col={PUR} ra={150} rb={150} w={16} />
        <Go a={[525, 310]} b={[135, 310]} p={1} way={{ k: 190 }} col="#7b8496" ra={150} rb={150} w={16} />
        <Flip x={330} y={310} r={92} face="H" />
      </svg>
      {([['You', 'flip 1st', PUR, 0], ['Friend', 'flips 2nd', GREY, 440]] as const).map(([n, s, c, x]) => (
        <div key={n} style={{ position: 'absolute', left: x, top: 200, width: 220, height: 220, boxSizing: 'border-box', background: C.card, border: `9px solid ${c}`, borderRadius: 28, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: 54, lineHeight: 1.2 }}>{n}<span style={{ fontSize: 38, color: c === PUR ? PUR : '#5b6478' }}>{s}</span></div>
      ))}
    </div>
  </ThumbFrame>
);
