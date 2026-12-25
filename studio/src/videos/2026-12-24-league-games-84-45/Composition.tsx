import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SplitScene, Try1 } from './scenes1';
import { Count, Others, Threes } from './scenes2';
import { Families, Filter, Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SplitScene,
  'sol1-threes': Threes,
  'sol1-others': Others,
  'sol1-count': Count,
  'sol2-families': Families,
  'sol2-filter': Filter,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the neighbours widget, 84 above the left pair, 45 below the right pair. No answer, no hint on n, no choices. */
export const Thumb: React.FC = () => {
  const tile = (x: number, t: string) => (
    <g key={t}>
      <rect x={x} y={200} width={200} height={150} rx={30} fill="#fff" stroke={C.ink} strokeWidth={8} />
      <text x={x + 100} y={278} textAnchor="middle" dominantBaseline="central" fontSize={90} fontWeight={900} fill={C.ink}>{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Pass</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Both?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        {tile(6, 'n−1')}{tile(220, 'n')}{tile(434, 'n+1')}
        <path d="M6 190 V168 H420 V190" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={213} y={92} textAnchor="middle" dominantBaseline="central" fontSize={104} fontWeight={900} fill={C.ink}>÷84</text>
        <path d="M220 360 V382 H634 V360" fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <text x={427} y={468} textAnchor="middle" dominantBaseline="central" fontSize={104} fontWeight={900} fill={C.ink}>÷45</text>
      </svg>
    </ThumbFrame>
  );
};
