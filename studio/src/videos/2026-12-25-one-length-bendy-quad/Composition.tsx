import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { A, B, Cc, D, GREEN, R3, dir } from './geo';
import { Angles, Asked, Intro, Question, Try1 } from './scenes1';
import { Area, Cut, Recap, SolArea2, SolSpin, Straight, Traps, Triangle, Try2, VarSol, Variant } from './scenes2';
import { P2, PURPLE, type XY } from './parts';

export { SLUG } from './parts';

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Angles,
  'sol1-spin': SolSpin,
  'sol1-straight': Straight,
  'sol1-triangle': Triangle,
  'sol1-area': Area,
  'sol2-cut': Cut,
  'sol2-area': SolArea2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: ABCD with ticks on AB and BC, 120° at B, 60° at D, dashed BD with a big 8. No spin, no E, no heights. */
export const Thumb: React.FC = () => {
  const m = { ox: 50, oy: 640, s: 80 };
  const P = (p: XY) => P2(m, p);
  const pts = [D, A, B, Cc].map((p) => P(p).join(',')).join(' ');
  const tick = (a: XY, b: XY) => {
    const [x1, y1] = P(a), [x2, y2] = P(b);
    const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, d = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / d, ny = (x2 - x1) / d;
    return <line x1={cx + nx * 18} y1={cy + ny * 18} x2={cx - nx * 18} y2={cy - ny * 18} stroke={C.red} strokeWidth={9} strokeLinecap="round" />;
  };
  const arc = (v: XY, a0: number, a1: number, r: number, color: string) => {
    const [x, y] = P(v);
    const pt = (a: number) => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)];
    const p0 = pt(a0), p1 = pt(a1);
    return <path d={`M${p0[0]} ${p0[1]} A${r} ${r} 0 0 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />;
  };
  const [bx, by] = P(B), [dx, dy] = P(D);
  const [mx, my] = P([(B[0] + D[0]) / 2, (B[1] + D[1]) / 2]);
  void R3; void GREEN; void PURPLE;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is 8', <span key="a" style={{ color: C.red }}>Enough?</span>]}>
      <svg width={640} height={680} style={{ overflow: 'visible' }}>
        <polygon points={pts} fill="rgba(123,97,255,0.14)" stroke={C.ink} strokeWidth={13} strokeLinejoin="round" />
        <line x1={dx} y1={dy} x2={bx} y2={by} stroke={C.ink} strokeWidth={9} strokeDasharray="18 14" />
        {tick(A, B)}
        {tick(B, Cc)}
        {arc(B, dir(B, Cc), dir(B, A) + (dir(B, A) < dir(B, Cc) ? 360 : 0), 48, '#d98a0b')}
        {arc(D, 0, 60, 70, '#d98a0b')}
        <text x={bx - 175} y={by + 30} fontSize={56} fontWeight={900} fill="#d98a0b">120°</text>
        <text x={dx + 92} y={dy - 30} fontSize={52} fontWeight={900} fill="#d98a0b">60°</text>
        <text x={mx + 44} y={my + 74} fontSize={120} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={14} paintOrder="stroke">8</text>
      </svg>
    </ThumbFrame>
  );
};
