import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, ANN, BEN, CARA, Fig, Svg, Txt, GOLD } from './kit';
import { Asked, Intro, Question, S1Turns, Try1 } from './scenes1';
import { Recap, S1Answer, S1Gaps, S1Totals, S2Divide, S2Parts, S2Setup, S2When, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-turns': S1Turns,
  's1-gaps': S1Gaps,
  's1-totals': S1Totals,
  's1-answer': S1Answer,
  's2-setup': S2Setup,
  's2-divide': S2Divide,
  's2-parts': S2Parts,
  's2-when': S2When,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: hook "Only 2 Clues?" (2 in red), the circle with a big "? g" bag, Ann +90, Ben +40, Cara bare. No totals, no q, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Only', <span key="2"><span style={{ color: C.red }}>2</span> Clues?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'translate(-150px, -105px)' }}>
        <Fig f={0} cx={480} cy={480} names={['Ann', 'Ben', 'Cara']} start={1e6} label="? g" bagPos={[480, 480]} bagScale={2.2} labelSize={64} tags={[{ text: '+90', start: -30 }, { text: '+40', start: -30 }]} />
      </div>
    </div>
  </ThumbFrame>
);
