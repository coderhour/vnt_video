import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { BLUE_FILL, CHEESE, CUT, PT, arcD } from './geo';
import { Check, Formula, Intro, Names } from './s1';
import { Proof1, Proof2 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve1, Ex3Solve2, Try3 } from './s4';
import { Summary, Tips, Traps } from './s5';
import { SLUG } from './parts';

export { SLUG };


const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  check: Check,
  proof1: Proof1,
  proof2: Proof2,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve1': Ex3Solve1,
  'ex3-solve2': Ex3Solve2,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the 8-slice pizza with slices 1-3 pulled out together (blue cheese, green crust, amber arc; no numbers) + the fraction card.
export const Thumb: React.FC = () => {
  const c: Pt = [320, 300];
  const R = 235;
  const dx = 18;
  const dy = -44;
  return (
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>它只是一个</span>, <span key="t" style={{ color: C.primary, fontFamily: ZH_FONT }}>分数！</span>]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <svg viewBox="0 0 640 560" style={{ width: 560, height: 490 }}>
          <circle cx={c[0]} cy={c[1]} r={R} fill={CHEESE} stroke={CUT} strokeWidth={6} />
          {[3, 4, 5, 6, 7].map((k) => (
            <path key={k} d={`M ${c.join(' ')} L ${PT(c, R, 45 * k).join(' ')}`} stroke={CUT} strokeWidth={5} />
          ))}
          <path d={`M ${c.join(' ')} L ${PT(c, R, 0).join(' ')} A ${R} ${R} 0 0 0 ${PT(c, R, 135).join(' ')} Z`} fill={BLUE_FILL} stroke={CUT} strokeWidth={5} transform={`translate(${dx} ${dy})`} />
          {[1, 2].map((k) => (
            <path key={k} d={`M ${PT([c[0] + dx, c[1] + dy], 0, 0).join(' ')} L ${PT([c[0] + dx, c[1] + dy], R, 45 * k).join(' ')}`} stroke={CUT} strokeWidth={5} />
          ))}
          <path d={arcD([c[0] + dx, c[1] + dy], R, 0, 135)} fill="none" stroke={C.primary} strokeWidth={18} strokeLinecap="round" />
          <path d={arcD([c[0] + dx, c[1] + dy], 80, 0, 135)} fill="none" stroke={C.amber} strokeWidth={14} strokeLinecap="round" />
        </svg>
        <Tex tex="\dfrac{{\color{#f59f0a}\theta}}{360}" size={60} color={C.ink} />
      </div>
    </ThumbFrame>
  );
};
