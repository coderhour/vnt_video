// AI里的数学 ep 4 short, China cut of 2026-12-07-ai-neuron. Scenes shared in ../../2026-12-07-ai-neuron/short/decider.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { DeciderCover, DeciderShort } from '../../2026-12-07-ai-neuron/short/decider';

export const SLUG = '2026-12-07-ai-neuron-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DeciderShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <DeciderCover lang="zh" />;
