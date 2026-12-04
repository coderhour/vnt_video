// AMC 8 必背29个公式（上）: the single video 2026-12-02-amc8-all-formulas-zh cut in two (that video stays as it is).
// 上集 = intro (line 0 reworded: 分上下两集), a 上/下集 card, formulas 1–17 (数与代数 + 几何), cheat-sheet pages 1–2, then a
// 下集 teaser (the painted 5×5×5 cube, "是64吗？"). Scenes and audio are the single video's (audio hard-linked into
// public/<this slug>/audio); new scenes: ./extra.tsx.
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ZH_FONT } from '../../lib/fonts';
import { CoverCard } from '../2026-12-02-amc8-all-formulas-zh/Composition';
import { buildScenes } from '../2026-12-02-amc8-all-formulas/scenes';
import { Thumb as SingleThumb } from '../2026-12-02-amc8-all-formulas-zh/Composition';
import { NextTeaser, Series } from './extra';

export const SLUG = '2026-12-02-amc8-all-formulas-part1-zh';

const EXTRA: Record<string, SceneComponent> = { series: Series, next: NextTeaser };

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={{ ...buildScenes(timeline, 'zh'), ...EXTRA }} badge="AMC 8 必背公式 · 上集" font={ZH_FONT} /> : null;

// The single video's thumbnail ("建议收藏！" + the cheat-sheet fan + "29个公式") with a 上集 corner tag.
export const Thumb: React.FC = () => (
  <>
    <SingleThumb />
    <PartTag text="上集" />
  </>
);
export const PartTag: React.FC<{ text: string; left?: number; top?: number }> = ({ text, left = 440, top = 50 }) => (
  <div style={{ position: 'absolute', left, top, fontFamily: ZH_FONT, background: '#ff5a5f', color: '#fff', fontSize: 64, fontWeight: 900, borderRadius: 24, padding: '6px 34px', transform: 'rotate(4deg)' }}>{text}</div>
);

// WeChat Channels covers (3:4 and 4:3): the single video's cover with this part's count and cheat-sheet pages.
export const Cover: React.FC<{ wide: boolean }> = ({ wide }) => <CoverCard wide={wide} n={17} sub="代数+几何" pages={[1, 2]} tag="上集" />;
