import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG } from './parts';
import { Asked, Intro, Question, SolGap, SolLink, SolList, SolWhole, Try1 } from './scenes1';
import { Recap, Sol2Count, Sol2Formula, Sol2Sign, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-link': SolLink,
  'sol1-list': SolList,
  'sol1-gap': SolGap,
  'sol1-whole': SolWhole,
  'sol2-formula': Sol2Formula,
  'sol2-sign': Sol2Sign,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a square grid with a big "?" and the equation above it. No dots, no 4, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How many', <span key="g" style={{ color: C.red }}>pairs work?</span>]}>
    <svg width={640} height={640} viewBox="0 0 640 640">
      <text x={320} y={86} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>x² − bx + c = 0</text>
      <rect x={60} y={130} width={520} height={480} rx={20} fill="#fff" stroke={C.line} strokeWidth={5} />
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <line key={'v' + k} x1={60 + 52 * k} y1={130} x2={60 + 52 * k} y2={610} stroke={C.line} strokeWidth={3} />)}
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => <line key={'h' + k} x1={60} y1={130 + 48 * k} x2={580} y2={130 + 48 * k} stroke={C.line} strokeWidth={3} />)}
      <text x={320} y={440} textAnchor="middle" fontSize={300} fontWeight={900} fill={C.violet}>?</text>
    </svg>
  </ThumbFrame>
);
