import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BASE, Cube, CornerPiece, GREEN, SLUG, cubePt } from './parts';
import { Asked, Grid, Intro, Plan, Question, Sides, Solve, Try1, Volume } from './scenes1';
import { Fact, Recap, Slice, Traps, Try2, Variant, VarSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-volume': Volume,
  'sol1-sides': Sides,
  'sol1-grid': Grid,
  'sol1-solve': Solve,
  'sol2-fact': Fact,
  'sol2-slice': Slice,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the cube with its corner piece, 1, 2, 3, a struck-out red 6, a green "?" at the corner. No 6/7, no choices. */
export const Thumb: React.FC = () => {
  const ox = 470, oy = 135, k = 3.2;
  const p = (q: [number, number, number]) => cubePt(ox, oy, k, q);
  const O = p([0, 0, 0]), N = p(BASE.N), six = p([3, 0, 6]);
  const txt = (xy: [number, number], t: string, color = C.ink, size = 72) => (
    <text x={xy[0]} y={xy[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Ignore</span>, <span key="b">the <span style={{ color: C.red }}>6</span>!</span>]}>
      <svg width={700} height={640} style={{ overflow: 'visible' }}>
        <g transform="translate(0,40)">
          <Cube ox={ox} oy={oy} k={k} />
          <CornerPiece ox={ox} oy={oy} k={k} grey={0.8} />
          {txt(p([0.5, 0, 0]).map((v, i) => (i ? v + 56 : v)) as [number, number], '1')}
          {txt(p([0, 1, 0]).map((v, i) => (i ? v + 4 : v + 50)) as [number, number], '2')}
          {txt(p([0, 0, 1.5]).map((v, i) => (i ? v : v + 52)) as [number, number], '3')}
          <line x1={O[0]} y1={O[1]} x2={N[0]} y2={N[1]} stroke={GREEN} strokeWidth={10} strokeDasharray="2 18" strokeLinecap="round" />
          {txt([O[0] - 24, O[1] - 76], '?', GREEN, 96)}
          {txt([six[0], six[1] + 70], '6', C.red, 96)}
          <line x1={six[0] - 56} y1={six[1] + 70 - 54} x2={six[0] + 56} y2={six[1] + 70 + 54} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </g>
      </svg>
    </ThumbFrame>
  );
};
