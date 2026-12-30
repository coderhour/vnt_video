// Fun Math short of the "4 Tiny Rules Grow a Whole Fern" video; scenes in ./chaos.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { ChaosCover, ChaosShort } from './chaos';

export const SLUG = '2026-12-30-dice-drew-a-fern';
export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <ChaosShort timeline={timeline} lang="en" />;
export const ShortCover: React.FC = () => <ChaosCover lang="en" />;
