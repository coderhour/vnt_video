import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Axis, Houses, Pin } from './geo';
import { GREEN, RED, SLUG } from './parts';
import { Asked, Clash, Intro, Question, Street, Try1 } from './scenes1';
import { Forty, Sym, Value } from './scenes2';
import { Corners, Recap, Square, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-street': Street,
  'sol1-clash': Clash,
  'sol1-sym': Sym,
  'sol1-forty': Forty,
  'sol1-value': Value,
  'sol2-corners': Corners,
  'sol2-square': Square,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the trap spots (x and y stacked at the middle, x + y at 20) in red under the F formula. Never the answer. */
export const Thumb: React.FC = () => {
  const ox = 22, u = 27, Y = 330;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>390?</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <Tex tex={String.raw`\sum_{k=1}^{20}\big(|x-k|+|y-k|`} size={46} />
        <Tex tex={String.raw`\qquad+\,|x+y-k|\big)`} size={46} />
        <svg width={660} height={400} viewBox="0 0 660 400">
          <Axis y={Y} ox={ox} u={u} max={21} labels={[1, 10, 20]} fs={34} />
          <Houses y={Y} ox={ox} u={u} r={9} start={-99} gap={0} />
          <Pin cx={ox + 10 * u} ty={Y - 10} kind="y" h={178} tint={RED} />
          <Pin cx={ox + 10 * u} ty={Y - 10} kind="x" h={84} tint={RED} />
          <Pin cx={ox + 20 * u} ty={Y - 10} kind="xy" h={84} tint={RED} />
        </svg>
      </div>
    </ThumbFrame>
  );
};
void GREEN;
