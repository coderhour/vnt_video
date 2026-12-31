import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ROW } from './kit';
import { SLUG, VIO } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Rule, Ex3Tree, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-rule': Ex3Rule,
  'ex3-tree': Ex3Tree,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the backward tree from 1, first four columns, nodes after "2" hidden as "?". No answer.
const TP = [[560, 320], [400, 320], [240, 320], [90, 190], [90, 450]] as const;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['Back to 1', <span key="b" style={{ color: VIO, fontSize: 78, whiteSpace: 'nowrap' }}>in 6 Steps?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: 640, height: 640 }}>
        {[[0, 1, ROW[0]], [1, 2, ROW[0]], [2, 3, ROW[0]], [2, 4, ROW[1]]].map(([a, b, c], i) => (
          <line key={i} x1={TP[a as number][0]} y1={TP[a as number][1]} x2={TP[b as number][0]} y2={TP[b as number][1]} stroke={c as string} strokeWidth={14} strokeLinecap="round" />
        ))}
        {TP.map((p, i) => (
          <g key={i} transform={`translate(${p[0]} ${p[1]})`}>
            <circle r={58} fill="#fff" stroke={i === 4 ? ROW[1] : i === 0 ? VIO : '#333'} strokeWidth={9} />
            <text fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={68} textAnchor="middle" dominantBaseline="central" y={4} fill="#333">{i === 0 ? '1' : i === 1 ? '2' : '?'}</text>
          </g>
        ))}
      </svg>
    </div>
  </ThumbFrame>
);
