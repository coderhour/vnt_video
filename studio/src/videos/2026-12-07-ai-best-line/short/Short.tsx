// The Math Inside AI ep 5 short "Rule A vs. Rule B". Scenes in ./bestline.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { BestLineCover, BestLineShort } from './bestline';

export const SLUG = '2026-12-07-ai-best-line';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <BestLineShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <BestLineCover lang="en" />;
