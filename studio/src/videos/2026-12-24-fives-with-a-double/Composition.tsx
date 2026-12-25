import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './base';
import { Asked, EndsFive, EndsZero, Intro, Opposite, Question, Recap, Sol2, Total, Traps, Try1, Try2, Variant, VariantAnswer } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  opposite: Opposite,
  'ends-zero': EndsZero,
  'ends-five': EndsFive,
  total: Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: tiles 2 2 1 5 with the 2s glowing (no answer, no count). */
export const Thumb: React.FC = () => {
  const tile = (t: string, i: number) => {
    const tw = i < 2;
    return <div key={i} style={{ width: 120, height: 150, borderRadius: 24, boxSizing: 'border-box', background: tw ? 'rgba(245,159,10,0.25)' : '#fff', border: `7px solid ${tw ? C.amber : C.line}`, color: tw ? C.amber : C.ink, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: tw ? '0 0 36px rgba(245,159,10,0.6)' : undefined }}>{t}</div>;
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Spot the', <span key="t" style={{ color: C.red }}>Twins!</span>]}>
      <div style={{ display: 'flex', gap: 14 }}>{['2', '2', '1', '5'].map(tile)}</div>
    </ThumbFrame>
  );
};
