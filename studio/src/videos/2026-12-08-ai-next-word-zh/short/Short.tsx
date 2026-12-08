// AI里的数学 ep 7 short, China cut of 2026-12-08-ai-next-word. Scenes shared in ../../2026-12-08-ai-next-word/short/nextword.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { NextWordCover, NextWordShort } from '../../2026-12-08-ai-next-word/short/nextword';

export const SLUG = '2026-12-08-ai-next-word-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <NextWordShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <NextWordCover lang="zh" />;
