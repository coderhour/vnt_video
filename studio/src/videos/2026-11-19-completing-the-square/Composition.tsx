import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { SLUG } from './parts';
import { Check, Intro, Says } from './s1';
import { ProofTiles, ProofVertex } from './s2';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Count, Ex3Square, Try3 } from './s4';
import { Summary, Tips, Traps } from './s5';
import { TileT } from './common';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  says: Says,
  check: Check,
  'proof-tiles': ProofTiles,
  'proof-vertex': ProofVertex,
  ex1: Ex1,
  'ex1-solve': Ex1Solve,
  ex2: Ex2,
  try2: Try2,
  'ex2-solve': Ex2Solve,
  ex3: Ex3,
  try3: Try3,
  'ex3-square': Ex3Square,
  'ex3-count': Ex3Count,
  traps: Traps,
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Core Formula" /> : null;

// Thumbnail: the tiles with the missing corner (L5 state) + x^2 + 10x + ?
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Formula"
    lines={[
      <span key="a" style={{ fontSize: 96 }}>The Missing</span>,
      <span key="b" style={{ color: C.primary }}>Corner</span>,
    ]}
  >
    <div style={{ position: 'relative', width: 640, height: 640, marginTop: -10 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.85) translate(-150px,-130px)', transformOrigin: '0 0' }}>
        <TileT bare corner={1} qm={1} sqLbl={1} outline={1} />
      </div>
      <div style={{ position: 'absolute', left: 20, top: 560 }}>
        <Tex tex="x^2 + 10x + \,?" size={56} />
      </div>
    </div>
  </ThumbFrame>
);
