// 最大公因数与最小公倍数（下）: part 2 of the two-part cut of 2026-11-12-gcd-lcm-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3, traps, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import { GRN, VIO } from '../2026-11-12-gcd-lcm-zh/parts';
import { Ex3, Ex3Solve, Ex3Solve2, Summary, Traps, Try3 } from '../2026-11-12-gcd-lcm-zh/s4';
import { Card, VennBase, slotsL, slotsM, slotsR } from '../2026-11-12-gcd-lcm-zh/venn';
import { Back, Hook2, Recap } from '../2026-11-12-gcd-lcm-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-gcd-lcm-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, ex3: Ex3, try3: Try3, 'ex3-solve1': Ex3Solve, 'ex3-solve2': Ex3Solve2, traps: Traps, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the g | x | y Venn (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="a" style={{ fontFamily: ZH_FONT }}>和是 99</span>,
        <span key="b" style={{ fontSize: 64, fontFamily: ZH_FONT, whiteSpace: "nowrap" }}>
          <span style={{ color: VIO }}>LCM</span> = 10×<span style={{ color: GRN }}>GCD</span>
        </span>,
        <span key="c" style={{ fontFamily: ZH_FONT }}>乘积是？</span>,
      ]}
    >
      <svg viewBox="290 110 880 640" style={{ width: '100%', height: '100%' }}>
        <VennBase />
        <Card x={slotsL(1)[0][0]} y={slotsL(1)[0][1]} t="x" kind="L" w={110} fs={76} />
        <Card x={slotsM(1)[0][0]} y={slotsM(1)[0][1]} t="g" kind="M" w={110} fs={76} />
        <Card x={slotsR(1)[0][0]} y={slotsR(1)[0][1]} t="y" kind="R" w={110} fs={76} />
      </svg>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
