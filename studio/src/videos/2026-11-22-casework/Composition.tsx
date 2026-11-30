import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CASE, Clock } from './kit';
import { SLUG, VIO } from './parts';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Case0, Ex3Case1, Ex3Case2, Ex3Check, Ex3Split, Summary, Traps, Try3 } from './s3';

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
  'ex3-split': Ex3Split,
  'ex3-case0': Ex3Case0,
  'ex3-case1': Ex3Case1,
  'ex3-case2': Ex3Case2,
  'ex3-check': Ex3Check,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the climbing clock and a small "split into cases" fork. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Strategy" lines={['How Many', <span key="b" style={{ color: VIO }}>a Day?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Clock x={(640 - 150 * 3.38) / 2} y={70} text="12:34" size={150} stair={30} />
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', inset: 0, width: 640, height: 640 }}>
        <circle cx={320} cy={420} r={16} fill={VIO} />
        {[0, 1, 2].map((i) => {
          const x = 120 + i * 200;
          return (
            <g key={i}>
              <path d={`M 320 436 C 320 490, ${x} 480, ${x} 530`} fill="none" stroke={CASE[i]} strokeWidth={10} strokeLinecap="round" />
              <rect x={x - 55} y={530} width={110} height={90} rx={22} fill="#fff" stroke={CASE[i]} strokeWidth={8} />
              <text x={x} y={577} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={60} fill={CASE[i]} textAnchor="middle" dominantBaseline="central">{i}</text>
            </g>
          );
        })}
      </svg>
    </div>
  </ThumbFrame>
);

void C;
