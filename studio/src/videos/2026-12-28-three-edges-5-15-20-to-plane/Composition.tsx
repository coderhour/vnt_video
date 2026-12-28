import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GREEN, SLUG, bankFig } from './parts';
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: three sticks 5, 15, 20, a purple sheet over the tips, a green dashed "?" from the corner. No 60/13, no choices. */
export const Thumb: React.FC = () => {
  const b = bankFig(2.8, 80, 40);
  const txt = (xy: [number, number], t: string, color = C.ink, size = 80) => (
    <text x={xy[0]} y={xy[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{t}</text>
  );
  const mid = (p: [number, number], q: [number, number]): [number, number] => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Shortest</span>, <span key="b">Way <span style={{ color: C.red }}>Down?</span></span>]}>
      <svg width={700} height={640} style={{ overflow: 'visible' }}>
        <g transform="translate(40,40)">
          <polygon points={[b.A, b.B, b.C].map((p) => p.join(',')).join(' ')} fill="#7b61ff" fillOpacity={0.3} stroke="#7b61ff" strokeWidth={7} strokeDasharray="16 12" strokeLinejoin="round" />
          {[b.A, b.B, b.C].map((p, i) => <line key={i} x1={b.P[0]} y1={b.P[1]} x2={p[0]} y2={p[1]} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />)}
          <line x1={b.P[0]} y1={b.P[1]} x2={b.N[0]} y2={b.N[1]} stroke={GREEN} strokeWidth={12} strokeDasharray="2 20" strokeLinecap="round" />
          {txt([mid(b.P, b.A)[0], mid(b.P, b.A)[1] + 56], '5', '#b87400')}
          {txt([mid(b.P, b.B)[0] - 62, mid(b.P, b.B)[1]], '15', '#b87400')}
          {txt([mid(b.P, b.C)[0] - 84, mid(b.P, b.C)[1] - 12], '20', '#b87400')}
          {txt([b.N[0] + 60, b.N[1] - 50], '?', GREEN, 120)}
        </g>
      </svg>
    </ThumbFrame>
  );
};
