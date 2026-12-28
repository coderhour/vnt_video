import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GREEN, Piece, SLUG } from './parts';
import { Asked, Face, Floor, Intro, Plan, Question, Solve, Try1, Volume } from './scenes1';
import { Fact, Recap, Traps, Try2, Use, Variant, VarSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-volume': Volume,
  'sol1-floor': Floor,
  'sol1-face': Face,
  'sol1-solve': Solve,
  'sol2-fact': Fact,
  'sol2-use': Use,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the standing pyramid with 2, 3, 6 and a green "?" at the corner. No answer, no choices. */
export const Thumb: React.FC = () => {
  const pp = { cx: 350, cy: 330, sc: 88 };
  const lab = (p: string, text: string, dx: number, dy: number, color = C.ink, size = 76) => ({ p, text, dx, dy, size, color });
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Find the</span>, <span key="b">Hidden</span>, <span key="c" style={{ color: C.red }}>Length</span>]}>
      <svg width={700} height={660} style={{ overflow: 'visible' }}>
        <Piece {...pp} fills={{ ABC: ['#7b61ff', 0.22] }} edge={{ OA: [C.ink, 9], OB: [C.ink, 9], OC: [C.ink, 9], AB: [C.ink, 9], BC: [C.ink, 9], AC: [C.ink, 9] }}
          labels={[lab('OA', '2', -8, -48), lab('OB', '3', 6, -44), lab('OC', '6', -42, 60), lab('O', '?', 54, -78, GREEN, 110)]} />
      </svg>
    </ThumbFrame>
  );
};
