import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRN, VIO } from './kit';
import { Asked, Intro, Question, Try1 } from './s1';
import { Answer, Blocks, List } from './s2';
import { Sol2, Traps } from './s3';
import { Recap, Try2, VAnswer, Variant } from './s4';

export { SLUG } from './kit';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-blocks': Blocks,
  'sol1-list': List,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

const Tile: React.FC = () => (
  <div style={{ width: 130, height: 130, borderRadius: 26, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
);

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the clue; never the answer, the pair or a choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only', <span key="o">ONE <span style={{ color: GRN }}>Pair</span></span>, 'Works']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44, width: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 84, fontWeight: 900 }}>
        <Tile />
        <span>+</span>
        <Tile />
        <span>= 120</span>
      </div>
      <div style={{ background: '#fff', borderRadius: 28, padding: '16px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${GRN}`, color: C.ink }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={'\\text{LCM} = \\text{GCF}^2'} size={68} /></div>
      </div>
    </div>
  </ThumbFrame>
);
