// AI里的数学 ep 3 short, China cut of 2026-12-07-ai-closeness. Scenes shared in ../../2026-12-07-ai-closeness/short/closeness.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { ClosenessCover, ClosenessShort } from '../../2026-12-07-ai-closeness/short/closeness';

export const SLUG = '2026-12-07-ai-closeness-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <ClosenessShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <ClosenessCover lang="zh" />;
