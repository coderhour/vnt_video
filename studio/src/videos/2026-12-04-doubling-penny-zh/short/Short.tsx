// 趣味数学 #4：100万美元还是每天翻倍的1美分？China cut of 2026-12-04-doubling-penny. Short-only entry; scenes shared in
// ../../2026-12-04-doubling-penny/short/penny.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { FunMathCover34 } from '../../../lib/FunMathCover34';
import { PennyCover, PennyShort } from '../../2026-12-04-doubling-penny/short/penny';

export const SLUG = '2026-12-04-doubling-penny-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PennyShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <PennyCover lang="zh" />;

/** 3:4 Xiaohongshu cover -> videos/2026-12-04-doubling-penny-zh/cover-3x4.jpg */
export const ShortCover34: React.FC = () => <FunMathCover34><PennyCover lang="zh" /></FunMathCover34>;
