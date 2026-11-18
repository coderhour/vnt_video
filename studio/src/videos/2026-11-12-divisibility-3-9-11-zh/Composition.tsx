import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Intro, Proof1, Proof2, Proof3, Says } from './s1';
import { Summary, Traps } from './s3';
import { AMB, GRN, SLATE, SLUG, VIO } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof1: Proof1,
  proof2: Proof2,
  proof3: Proof3,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the two bars, 10 = 9 + 1 and 10 = 11 - 1. No example answers.
const TBars: React.FC<{ kind: 'nine' | 'eleven'; y: number }> = ({ kind, y }) => {
  const u = 58;
  const x0 = 30;
  const n = kind === 'nine' ? 10 : 11;
  const end = kind === 'nine' ? 9 : 11;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const last = i === n - 1;
        if (kind === 'eleven' && last) {
          return <rect key={i} x={x0 + i * u} y={y} width={u - 6} height={u - 6} rx={8} fill="rgba(245,159,10,0.16)" stroke={AMB} strokeWidth={6} strokeDasharray="10 8" />;
        }
        const nine = kind === 'nine';
        return <rect key={i} x={x0 + i * u} y={y} width={u - 6} height={u - 6} rx={8} fill={nine ? (last ? 'rgba(12,194,129,0.35)' : C.violetSoft) : '#e3e6ee'} stroke={nine ? (last ? GRN : VIO) : SLATE} strokeWidth={5} />;
      })}
      <path d={`M ${x0} ${y - 14} v -18 H ${x0 + (end - 1) * u + u - 6} v 18`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x0 + x0 + (end - 1) * u + u - 6) / 2} y={y - 52} fontSize={64} fontWeight={900} fill={VIO} textAnchor="middle">
        {end}
      </text>
      <text x={x0 + (n - 1) * u + (u - 6) / 2} y={y + u + 56} fontSize={64} fontWeight={900} fill={kind === 'nine' ? GRN : AMB} textAnchor="middle">
        {kind === 'nine' ? '+1' : '−1'}
      </text>
    </g>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT, fontSize: 80, whiteSpace: 'nowrap' }}>3、9、11：</span>, <span key="b" style={{ fontFamily: ZH_FONT }}>为什么</span>, <span key="w" style={{ color: VIO, fontFamily: ZH_FONT }}>管用？</span>]}>
    <svg viewBox="0 0 680 700" style={{ width: '100%', height: '100%' }}>
      <TBars kind="nine" y={150} />
      <TBars kind="eleven" y={430} />
      <text x={340} y={680} fontSize={52} fontWeight={900} textAnchor="middle" fill={C.ink}>
        10 ≡ −1 (mod 11)
      </text>
    </svg>
  </ThumbFrame>
);
