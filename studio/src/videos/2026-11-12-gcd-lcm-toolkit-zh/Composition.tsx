import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { GRN, SLUG } from './parts';
import { Formula, Intro, Proof1, Proof2, Says } from './s1';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof1: Proof1,
  proof2: Proof2,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

/** Figure R after all four cuts: three lifted 6-squares (each tiled by 3-tiles), the strip's top square lifted, the last 3 x 3 square glowing green. Labels 21 and 6 only. */
export const ThumbFigure: React.FC = () => {
  const u = 28;
  const x0 = 78;
  const y0 = 300;
  const lift = 0;
  const tile = (x: number, y: number, s: number, key: string, g = false) => (
    <rect key={key} x={x + 3} y={y + 3} width={s - 6} height={s - 6} rx={6} fill={g ? 'rgba(12,194,129,0.45)' : 'rgba(12,194,129,0.15)'} stroke={GRN} strokeWidth={g ? 8 : 4} style={g ? { filter: 'drop-shadow(0 0 14px rgba(12,194,129,0.9))' } : undefined} />
  );
  const sq = 6 * u;
  return (
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <rect x={x0} y={y0} width={21 * u} height={sq} fill="none" stroke="#b9c0cf" strokeWidth={3} strokeDasharray="10 8" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x0 + i * sq} y={y0 - lift} width={sq} height={sq} fill="#e8edf5" stroke="#7b61ff" strokeWidth={5} />
          {[0, 1].flatMap((a) => [0, 1].map((b) => tile(x0 + i * sq + a * 3 * u, y0 - lift + b * 3 * u, 3 * u, `${i}${a}${b}`)))}
        </g>
      ))}
      <rect x={x0 + 18 * u} y={y0 - lift} width={3 * u} height={3 * u} fill="#e8edf5" stroke="#7b61ff" strokeWidth={5} />
      {tile(x0 + 18 * u, y0 - lift, 3 * u, 't')}
      {tile(x0 + 18 * u, y0 + 3 * u, 3 * u, 'g', true)}
      <text x={x0 + (21 * u) / 2} y={y0 + sq + 52} fontSize={56} fontWeight={900} textAnchor="middle" fill={C.blue}>21</text>
      <text x={x0 - 26} y={y0 + sq / 2 + 4} fontSize={56} fontWeight={900} textAnchor="end" dominantBaseline="central" fill={C.amber}>6</text>
      <text x={350} y={y0 + sq + 140} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.ink}>
        <tspan fill={GRN}>gcd</tspan>(<tspan fill={C.blue}>a</tspan>, <tspan fill={C.amber}>b</tspan>) = <tspan fill={GRN}>gcd</tspan>(<tspan fill="#7b61ff">a − b</tspan>, <tspan fill={C.amber}>b</tspan>)
      </text>
    </svg>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[<span key="a" style={{ fontSize: 80, fontFamily: ZH_FONT }}>切正方形</span>, <span key="g" style={{ fontFamily: ZH_FONT, fontSize: 72, whiteSpace: 'nowrap' }}>找<span style={{ color: GRN }}>最大公因数</span></span>]}
  >
    <ThumbFigure />
  </ThumbFrame>
);
