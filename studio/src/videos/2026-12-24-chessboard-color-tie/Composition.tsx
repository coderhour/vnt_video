import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Cells, N, NO, SLUG, T, TIE, gx, gy, type G } from './parts';
import { Asked, Intro, Question, RuleEven, RuleOdd, Try1 } from './scenes1';
import { Sol1All, Sol1Odd, Sol2 } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'rule-even': RuleEven,
  'rule-odd': RuleOdd,
  'sol1-all': Sol1All,
  'sol1-odd': Sol1Odd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 8x8 board, frame T green, frame N red. No numbers, no answer. */
export const Thumb: React.FC = () => {
  const g: G = { cs: 70, ox: 20, oy: 20 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Black =</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>White?</span>]}>
      <svg width={600} height={600} viewBox="0 0 600 600" style={{ position: 'relative' }}>
        <Cells g={g} rows={8} cols={8} />
        {[[T, TIE], [N, NO]].map(([b, col], i) => (
          <rect key={i} x={gx(g, (b as typeof T).c)} y={gy(g, (b as typeof T).r)} width={(b as typeof T).w * g.cs} height={(b as typeof T).h * g.cs} fill="none" stroke={col as string} strokeWidth={12} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
