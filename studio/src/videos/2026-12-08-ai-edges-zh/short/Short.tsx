// AI里的数学 ep 9 short, China cut of 2026-12-08-ai-edges. Scenes shared in ../../2026-12-08-ai-edges/short/edges.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { EdgesCover, EdgesShort } from '../../2026-12-08-ai-edges/short/edges';

export const SLUG = '2026-12-08-ai-edges-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <EdgesShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <EdgesCover lang="zh" />;
