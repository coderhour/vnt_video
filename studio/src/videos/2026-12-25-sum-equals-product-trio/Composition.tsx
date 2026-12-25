import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Divide, Grid, Intro, Pair, Question, Reach, Total, Try1 } from './scenes1';
import { Recap, Rule, Traps, Try2, Use, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-divide': Divide,
  'sol1-grid': Grid,
  'sol1-pair': Pair,
  'sol1-total': Total,
  'sol1-reach': Reach,
  'sol2-rule': Rule,
  'sol2-use': Use,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: x + y + z = xyz as three coloured discs and three touching discs. No 9, no root three, no choices. */
export const Thumb: React.FC = () => {
  const cols = [C.violet, C.blue, C.amber];
  const names = ['x', 'y', 'z'];
  const disc = (cx: number, cy: number, i: number) => (
    <g key={`${cx}${cy}`}>
      <circle cx={cx} cy={cy} r={78} fill={cols[i]} />
      <text x={cx} y={cy + 28} textAnchor="middle" fontSize={88} fontWeight={900} fill="#fff">{names[i]}</text>
    </g>
  );
  const sym = (x: number, y: number, t: string) => <text x={x} y={y + 24} textAnchor="middle" fontSize={84} fontWeight={900} fill={C.ink}>{t}</text>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same Sum', <span key="p">&amp; <span style={{ color: C.red }}>Product?</span></span>]}>
      <svg width={640} height={600} viewBox="0 0 640 600">
        {[0, 1, 2].map((i) => disc(100 + i * 220, 100, i))}
        {sym(210, 100, '+')}{sym(430, 100, '+')}
        {sym(320, 300, '=')}
        {[0, 1, 2].map((i) => disc(100 + i * 220, 500, i))}
        {sym(210, 500, '×')}{sym(430, 500, '×')}
      </svg>
    </ThumbFrame>
  );
};
