// Math Inside AI short, episode 1 (pixels). Scenes shared with the zh cut in ./pixels.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { PixelsCover, PixelsShort } from './pixels';

export const SLUG = '2026-12-07-ai-pixels';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PixelsShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <PixelsCover lang="en" />;
