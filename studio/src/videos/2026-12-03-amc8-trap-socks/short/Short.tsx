// AMC 8 Formula Trap short: socks (pigeonhole). Short-only entry; scenes in ./socks.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { SocksShort } from './socks';

export const SLUG = '2026-12-03-amc8-trap-socks';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <SocksShort timeline={timeline} lang="en" />;
