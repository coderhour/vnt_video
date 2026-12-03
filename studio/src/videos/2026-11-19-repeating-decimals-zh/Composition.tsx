import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { ZH_FONT } from '../../lib/fonts';
import { SLUG } from './parts';
import { Check, Hello, Intro, Says, Stops } from './s1';
import { Proof, ProofNines, ProofStops } from './s2';
import { Ex1, Ex2, Ex2Solve, Try2 } from './s3';
import { Ex3, Ex3Solve, Summary, Traps, Try3 } from './s4';
import { Lab, ROWS, TapeBox, TapeRow } from './tape';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  check: Check,
  stops: Stops,
  proof: Proof,
  'proof-nines': ProofNines,
  'proof-stops': ProofStops,
  ex1: Ex1,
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the proof's two rows, 10x = 9.999... over x = 0.999..., tails tinted. No example answers.
const TAIL = () => 1;
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>0.999…</span>, <span key="b" style={{ fontFamily: ZH_FONT }}><span style={{ color: C.primary }}>= 1</span> 吗？</span>]}
  >
    <div style={{ position: 'relative', width: 760, height: 420, overflow: 'hidden' }}>
      <TapeBox sc={0.75} tx={-225} ty={-85}>
        <TapeRow y={280} spec={ROWS.r9} digits={4} label={<div style={{ transform: 'translateX(324px)' }}><Lab tex="10x =" /></div>} shift={1} hl={TAIL} />
        <TapeRow y={420} spec={ROWS.r9} digits={4} label={<div style={{ transform: 'translateX(324px)' }}><Lab tex="x =" /></div>} hl={TAIL} />
      </TapeBox>
    </div>
  </ThumbFrame>
);
