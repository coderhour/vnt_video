// AI里的数学 短片 #2 (word map), China cut. Scenes shared in ../../2026-12-07-ai-word-map/short/wordmap.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { WordMapCover, WordMapShort } from '../../2026-12-07-ai-word-map/short/wordmap';

export const SLUG = '2026-12-07-ai-word-map-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <WordMapShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <WordMapCover lang="zh" />;
