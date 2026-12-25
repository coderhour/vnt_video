import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RED } from './kit';
import { Asked, Intro, Question, S1Lcm, S1Partner, S1Pull, Try1 } from './sa';
import { S113, S177, S1Big } from './sb';
import { Recap, S2, Traps, Try2, Variant, VariantSol } from './sc';

export { SLUG } from './kit';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-pull': S1Pull,
  's1-lcm': S1Lcm,
  's1-partner': S1Partner,
  's1-big': S1Big,
  's1-77': S177,
  's1-13': S113,
  s2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

const EDGE = '#4a5f80';

// YouTube thumbnail (`<slug>-thumb`): the 1001 bar cut in two (no numbers on the parts) and the square clue; no factors, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['The', 'Square', <span key="c" style={{ color: RED }}>Clue</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%' }}>
      <div style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>1001</div>
      <div style={{ display: 'flex', gap: 14 }}>
        <div style={{ width: 240, height: 110, background: '#cfe0f5', border: `6px solid ${EDGE}`, borderRadius: 16, boxSizing: 'border-box' }} />
        <div style={{ width: 360, height: 110, background: '#cfe0f5', border: `6px solid ${EDGE}`, borderRadius: 16, boxSizing: 'border-box' }} />
      </div>
      <div style={{ background: '#fff', borderRadius: 28, padding: '16px 34px', boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `6px solid ${RED}`, whiteSpace: 'nowrap' }}>
        <Tex tex={'\\text{lcm} = \\square^{2}'} size={76} />
      </div>
    </div>
  </ThumbFrame>
);
