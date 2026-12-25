import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GA, PU, SLUG, Tile } from './parts';
import { Tex } from '../../lib/Tex';
import { Asked, Intro, Question, SolCost, SolEven, SolMax, SolTotal, Try1 } from './scenes1';
import { Recap, Sol2Fact, Sol2Use, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-even': SolEven,
  'sol1-cost': SolCost,
  'sol1-max': SolMax,
  'sol2-fact': Sol2Fact,
  'sol2-use': Sol2Use,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the four square costs a², b², c², d² as one 2×2 block with "= 1" beside it. No answer, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Four', <span key="h" style={{ color: C.red }}>Halves?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 520 }}>
      <Tile x={0} y={30} s={210} color={GA}><Tex tex="a^2" size={80} color={GA} /></Tile>
      <Tile x={230} y={30} s={210} color={GA}><Tex tex="b^2" size={80} color={GA} /></Tile>
      <Tile x={0} y={260} s={210} color={PU}><Tex tex="c^2" size={80} color={PU} /></Tile>
      <Tile x={230} y={260} s={210} color={PU}><Tex tex="d^2" size={80} color={PU} /></Tile>
      <div style={{ position: 'absolute', left: 462, top: 190, fontSize: 130, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>=1</div>
    </div>
  </ThumbFrame>
);
