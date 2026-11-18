import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { Slices, type PzCfg } from './figs';
import { BLU, SLUG, VIO } from './parts';
import { Ex1, Ex1Solve, Ex2, Ex2Solve, Ex3, Ex3Solve, Try2, Try3 } from './s2';
import { Formula, Intro, Names, Proof1, Proof2, Ring } from './s1';
import { Summary, Tips, Traps } from './s3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  names: Names,
  formula: Formula,
  ring: Ring,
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
  tips: Tips,
  summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式" font={ZH_FONT} /> : null;

// Thumbnail: the 16-slice circle with three slices already in the strip and a fourth in flight. No numbers, no answers.
const TG: PzCfg = { r: 150, cx: 175, cy: 175, x0: 150, base: 505 };
export const ThumbPizza: React.FC = () => (
  <>
    <Slices g={TG} prog={(k) => (k === 7 || k === 6 || k === 5 ? 1 : 0)} />
    <g stroke="#f59f0a" strokeWidth={9} strokeLinecap="round" fill="none">
      <path d="M 300 250 Q 330 420 270 470" />
      <path d="M 252 448 L 270 472 L 296 456" />
    </g>
  </>
);

export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 核心公式"
    lines={[
      <span key="w" style={{ fontFamily: ZH_FONT }}>为什么</span>,
      <span key="t" style={{ whiteSpace: 'nowrap' }}>
        <Tex tex={`{\\color{#3c83f6}A} = \\pi {\\color{#7b61ff}r}^2?`} size={92} />
      </span>,
    ]}
  >
    <svg viewBox="0 0 660 560" style={{ width: '100%', height: '100%' }}>
      <ThumbPizza />
    </svg>
  </ThumbFrame>
);

void [BLU, VIO];
