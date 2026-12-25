import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolMiddle, SolTop, Try1 } from './scenes1';
import { Recap, Sol2Answer, Sol2Flip, Sol2Sizes, SolAnswer, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-top': SolTop,
  'sol1-middle': SolMiddle,
  'sol1-answer': SolAnswer,
  'sol2-flip': Sol2Flip,
  'sol2-sizes': Sol2Sizes,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the 6×6 grid, corner cell "6" (purple), middle cell "28" (green). Nothing else. */
export const Thumb: React.FC = () => {
  const s = 100, o = 10;
  const cell = (r: number, c: number, fill: string, t: string, col: string) => (
    <g key={t}>
      <rect x={o + c * s} y={o + r * s} width={s} height={s} fill={fill} opacity={0.35} />
      <text x={o + c * s + s / 2} y={o + r * s + s / 2 + 22} fontSize={t.length > 1 ? 66 : 76} fontWeight={900} textAnchor="middle" fill={col}>{t}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['6 here,', <span key="a"><span style={{ color: C.red }}>28</span> there?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        <rect x={o} y={o} width={6 * s} height={6 * s} fill="#fff" />
        {cell(0, 0, C.violet, '6', C.violet)}
        {cell(2, 2, C.primary, '28', '#079a64')}
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <line x1={o} y1={o + i * s} x2={o + 6 * s} y2={o + i * s} stroke={C.muted} strokeWidth={i % 6 ? 4 : 8} />
            <line x1={o + i * s} y1={o} x2={o + i * s} y2={o + 6 * s} stroke={C.muted} strokeWidth={i % 6 ? 4 : 8} />
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
