// Math Inside AI short, episode 2 (word map). Scenes shared with the zh cut in ./wordmap.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { WordMapCover, WordMapShort } from './wordmap';

export const SLUG = '2026-12-07-ai-word-map';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <WordMapShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <WordMapCover lang="en" />;
