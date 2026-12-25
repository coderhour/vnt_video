import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { RED, SLUG, TE, VI } from './parts';
import { Asked, Bad, Case1, Case2, Intro, Overlap, Question, Recap, Steps, Total, Traps, Try1, Try2, Variant, VariantAns } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-steps': Steps,
  'sol1-total': Total,
  'sol1-bad': Bad,
  'sol1-overlap': Overlap,
  'sol2-case1': Case1,
  'sol2-case2': Case2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const Disc: React.FC<{ x: number; y: number; c: string; t: string }> = ({ x, y, c, t }) => (
  <g>
    <circle cx={x} cy={y} r={58} fill={c} />
    <text x={x} y={y + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">{t}</text>
  </g>
);

/** Thumb: one court with a net; A and B squeezed back to back, C and D the same, a jagged red line between each pair. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Who Plays</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Whom?</span>]}>
    <svg width={640} height={420} viewBox="0 0 640 420">
      <rect x={6} y={6} width={628} height={408} rx={30} fill="#e6f4ee" stroke="#9ad6bd" strokeWidth={8} />
      <line x1={320} y1={6} x2={320} y2={414} stroke="#fff" strokeWidth={10} strokeDasharray="22 16" />
      <Disc x={96} y={130} c={VI} t="A" />
      <Disc x={230} y={130} c={VI} t="B" />
      <path d="M163 50 L148 100 L178 130 L148 160 L163 210" stroke={RED} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Disc x={416} y={290} c={TE} t="C" />
      <Disc x={550} y={290} c={TE} t="D" />
      <path d="M483 210 L468 260 L498 290 L468 320 L483 370" stroke={RED} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
void C;
