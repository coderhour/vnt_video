import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RC, SLUG, slotOf } from './parts';
import { Asked, Groups, Intro, Name, Question, Try1 } from './scenes1';
import { Count, Patterns } from './scenes2';
import { Parity, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: Name,
  asked: Asked,
  try1: Try1,
  groups: Groups,
  patterns: Patterns,
  count: Count,
  parity: Parity,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const LIFT = [1, 2, 5, 8];
/** Thumb: the 12 cards in the four remainder rows, 1, 2, 5, 8 lifted. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>It's <span style={{ color: C.red }}>124</span>?</span>]}
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      {[0, 1, 2, 3].map((r) => (
        <div key={r} style={{ display: 'flex', gap: 14 }}>
          {[0, 1, 2].map((s) => {
            const k = (r === 0 ? 4 : r) + 4 * s;
            const up = LIFT.includes(k);
            return (
              <div key={k} style={{ width: 150, height: 108, boxSizing: 'border-box', borderRadius: 20, background: `${RC[r]}30`, border: `${up ? 9 : 6}px solid ${up ? C.ink : RC[r]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, transform: up ? 'translateY(-10px)' : undefined, boxShadow: up ? `0 14px 22px rgba(30,40,80,0.28)` : undefined }}>{k}</div>
            );
          })}
        </div>
      ))}
      <div style={{ marginTop: 6, background: C.ink, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>sum ÷ 4 ?</div>
    </div>
  </ThumbFrame>
);
void slotOf;
