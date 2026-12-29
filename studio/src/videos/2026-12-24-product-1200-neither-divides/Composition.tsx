import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, GRN, Tile, VIO } from './kit';
import { Asked, Intro, Question, Try1 } from './s1';
import { Check, List } from './s2';
import { Sol2, Traps } from './s3';
import { Recap, Try2, VAnswer, Variant } from './s4';

export { SLUG } from './kit';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': List,
  'sol1-check': Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

const Pill: React.FC<{ n: number; col: string; children: string }> = ({ n, col, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: '#fff', border: `6px solid ${col}`, borderRadius: 999, padding: '6px 30px 6px 8px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
    <div style={{ width: 62, height: 62, borderRadius: 31, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44 }}>{n}</div>
    {children}
  </div>
);

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the three clues; never a pair, the answer or a choice.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two', <span key="p" style={{ color: GRN }}>Picky</span>, 'Numbers']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%', color: C.ink }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 80, fontWeight: 900 }}>
        <Tile size={150} />
        <span>×</span>
        <Tile size={190} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
        <Pill n={1} col={VIO}>product 1200</Pill>
        <Pill n={2} col={GRN}>GCF 10</Pill>
        <Pill n={3} col={AMBER}>neither divides</Pill>
      </div>
    </div>
  </ThumbFrame>
);
