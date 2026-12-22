import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { A, G, P, SLUG, THIRDS, FR3, COL } from './parts';
import { Asked, Intro, Question, Try1 } from './scenes1';
import { Budget, Reach, Rule, Shift } from './scenes2';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  shift: Shift,
  budget: Budget,
  'sol1-rule': Rule,
  'sol1-reach': Reach,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the three coloured fractions over the budget bar in equal thirds. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 10 Practice"
    lines={[<span key="a" style={{ fontSize: 90, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>52?</span>]}
  >
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        {FR3.map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {i > 0 && <Tex tex="+" size={44} />}
            <Tex tex={t} size={46} color={COL[i]} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', width: 640, height: 80 }}>
        {THIRDS.map((_, i) => (
          <div key={i} style={{ flex: 1, background: [G, P, A][i], borderRadius: i === 0 ? '20px 0 0 20px' : i === 2 ? '0 20px 20px 0' : 0, borderRight: i < 2 ? '4px solid #fff' : undefined }} />
        ))}
      </div>
      <Tex tex="x+2y+3z=19" size={60} />
    </div>
  </ThumbFrame>
);
