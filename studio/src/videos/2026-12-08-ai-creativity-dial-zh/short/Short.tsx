// AI里的数学 ep 8 short, China cut of 2026-12-08-ai-creativity-dial. Scenes shared in ../../2026-12-08-ai-creativity-dial/short/dial.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { DialCover, DialShort } from '../../2026-12-08-ai-creativity-dial/short/dial';

export const SLUG = '2026-12-08-ai-creativity-dial-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <DialShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <DialCover lang="zh" />;
