// The Math Inside AI ep 6 short "Peek. Step. Repeat.". Scenes in ./downhill.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { DownhillCover, DownhillShort } from './downhill';

export const SLUG = '2026-12-08-ai-downhill';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DownhillShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <DownhillCover lang="en" />;
