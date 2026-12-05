// 趣味数学 #4：100万美元还是每天翻倍的1美分？China cut of 2026-12-04-doubling-penny. Short-only entry; scenes shared in
// ../../2026-12-04-doubling-penny/short/penny.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { PennyCover, PennyShort } from '../../2026-12-04-doubling-penny/short/penny';

export const SLUG = '2026-12-04-doubling-penny-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PennyShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <PennyCover lang="zh" />;
