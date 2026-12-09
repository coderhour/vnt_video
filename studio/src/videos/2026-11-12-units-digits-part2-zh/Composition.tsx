// 个位数字的循环（下）: part 2 of the two-part cut of 2026-11-12-units-digits-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3 (pause + solve), traps, tip, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { GRN, tB, tE } from '../2026-11-12-units-digits-zh/parts';
import { Ex3Solve, Summary, Tips, Traps, Try3 } from '../2026-11-12-units-digits-zh/s4';
import { Back, Hook2, Recap } from '../2026-11-12-units-digits-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-units-digits-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, try3: Try3, 'ex3-solve': Ex3Solve, traps: Traps, tips: Tips, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the tower 7^(7^7), "个位 = ?" (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame
      chip="AMC 8 核心公式"
      lines={[
        <span key="a" style={{ fontFamily: ZH_FONT }}>7的塔</span>,
        <span key="b" style={{ fontFamily: ZH_FONT }}>个位是<span style={{ color: GRN }}>几</span>？</span>,
      ]}
    >
      <div style={{ position: 'relative', width: 600, height: 560 }}>
        <div style={{ position: 'absolute', left: 60, top: 190 }}><Tex tex={tB('7')} size={340} /></div>
        <div style={{ position: 'absolute', left: 240, top: 50 }}><Tex tex={`${tE('7')}^{${tE('7')}}`} size={220} /></div>
      </div>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
