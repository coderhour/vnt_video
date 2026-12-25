import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { COIN7, PURPLE, RED, SLUG } from './parts';
import { Asked, Intro, Question, Sol1Count, Sol1Starters, Sol1Table, Try1 } from './scenes1';
import { Recap, Sol2Formula, Sol2Pairs, Sol2Why, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': Sol1Table,
  'sol1-starters': Sol1Starters,
  'sol1-count': Sol1Count,
  'sol2-pairs': Sol2Pairs,
  'sol2-why': Sol2Why,
  'sol2-formula': Sol2Formula,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const stamp = (x: number, y: number, v: string, col: string): React.ReactNode => (
  <div style={{ position: 'absolute', left: x, top: y, width: 230, height: 150, boxSizing: 'border-box', background: '#fff', border: `9px dashed ${col}`, borderRadius: 10, boxShadow: `0 10px 22px ${col}55`, color: col, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
);

/** Thumb: a big "41¢" envelope with an empty dashed stamp spot, and a 7¢ and a 12¢ stamp beside it. No grid, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Is 41</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Possible?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      <div style={{ position: 'absolute', left: 0, top: 30, width: 620, height: 380, boxSizing: 'border-box', background: C.card, border: '10px solid #9aa1b2', borderRadius: 28, boxShadow: '0 14px 34px rgba(30,40,80,0.14)' }}>
        <div style={{ position: 'absolute', left: 36, top: 70, fontSize: 190, fontWeight: 900, color: C.ink, lineHeight: 1 }}>41¢</div>
        <div style={{ position: 'absolute', right: 30, top: 28, width: 150, height: 110, boxSizing: 'border-box', border: '8px dashed #9aa1b2', borderRadius: 10 }} />
      </div>
      {stamp(40, 450, '7¢', COIN7)}
      {stamp(330, 450, '12¢', PURPLE)}
    </div>
  </ThumbFrame>
);
