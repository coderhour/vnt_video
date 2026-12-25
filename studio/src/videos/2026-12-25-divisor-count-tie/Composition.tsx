import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolCancel, SolRule, SolScores, SolShare, Try1 } from './scenes1';
import { Recap, Sol2Idea, Sol2Squares, SolCount, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-share': SolShare,
  'sol1-scores': SolScores,
  'sol1-cancel': SolCancel,
  'sol1-count': SolCount,
  'sol2-idea': Sol2Idea,
  'sol2-squares': Sol2Squares,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the level balance with blank a and b, and a × b = 30^4 under it. No 13, no choices. */
export const Thumb: React.FC = () => {
  const pan = (cx: number, t: string, col: string) => (
    <g>
      <rect x={cx - 130} y={70} width={260} height={130} rx={26} fill="#fff" stroke={col} strokeWidth={8} />
      <text x={cx} y={158} textAnchor="middle" fontSize={78} fontWeight={900} fill={col}>{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Count', <span key="s">the <span style={{ color: C.red }}>Pairs</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <svg width={640} height={400} viewBox="0 0 640 400">
          <polygon points="320,230 280,350 360,350" fill={C.line} />
          <rect x={230} y={350} width={180} height={20} rx={10} fill={C.line} />
          <line x1={50} y1={230} x2={590} y2={230} stroke={C.muted} strokeWidth={14} strokeLinecap="round" />
          <circle cx={320} cy={230} r={18} fill={C.violet} />
          {pan(150, 'a = ?', C.primary)}
          {pan(490, 'b = ?', C.violet)}
        </svg>
        <Tex tex="a \times b = 30^4" size={92} />
      </div>
    </ThumbFrame>
  );
};
