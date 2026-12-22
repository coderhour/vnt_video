import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Frame, Little, Touch, touches, PM, H } from './fig';
import { GREEN, PURPLE, SLUG, type Map2, P2, type XY } from './parts';
import { Asked, Intro, Question, Solve, Touch1, Tri, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, VarAns, Variant } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-touch': Touch1,
  'sol1-tri': Tri,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: dark quarter circle, purple semicircle, green little circle "r = ?", three bright touch dots, "20" under OA. */
export const Thumb: React.FC = () => {
  const m: Map2 = { ox: 40, oy: 560, s: 27 };
  const P = (p: XY) => P2(m, p);
  const [ox, oy] = P([0, 0]);
  const [ax, ay] = P([20, 0]);
  const [bx, by] = P([0, 20]);
  const [s0] = P([0, 0]);
  const [s1] = P([20, 0]);
  const [mx, my] = P([10, 0]);
  const [px, py] = P(PM);
  const dots = touches(PM, 20, 10, 10).map(P);
  void Frame; void Little; void Touch; void H;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Touches', <span key="w" style={{ color: C.red }}>All 3!</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${ox} ${oy} L${ax} ${ay} A540 540 0 0 0 ${bx} ${by} Z`} fill="rgba(51,51,51,0.10)" stroke="#333" strokeWidth={12} strokeLinejoin="round" />
          <path d={`M${s0} ${oy} A270 270 0 0 1 ${s1} ${oy} Z`} fill="rgba(123,97,255,0.22)" stroke={PURPLE} strokeWidth={13} />
          <circle cx={px} cy={py} r={135} fill="rgba(12,194,129,0.35)" stroke={GREEN} strokeWidth={13} />
          {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={19} fill="#ffd23f" stroke="#333" strokeWidth={6} />)}
          <circle cx={mx} cy={my} r={0} />
        </svg>
        <div style={{ position: 'absolute', left: px - 100, top: py - 32, width: 200, textAlign: 'center', fontSize: 64, fontWeight: 900, color: '#0a6e4a' }}>r = ?</div>
        <div style={{ position: 'absolute', left: ox + 150, top: oy + 16, fontSize: 64, fontWeight: 900 }}>20</div>
      </div>
    </ThumbFrame>
  );
};
