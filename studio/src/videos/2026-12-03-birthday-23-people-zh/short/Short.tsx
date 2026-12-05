// 趣味数学 #1：生日问题（23个人）, China cut of 2026-12-03-birthday-23-people. Short-only entry; scenes shared in
// ../../2026-12-03-birthday-23-people/short/birthday.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { FunMathCover34 } from '../../../lib/FunMathCover34';
import { BirthdayCover, BirthdayShort } from '../../2026-12-03-birthday-23-people/short/birthday';

export const SLUG = '2026-12-03-birthday-23-people-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <BirthdayShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <BirthdayCover lang="zh" />;

/** 3:4 Xiaohongshu cover -> videos/2026-12-03-birthday-23-people-zh/cover-3x4.jpg */
export const ShortCover34: React.FC = () => <FunMathCover34><BirthdayCover lang="zh" /></FunMathCover34>;
