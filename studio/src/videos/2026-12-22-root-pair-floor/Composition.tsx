import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { FL, GR, PU, SLUG } from './parts';
import { Asked, Count, Gap, Guess, High, Intro, Low, Question, Recap, Square, Traps, Try1, Try2, Variant, VariantSolve } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-guess': Guess,
  'sol1-low': Low,
  'sol1-high': High,
  'sol1-count': Count,
  'sol2-square': Square,
  'sol2-gap': Gap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the floor formula over the [20, 21) band with unlabelled dots and a red "?" at the 21 tick. Never the answer. */
export const Thumb: React.FC = () => {
  const x0 = 30, W = 600, y = 120;
  const X = (v: number) => x0 + ((v - 19.8) / 1.4) * W;
  const dots = [20.05, 20.248, 20.445, 20.64, 20.833];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 88, whiteSpace: 'nowrap' }}>Think It's</span>, <span key="b" style={{ color: C.red }}>11?</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
        <div style={{ whiteSpace: 'nowrap' }}><Tex tex={FL('20')} size={60} /></div>
        <svg width={660} height={260} viewBox="0 0 660 260">
          <rect x={X(20)} y={y - 22} width={X(21) - X(20)} height={44} rx={10} fill={GR} opacity={0.22} />
          <line x1={x0} x2={x0 + W} y1={y} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          {[20, 21].map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1={y - 34} y2={y + 34} stroke={C.ink} strokeWidth={8} />
              <text x={X(t)} y={y + 100} fontSize={60} fontWeight={900} textAnchor="middle" fill={C.ink}>{t}</text>
            </g>
          ))}
          {dots.map((v, i) => <circle key={i} cx={X(v)} cy={y} r={14} fill={i % 2 ? PU : GR} stroke="#fff" strokeWidth={3} />)}
          <circle cx={X(21.024)} cy={y} r={14} fill={C.red} stroke="#fff" strokeWidth={3} />
          <text x={X(21)} y={y - 52} fontSize={84} fontWeight={900} textAnchor="middle" fill={C.red}>?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};
