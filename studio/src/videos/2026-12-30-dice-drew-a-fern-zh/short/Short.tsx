// 趣味数学：骰子画出的图案, China cut of 2026-12-30-dice-drew-a-fern's short; scenes shared in its short/chaos.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { ChaosCover, ChaosShort } from '../../2026-12-30-dice-drew-a-fern/short/chaos';

export const SLUG = '2026-12-30-dice-drew-a-fern-zh';
export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <ChaosShort timeline={timeline} lang="zh" />;
export const ShortCover: React.FC = () => <ChaosCover lang="zh" />;
