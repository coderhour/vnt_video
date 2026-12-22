import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, BLUE, GREEN, PURPLE, SLATE, QBadge, SLUG, footAB, type Map2, type XY } from './parts';
import { Asked, Fold, Intro, Question, Region, SolR, Try1 } from './scenes1';
import { Recap, Slices, Sol1Answer, Sol2Answer, Traps, Try2, VariantQ, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 3-4-5 triangle, a raindrop and three coloured distances to the sides; "?" by the hypotenuse. Never the answer. */
export const Thumb: React.FC = () => {
  const m: Map2 = { ox: 70, oy: 520, s: 125 };
  const P = (p: XY): XY => [m.ox + m.s * p[0], m.oy - m.s * p[1]];
  const drop: XY = [1.6, 1.0];
  const [dx, dy] = P(drop);
  const feet: [XY, string][] = [[[0, 1], AMBER], [[1.6, 0], PURPLE], [footAB(drop), GREEN]];
  const pts = [[0, 0], [4, 0], [0, 3]].map((p) => P(p as XY).join(',')).join(' ');
  const [qx, qy] = P(footAB(drop));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Side', <span key="w" style={{ color: C.red }}>Wins?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg width={640} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pts} fill="rgba(12,194,129,0.12)" stroke="#475569" strokeWidth={10} strokeLinejoin="round" />
          <polyline points={`${P([0.28, 0]).join(',')} ${P([0.28, 0.28]).join(',')} ${P([0, 0.28]).join(',')}`} fill="none" stroke={C.ink} strokeWidth={6} />
          {feet.map(([p, col], i) => {
            const [x, y] = P(p);
            return <line key={i} x1={dx} y1={dy} x2={x} y2={y} stroke={col} strokeWidth={10} strokeDasharray="4 16" strokeLinecap="round" />;
          })}
          <circle cx={dx} cy={dy} r={20} fill={BLUE} stroke="#1e3a8a" strokeWidth={5} />
          <QBadge x={qx + 62} y={qy - 40} color={GREEN} start={-999} size={40} />
        </svg>
        <div style={{ position: 'absolute', left: P([0, 1.5])[0] - 62, top: P([0, 1.5])[1] - 30, fontSize: 56, fontWeight: 900 }}>3</div>
        <div style={{ position: 'absolute', left: P([2, 0])[0] - 16, top: P([2, 0])[1] + 14, fontSize: 56, fontWeight: 900 }}>4</div>
        <div style={{ position: 'absolute', left: P([1, 2.25])[0] + 14, top: P([1, 2.25])[1] - 70, fontSize: 56, fontWeight: 900 }}>5</div>
      </div>
    </ThumbFrame>
  );
};
void SLATE;
