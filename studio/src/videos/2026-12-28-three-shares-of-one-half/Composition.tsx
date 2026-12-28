import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Bar, SLUG, AM, GR, PU } from './parts';
import { Asked, Intro, Question, SolLimit, Try1 } from './scenes1';
import { SolFour, SolRest, SolThree } from './scenes2';
import { Sol2Finish, Sol2Product, SolOrders } from './scenes3';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-limit': SolLimit,
  'sol1-three': SolThree,
  'sol1-four': SolFour,
  'sol1-rest': SolRest,
  'sol1-orders': SolOrders,
  'sol2-product': Sol2Product,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the half-bar cut into three shares labelled 1/?, the total 1/2 across it. No triple, no count, no choices. */
export const Thumb: React.FC = () => {
  const q = String.raw`\dfrac{1}{?}`;
  const X = 50, W = 560;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 88 }}>Which Slices</span>, <span key="b" style={{ color: C.red, whiteSpace: 'nowrap', fontSize: 88 }}>Fit?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 620 }}>
        <div style={{ position: 'absolute', left: X, top: 10, width: W, textAlign: 'center' }}><Tex tex={String.raw`\dfrac12`} size={78} /></div>
        <div style={{ position: 'absolute', left: X, top: 245, width: W, height: 24, borderTop: `8px solid ${C.ink}`, borderLeft: `8px solid ${C.ink}`, borderRight: `8px solid ${C.ink}`, boxSizing: 'border-box' }} />
        <Bar x={X} y={285} U={2 * W} tot={2} h={140} labSize={72} pieces={[
          { n: 3, col: GR, lab: q }, { n: 10, col: PU, lab: q }, { n: 15, col: AM, lab: q },
        ]} />
      </div>
    </ThumbFrame>
  );
};
