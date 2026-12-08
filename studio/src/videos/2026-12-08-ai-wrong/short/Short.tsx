// The Math Inside AI ep 12 short "100% right, still wrong". Scenes in ./wolf.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { WolfCover, WolfShort } from './wolf';

export const SLUG = '2026-12-08-ai-wrong';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <WolfShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <WolfCover lang="en" />;
