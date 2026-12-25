import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { SLUG, Strip, baseCells } from './parts';
import { Asked, Intro, Question, Sol1End, Sol1Front, Sol1Middle, Sol1Rule, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Sol1Rule,
  'sol1-front': Sol1Front,
  'sol1-middle': Sol1Middle,
  'sol1-end': Sol1End,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: tiles 2 0 2 6, a yellow "?" tile above them, a "÷ 11" badge. No arrow at a slot, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Which</span>, <span key="b">slots</span>, <span key="c" style={{ color: C.red }}>works?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Strip x={20} y={250} s={0.78} cells={baseCells('2026')} />
      <Strip x={265} y={60} s={0.9} cells={[{ t: '?', y: true }]} />
      <div style={{ position: 'absolute', left: 130, width: 400, top: 440, display: 'flex', justifyContent: 'center' }}>
        <div style={{ border: `6px solid ${C.primary}`, borderRadius: 999, padding: '0 32px', background: '#fff' }}><Tex tex="\div 11" size={90} color={C.primary} /></div>
      </div>
    </div>
  </ThumbFrame>
);
