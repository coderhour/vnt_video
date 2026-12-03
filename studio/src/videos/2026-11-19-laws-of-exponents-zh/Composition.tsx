import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Hook, Intro, Says } from './a';
import { Proof1, Proof2, Proof3, Proof4, Proof5 } from './b';
import { Ex1, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './c';
import { Summary, Traps } from './d';
import { AMB, Brace, SLUG, Tile, VIO } from './parts';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, hook: Hook, says: Says, proof1: Proof1, proof2: Proof2, proof3: Proof3, proof4: Proof4, proof5: Proof5,
  ex1: Ex1, ex2: Ex2, try2: Try2, 'ex2-solve': Ex2Solve, ex3: Ex3, try3: Try3, 'ex3-solve': Ex3Solve,
  traps: Traps, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: three 2-tiles (violet brace 3) and two 2-tiles (amber brace 2), NOT joined. No total, no example answers.
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={['2³ × 2²', <span key="h">= 2⁶<span style={{ color: C.red }}> ?</span></span>, <span key="h2" style={{ fontSize: 70, color: C.violet, fontFamily: ZH_FONT }}>数一数个数</span>]}
  >
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <div style={{ position: 'absolute', left: -60, top: -70, transform: 'scale(1.0)', transformOrigin: '0 0' }}>
        {[0, 1, 2].map((k) => <Tile key={k} x={60 + 150 * k} y={120} kind="2" size={110} gap={40} times={k < 2 ? 1 : 0} />)}
        <Brace x1={60} x2={60 + 150 * 2 + 110} y={246} dir="down" color={VIO} label="3" labelSize={64} />
        {[0, 1].map((k) => <Tile key={k} x={60 + 150 * k} y={400} kind="2" size={110} gap={40} times={k < 1 ? 1 : 0} />)}
        <Brace x1={60} x2={60 + 150 + 110} y={526} dir="down" color={AMB} label="2" labelSize={64} />
      </div>
    </div>
  </ThumbFrame>
);
