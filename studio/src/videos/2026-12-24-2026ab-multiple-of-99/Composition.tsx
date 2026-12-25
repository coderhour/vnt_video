import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './base';
import { Asked, Intro, Question, Recap, Sol2, SolAdd, SolSplit, Traps, Try1, Try2, Variant, VariantAnswer } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SolSplit,
  'sol1-add': SolAdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: tiles 2 0 2 6 ? ? and a "multiple of 99" tag (no blocks, no 53). */
export const Thumb: React.FC = () => {
  const tile = (t: string, i: number, hid: boolean) => (
    <div key={i} style={{ width: 92, height: 120, borderRadius: 20, boxSizing: 'border-box', background: hid ? C.violet : '#fff', border: `6px solid ${hid ? C.violet : C.line}`, color: hid ? '#fff' : C.ink, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Finish This', <span key="e" style={{ color: C.red }}>Number</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ display: 'flex', gap: 10 }}>{['2', '0', '2', '6', '?', '?'].map((t, i) => tile(t, i, i > 3))}</div>
        <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 52, fontWeight: 900 }}>multiple of 99</div>
      </div>
    </ThumbFrame>
  );
};
