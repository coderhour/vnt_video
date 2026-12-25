import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { BIG, House, GRN, PUR, P1, P8, PathDraw, SLUG, StreetMap } from './parts';
import { Asked, Cards, Chance, Intro, Pair, Question, Recap, Tiny, Total, Total2, Traps, Try1, Try2, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-tiny': Tiny,
  'sol1-cards': Cards,
  'sol1-chance': Chance,
  'sol1-total': Total,
  'sol2-pair': Pair,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the street map with a zigzag route (purple) and the one-corner route (grey-blue). No numbers, no answer. */
const TM = { ox: 40, oy: 440, b: 100 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: PUR }}>Zigzag</span>, 'or', 'Straight?']}>
    <svg width={700} height={500} viewBox="0 0 700 500" style={{ overflow: 'visible' }}>
      <StreetMap m={{ ...TM, b: 105 }} cols={6} rows={4} />
      <PathDraw m={{ ...TM, b: 105 }} word={P1} start={-99} color="#8da2c8" w={0.13} />
      <PathDraw m={{ ...TM, b: 105 }} word={P8} start={-99} color={PUR} w={0.13} />
      <House m={{ ...TM, b: 105 }} x={0} y={0} color={GRN} />
      <House m={{ ...TM, b: 105 }} x={6} y={4} color={PUR} />
    </svg>
  </ThumbFrame>
);
void BIG;
