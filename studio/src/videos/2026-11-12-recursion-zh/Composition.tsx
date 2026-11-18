import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s2';
import { Formula, Intro, Proof, Proof2, Says } from './s1';
import { Ex3, Ex3Solve, Summary, Traps, Try3 } from './s3';
import { AMB, GRN, RULE, Strip, VIO, tl } from './strips';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  formula: Formula,
  proof: Proof,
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

/** The proof's five strips of 4, sorted by the last tile (last tiles glowing). No counts, no answers. */
export const ThumbStrips: React.FC<{ c?: number }> = ({ c = 74 }) => {
  const g = (str: string) => {
    const t = tl(str);
    t[t.length - 1].glow = 0.8;
    return t;
  };
  return (
    <>
      {['SSSS', 'SDS', 'DSS'].map((s, i) => <Strip key={s} x={10} y={150 + i * (c + 50)} c={c} L={4} tiles={g(s)} id={`th${i}`} />)}
      {['SSD', 'DD'].map((s, i) => <Strip key={s} x={330} y={150 + i * (c + 50)} c={c} L={4} tiles={g(s)} id={`tj${i}`} />)}
    </>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 核心公式" lines={[<span key="a" style={{ fontSize: 96, whiteSpace: 'nowrap', fontFamily: ZH_FONT }}>看<span style={{ color: VIO }}>最后</span></span>, <span key="t" style={{ fontFamily: ZH_FONT }}>一块！</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <svg viewBox="0 0 640 700" style={{ width: '100%', height: '100%' }}>
        <ThumbStrips />
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={RULE} size={56} />
      </div>
    </div>
  </ThumbFrame>
);

void [C, AMB, GRN];
