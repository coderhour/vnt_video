import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Blk, COLN, COLX, ROWC, Tile } from './blocks';
import { GRN, SLUG } from './parts';
import { Check, Intro, Proof, Recap, Says } from './s1';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  recap: Recap,
  says: Says,
  check: Check,
  proof: Proof,
  ex1: Ex1,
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

// Thumbnail: the six five-block towers of 30! with the second block on 25. No counters, no totals.
export const Thumb: React.FC = () => {
  // figure space 640 x 700: columns 5..30 at pitch 100, blocks 84 x 56
  const cx = (i: number) => 70 + i * 100;
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>数一数</span>, <span key="t" style={{ color: GRN, fontFamily: ZH_FONT }}>5的个数！</span>, <span key="z" style={{ fontSize: 60, color: C.muted, fontFamily: ZH_FONT }}>n! 末尾的零</span>]}
    >
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <line x1={10} x2={630} y1={520} y2={520} stroke="#94a3b8" strokeWidth={4} />
        {COLN.map((n, i) => (
          <g key={n}>
            <Blk x={cx(i) - 42} y={450} w={84} h={64} fs={38} color={ROWC[0]} />
            {n === 25 && <Blk x={cx(i) - 42} y={376} w={84} h={64} fs={38} color={ROWC[1]} />}
            <Tile x={cx(i) - 40} y={534} w={80} h={60} n={n} fs={40} />
          </g>
        ))}
        <text x={320} y={230} fontSize={170} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={ZH_FONT}>
          30!
        </text>
      </svg>
    </ThumbFrame>
  );
};

void COLX;
