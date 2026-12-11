// 平方差公式（下）: part 2 of the two-part cut of 2026-11-12-difference-of-squares-zh (that video stays as it is).
// 下集 = example 3 as the hook, a 上集 recap, example 3's solution, traps, tips, the challenges, a pointer back to 上集, the summary.
// Scenes and audio are the single video's; new scenes: ../…-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Ex3Solve, Try3 } from '../2026-11-12-difference-of-squares-zh/s2';
import { Summary, Tips, Traps } from '../2026-11-12-difference-of-squares-zh/s3';
import { Back, Hook2, Recap } from '../2026-11-12-difference-of-squares-part1-zh/extra';
import { PartTag } from '../2026-11-12-inclusion-exclusion-part1-zh/Composition';

export const SLUG = '2026-11-12-difference-of-squares-part2-zh';

const SCENES: Record<string, SceneComponent> = {
  hook: Hook2, recap: Recap, try3: Try3, 'ex3-solve': Ex3Solve, traps: Traps, tips: Tips, back: Back, summary: Summary,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 核心公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the chain of factors (no answer), 下集 tag.
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame chip="AMC 8 核心公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>一串因数</span>, <span key="b" style={{ color: C.violet, fontFamily: ZH_FONT }}>怎么秒算？</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', paddingTop: 60 }}>
        <Tex tex="(5+1)(5^2+1)" size={66} />
        <Tex tex="(5^4+1)(5^8+1)" size={66} />
        <Tex tex="= \;?" size={96} />
      </div>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);
