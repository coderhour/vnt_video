// AI里的数学 ep 10 short, China cut of 2026-12-08-ai-layers. Scenes shared in ../../2026-12-08-ai-layers/short/layers.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { LayersCover, LayersShort } from '../../2026-12-08-ai-layers/short/layers';

export const SLUG = '2026-12-08-ai-layers-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <LayersShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <LayersCover lang="zh" />;
