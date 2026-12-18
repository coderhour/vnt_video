// 因数个数公式（下）: part 2 of the two-part cut of 2026-11-12-divisor-count-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3's solution, traps, tips, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { GRN } from '../2026-11-12-divisor-count-zh/parts';
import { Ex3Solve, Try3 } from '../2026-11-12-divisor-count-zh/s2';
import { Summary, Tips, Traps } from '../2026-11-12-divisor-count-zh/s3';
import { Back, Hook2, Recap } from '../2026-11-12-divisor-count-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-divisor-count-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, try3: Try3, 'ex3-solve': Ex3Solve, traps: Traps, tips: Tips, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the reverse puzzle (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>倒过来用</span>, <span key="b" style={{ color: C.violet, fontFamily: ZH_FONT }}>n 是多少？</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', paddingTop: 60, fontFamily: ZH_FONT, fontSize: 64, fontWeight: 900 }}>
        <div><i>n</i> → <span style={{ color: GRN }}>12</span> 个因数</div>
        <div>2<i>n</i> → <span style={{ color: GRN }}>15</span> 个因数</div>
        <Tex tex="n = \;?" size={96} />
      </div>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
