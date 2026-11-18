import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMBER, GREEN, K, SLATE } from './blocks';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './ex';
import { Proof1 } from './proof1';
import { Proof2, Proof3 } from './proof23';
import { Intro, Says, Trick } from './s1';
import { Summary, Traps } from './s3';
import { SLUG } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
  trick: Trick,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// ---- Thumbnail: 342 blocks (3 flats, 4 rods, 2 cubes), snapped-off extras amber, kept pieces green, "3 + 4 + 2" (no sum).
export const ThumbBlocks: React.FC = () => {
  const c = 18;
  const cube = (x: number, y: number, amber: boolean, key: string) => (
    <rect key={key} x={x} y={y} width={c} height={c} rx={3} fill={amber ? AMBER : 'rgba(12,194,129,0.4)'} stroke={amber ? '#d98400' : GREEN} strokeWidth={2} />
  );
  const flat = (x0: number, y0: number, i: number) => (
    <g key={i}>
      <rect x={x0} y={y0} width={10 * c} height={10 * c} fill="rgba(12,194,129,0.38)" stroke={GREEN} strokeWidth={4} />
      {Array.from({ length: 9 }, (_, k) => (
        <g key={k}>
          <line x1={x0 + (k + 1) * c} x2={x0 + (k + 1) * c} y1={y0} y2={y0 + 10 * c} stroke="#fff" strokeWidth={1.5} opacity={0.8} />
          <line x1={x0} x2={x0 + 10 * c} y1={y0 + (k + 1) * c} y2={y0 + (k + 1) * c} stroke="#fff" strokeWidth={1.5} opacity={0.8} />
        </g>
      ))}
      <rect x={x0 + 9 * c} y={y0} width={c} height={c} fill={C.bg} />
      {cube(x0 + 9 * c + 10, y0 - 18, true, 'a')}
    </g>
  );
  return (
    <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
      {[0, 1, 2].map((i) => flat(i * 204 + 6, 60, i))}
      {[0, 1, 2, 3].map((j) => (
        <g key={j}>
          <rect x={10 + j * 44} y={330 + c} width={c} height={9 * c} fill="rgba(12,194,129,0.38)" stroke={GREEN} strokeWidth={3} />
          {cube(10 + j * 44 + 6, 330 - 12, true, 'r')}
        </g>
      ))}
      {[0, 1].map((k) => cube(206 + k * 36, 330 + 9 * c, true, `u${k}`))}
      <path d="M 270 410 Q 330 380 390 400" fill="none" stroke={AMBER} strokeWidth={6} strokeLinecap="round" strokeDasharray="4 14" />
      <rect x={340} y={380} width={300} height={110} rx={55} fill="#fff" stroke={AMBER} strokeWidth={6} strokeDasharray="14 10" />
      <text x={490} y={437} fontSize={52} fontWeight={900} fill={AMBER} textAnchor="middle" dominantBaseline="central">3 + 4 + 2</text>
      <line x1={0} x2={640} y1={530} y2={530} stroke={SLATE} strokeWidth={0} />
    </svg>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>为什么</span>, <span key="t" style={{ color: GREEN, fontFamily: ZH_FONT }}>数字相加？</span>]}>
    <ThumbBlocks />
  </ThumbFrame>
);
void K;
