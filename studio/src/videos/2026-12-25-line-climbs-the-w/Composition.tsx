import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, Wf } from './parts';
import { Asked, Intro, Question, SolAnswer, SolCorner, SolFour, SolGraph, SolSlide, SolTouch, Try1 } from './scenes1';
import { Recap, Sol2Answer, Sol2Flat, Sol2Top, Traps, Try2, Variant, VariantSolve } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': SolGraph,
  'sol1-slide': SolSlide,
  'sol1-corner': SolCorner,
  'sol1-four': SolFour,
  'sol1-touch': SolTouch,
  'sol1-answer': SolAnswer,
  'sol2-flat': Sol2Flat,
  'sol2-top': Sol2Top,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const T = (x: number, y: number): [number, number] => [310 + 66 * x, 500 - 48 * y];
const path = (fn: (x: number) => number, lo: number, hi: number) =>
  Array.from({ length: 161 }, (_, i) => lo + ((hi - lo) * i) / 160).concat([-2, 2]).sort((a, b) => a - b).map((x, i) => `${i ? 'L' : 'M'}${T(x, fn(x)).join(',')}`).join(' ');
/** Thumb: the green W, one purple line (k = 0) with an up-arrow. No hit dots, no k values, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where to', <span key="s"><span style={{ color: C.red }}>Stop?</span></span>]}>
    <svg width={620} height={620} viewBox="0 0 620 620">
      <defs><clipPath id="tc"><rect x={20} y={20} width={580} height={580} rx={24} /></clipPath></defs>
      <rect x={20} y={20} width={580} height={580} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#tc)">
        <path d={path(Wf, -4, 4)} fill="none" stroke={C.primary} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={T(-4, -4)[0]} y1={T(-4, -4)[1]} x2={T(4, 4)[0]} y2={T(4, 4)[1]} stroke={C.violet} strokeWidth={13} strokeLinecap="round" />
      </g>
      <line x1={T(3.2, 0.2)[0]} y1={T(3.2, 0.2)[1]} x2={T(3.2, 2.5)[0]} y2={T(3.2, 2.5)[1]} stroke={C.violet} strokeWidth={13} strokeLinecap="round" />
      <polyline points={`${T(3.2, 2.5)[0] - 26},${T(3.2, 2.5)[1] + 36} ${T(3.2, 2.5).join(',')} ${T(3.2, 2.5)[0] + 26},${T(3.2, 2.5)[1] + 36}`} fill="none" stroke={C.violet} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </ThumbFrame>
);
