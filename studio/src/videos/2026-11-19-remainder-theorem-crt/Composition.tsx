import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, GRN, VIO, tA, tG } from './parts';
import { SLUG } from './parts';
import { Intro, Intro2, SaysCrt, SaysRt } from './s1';
import { ProofCrt, ProofRt } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s3';
import { Summary, Tips, Traps } from './s4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  intro2: Intro2,
  'says-rt': SaysRt,
  'says-crt': SaysCrt,
  'proof-rt': ProofRt,
  'proof-crt': ProofCrt,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// Thumbnail: long-division bracket x^100 + 1 over (x - 1) with the amber x = 1 stamp, and the 3x5 grid with 0-7 placed.
const rc = (n: number): [number, number] => [n % 3, n % 5];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Formula" lines={['Skip the', <span key="t" style={{ color: C.primary }}>Long Division!</span>]}>
    <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ border: `6px solid ${AMB}`, borderRadius: 16, padding: '0 14px', background: C.card }}><Tex tex={`x-${tA('1')}`} size={50} /></div>
        <div style={{ borderTop: '6px solid #333', borderLeft: '6px solid #333', borderTopLeftRadius: 24, padding: '4px 18px 0 16px' }}><Tex tex="x^{100}+1" size={56} /></div>
      </div>
      <div style={{ background: C.card, border: `5px solid ${AMB}`, borderRadius: 18, padding: '4px 20px', boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
        <Tex tex={`x=${tA('1')}`} size={52} />
      </div>
      <svg viewBox="0 0 560 330" style={{ width: 600 }}>
        {[0, 1, 2, 3, 4].map((c) => <rect key={c} x={70 + c * 96} y={0} width={88} height={42} rx={8} fill={BLU} opacity={0.8} />)}
        {[0, 1, 2].map((r) => <rect key={r} x={0} y={52 + r * 92} width={62} height={84} rx={8} fill={VIO} opacity={0.8} />)}
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}${c}`} x={70 + c * 96} y={52 + r * 92} width={88} height={84} rx={12} fill="#fff" stroke={C.line} strokeWidth={3} />))}
        {Array.from({ length: 8 }, (_, n) => {
          const [r, c] = rc(n);
          return <text key={n} x={70 + c * 96 + 44} y={52 + r * 92 + 42} fontFamily="Nunito" fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill="#333">{n}</text>;
        })}
      </svg>
    </div>
  </ThumbFrame>
);

void tG;
