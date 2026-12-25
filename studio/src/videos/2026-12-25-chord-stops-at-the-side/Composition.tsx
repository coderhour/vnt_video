import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { M, O, mid } from './geo';
import { Angles, Asked, Intro, Question, Ratio, Small, SpinS, Try1 } from './scenes1';
import { AreaS, Ptolemy, Recap, Solve, Traps, Try2, VarSol, Variant } from './scenes2';
import { AMBER, At, Circ, GREEN, Ln, P2, PURPLE, Pg, SLUG, Svg, Dt, type XY } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Angles,
  'sol1-small': Small,
  'sol1-spin': SpinS,
  'sol1-ratio': Ratio,
  'sol2-ptolemy': Ptolemy,
  'sol2-area': AreaS,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: circle, green ABC, BD and CD with big 3 and 6, AD with AE bold purple and a big "?" beside it. */
export const Thumb: React.FC = () => {
  const m = { ox: 320, oy: 330, s: 64 };
  const { A, B, C: Cc, D, E } = M;
  const P = (p: XY) => P2(m, p).join(',');
  const [x3, y3] = P2(m, mid(B, D));
  const [x6, y6] = P2(m, mid(D, Cc));
  const [qx, qy] = P2(m, mid(A, E));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Cut It', <span key="a" style={{ color: C.red }}>Short?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={320} cy={330} r={M.R * m.s} fill="none" stroke="#9aa3b2" strokeWidth={8} />
          <polygon points={[A, B, Cc].map(P).join(' ')} fill="rgba(12,194,129,0.30)" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" />
          <polyline points={[B, D, Cc].map(P).join(' ')} fill="none" stroke="#333" strokeWidth={10} strokeLinejoin="round" />
          <line x1={P2(m, A)[0]} y1={P2(m, A)[1]} x2={P2(m, D)[0]} y2={P2(m, D)[1]} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          <line x1={P2(m, A)[0]} y1={P2(m, A)[1]} x2={P2(m, E)[0]} y2={P2(m, E)[1]} stroke={PURPLE} strokeWidth={18} strokeLinecap="round" />
          <circle cx={P2(m, E)[0]} cy={P2(m, E)[1]} r={14} fill={C.violet} />
        </svg>
        <div style={{ position: 'absolute', left: qx + 20, top: qy - 100, fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
        <div style={{ position: 'absolute', left: x3 - 70, top: y3 + 10, fontSize: 110, fontWeight: 900, lineHeight: 1 }}>3</div>
        <div style={{ position: 'absolute', left: x6 + 4, top: y6 + 14, fontSize: 110, fontWeight: 900, lineHeight: 1 }}>6</div>
      </div>
    </ThumbFrame>
  );
};
void O; void AMBER; void At; void Circ; void Ln; void Pg; void Svg; void Dt;
