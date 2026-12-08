// The Math Inside AI ep 9 short "Kitten in, outline out". Scenes in ./edges.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { EdgesCover, EdgesShort } from './edges';

export const SLUG = '2026-12-08-ai-edges';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <EdgesShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <EdgesCover lang="en" />;
