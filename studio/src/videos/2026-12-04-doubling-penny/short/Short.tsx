// Fun Math short #4: a million dollars or a doubling penny? Short-only entry; scenes in ./penny.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { PennyCover, PennyShort } from './penny';

export const SLUG = '2026-12-04-doubling-penny';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PennyShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <PennyCover lang="en" />;
