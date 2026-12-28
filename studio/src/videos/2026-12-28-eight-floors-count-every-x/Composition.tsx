import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FL, gn, SLUG } from './parts';
import { Asked, Intro, Question, SolHigh, SolLow, SolName, SolStop, SolWindow, Try1 } from './scenes1';
import { Recap, Sol2End, Sol2Start, SolCount, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-window': SolWindow,
  'sol1-low': SolLow,
  'sol1-high': SolHigh,
  'sol1-stop': SolStop,
  'sol1-count': SolCount,
  'sol2-start': Sol2Start,
  'sol2-end': Sol2End,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: one big equation card with the floor in green above a mini number line 2 to 3 (2½ drops to 2). No counts, no table, no graph. */
export const Thumb: React.FC = () => {
  const y = 110, x0 = 60, x1 = 540, px = (v: number) => x0 + (x1 - x0) * (v - 2);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find Them', <span key="a" style={{ color: C.red }}>All</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <div style={{ background: '#fff', border: `4px solid ${C.line}`, borderRadius: 24, padding: '30px 10px', textAlign: 'center', width: 660, boxSizing: 'border-box' }}>
          <Tex tex={`x^2-8${gn(FL)}+7=0`} size={64} />
        </div>
        <svg width={600} height={260} viewBox="0 0 600 260">
          <line x1={x0 - 30} y1={y + 60} x2={x1 + 30} y2={y + 60} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
          <circle cx={px(2)} cy={y + 60} r={16} fill="#0cc281" stroke="#fff" strokeWidth={3} />
          <circle cx={px(2.5)} cy={y + 60} r={16} fill="#7b61ff" stroke="#fff" strokeWidth={3} />
          <circle cx={px(3)} cy={y + 60} r={16} fill="#fff" stroke={C.muted} strokeWidth={6} />
          <path d={`M${px(2.5) - 18} ${y} Q${(px(2) + px(2.5)) / 2} ${y - 50} ${px(2) + 22} ${y}`} stroke="#0cc281" strokeWidth={8} fill="none" />
          <path d={`M${px(2) + 40} ${y - 14} l-18 14 l24 8`} stroke="#0cc281" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={px(2)} y={y + 140} textAnchor="middle" fontSize={56} fontWeight={800} fill="#0cc281">2</text>
          <text x={px(3)} y={y + 140} textAnchor="middle" fontSize={56} fontWeight={800} fill={C.ink}>3</text>
          <text x={px(2.5)} y={y + 140} textAnchor="middle" fontSize={56} fontWeight={800} fill="#7b61ff">2½</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};
