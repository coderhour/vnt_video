// 趣味数学：0.999…比1小吗？, China cut of 2026-12-05-point-nine-repeating. Short-only entry; scenes shared in
// ../../2026-12-05-point-nine-repeating/short/pointnine.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { FunMathCover34 } from '../../../lib/FunMathCover34';
import { PointNineCover, PointNineShort } from '../../2026-12-05-point-nine-repeating/short/pointnine';

export const SLUG = '2026-12-05-point-nine-repeating-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PointNineShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <PointNineCover lang="zh" />;

/** 3:4 Xiaohongshu cover -> videos/2026-12-05-point-nine-repeating-zh/cover-3x4.jpg */
export const ShortCover34: React.FC = () => <FunMathCover34><PointNineCover lang="zh" /></FunMathCover34>;
