import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, PURPLE, RED } from './parts';
import { Asked, Intro, Question, SolAdd, SolSpots, SolSwap, Try1 } from './scenes1';
import { Recap, SolFive, SolFour, SolSplit, SolTotal, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-spots': SolSpots,
  'sol1-swap': SolSwap,
  'sol1-add': SolAdd,
  'sol2-four': SolFour,
  'sol2-split': SolSplit,
  'sol2-five': SolFive,
  'sol2-total': SolTotal,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: six empty spots in 2 rows of 3, card 1 big and tilted over spot 2 with a "?". No crossed spot, no fractions. */
export const Thumb: React.FC = () => {
  const cx = [130, 310, 490];
  const rows = [190, 465];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is It', <span key="h" style={{ color: C.red }}>Here?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 620 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = cx[i % 3], y = rows[Math.floor(i / 3)];
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x - 70, top: y - 90, width: 140, height: 180, boxSizing: 'border-box', borderRadius: 18, border: i === 1 ? `6px solid ${C.primary}` : '5px dashed #b7bdcc', background: i === 1 ? `${C.primary}22` : 'rgba(255,255,255,0.7)' }} />
              <div style={{ position: 'absolute', left: x - 30, top: y + 102, width: 60, height: 60, borderRadius: '50%', boxSizing: 'border-box', border: '4px solid #b7bdcc', background: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: cx[1] - 100 + 16, top: rows[0] - 170, width: 200, height: 260, borderRadius: 28, background: PURPLE, color: '#fff', fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'rotate(-12deg)', boxShadow: '0 14px 30px rgba(30,40,80,0.28)' }}>1</div>
        <div style={{ position: 'absolute', left: cx[2] + 10, top: rows[0] - 255, fontSize: 120, fontWeight: 900, color: RED }}>?</div>
      </div>
    </ThumbFrame>
  );
};
