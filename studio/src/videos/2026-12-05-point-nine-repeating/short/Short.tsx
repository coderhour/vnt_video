// Fun Math short: is 0.999… less than 1? Short-only entry; scenes in ./pointnine.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { PointNineCover, PointNineShort } from './pointnine';

export const SLUG = '2026-12-05-point-nine-repeating';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PointNineShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <PointNineCover lang="en" />;
