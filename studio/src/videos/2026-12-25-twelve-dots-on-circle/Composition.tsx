import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Board, Dot, SLUG, sc, Tx } from './parts';
import { Asked, Intro, Question, Sol1Corner, Sol1Dots, Sol1Plan, Sol1Side, Sol1Total, Try1 } from './scenes1';
import { Recap, Sol2Grid, Sol2Slant, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-dots': Sol1Dots,
  'sol1-plan': Sol1Plan,
  'sol1-side': Sol1Side,
  'sol1-corner': Sol1Corner,
  'sol1-total': Sol1Total,
  'sol2-grid': Sol2Grid,
  'sol2-slant': Sol2Slant,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: thick circle on a light grid, the two hook dots, the slanted chord and a "?". No other dots, no numbers. */
const TV = { ox: 310, oy: 310, s: 40 };
export const Thumb: React.FC = () => {
  const [ax, ay] = sc(TV, [5, 0]);
  const [bx, by] = sc(TV, [0, 5]);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Whole', 'or ', <span key="a" style={{ color: C.red }}>Not?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620" style={{ overflow: 'visible' }}>
        <Board v={TV} r2={25} lim={6} sw={12} />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke={C.violet} strokeWidth={16} strokeLinecap="round" />
        <Dot v={TV} p={[5, 0]} r={20} start={-30} />
        <Dot v={TV} p={[0, 5]} r={20} start={-30} />
        <Tx x={250} y={270} start={-30} color={C.red} size={150}>?</Tx>
      </svg>
    </ThumbFrame>
  );
};
