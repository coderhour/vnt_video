import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { curvePath } from './fig';
import { GR, PU, OR, SLUG } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Check, Sol1Graph, Sol1Start, Sol1Touch, Try1 } from './scenes1';
import { Recap, Sol2Hill, Sol2Name, Traps, TrapFake, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': Sol1Graph,
  'sol1-start': Sol1Start,
  'sol1-touch': Sol1Touch,
  'sol1-check': Sol1Check,
  'sol1-answer': Sol1Answer,
  'sol2-name': Sol2Name,
  'sol2-hill': Sol2Hill,
  traps: Traps,
  'trap-fake': TrapFake,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the green curve with its fat starting dot, the line at one hit, a faint copy higher up and an up arrow. No k, no choices. */
export const Thumb: React.FC = () => {
  const S = 125;
  const wx = (x: number) => S * (x + 3.7), wy = (y: number) => S * (3.58 - y);
  const hx = (1 - Math.sqrt(13 - 4 * 2.5)) / 2; // t of the left hit; the hit with t >= 0 is the right one
  const t = (1 + Math.sqrt(13 - 4 * 2.5)) / 2;
  void hx;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How', <span key="h" style={{ color: C.red }}>High?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560" style={{ background: '#fff', borderRadius: 28, border: `4px solid ${C.line}` }}>
        <g transform={`matrix(${S} 0 0 ${-S} ${wx(0)} ${wy(0)})`}>
          <line x1={-6} y1={-6 + 3.5} x2={4} y2={4 + 3.5} stroke={PU} strokeWidth={8} strokeDasharray="22 16" opacity={0.4} vectorEffect="non-scaling-stroke" />
          <line x1={-6} y1={-6 + 2.5} x2={4} y2={4 + 2.5} stroke={PU} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <path d={curvePath(1)} fill="none" stroke={GR} strokeWidth={14} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle cx={-3} cy={0} r={26 / S} fill={GR} stroke="#fff" strokeWidth={4} vectorEffect="non-scaling-stroke" />
          <circle cx={t * t - 3} cy={t} r={18 / S} fill={OR} stroke="#fff" strokeWidth={4} vectorEffect="non-scaling-stroke" />
        </g>
        <path d={`M${wx(-0.6)} ${wy(2.0)} V${wy(2.8)} M${wx(-0.6) - 30} ${wy(2.8) + 36} L${wx(-0.6)} ${wy(2.8)} L${wx(-0.6) + 30} ${wy(2.8) + 36}`} stroke={PU} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};
