import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bar, RED, SLUG } from './parts';
import { Asked, Fix, Intro, Question, Tool, Try1 } from './scenes1';
import { Answer, Gap, Reach, Table, Traps } from './scenes2';
import { Recap, Try2, Variant, VariantSol } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tool': Tool,
  'sol1-fix': Fix,
  'sol1-table': Table,
  'sol1-reach': Reach,
  'sol2-gap': Gap,
  'sol2-answer': Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the score over the budget bar split 1|1|1, tagged "= 4?". Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>4?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: -10, top: 20, width: 660, display: 'flex', justifyContent: 'center' }}>
        <Tex tex="x + xy + 2xyz" size={86} />
      </div>
      <Bar x={20} y={210} unit={200} h={120} states={[{ t: -100, v: [1, 1, 1] }]} />
      <div style={{ position: 'absolute', left: 20, top: 400, width: 600, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: '#fff', border: `8px solid ${RED}`, color: RED, borderRadius: 30, padding: '4px 36px', fontSize: 90, fontWeight: 900 }}>= 4?</div>
      </div>
    </div>
  </ThumbFrame>
);
