import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Dots, Seat, SLUG } from './parts';
import { Asked, Intro, Question, Sol1List, Sol1Short, Sol1Three, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-short': Sol1Short,
  'sol1-three': Sol1Three,
  'sol1-list': Sol1List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: seats 1 to 3 hold 5, 14, 23, then …, then an empty seat "?". No counts, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Whose seat</span>, <span key="b" style={{ color: C.red }}>is it?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {['5', '14', '23'].map((v, i) => (
        <Seat key={v} x={(i % 2) * 300 + 10} y={Math.floor(i / 2) * 190 + 20} w={270} h={150} fs={96} n={i + 1} v={v} hideNum />
      ))}
      <Dots x={400} y={235} size={110} />
      <Seat x={130} y={400} w={330} h={110} fs={90} n={30} q ring={C.violet} ringT={-30} />
    </div>
  </ThumbFrame>
);
