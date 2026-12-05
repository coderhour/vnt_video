// Fun Math short #5: one 18-inch pizza or two 12-inch pizzas? Short-only entry; scenes in ./pizza.tsx (shared with the -zh cut).
import type { Timeline } from '../../../lib/Explainer';
import { PizzaCover, PizzaShort } from './pizza';

export const SLUG = '2026-12-04-pizza-18-vs-two-12';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PizzaShort timeline={timeline} lang="en" />;

export const ShortCover: React.FC = () => <PizzaCover lang="en" />;
