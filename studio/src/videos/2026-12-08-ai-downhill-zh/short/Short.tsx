// AI里的数学 ep 6 short, China cut of 2026-12-08-ai-downhill. Scenes shared in ../../2026-12-08-ai-downhill/short/downhill.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { DownhillCover, DownhillShort } from '../../2026-12-08-ai-downhill/short/downhill';

export const SLUG = '2026-12-08-ai-downhill-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DownhillShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <DownhillCover lang="zh" />;
