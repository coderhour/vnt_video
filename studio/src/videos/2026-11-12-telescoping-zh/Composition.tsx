import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Chain, chainPos, type TileS } from './kit';
import { SLUG } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Intro, Proof1, Proof2, Says } from './s1';
import { Summary, Traps } from './s3';
import { Tex } from '../../lib/Tex';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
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

// Thumbnail / short hook figure: a staircase of four dominoes, the three middle pairs struck through, the ends ringed green.
export const Stairs: React.FC<{ tw: number; th: number; step: number; size: number }> = ({ tw, th, step, size }) => {
  const T: [string, string][] = [['1', '-\\dfrac12'], ['\\dfrac12', '-\\dfrac13'], ['\\dfrac13', '-\\dfrac14'], ['\\dfrac14', '-\\dfrac15']];
  return (
    <>
      {T.map((t, i) => {
        const tile: TileS = {
          plus: { tex: t[0], cancel: i > 0 ? -100 : undefined, cancelFade: 0.55, ring: i === 0 ? -100 : undefined },
          minus: { tex: t[1], cancel: i < 3 ? -100 : undefined, cancelFade: 0.55, ring: i === 3 ? -100 : undefined },
        };
        const g = { cx: (tw / 2) + i * (tw / 2), y: i * (th + step), tw, th, gaps: [] as number[] };
        void chainPos;
        return <Chain key={i} g={g} tiles={[tile]} size={size} />;
      })}
    </>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 核心公式"
    lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>看它们</span>, <span key="b" style={{ color: C.violet, fontFamily: ZH_FONT }}>全抵消！</span>]}
  >
    <div style={{ position: 'relative', width: 650, height: 640, marginTop: -20 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 650, height: 520 }}>
        <Stairs tw={260} th={108} step={8} size={38} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 530, width: 650, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex="\dfrac{1}{k(k+1)}=\dfrac1k-\dfrac1{k+1}" size={46} />
      </div>
    </div>
  </ThumbFrame>
);
