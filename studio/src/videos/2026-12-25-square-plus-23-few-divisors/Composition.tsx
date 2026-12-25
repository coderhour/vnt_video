import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, Sol1Test, Sol1Tool, Sol1Split, Sol1Why, Try1 } from './scenes1';
import { Recap, Sol1Cases, Sol1Finish, Sol2Check, Sol2Partners, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tool': Sol1Tool,
  'sol1-test': Sol1Test,
  'sol1-split': Sol1Split,
  'sol1-why': Sol1Why,
  'sol1-cases': Sol1Cases,
  'sol1-finish': Sol1Finish,
  'sol2-partners': Sol2Partners,
  'sol2-check': Sol2Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: "p² + 23" over six neutral prime tiles under a red "?". No marked tile, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['12', 'Divisors', <span key="m" style={{ color: C.red }}>Max!</span>]}>
    <div style={{ width: 640, textAlign: 'center' }}>
      <Tex tex="p^2+23" size={110} />
      <div style={{ fontSize: 110, fontWeight: 900, color: C.red, lineHeight: 1, margin: '6px 0 14px' }}>?</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center' }}>
        {[2, 3, 5, 7, 11, 13].map((p) => (
          <div key={p} style={{ width: 180, height: 120, boxSizing: 'border-box', border: `6px solid ${C.violet}`, background: C.violetSoft, borderRadius: 26, fontSize: 72, fontWeight: 900, color: C.violet, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
