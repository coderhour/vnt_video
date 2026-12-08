// AI里的数学 ep 11 short, China cut of 2026-12-08-ai-20-questions. Scenes shared in ../../2026-12-08-ai-20-questions/short/questions.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { QuestionsCover, QuestionsShort } from '../../2026-12-08-ai-20-questions/short/questions';

export const SLUG = '2026-12-08-ai-20-questions-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <QuestionsShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <QuestionsCover lang="zh" />;
