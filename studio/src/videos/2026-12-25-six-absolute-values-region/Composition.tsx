import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { P1, P2, PUR, GRN, RED, SLUG } from './parts';
import { Asked, Intro, Question, SolCenter, SolMirror, SolRight, SolTotal, SolWalls, Try1 } from './scenes1';
import { Recap, Sol2Rule, Sol2Use, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-mirror': SolMirror,
  'sol1-center': SolCenter,
  'sol1-right': SolRight,
  'sol1-walls': SolWalls,
  'sol1-total': SolTotal,
  'sol2-rule': Sol2Rule,
  'sol2-use': Sol2Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the inequality in two lines (purple / green) over bold empty axes with a "?" on the origin. No squares, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What', <span key="s" style={{ color: C.red }}>Shape?</span>]}>
    <div style={{ width: 620, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <div><Tex tex={`${P1}+`} size={60} color={PUR} /></div>
      <div><Tex tex={`${P2}\\le2`} size={60} color={GRN} /></div>
      <svg width={620} height={400} viewBox="0 0 620 400" style={{ display: 'block', marginTop: 8 }}>
        <line x1={20} y1={200} x2={600} y2={200} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <line x1={310} y1={10} x2={310} y2={390} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        <text x={310} y={262} fontSize={190} fontWeight={900} fill={RED} textAnchor="middle" stroke="#f6f7fb" strokeWidth={14} paintOrder="stroke">?</text>
      </svg>
    </div>
  </ThumbFrame>
);
