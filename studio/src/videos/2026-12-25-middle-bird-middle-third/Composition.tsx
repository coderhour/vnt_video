import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Bird, BIRDS, SLUG, Wire, type WireGeo } from './parts';
import { Asked, Intro, Question, Recap, Sol2Left, Sol2Mirror, SolMore, SolOne, SolSetup, Traps, Try1, Try2, VariantA, VariantQ } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': SolSetup,
  'sol1-more': SolMore,
  'sol1-one': SolOne,
  'sol2-left': Sol2Left,
  'sol2-mirror': Sol2Mirror,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the wire in three equal parts, three birds, the middle one big with "?", the middle part glowing. No numbers. */
export const Thumb: React.FC = () => {
  const g: WireGeo = { x0: 40, len: 560, y: 450 };
  const X = (p: number) => g.x0 + g.len * p;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Equal', <span key="c" style={{ color: C.red }}>Chances?</span>]}>
      <svg width={640} height={620} viewBox="0 0 640 620">
        <Wire g={g} glow={[0, 1, 0]} h={260} />
        <line x1={g.x0} y1={g.y} x2={g.x0 + g.len} y2={g.y} stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
        <Bird x={X(0.12)} y={g.y} s={92} color={BIRDS[0]} />
        <Bird x={X(0.8)} y={g.y} s={92} color={BIRDS[2]} />
        <Bird x={X(0.45)} y={g.y} s={140} color={BIRDS[1]} />
        <text x={X(0.45)} y={g.y - 220} fontSize={130} fontWeight={900} textAnchor="middle" fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
