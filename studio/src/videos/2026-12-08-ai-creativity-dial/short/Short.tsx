// The Math Inside AI ep 8 short "Crank the dial to ten". Scenes in ./dial.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { DialCover, DialShort } from './dial';

export const SLUG = '2026-12-08-ai-creativity-dial';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DialShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <DialCover lang="en" />;
