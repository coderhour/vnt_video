import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GoldStar, GP, SLUG, Tok } from './parts';
import { Asked, Intro, Question, SolBuild, SolGaps, SolLowest, SolTarget, Try1 } from './scenes1';
import { Recap, Sol2Rule, Sol2Test, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-gaps': SolGaps,
  'sol1-target': SolTarget,
  'sol1-lowest': SolLowest,
  'sol1-build': SolBuild,
  'sol2-rule': Sol2Rule,
  'sol2-test': Sol2Test,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the neutral 5 × 5 class, one student ringed with a gold star, a big gold "?" star over the grid. No numbers. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Half the', <span key="c" style={{ color: C.red }}>Class?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <rect x={10} y={10} width={620} height={620} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
      <g transform="translate(-71 -71) scale(0.85)">
        {Array.from({ length: 25 }, (_, i) => { const [x, y] = GP(i); return <Tok key={i} x={x} y={y} st="n" ring={i === 12} star={i === 12} />; })}
      </g>
      <g transform="translate(520 110)">
        <GoldStar x={0} y={0} r={96} />
        <text y={30} fontSize={96} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
      </g>
    </svg>
  </ThumbFrame>
);
