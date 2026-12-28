import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { A, B, Cp, D, R, mid } from './geo';
import { Angle, Area, Asked, Intro, Left, Plan, Question, Right, Try1 } from './scenes1';
import { Recap, SolArea, SolSpin, Traps, Try2, VarSol, Variant } from './scenes2';
import { AMBER, GREEN, P2, PURPLE, SLUG, type XY } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-angle': Angle,
  'sol1-left': Left,
  'sol1-right': Right,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: circle, green ABD, purple BCD, bold ABCD outline, 7 on AB, 8 on AC, ? on CB and CD. */
export const Thumb: React.FC = () => {
  const m = { ox: 320, oy: 330, s: 76 };
  const P = (p: XY) => P2(m, p).join(',');
  const rp = R * m.s;
  const lab = (p: XY, dx: number, dy: number, t: string, color: string, size = 100) => {
    const [x, y] = P2(m, p);
    return <div style={{ position: 'absolute', left: x + dx - 60, top: y + dy - size / 2, width: 120, textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1 }}>{t}</div>;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['What\'s', <span key="a" style={{ color: C.red }}>missing?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={320} cy={330} r={rp} fill="none" stroke="#9aa3b2" strokeWidth={8} />
          <polygon points={[A, B, D].map(P).join(' ')} fill="rgba(12,194,129,0.30)" stroke={GREEN} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={[B, Cp, D].map(P).join(' ')} fill="rgba(123,97,255,0.32)" stroke={PURPLE} strokeWidth={8} strokeLinejoin="round" />
          <polygon points={[A, B, Cp, D].map(P).join(' ')} fill="none" stroke="#333" strokeWidth={14} strokeLinejoin="round" />
          <line x1={P2(m, A)[0]} y1={P2(m, A)[1]} x2={P2(m, Cp)[0]} y2={P2(m, Cp)[1]} stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
        </svg>
        {lab(mid(A, B), -52, -20, '7', C.ink)}
        {lab(mid(A, Cp), 56, -10, '8', C.ink)}
        {lab(mid(B, Cp), -50, 40, '?', C.violet, 110)}
        {lab(mid(Cp, D), 40, 50, '?', C.violet, 110)}
      </div>
    </ThumbFrame>
  );
};
