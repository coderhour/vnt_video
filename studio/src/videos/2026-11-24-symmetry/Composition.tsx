import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ANN, BEN, LINK, TIE } from './kit';
import { SLUG } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Ties, Ex3Total, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-total': Ex3Total,
  'ex3-ties': Ex3Ties,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: Ann and Ben trade places across a mirror line, a pair link between them. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['Half the', <span key="b" style={{ color: LINK }}>Work?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: 640, height: 640 }}>
        <line x1={320} y1={110} x2={320} y2={490} stroke="#8a91a0" strokeWidth={8} strokeDasharray="16 14" strokeLinecap="round" />
        <g fill="none" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round">
          <path d="M 190 215 Q 320 110 450 208 M 410 212 L 450 208 L 444 168" stroke={ANN} />
          <path d="M 450 395 Q 320 500 190 402 M 230 398 L 190 402 L 196 442" stroke={BEN} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 150 - 80, top: 305 - 80, width: 160, height: 160, borderRadius: '50%', background: ANN, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>A</div>
      <div style={{ position: 'absolute', left: 490 - 80, top: 305 - 80, width: 160, height: 160, borderRadius: '50%', background: BEN, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</div>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: 250 + (i % 2) * 80, top: 540 + Math.floor(i / 2) * 50, width: 60, height: 44, borderRadius: 22, background: i % 2 ? '#f472b6' : TIE }} />)}
    </div>
  </ThumbFrame>
);

