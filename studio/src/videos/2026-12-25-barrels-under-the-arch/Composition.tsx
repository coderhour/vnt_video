import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, V } from './parts';
import { Asked, Intro, Question, SolCenters, SolChord, SolSolve, Try1 } from './scenes1';
import { Recap, Sol2, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-chord': SolChord,
  'sol1-centers': SolCenters,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the arch and chord (View 2 crop) with the two green circles filling the gap and one "r = ?". No 8, no triangle, no choices. */
export const Thumb: React.FC = () => {
  const arc = 'M 8.8 640 A 478 478 0 0 1 951.2 640';
  const P = V(8, 15), Q = V(-8, 15);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Wedged', <span key="t"><span style={{ color: C.red }}>Tight</span>?</span>]}>
      <svg width={660} height={420} viewBox="-20 210 1000 600">
        <path d={arc} fill="none" stroke="#b8b0a2" strokeWidth={56} />
        <rect x={-20} y={594} width={1000} height={50} rx={10} fill="#d8d1c2" />
        <line x1={-20} y1={594} x2={980} y2={594} stroke={C.ink} strokeWidth={16} />
        <circle cx={Q[0]} cy={Q[1]} r={144} fill="rgba(12,194,129,0.28)" stroke={C.primary} strokeWidth={18} />
        <circle cx={P[0]} cy={P[1]} r={144} fill="rgba(12,194,129,0.28)" stroke={C.primary} strokeWidth={18} />
        <line x1={P[0]} y1={P[1]} x2={P[0] + 144} y2={P[1]} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        <circle cx={P[0]} cy={P[1]} r={14} fill={C.red} />
        <text x={480} y={770} fontSize={150} fontWeight={900} textAnchor="middle" fill={C.ink}>r = <tspan fill={C.red}>?</tspan></text>
      </svg>
    </ThumbFrame>
  );
};
