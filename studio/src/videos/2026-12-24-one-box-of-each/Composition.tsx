import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { PURPLE, RED, SLUG, TEAL } from './parts';
import { Asked, Intro, Question, Sol1Aside, Sol1Count, Sol1Grid, Sol1Total, Try1 } from './scenes1';
import { Recap, Sol2Count, Sol2Twice, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-aside': Sol1Aside,
  'sol1-grid': Sol1Grid,
  'sol1-count': Sol1Count,
  'sol1-total': Sol1Total,
  'sol2-count': Sol2Count,
  'sol2-twice': Sol2Twice,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const tb = (w: number, c: string, t: string) => (
  <div style={{ width: w, height: 170, borderRadius: 26, background: c, border: '8px solid rgba(255,255,255,0.55)', boxShadow: `0 12px 28px ${c}66`, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>{t}</div>
);

/** Thumb: a 7-box + a 12-box, a book stack crossed out, the "use both sizes" chip. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Can&apos;t</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>Pack <span style={{ color: RED }}>84</span>?</span>]}>
    <div style={{ width: 640, height: 620, position: 'relative' }}>
      <div style={{ position: 'absolute', left: 30, top: 10, display: 'flex', alignItems: 'center', gap: 24 }}>
        {tb(170, TEAL, '7')}
        <span style={{ fontSize: 100, fontWeight: 900 }}>+</span>
        {tb(290, PURPLE, '12')}
      </div>
      <div style={{ position: 'absolute', left: 150, top: 220, width: 340, height: 230 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: i % 2 ? 24 : 0, top: 150 - i * 70, width: 300, height: 62, borderRadius: 10, background: ['#f59f0a', '#3c83f6', '#ef8a43'][i], border: '5px solid rgba(255,255,255,0.55)', boxSizing: 'border-box' }} />
        ))}
        <svg width={340} height={230} style={{ position: 'absolute', left: 0, top: 0 }}><path d="M40 10 L300 220 M300 10 L40 220" stroke={RED} strokeWidth={26} strokeLinecap="round" /></svg>
      </div>
      <div style={{ position: 'absolute', left: 90, top: 500, background: TEAL, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>use both sizes</div>
    </div>
  </ThumbFrame>
);
