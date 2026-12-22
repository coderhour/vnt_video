import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { COIN7, OK, PURPLE, RED, SLUG } from './parts';
import { Asked, Hello, Intro, Question, Sol1Grid as Sol1Grid, Sol1Open, Try1 } from './scenes1';
import { Recap, Sol1Answer, Sol1General, Sol1Table, Sol2, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  hello: Hello,
  asked: Asked,
  try1: Try1,
  'sol1-grid': Sol1Grid,
  'sol1-open': Sol1Open,
  'sol1-general': Sol1General,
  'sol1-table': Sol1Table,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: seven columns (six green, one red "?") behind a green 7¢ coin and a purple "?¢" coin. No answer numbers. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Can&apos;t Pay</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>100–110?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 620 }}>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 6 + i * 87, top: 30, width: 74, height: 560, borderRadius: 22, background: i === 4 ? 'rgba(239,67,67,0.22)' : 'rgba(33,196,93,0.30)', border: `6px solid ${i === 4 ? RED : OK}`, color: RED, fontSize: 64, fontWeight: 900, textAlign: 'center', paddingTop: 10, boxSizing: 'border-box' }}>
          {i === 4 ? '?' : ''}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 20, top: 250, width: 270, height: 270, borderRadius: '50%', background: COIN7, border: '10px solid rgba(255,255,255,0.7)', boxShadow: '0 14px 34px rgba(12,194,129,0.5)', color: '#fff', fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>7¢</div>
      <div style={{ position: 'absolute', left: 320, top: 250, width: 270, height: 270, borderRadius: '50%', background: PURPLE, border: '10px solid rgba(255,255,255,0.7)', boxShadow: '0 14px 34px rgba(123,97,255,0.5)', color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>?¢</div>
    </div>
  </ThumbFrame>
);
void C;
