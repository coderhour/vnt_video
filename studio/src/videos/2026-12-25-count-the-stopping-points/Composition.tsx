import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Bottoms, Sol1Once, Sol1Rule, Sol1Tops, Try1 } from './scenes1';
import { Recap, Sol2Overlap, Sol2Rulers, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Sol1Rule,
  'sol1-once': Sol1Once,
  'sol1-bottoms': Sol1Bottoms,
  'sol1-tops': Sol1Tops,
  'sol1-answer': Sol1Answer,
  'sol2-rulers': Sol2Rulers,
  'sol2-overlap': Sol2Overlap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: four plain fraction tiles, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Ends or', <span key="a" style={{ color: C.red }}>Loops?</span>]}>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, width: 600 }}>
      {['\\dfrac{3}{8}', '\\dfrac{5}{12}', '\\dfrac{7}{25}', '\\dfrac{6}{30}'].map((t) => (
        <div key={t} style={{ background: '#fff', borderRadius: 28, height: 260, lineHeight: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }}>
          <Tex tex={t} size={92} />
        </div>
      ))}
    </div>
  </ThumbFrame>
);
