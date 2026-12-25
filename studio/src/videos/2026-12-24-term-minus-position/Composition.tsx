import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BL, RD, SLUG, VI } from './parts';
import { Asked, Intro, Question, SolAdd, SolRows, SolTerms, Try1 } from './scenes1';
import { Recap, SolGap, SolSum, SolWhy, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-terms': SolTerms,
  'sol1-rows': SolRows,
  'sol1-add': SolAdd,
  'sol2-gap': SolGap,
  'sol2-why': SolWhy,
  'sol2-sum': SolSum,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: two equal cards, "or" between. No answer, no choices. */
export const Thumb: React.FC = () => {
  const card = (t: string, k: string) => (
    <div style={{ width: 620, height: 230, boxSizing: 'border-box', background: '#fff', border: `8px solid ${k}`, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', fontSize: 80, fontWeight: 900, color: k, whiteSpace: 'nowrap' }}>{t}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which Is', <span key="b" style={{ color: RD }}>Bigger?</span>]}>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 40, alignItems: 'center' }}>
        {card('1 + 2 + ⋯ + 30', BL)}
        {card('2 + 0 + 2½ + ⋯', VI)}
        <div style={{ position: 'absolute', top: 230 + 20 - 44, left: 310 - 44, width: 88, height: 88, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '6px solid #f6f7fb' }}>or</div>
      </div>
    </ThumbFrame>
  );
};
