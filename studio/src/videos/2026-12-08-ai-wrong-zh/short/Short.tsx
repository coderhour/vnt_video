// AI里的数学 ep 12 short, China cut of 2026-12-08-ai-wrong. Scenes shared in ../../2026-12-08-ai-wrong/short/wolf.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { WolfCover, WolfShort } from '../../2026-12-08-ai-wrong/short/wolf';

export const SLUG = '2026-12-08-ai-wrong-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <WolfShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <WolfCover lang="zh" />;
