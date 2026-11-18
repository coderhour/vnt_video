import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Arr, Dots, P, Nums, Ring, Streets, cnum, type G, type Num } from './lat';
import { Formula, Intro, Says } from './s1';
import { Proof1, Proof2, Proof3 } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Try3 } from './s4';
import { Summary, Traps } from './s5';
import { GRN, SLUG, TEAL, VIO } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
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

// Thumbnail: Figure H tilted, rows 0-4 only (1 / 1 1 / 1 2 1 / 1 3 3 1 / 1 4 6 4 1), the 6 fed by a violet and a teal arrow. No example answers.
export const Thumb: React.FC = () => {
  const g: G = { a: 4, b: 4, s: 100, X0: 120, Y0: 593, tilt: 1 };
  const nums: Num[] = [];
  for (let s = 0; s <= 4; s++) for (let x = 0; x <= s; x++) nums.push({ x, y: s - x, v: cnum(x, s - x), at: -40 });
  const tri = (x1: number, y1: number, x2: number, y2: number) => x1 + y1 <= 4 && x2 + y2 <= 4;
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[<span key="g" style={{ fontFamily: ZH_FONT }}>网格路径</span>, <span key="p" style={{ color: GRN, fontFamily: ZH_FONT }}>= 杨辉三角？</span>]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <svg viewBox="0 60 640 440" style={{ width: '100%', height: 440 }}>
          <Streets g={g} o={(a, b, c, d) => (tri(a, b, c, d) ? 1 : 0)} w={5} />
          <Dots g={g} r={6} o={(x, y) => (x + y <= 4 ? 1 : 0)} />
          <Arr p={P(g, 1, 2)} q={P(g, 2, 2)} color={VIO} w={10} gap={30} head={26} />
          <Arr p={P(g, 2, 1)} q={P(g, 2, 2)} color={TEAL} w={10} gap={30} head={26} />
          <Ring p={P(g, 2, 2)} r={40} w={7} />
          <Nums g={g} items={nums} size={44} />
        </svg>
        <div style={{ color: C.ink }}>
          <Tex tex={`\\binom{n}{k} = {\\color{${TEAL}}\\binom{n-1}{k-1}} + {\\color{${VIO}}\\binom{n-1}{k}}`} size={40} />
        </div>
      </div>
    </ThumbFrame>
  );
};
