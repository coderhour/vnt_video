import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Frus3D, ORANGE, PURPLE, QBadge, SLUG, mainG } from './parts';
import { Asked, Height, Intro, Question, Slice, Tangent, Try1, Volume } from './scenes1';
import { Recap, Sol2, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slice': Slice,
  'sol1-tangent': Tangent,
  'sol1-height': Height,
  'sol1-volume': Volume,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: big glass frustum + ball; purple "?" width arrow and orange "?" slanted side. Never the answer. */
export const Thumb: React.FC = () => {
  const g = mainG(320, 500, 27);
  const sx = g.cx + 6.5 * g.s, sy = g.cb - 6 * g.s;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Which Is</span>, <span key="b" style={{ color: C.red }}>Longer?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <Frus3D g={g} id="th" diam={1} slant={1} />
        <QBadge x={g.cx} y={g.cb - 6 * g.s} color={PURPLE} start={-999} size={40} />
        <QBadge x={sx} y={sy} color={ORANGE} start={-999} size={40} />
      </div>
    </ThumbFrame>
  );
};
