import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { AMB, FormulaCard, GRN, K_BAN, SLUG, Tile, VIO, mk } from './parts';
import { Formula, Intro, Says } from './s1';
import { Proof1, Proof2 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Summary, Traps, Try3 } from './s4';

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
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: BANANA with name tags and two curved amber swap arrows over the A's. No numbers, no answers.
export const Thumb: React.FC = () => {
  const s = 84;
  const g = 8;
  const x0 = 10;
  const y0 = 250;
  const tags = [undefined, 1, 1, 2, 2, 3];
  const L = mk('BANANA', K_BAN);
  const cx = (i: number) => x0 + i * (s + g) + s / 2;
  const arrow = (a: number, b: number) => {
    const xa = cx(a);
    const xb = cx(b);
    const ym = y0 - 20;
    return (
      <g stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${xa} ${ym} Q ${(xa + xb) / 2} ${ym - 110} ${xb - 8} ${ym - 6}`} />
        <path d={`M ${xb - 8 - 4} ${ym - 36} L ${xb - 8} ${ym - 6} L ${xb - 40} ${ym - 14}`} />
        <path d={`M ${xb} ${ym} Q ${(xa + xb) / 2} ${ym - 110} ${xa + 8} ${ym - 6}`} opacity={0} />
      </g>
    );
  };
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>HORSE</span>, <span key="b" style={{ color: GRN, fontFamily: ZH_FONT }}>BANANA</span>, <span key="c" style={{ fontFamily: ZH_FONT, fontSize: 64 }}>谁的排法多？</span>]}
    >
      <div style={{ position: 'relative', width: 6 * (s + g) + 40, height: 520 }}>
        <svg width={6 * (s + g) + 40} height={520} style={{ position: 'absolute', left: 0, top: 0 }}>
          {arrow(1, 3)}
          {arrow(3, 5)}
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          {L.map((l, i) => (
            <Tile key={i} x={x0 + i * (s + g)} y={y0} s={s} ch={l.ch} k={l.k} tag={tags[i]} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 0, top: 370, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <FormulaCard x={0} y={0} size={44} />
        </div>
      </div>
    </ThumbFrame>
  );
};

void [C, VIO];
