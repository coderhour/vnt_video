import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, B, EQ, SLUG } from './parts';
import { Asked, Intro, Question, SolEquation, SolFit, SolOther, SolSmall, Try1 } from './scenes1';
import { SolStop, SolSum, SolTest } from './scenes2';
import { Recap, SolBase, SolSolve, Traps, Try2, VariantA, VariantQ } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-fit': SolFit,
  'sol1-other': SolOther,
  'sol1-equation': SolEquation,
  'sol1-small': SolSmall,
  'sol1-test': SolTest,
  'sol1-stop': SolStop,
  'sol1-sum': SolSum,
  'sol2-base': SolBase,
  'sol2-solve': SolSolve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Empty: React.FC<{ tex: string }> = ({ tex }) => (
  <div style={{ width: 300, height: 130, borderRadius: 24, border: `6px dashed ${C.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff' }}>
    <Tex tex={tex} size={72} />
  </div>
);

/** Thumb: the equation big, and two empty boxes a = ? and b = ?. No numbers, no choices, no k. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When Do', <span key="t">They <span style={{ color: C.red }}>Tie?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <Tex tex={EQ} size={150} />
      <div style={{ display: 'flex', gap: 30 }}>
        <Empty tex={`${A} = ?`} />
        <Empty tex={`${B} = ?`} />
      </div>
    </div>
  </ThumbFrame>
);
