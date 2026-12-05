// 趣味数学 #2：绳子绕地球加长1米, China cut of 2026-12-04-rope-around-earth. Short-only entry; scenes shared in
// ../../2026-12-04-rope-around-earth/short/rope.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { RopeCover, RopeShort } from '../../2026-12-04-rope-around-earth/short/rope';

export const SLUG = '2026-12-04-rope-around-earth-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <RopeShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <RopeCover lang="zh" />;
