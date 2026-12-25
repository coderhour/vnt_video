import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { SLUG, TILE } from './parts';
import { Asked, Intro, Question, SolTwos, Try1 } from './scenes1';
import { SolBig, SolCheck } from './scenes2';
import { Sol2, Traps } from './scenes3';
import { Recap, Try2, Variant, VariantSol } from './scenes4';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-twos': SolTwos,
  'sol1-big': SolBig,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: a labelled 2024 stack + a purple box labelled y! -> a dashed empty square. No answer, no 45, no 2025. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Square', <span key="f" style={{ color: C.red }}>Floor?</span>]}>
    <svg width={660} height={520} viewBox="0 0 660 520">
      {[0, 1, 2].map((i) => <rect key={i} x={10 + i * 6} y={120 + i * 34} width={150} height={44} rx={10} fill={i % 2 ? '#a9b6d1' : TILE} stroke="#fff" strokeWidth={3} />)}
      <text x={85} y={290} textAnchor="middle" fontSize={64} fontWeight={900} fill="#51607f">2024</text>
      <text x={200} y={200} textAnchor="middle" fontSize={80} fontWeight={900} fill={C.muted}>+</text>
      <rect x={240} y={120} width={130} height={130} rx={26} fill={C.violet} />
      <text x={305} y={212} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff">y!</text>
      <path d="M385 185 H430 M412 165 L435 185 L412 205" stroke={C.muted} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={455} y={90} width={190} height={190} rx={14} fill="none" stroke={TILE} strokeWidth={9} strokeDasharray="22 14" />
    </svg>
  </ThumbFrame>
);
