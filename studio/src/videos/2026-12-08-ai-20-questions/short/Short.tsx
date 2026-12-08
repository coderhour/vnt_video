// The Math Inside AI ep 11 short "20 Questions". Scenes in ./questions.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { QuestionsCover, QuestionsShort } from './questions';

export const SLUG = '2026-12-08-ai-20-questions';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <QuestionsShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <QuestionsCover lang="en" />;
