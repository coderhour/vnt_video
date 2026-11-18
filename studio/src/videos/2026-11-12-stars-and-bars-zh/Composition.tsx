import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex2Wrong, Ex3, Ex3Solve, Ex3Wrong, Try2, Try3 } from './s2';
import { Intro, Proof, Proof2, Proof2End, ProofGen, Says } from './s1';
import { Summary, Traps } from './s3';
import { AMB, Braces, FORMULA, Pieces, SLUG, VIO, type Lay, type Pc } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  proof: Proof,
  'proof-gen': ProofGen,
  proof2: Proof2,
  'proof2-end': Proof2End,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  'ex2-wrong': Ex2Wrong,
  ex3: Ex3,
  try3: Try3,
  'ex3-solve': Ex3Solve,
  'ex3-wrong': Ex3Wrong,
  traps: Traps,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the star-and-bar row with Ava, Ben, Cy. No counts, no answers.
const TL: Lay = { L: 8, p: 72, cx: 300, cy: 120 };
export const Thumb: React.FC = () => {
  const pcs: Pc[] = '**|***|*'.split('').map((c, i) => ({ k: c === '|' ? 'b' : 's', s0: i, at: -999 }) as Pc);
  return (
    <ThumbFrame
      chip="AMC 10 核心公式"
      lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>分东西 =</span>, <span key="c" style={{ color: VIO, fontFamily: ZH_FONT }}>选位置？</span>]}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
        <svg viewBox="0 0 600 300" style={{ width: 600, height: 300 }}>
          <Pieces lay={TL} pcs={pcs} />
          <Braces row="**|***|*" lay={TL} specs={[0, 1, 2].map(() => ({ b: 1, n: 1 }))} names={['小安', '小明', '小红']} nameSize={50} dy={70} />
        </svg>
        <Tex tex={FORMULA} size={78} />
      </div>
    </ThumbFrame>
  );
};

void AMB;
