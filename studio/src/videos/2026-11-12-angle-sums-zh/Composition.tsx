import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { FigA, GRN } from './geo';
import { SLUG, view } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { ProofFan, ProofExt } from './s2';
import { Ex3, Ex3Solve, Try3 } from './s4';
import { Summary, Tips, Traps } from './s5';
import { Intro, ProofTri, Says } from './s1';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  'proof-tri': ProofTri,
  'proof-fan': ProofFan,
  'proof-ext': ProofExt,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the triangle's ghost with its three corners lined up on the glowing straight line. No example answers.
export const Thumb: React.FC = () => {
  const m = view(25, 440, 66);
  return (
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="w" style={{ fontFamily: ZH_FONT }}>为什么总是</span>, <span key="t" style={{ color: GRN }}>180°？</span>]}>
      <svg viewBox="0 0 640 720" style={{ width: '100%', height: '100%' }}>
        <FigA m={m} rs={1.5} t={[1, 1, 1]} line={1} glow={1} ghostO={0.55} outlineW={9} />
        <text x={320} y={708} fontSize={44} fontWeight={900} textAnchor="middle" fill={C.ink}>
          (n − 2) × <tspan fill={GRN}>180°</tspan>
        </text>
      </svg>
    </ThumbFrame>
  );
};
