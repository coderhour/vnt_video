import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Tile, SLUG } from './parts';
import { Asked, Intro, Question, SolPairs, SolStarts, SolTriple, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-starts': SolStarts,
  'sol1-pairs': SolPairs,
  'sol1-triple': SolTriple,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: five big tiles ABABA, green bracket over 1-3, purple under 3-5, middle A split. No answer. */
export const Thumb: React.FC = () => {
  const sz = 112;
  // tile centres on a 620-wide canvas; the shared helpers use the 1920 strip, so shift by -650
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['One A,', <span key="t" style={{ color: C.red }}>Two Jobs?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <g transform="translate(-650 0) scale(1) translate(0 0)">
          {[0, 1, 2, 3, 4].map((i) => <Tile key={i} cx={960 + (i - 2) * 124 + 0} y={250} ch={'ABABA'[i]} kind={i === 2 ? 'split' : 'fix'} col={i < 2 ? C.primary : C.violet} t={-30} size={sz} />)}
        </g>
        <path d="M 6 238 V 214 H 366 V 238" stroke={C.primary} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M 254 386 V 410 H 614 V 386" stroke={C.violet} strokeWidth={12} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
