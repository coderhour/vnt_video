// AMC 8 必背29个公式（下）: part 2 of the two-part cut of 2026-12-02-amc8-all-formulas-zh (that video stays as it is).
// 下集 = the painted-cube question as the hook, a 上集 recap (17 formula chips), formulas 18–29 (计数与概率 + 数论),
// cheat-sheet pages 3–4, a pointer back to 上集, the outro. Scenes and audio are the single video's; new scenes:
// ../2026-12-02-amc8-all-formulas-part1-zh/extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { CoverCard } from '../2026-12-02-amc8-all-formulas-zh/Composition';
import { buildScenes } from '../2026-12-02-amc8-all-formulas/scenes';
import { IsoCubes, mkProj } from '../2026-11-19-painted-cubes-zh/parts';
import { Back, Hook2, Recap } from '../2026-12-02-amc8-all-formulas-part1-zh/extra';
import { PartTag } from '../2026-12-02-amc8-all-formulas-part1-zh/Composition';

export const SLUG = '2026-12-02-amc8-all-formulas-part2-zh';

const EXTRA: Record<string, SceneComponent> = { hook: Hook2, recap: Recap, back: Back };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={{ ...buildScenes(timeline, 'zh'), ...EXTRA }} badge="AMC 8 必背公式 · 下集" font={ZH_FONT} /> : null;

// Thumbnail: the painted 5×5×5 cube + "是64吗？" (the trap, never the answer 27), 下集 tag.
const P = mkProj(5, 5, 5, 62, 330, 320);
export const Thumb: React.FC = () => (
  <>
    <ThumbFrame chip="AMC 8 必背公式" lines={[<span key="a" style={{ fontFamily: ZH_FONT }}>没涂色的</span>, <span key="b" style={{ fontFamily: ZH_FONT, color: C.violet }}>是64个？</span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <IsoCubes p={P} n={5} sw={3} />
      </svg>
    </ThumbFrame>
    <PartTag text="下集" />
  </>
);

// WeChat Channels covers (3:4 and 4:3): the single video's cover with this part's count and cheat-sheet pages.
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => <CoverCard wide={wide} n={12} sub="计数+数论" pages={[3, 4]} tag="下集" />;
