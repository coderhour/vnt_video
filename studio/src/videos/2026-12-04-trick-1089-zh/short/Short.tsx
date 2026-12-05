// 趣味数学 #3：1089魔术, China cut of 2026-12-04-trick-1089. Short-only entry; scenes shared in
// ../../2026-12-04-trick-1089/short/trick.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { TrickCover, TrickShort } from '../../2026-12-04-trick-1089/short/trick';

export const SLUG = '2026-12-04-trick-1089-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <TrickShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <TrickCover lang="zh" />;
