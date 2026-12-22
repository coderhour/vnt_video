import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { AMBER, GREEN, RED } from './fig';
import { SLUG } from './parts';
import { Asked, Check, Flip, Hours, Intro, Question, Recap, Solve, Traps, Try1, Try2, Two, Variant, VariantSol } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-hours': Hours,
  'sol1-flip': Flip,
  'sol1-solve': Solve,
  'sol2-two': Two,
  'sol2-check': Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: green 5-bar staircase at a dashed job-done line with a flag, worker dots, red 3x brace vs 1x. Never the answer. */
export const Thumb: React.FC = () => {
  const xr = 580;
  const len = (k: number) => 450 - 75 * k;
  const y = (k: number) => 150 + k * 84;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>4 × 3?</span>, <span key="b" style={{ color: C.red }}>Nope!</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg width={640} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={xr} y1={70} x2={xr} y2={560} stroke={C.ink} strokeWidth={7} strokeDasharray="16 12" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={xr + c * 15} y={50 + r * 15} width={15} height={15} fill={(r + c) % 2 ? '#fff' : C.ink} stroke={C.ink} strokeWidth={1} />))}
          {[0, 1, 2, 3, 4].map((k) => (
            <g key={k}>
              <rect x={xr - len(k)} y={y(k)} width={len(k)} height={58} rx={12} fill={GREEN} />
              <circle cx={xr - len(k)} cy={y(k) + 29} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} />
            </g>
          ))}
          <path d={`M ${xr - 450} 136 L ${xr - 450} 118 L ${xr} 118 L ${xr} 136`} fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${xr - 150} 582 L ${xr - 150} 600 L ${xr} 600 L ${xr} 582`} fill="none" stroke={C.ink} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: xr - 225 - 70, top: 28, width: 140, textAlign: 'center', fontSize: 80, fontWeight: 900, color: RED, lineHeight: 1 }}>3×</div>
        <div style={{ position: 'absolute', left: xr - 75 - 70, top: 610, width: 140, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: 1 }}>1×</div>
      </div>
    </ThumbFrame>
  );
};
void AMBER;
