// 趣味数学：骰子画出的图案, China cut of 2026-12-30-dice-drew-a-fern's short; scenes shared in its short/chaos.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { FunMathCover34 } from '../../../lib/FunMathCover34';
import { ChaosCover, ChaosShort } from '../../2026-12-30-dice-drew-a-fern/short/chaos';

export const SLUG = '2026-12-30-dice-drew-a-fern-zh';
export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <ChaosShort timeline={timeline} lang="zh" />;
export const ShortCover: React.FC = () => <ChaosCover lang="zh" />;
/** 3:4 Xiaohongshu cover -> videos/2026-12-30-dice-drew-a-fern-zh/cover-3x4.jpg */
export const ShortCover34: React.FC = () => <FunMathCover34><ChaosCover lang="zh" /></FunMathCover34>;
