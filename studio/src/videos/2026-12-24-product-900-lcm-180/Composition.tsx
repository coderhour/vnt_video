import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GRN, VIO } from './kit';
import { Asked, Intro, Question, Try1 } from './s1';
import { Gcf, Pairs } from './s2';
import { Sol2, Traps } from './s3';
import { Recap, Try2, VAnswer, Variant } from './s4';

export { SLUG } from './kit';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gcf': Gcf,
  'sol1-pairs': Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

const Card: React.FC = () => (
  <div style={{ width: 230, height: 250, borderRadius: 26, border: `6px solid ${VIO}`, background: '#fff', color: VIO, fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
);
const Clue: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ background: '#fff', borderRadius: 999, padding: '8px 34px', border: `6px solid ${GRN}`, fontSize: 60, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{children}</div>
);

// YouTube thumbnail (`<slug>-thumb`): two hidden numbers and the three clues; never the pair, the 5 or the sum.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two', 'Under', <span key="h" style={{ color: C.red }}>100</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36, width: '100%' }}>
      <div style={{ display: 'flex', gap: 40 }}><Card /><Card /></div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <Clue>product 900</Clue>
        <Clue>LCM 180</Clue>
        <Clue>both &lt; 100</Clue>
      </div>
    </div>
  </ThumbFrame>
);
