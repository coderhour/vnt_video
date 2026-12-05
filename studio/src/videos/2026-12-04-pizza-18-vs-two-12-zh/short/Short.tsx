// 趣味数学 #5：一个18英寸披萨，还是两个12英寸披萨？China cut of 2026-12-04-pizza-18-vs-two-12. Short-only entry; scenes shared in
// ../../2026-12-04-pizza-18-vs-two-12/short/pizza.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { PizzaCover, PizzaShort } from '../../2026-12-04-pizza-18-vs-two-12/short/pizza';

export const SLUG = '2026-12-04-pizza-18-vs-two-12-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <PizzaShort timeline={timeline} lang="zh" />;

export const ShortCover: React.FC = () => <PizzaCover lang="zh" />;
