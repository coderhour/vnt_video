import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { A, B, Cc, Pt, R, mid, cen } from './geo';
import { Angle, Area, Asked, Intro, Plan, Question, Side, Try1 } from './scenes1';
import { SolArea, SolSpin, Recap, Traps, Try2, VarSol, Variant } from './scenes2';
import { GREEN, PURPLE, SLUG, P2, type XY } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-angle': Angle,
  'sol1-side': Side,
  'sol1-area': Area,
  'sol2-spin': SolSpin,
  'sol2-area': SolArea,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: circle, green ABC, purple BPC, bold ABPC outline, big 3 and 5, a big ? in ABC. */
export const Thumb: React.FC = () => {
  const m = { ox: 320, oy: 330, s: 76 };
  const P = (p: XY) => P2(m, p).join(',');
  const rp = R * m.s;
  const [qx, qy] = P2(m, [0, -0.1]);
  const [x3, y3] = P2(m, mid(B, Pt));
  const [x5, y5] = P2(m, mid(Pt, Cc));
  void cen;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.red }}>Too little</span>, 'info?']}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={320} cy={330} r={rp} fill="none" stroke="#9aa3b2" strokeWidth={8} />
          <polygon points={[A, B, Cc].map(P).join(' ')} fill="rgba(12,194,129,0.30)" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={[B, Pt, Cc].map(P).join(' ')} fill="rgba(123,97,255,0.32)" stroke={PURPLE} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={[A, B, Pt, Cc].map(P).join(' ')} fill="none" stroke="#333" strokeWidth={14} strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: qx - 90, top: qy - 100, width: 180, textAlign: 'center', fontSize: 190, fontWeight: 900, color: C.violet, lineHeight: 1 }}>?</div>
        <div style={{ position: 'absolute', left: x3 - 90, top: y3 - 20, fontSize: 110, fontWeight: 900, lineHeight: 1 }}>3</div>
        <div style={{ position: 'absolute', left: x5 + 14, top: y5 - 8, fontSize: 110, fontWeight: 900, lineHeight: 1 }}>5</div>
      </div>
    </ThumbFrame>
  );
};
