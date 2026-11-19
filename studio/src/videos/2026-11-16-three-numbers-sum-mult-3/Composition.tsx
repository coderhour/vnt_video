import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RC, SLUG } from './parts';
import { Asked, Groups, Intro, Question, Try1 } from './scenes1';
import { Complement, Count, Patterns } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  groups: Groups,
  patterns: Patterns,
  count: Count,
  complement: Complement,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

const COLS = [[3, 6, 9, 12], [1, 4, 7, 10], [2, 5, 8, 11]];
/** Thumb: the numbers 1-12 sorted into the three remainder columns. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think it's</span>, <span key="b" style={{ color: C.red }}>73?</span>]}>
    <div style={{ display: 'flex', gap: 26 }}>
      {COLS.map((col, r) => (
        <div key={r} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
          <div style={{ background: `${RC[r]}26`, border: `4px solid ${RC[r]}`, borderRadius: 999, padding: '0 20px', fontSize: 38, fontWeight: 900, whiteSpace: 'nowrap' }}>rem {r}</div>
          {col.map((k) => (
            <div key={k} style={{ width: 150, height: 112, boxSizing: 'border-box', borderRadius: 18, background: `${RC[r]}26`, border: `6px solid ${RC[r]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 800 }}>{k}</div>
          ))}
        </div>
      ))}
    </div>
  </ThumbFrame>
);
