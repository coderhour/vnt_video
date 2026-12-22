import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Sol2, Sum, Ways } from './scenes2';
import { Recap, Surprise, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ways': Ways,
  'sol1-sum': Sum,
  sol2: Sol2,
  surprise: Surprise,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a big row of 8 boxes, box 3 open showing card 6, a fat arrow to box 6 (closed, "?"). Never the answer. */
const S = 74, ST = 84, X0 = 12, Y0 = 250;
const cxb = (i: number) => X0 + ST * i + S / 2;
export const Thumb: React.FC = () => {
  const x1 = cxb(2) + 14, x2 = cxb(5);
  const y1 = Y0 - 96, y2 = Y0 - 14, cy = Y0 - 250;
  const cx = (x1 + x2) / 2;
  const ang = (Math.atan2(y2 - cy, x2 - cx) * 180) / Math.PI;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Follow The</span>, <span key="b" style={{ color: C.violet }}>Card</span>]}>
      <svg width={690} height={520} viewBox="0 0 690 520">
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            {i === 2 && (
              <g>
                <rect x={cxb(2) - 34} y={Y0 - 88} width={68} height={92} rx={12} fill="#fff" stroke={C.violet} strokeWidth={6} />
                <text x={cxb(2)} y={Y0 - 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.violet}>6</text>
              </g>
            )}
            <rect x={X0 + ST * i} y={Y0} width={S} height={S} rx={14} fill={i === 5 ? '#fff7d6' : '#fff'} stroke={i === 5 ? '#f2c94c' : '#b7bfd1'} strokeWidth={6} />
            <text x={cxb(i)} y={Y0 + S / 2 + 18} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{i + 1}</text>
          </g>
        ))}
        <path d={`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`} stroke={C.violet} strokeWidth={22} fill="none" strokeLinecap="round" />
        <polygon points="0,0 -50,-30 -50,30" fill={C.violet} transform={`translate(${x2 + 4} ${y2 + 10}) rotate(${ang})`} />
        <text x={cxb(5)} y={Y0 + S + 96} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
