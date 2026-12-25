import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { range } from '../../lib/anim';
import { SLUG, THUMB, X, Y, yl } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Count, Sol1Pattern, Sol1Reach, Try1 } from './scenes1';
import { Recap, Sol2Answer, Sol2Lines, Sol2Totals, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-reach': Sol1Reach,
  'sol1-count': Sol1Count,
  'sol1-pattern': Sol1Pattern,
  'sol1-answer': Sol1Answer,
  'sol2-totals': Sol2Totals,
  'sol2-lines': Sol2Lines,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: crop of the plot, bold line, light strip, big same-colour dots, one purple column bar. No counts, no answer. */
export const Thumb: React.FC = () => {
  const c = THUMB;
  const [a, b] = c.lx;
  const poly = `${X(c, a)},${Y(c, yl(a) + 1.25)} ${X(c, b)},${Y(c, yl(b) + 1.25)} ${X(c, b)},${Y(c, yl(b) - 1.25)} ${X(c, a)},${Y(c, yl(a) - 1.25)}`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same in', 'Every', <span key="c" style={{ color: C.red }}>Column?</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640" style={{ background: '#fff', borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
        <defs><clipPath id="tc"><rect x={0} y={0} width={640} height={640} rx={32} /></clipPath></defs>
        <g clipPath="url(#tc)">
          <polygon points={poly} fill={C.primarySoft} />
          {[1.25, -1.25].map((d) => <line key={d} x1={X(c, a)} y1={Y(c, yl(a) + d)} x2={X(c, b)} y2={Y(c, yl(b) + d)} stroke={C.primary} strokeWidth={6} />)}
          <line x1={X(c, a)} y1={Y(c, yl(a))} x2={X(c, b)} y2={Y(c, yl(b))} stroke={C.primary} strokeWidth={14} strokeLinecap="round" />
          <rect x={X(c, 0) - 14} y={Y(c, 1.25)} width={28} height={c.s * 2.5} rx={14} fill={C.violet} opacity={0.55} stroke={C.violet} strokeWidth={5} />
          {range(7).flatMap((i) => range(9).map((j) => <circle key={`${i},${j}`} cx={X(c, i - 3)} cy={Y(c, j - 4)} r={c.r} fill="#8a91a0" />))}
        </g>
      </svg>
    </ThumbFrame>
  );
};
