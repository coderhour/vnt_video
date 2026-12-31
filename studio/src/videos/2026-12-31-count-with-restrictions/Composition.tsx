import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { SLUG, Sq } from './kit';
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

// Thumbnail: the opening's question (3 colors, no equal neighbors), columns 3 and 5 open. No count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Strategy" lines={['Neighbors', "Can't", <span key="m" style={{ color: C.violet }}>Match!</span>]}>
    <div style={{ textAlign: 'center', fontSize: 60, fontWeight: 900 }}>
      3 colors, 10 squares
      <svg viewBox="0 0 660 280" width={660} height={280} style={{ display: 'block', margin: '34px 0' }}>
        {FIG.fill.flatMap((v, c) => [0, 1].map((r) => <Sq key={`${c}${r}`} x={70 + c * 130} y={74 + r * 130} s={118} c={c === 2 || c === 4 ? '' : v[r]} q />))}
      </svg>
      <span style={{ color: C.violet }}>How many ways?</span>
    </div>
  </ThumbFrame>
);
