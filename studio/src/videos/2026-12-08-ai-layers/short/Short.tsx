// The Math Inside AI ep 10 short "The 4-dot puzzle". Scenes in ./layers.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { LayersCover, LayersShort } from './layers';

export const SLUG = '2026-12-08-ai-layers';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <LayersShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <LayersCover lang="en" />;
