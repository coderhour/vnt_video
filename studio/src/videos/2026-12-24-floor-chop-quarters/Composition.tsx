import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Graph, SLUG, Svg } from './parts';
import { Asked, Intro, Question, SolHigh, SolLow, SolName, SolStop, SolSum, Try1 } from './scenes1';
import { Recap, Sol2Steps, SolPiece, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-name': SolName,
  'sol1-low': SolLow,
  'sol1-high': SolHigh,
  'sol1-stop': SolStop,
  'sol1-sum': SolSum,
  'sol2-piece': SolPiece,
  'sol2-steps': Sol2Steps,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: staircase + line, solid dots only at x = 1 and x = 3. */
export const Thumb: React.FC = () => {
  const ox = 70, oy = 470, ux = 150, uy = 33;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>Just 1</span>, <span key="b" style={{ color: C.red }}>and 3?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        <Graph ox={ox} oy={oy} ux={ux} uy={uy} xmax={3.6} ymin={-3} ymax={12} sw={9} dots={[[1, 1], [3, 9]]} dotR={17} labels={false} />
        <text x={ox + 1 * ux - 45} y={oy - 33 - 30} fontSize={64} fontWeight={900} fill={C.ink}>1</text>
        <text x={ox + 3 * ux - 62} y={oy - 9 * uy - 22} fontSize={64} fontWeight={900} fill={C.ink}>3</text>
      </svg>
    </ThumbFrame>
  );
};
void Svg;
