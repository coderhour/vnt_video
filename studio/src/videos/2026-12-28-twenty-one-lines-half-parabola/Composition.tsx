import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { GR, PU, SLUG } from './parts';
import { Asked, Intro, Question, Sol1Answer, Sol1Down, Sol1Graph, Sol1Up, Sol1Zero, Try1 } from './scenes1';
import { Recap, Sol2Name, Sol2Valley, Traps, TrapFake, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': Sol1Graph,
  'sol1-zero': Sol1Zero,
  'sol1-down': Sol1Down,
  'sol1-up': Sol1Up,
  'sol1-answer': Sol1Answer,
  'sol2-name': Sol2Name,
  'sol2-valley': Sol2Valley,
  traps: Traps,
  'trap-fake': TrapFake,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the fat green half-parabola with its starting dot and three purple lines (k = -2, 0, 3). No hit dots, no k, no choices. */
export const Thumb: React.FC = () => {
  const S = 80, ox = 90, oy = 330;
  const curve = Array.from({ length: 101 }, (_, i) => { const t = (2.5 * i) / 100; return `${i ? 'L' : 'M'}${(t * t).toFixed(3)} ${t.toFixed(3)}`; }).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Cross or', <span key="m" style={{ color: C.red }}>Miss?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560" style={{ background: '#fff', borderRadius: 28, border: `4px solid ${C.line}` }}>
        <defs><clipPath id="th-clip"><rect x={0} y={0} width={640} height={560} rx={24} /></clipPath></defs>
        <g clipPath="url(#th-clip)">
          <g transform={`matrix(${S} 0 0 ${-S} ${ox} ${oy})`}>
            {[-2, 0, 3].map((k) => <line key={k} x1={-3} y1={-3 - k} x2={9} y2={9 - k} stroke={PU} strokeWidth={12} strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
            <path d={curve} fill="none" stroke={GR} strokeWidth={16} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>
          <circle cx={ox} cy={oy} r={26} fill={GR} stroke="#fff" strokeWidth={5} />
        </g>
      </svg>
    </ThumbFrame>
  );
};
