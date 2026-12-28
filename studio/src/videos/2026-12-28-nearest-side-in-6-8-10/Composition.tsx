import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { BLUE, GREEN, PURPLE, AMBER, SLUG, footAB, type Map2, type XY } from './parts';
import { Asked, Fold, Intro, Question, Region, Setup, SolR, Try1 } from './scenes1';
import { Recap, Slices, Sol1Answer, Sol2Answer, Traps, Try2, VariantQ, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-fold': Fold,
  'sol1-region': Region,
  'sol1-r': SolR,
  'sol1-answer': Sol1Answer,
  'sol2-slices': Slices,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the 6-8 right triangle, one raindrop and three dashed distances to the sides. Never the answer, no 10. */
export const Thumb: React.FC = () => {
  const m: Map2 = { ox: 60, oy: 560, s: 68 };
  const P = (p: XY): XY => [m.ox + m.s * p[0], m.oy - m.s * p[1]];
  const drop: XY = [3.0, 2.0];
  const [dx, dy] = P(drop);
  const feet: [XY, string][] = [[[0, drop[1]], AMBER], [[drop[0], 0], PURPLE], [footAB(drop), GREEN]];
  const pts = [[0, 0], [8, 0], [0, 6]].map((p) => P(p as XY).join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where', 'Will It', <span key="w" style={{ color: C.red }}>Land?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg width={640} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pts} fill="rgba(12,194,129,0.12)" stroke="#475569" strokeWidth={10} strokeLinejoin="round" />
          <polyline points={`${P([0.5, 0]).join(',')} ${P([0.5, 0.5]).join(',')} ${P([0, 0.5]).join(',')}`} fill="none" stroke={C.ink} strokeWidth={6} />
          {feet.map(([p, col], i) => {
            const [x, y] = P(p);
            return <line key={i} x1={dx} y1={dy} x2={x} y2={y} stroke={col} strokeWidth={10} strokeDasharray="4 16" strokeLinecap="round" />;
          })}
          <circle cx={dx} cy={dy} r={20} fill={BLUE} stroke="#1e3a8a" strokeWidth={5} />
        </svg>
        <div style={{ position: 'absolute', left: P([0, 3])[0] - 62, top: P([0, 3])[1] - 30, fontSize: 56, fontWeight: 900 }}>6</div>
        <div style={{ position: 'absolute', left: P([4, 0])[0] - 16, top: P([4, 0])[1] + 14, fontSize: 56, fontWeight: 900 }}>8</div>
      </div>
    </ThumbFrame>
  );
};
