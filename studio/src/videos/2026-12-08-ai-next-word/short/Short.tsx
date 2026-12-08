// The Math Inside AI ep 7 short "What does the tiny guesser write?". Scenes in ./nextword.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { NextWordCover, NextWordShort } from './nextword';

export const SLUG = '2026-12-08-ai-next-word';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <NextWordShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <NextWordCover lang="en" />;
