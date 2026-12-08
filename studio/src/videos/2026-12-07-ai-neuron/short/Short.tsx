// The Math Inside AI ep 4 short "Go or stay?". Scenes in ./decider.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { DeciderCover, DeciderShort } from './decider';

export const SLUG = '2026-12-07-ai-neuron';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DeciderShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <DeciderCover lang="en" />;
