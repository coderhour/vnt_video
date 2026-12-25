import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Answer1, Asked, Climb, Intro, Pattern, Question, Swap1, Try1 } from './scenes1';
import { Back, Pick, Recap, Shift, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-swap': Swap1,
  's1-climb': Climb,
  's1-pattern': Pattern,
  's1-answer': Answer1,
  's2-shift': Shift,
  's2-pick': Pick,
  's2-back': Back,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the division bar and a leftover chip with a teal "?" for b. No choices, no numbers from the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Plus or', <span key="m" style={{ color: C.red }}>Minus?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: 620 }}>
      <Tex tex={'x^{50}+x^{30}'} size={130} />
      <div style={{ background: C.violet, borderRadius: 22, padding: '4px 34px' }}><Tex tex={'\\div\\,(x^2-2x+1)'} size={60} color="#fff" /></div>
      <svg width={60} height={80} viewBox="0 0 60 80"><path d="M30 4 L30 66 M10 46 L30 68 L50 46" stroke={C.muted} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 999, border: `4px solid ${C.line}`, padding: '8px 32px' }}>
        <Tex tex={'ax+'} size={84} />
        <div style={{ width: 90, height: 96, border: '6px solid #0cc281', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: '#0cc281' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
