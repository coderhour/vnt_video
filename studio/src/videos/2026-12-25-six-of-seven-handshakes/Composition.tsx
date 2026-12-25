import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Ring, SLUG, people } from './parts';
import { Asked, Even, Five, Intro, One, Question, Recap, Sum, Swap, Three, Traps, Try1, Try2, VariantA, VariantQ, Why } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-even': Even,
  'sol1-sum': Sum,
  'sol1-one': One,
  'sol1-three': Three,
  'sol1-five': Five,
  'sol2-swap': Swap,
  'sol2-why': Why,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the seven-person ring, six counts and a purple "?" Zoe. No edges, no odd/even hint, no candidate list. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>for <span style={{ color: C.red }}>Zoe?</span></span>]}>
    <Ring people={people(7, { Z: { nameAt: -10 } })} view="215 135 700 700" w={680} h={680} abs={false} />
  </ThumbFrame>
);
