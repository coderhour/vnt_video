// Fun Math short #3: the 1089 trick. Short-only entry; scenes in ./trick.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { TrickCover, TrickShort } from './trick';

export const SLUG = '2026-12-04-trick-1089';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <TrickShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <TrickCover lang="en" />;
