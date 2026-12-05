// Fun Math short #1: shared birthday (23 people). Short-only entry; scenes in ./birthday.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { BirthdayCover, BirthdayShort } from './birthday';

export const SLUG = '2026-12-03-birthday-23-people';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <BirthdayShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <BirthdayCover lang="en" />;
