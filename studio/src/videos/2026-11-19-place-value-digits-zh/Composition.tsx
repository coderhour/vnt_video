import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './ex';
import { Cb, DTile, GAIN, LOST, paintFor, AMB, VIO, GRNL } from './kit';
import { SLUG } from './parts';
import { Proof } from './proof';
import { Hello, Intro, Says } from './s1';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  hello: Hello,
  says: Says,
  proof: Proof,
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

// ---- Thumbnail: tiles 8 2 -> 2 8 above the 82 blocks, amber cubes growing (+9) and violet rods shrinking (-9). No 54, no answers.
export const ThumbBlocks: React.FC = () => {
  const c = 24;
  const bot = 560;
  return (
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <DTile x={150} y={0} ch="8" color={VIO} s={0.7} />
      <DTile x={150 + 84} y={0} ch="2" color={AMB} s={0.7} />
      <div style={{ position: 'absolute', left: 340, top: 10, fontSize: 56, fontWeight: 900, color: C.muted }}>→</div>
      <DTile x={410} y={0} ch="2" color={AMB} s={0.7} />
      <DTile x={410 + 84} y={0} ch="8" color={VIO} s={0.7} />
      <svg viewBox="0 0 640 640" style={{ position: 'absolute', left: 0, top: 0, width: 640, height: 640 }}>
        {/* amber rods growing */}
        {[0, 1].map((j) => (
          <g key={j}>
            <Cb x={70 + j * 36} y={bot - c} size={c} fill={paintFor(AMB).fill} stroke={paintFor(AMB).stroke} sw={2} />
            {Array.from({ length: 9 }, (_, n) => (
              <Cb key={n} x={70 + j * 36} y={bot - c * (n + 2)} size={c} fill={GAIN(AMB).fill} stroke={GRNL} sw={2.5} />
            ))}
            <text x={70 + j * 36 + c / 2 + (j === 0 ? -34 : 34)} y={bot - c * 11 - 22 - j * 34} fontSize={44} fontWeight={900} fill={GRNL} textAnchor="middle">+9</text>
          </g>
        ))}
        {/* violet rods shrinking */}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            <Cb x={190 + i * 54} y={bot - c} size={c + 6} fill={paintFor(VIO).fill} stroke={paintFor(VIO).stroke} sw={2} />
            {Array.from({ length: 9 }, (_, n) => (
              <Cb key={n} x={190 + i * 54} y={bot - c - 6 - (c + 6) * (n + 1)} size={c + 6} fill={LOST.fill} stroke="rgba(154,165,184,0.7)" sw={1.5} dash />
            ))}
          </g>
        ))}
        <text x={400} y={bot - 330} fontSize={64} fontWeight={900} fill="#8a91a0" textAnchor="middle">−9</text>
      </svg>
    </div>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="f" style={{ fontFamily: ZH_FONT }}>翻过来</span>, <span key="t" style={{ color: VIO, fontFamily: ZH_FONT }}>差多少？</span>]}>
    <ThumbBlocks />
  </ThumbFrame>
);
