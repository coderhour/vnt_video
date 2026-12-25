import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, Sol1Five, Sol1Merge, Sol1Seven, Sol2, Try1 } from './scenes1';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-five': Sol1Five,
  'sol1-seven': Sol1Seven,
  'sol1-merge': Sol1Merge,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

const TC: React.FC<{ t: string; c: string }> = ({ t, c }) => (
  <div style={{ background: C.card, border: `6px solid ${c}`, borderRadius: 24, padding: '12px 34px', fontSize: 52, fontWeight: 900, color: c, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>{t}</div>
);

/** Thumb: a masked N tile and two clue cards. No table, no list, never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Unmask</span>, <span key="b" style={{ color: C.red }}>It?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ position: 'relative', width: 280, height: 280, background: C.violetSoft, border: `10px solid ${C.violet}`, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: C.violet }}>
        N
        <svg width={320} height={120} viewBox="0 0 320 120" style={{ position: 'absolute', left: -20, top: 60 }}>
          <path d="M10 40 Q160 0 310 40 Q300 110 230 100 Q180 95 160 70 Q140 95 90 100 Q20 110 10 40 Z" fill="#222" />
          <ellipse cx={85} cy={58} rx={32} ry={18} fill="#fff" />
          <ellipse cx={235} cy={58} rx={32} ry={18} fill="#fff" />
        </svg>
      </div>
      <TC t="2N ÷ 5 → 1" c={C.violet} />
      <TC t="3N ÷ 7 → 2" c={C.amber} />
    </div>
  </ThumbFrame>
);
