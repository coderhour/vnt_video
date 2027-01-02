// Fun Math short: who stole the gold bucket? (snail in a 10-foot well). Short-only entry; scenes in ./snail.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { SnailCover, SnailShort } from './snail';

export const SLUG = '2027-01-01-snail-bucket-thief';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <SnailShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <SnailCover lang="en" />;
