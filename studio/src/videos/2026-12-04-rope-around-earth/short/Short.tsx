// Fun Math short #2: rope around the Earth (+1 m → 16 cm gap). Short-only entry; scenes in ./rope.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { RopeCover, RopeShort } from './rope';

export const SLUG = '2026-12-04-rope-around-earth';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <RopeShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <RopeCover lang="en" />;
