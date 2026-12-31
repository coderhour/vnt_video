import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { AMB, BRK, SLUG } from './parts';
import { DIVS } from './kit';
import { Demo, Intro, Safe, Signals, Steps } from './s1';
import { Ex1, Ex2, Ex2Check, Ex2Solve, Try2 } from './s2';
import { Ex3, Ex3Check, Ex3Solve, Summary, Tips, Traps, Try3 } from './s3';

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
  'ex3-solve': Ex3Solve,
  'ex3-check': Ex3Check,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="Core Strategy" /> : null;

// Thumbnail: the 15 divisor chips with the partner arcs and the amber 12 in the middle. No answer.
export const Thumb: React.FC = () => {
  const cwid = 38;
  const gap = 3.6;
  const x = (i: number) => 10 + i * (cwid + gap) + cwid / 2;
  return (
    <ThumbFrame chip="AMC 8 Strategy" lines={['Multiply', <span key="b" style={{ color: BRK }}>15 Numbers?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: 640, height: 640 }}>
        {Array.from({ length: 7 }, (_, k) => {
          const h = 70 + (6 - k) * 52;
          const y0 = 470;
          return <path key={k} d={`M ${x(k)} ${y0} C ${x(k)} ${y0 - h * 1.33}, ${x(14 - k)} ${y0 - h * 1.33}, ${x(14 - k)} ${y0}`} fill="none" stroke={BRK} strokeWidth={9} strokeLinecap="round" />;
        })}
        {DIVS.map((d, i) => (
          <g key={i}>
            <rect x={x(i) - cwid / 2} y={478} width={cwid} height={64} rx={10} fill={i === 7 ? '#fff4d6' : '#fff'} stroke={i === 7 ? AMB : '#c9ceda'} strokeWidth={i === 7 ? 6 : 4} />
          </g>
        ))}
        <text x={320} y={620} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={60} fill="#333" textAnchor="middle">1 × 2 × 3 × ⋯ × 144</text>
      </svg>
    </ThumbFrame>
  );
};
