// AI里的数学 ep 5 short, China cut of 2026-12-07-ai-best-line. Scenes shared in ../../2026-12-07-ai-best-line/short/bestline.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { BestLineCover, BestLineShort } from '../../2026-12-07-ai-best-line/short/bestline';

export const SLUG = '2026-12-07-ai-best-line-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <BestLineShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <BestLineCover lang="zh" />;
