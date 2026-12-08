// The Math Inside AI ep 3 short "Which Is CLOSER?". Scenes in ./closeness.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { ClosenessCover, ClosenessShort } from './closeness';

export const SLUG = '2026-12-07-ai-closeness';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <ClosenessShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <ClosenessCover lang="en" />;
