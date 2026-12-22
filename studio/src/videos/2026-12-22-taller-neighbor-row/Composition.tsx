import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GREEN, GREY, SLUG } from './parts';
import { Asked, Hilltop, Intro, Question, Sides, Try1, VALID } from './scenes1';
import { Recap, Sol2, SolFill, Traps, Try2, Variant, VariantAnswer } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-hilltop': Hilltop,
  'sol1-sides': Sides,
  sol2: Sol2,
  'sol2-fill': SolFill,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the valid row 1,3,5,7,6,4,2 as rank-labelled bars, kid 7 green. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>128?</span>]}>
    <svg width={560} height={600} viewBox="0 0 560 600">
      <rect x={10} y={500} width={540} height={8} rx={4} fill="#c5cbd9" />
      {VALID.map((k, i) => {
        const h = (90 + 50 * k) * 1.0;
        const x = 20 + i * 76;
        return (
          <g key={k}>
            <rect x={x} y={500 - h} width={64} height={h} rx={14} fill={k === 7 ? GREEN : GREY} stroke="#fff" strokeWidth={3} />
            <text x={x + 32} y={560} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>{k}</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
