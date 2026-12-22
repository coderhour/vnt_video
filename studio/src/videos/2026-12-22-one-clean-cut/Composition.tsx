import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Key, Question, Small, Try1 } from './scenes1';
import { Answer, Cross, Cross5, Five, Four } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-key': Key,
  'sol1-small': Small,
  'sol1-four': Four,
  'sol1-five': Five,
  'sol1-answer': Answer,
  'sol2-cross': Cross,
  'sol2-five': Cross5,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: six big cards 3 1 2 6 4 5, one green dashed cut between the 2 and the 6, scissors on it. Never the answer. */
export const Thumb: React.FC = () => {
  const vals = [3, 1, 2, 6, 4, 5];
  const W = 90, H = 140, P = 110, X0 = 10, Y = 250;
  const cx = X0 + P * 3 - (P - W) / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>259?</span>]}>
      <svg width={670} height={520} viewBox="0 0 670 520">
        {vals.map((v, i) => (
          <g key={i}>
            <rect x={X0 + P * i} y={Y} width={W} height={H} rx={12} fill="#fff" stroke="#1e3a8a" strokeWidth={6} />
            <text x={X0 + P * i + W / 2} y={Y + 103} textAnchor="middle" fontSize={88} fontWeight={900} fill={C.ink}>{v}</text>
          </g>
        ))}
        <line x1={cx} y1={170} x2={cx} y2={Y + H + 40} stroke="#0cc281" strokeWidth={10} strokeDasharray="16 12" strokeLinecap="round" />
        <g stroke="#1e3a8a" strokeWidth={9} strokeLinecap="round" fill="none">
          <path d={`M ${cx - 20} 92 L ${cx + 16} 168 M ${cx + 20} 92 L ${cx - 16} 168`} />
          <circle cx={cx - 30} cy={70} r={20} stroke="#0cc281" />
          <circle cx={cx + 30} cy={70} r={20} stroke="#0cc281" />
        </g>
      </svg>
    </ThumbFrame>
  );
};
