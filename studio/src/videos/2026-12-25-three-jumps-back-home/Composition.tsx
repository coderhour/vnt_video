import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arrow, Discs, GREY, PU, ring, SLUG } from './parts';
import { Asked, Intro, Question, SolOne, SolRule, SolTwo, SolWalk, Try1 } from './scenes1';
import { Recap, Sol2Idea, Sol2Table, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-walk': SolWalk,
  'sol1-rule': SolRule,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol2-idea': Sol2Idea,
  'sol2-table': Sol2Table,
  traps: Traps,
  variant: VariantQ,
  try2: Try2,
  'variant-ans': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the hexagon with the open chain 1 -> 2 -> 3 and a dashed "?" arrow. No answer, no choices. */
export const Thumb: React.FC = () => {
  const pos = ring(6, 330, 250, 190);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="n" style={{ color: C.red }}>100?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <svg width={660} height={500} viewBox="0 0 660 500">
          <Discs pos={pos} r={42} size={50} />
          <Arrow pos={pos} r={42} a={0} b={1} t={-30} w={10} head={30} />
          <Arrow pos={pos} r={42} a={1} b={2} t={-30} w={10} head={30} />
          <line x1={pos[2].x + 36} y1={pos[2].y + 30} x2={pos[2].x + 96} y2={pos[2].y + 84} stroke={PU} strokeWidth={9} strokeDasharray="14 10" strokeLinecap="round" />
          <text x={pos[2].x + 120} y={pos[2].y + 140} fontSize={72} fontWeight={900} fill={C.red} textAnchor="middle">?</text>
          <circle cx={0} cy={0} r={0} fill={GREY} />
        </svg>
        <Tex tex={String.raw`f(f(f(x)))=x`} size={60} />
      </div>
    </ThumbFrame>
  );
};
