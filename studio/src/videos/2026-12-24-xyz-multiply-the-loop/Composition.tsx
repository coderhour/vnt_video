import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { EQ, EQC, GR, SLUG } from './parts';
import { Asked, Intro, Question, SolGrid, SolGroup, SolMultiply, SolSolve, Try1 } from './scenes1';
import { Recap, Sol2Chain, Sol2Solve, SolCheck, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-multiply': SolMultiply,
  'sol1-grid': SolGrid,
  'sol1-group': SolGroup,
  'sol1-solve': SolSolve,
  'sol1-check': SolCheck,
  'sol2-chain': Sol2Chain,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the three coloured equations stacked, a green "xyz = ?" box. No choices, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 84 }}>3 Equations,</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 84 }}>1 Trick</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      {EQ.map((e, i) => <Tex key={i} tex={e} size={46} color={EQC[i]} />)}
      <div style={{ border: `8px solid ${GR}`, background: C.primarySoft, borderRadius: 28, padding: "0 36px" }}>
        <Tex tex={String.raw`xyz=?`} size={72} color={GR} />
      </div>
    </div>
  </ThumbFrame>
);
