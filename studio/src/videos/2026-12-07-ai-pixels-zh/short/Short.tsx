// AI里的数学 短片 #1 (pixels), China cut. Scenes shared in ../../2026-12-07-ai-pixels/short/pixels.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { PixelsCover, PixelsShort } from '../../2026-12-07-ai-pixels/short/pixels';

export const SLUG = '2026-12-07-ai-pixels-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PixelsShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <PixelsCover lang="zh" />;
