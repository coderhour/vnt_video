// 趣味数学：谁偷了金水桶？, China cut of 2027-01-01-snail-bucket-thief. Short-only entry; scenes shared in
// ../../2027-01-01-snail-bucket-thief/short/snail.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { FunMathCover34 } from '../../../lib/FunMathCover34';
import { SnailCover, SnailShort } from '../../2027-01-01-snail-bucket-thief/short/snail';

export const SLUG = '2027-01-01-snail-bucket-thief-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <SnailShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <SnailCover lang="zh" />;

/** 3:4 Xiaohongshu cover -> videos/2027-01-01-snail-bucket-thief-zh/cover-3x4.jpg */
export const ShortCover34: React.FC = () => <FunMathCover34><SnailCover lang="zh" /></FunMathCover34>;
