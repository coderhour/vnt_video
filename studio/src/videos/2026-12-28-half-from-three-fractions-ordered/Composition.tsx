import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { COLS, rad, sector, slices, SLUG } from './parts';
import { Asked, Intro, Question, SolLimit, SolSort, Try1 } from './scenes1';
import { SolFour, SolRest, SolThree } from './scenes2';
import { Recap, SolOrders, SolTotal, Sol2Finish, Sol2Product, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sort': SolSort,
  'sol1-limit': SolLimit,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-rest': SolRest,
  'sol1-orders': SolOrders,
  'sol1-total': SolTotal,
  'sol2-product': Sol2Product,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

/** Thumb: half a pizza in three slices of 72, 72 and 36 degrees, each "1/?". No numbers, no answer. */
export const Thumb: React.FC = () => {
  const cx = 360, cy = 540, r = 310;
  const sl = slices([5, 5, 10]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 88 }}>Share Half</span>, <span key="b" style={{ whiteSpace: 'nowrap', fontSize: 88 }}>a <span style={{ color: '#ef4343' }}>Pizza</span></span>]}>
      <div style={{ position: 'relative', width: 720, height: 720 }}>
        <svg width={720} height={720} viewBox="0 0 720 720" style={{ position: 'absolute', left: 0, top: 0 }}>
          {sl.map((s, i) => (
            <path key={i} d={sector(cx, cy, r, s.lo, s.hi)} fill={`${COLS[i]}73`} stroke={COLS[i]} strokeWidth={9} strokeLinejoin="round" />
          ))}
          {sl.map((s, i) => (
            <path key={i} d={`M ${cx + (r + 6) * Math.cos(rad(s.lo))} ${cy - (r + 6) * Math.sin(rad(s.lo))} A ${r + 6} ${r + 6} 0 0 0 ${cx + (r + 6) * Math.cos(rad(s.hi))} ${cy - (r + 6) * Math.sin(rad(s.hi))}`} fill="none" stroke="#d9a066" strokeWidth={14} strokeLinecap="round" />
          ))}
        </svg>
        {sl.map((s, i) => {
          const m = rad((s.lo + s.hi) / 2), rr = r * [0.64, 0.62, 0.84][i];
          return (
            <div key={i} style={{ position: 'absolute', left: cx + rr * Math.cos(m), top: cy - rr * Math.sin(m), transform: 'translate(-50%, -50%)', fontSize: 96, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
              <Tex tex={String.raw`\dfrac{1}{?}`} size={i === 2 ? 44 : 70} />
            </div>
          );
        })}
      </div>
    </ThumbFrame>
  );
};
