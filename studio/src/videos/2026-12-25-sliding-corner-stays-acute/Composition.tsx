import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { GRN, INK, RED, SLUG } from './parts';
import { Asked, AnswerS, Circle, Count, Height, Intro, Outside, Question, Recap, Sol2, Traps, Try1, Try2, VariantS, VariantSol, Walls_ } from './scenes';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-height': Height,
  'sol1-walls': Walls_,
  'sol1-circle': Circle,
  'sol1-outside': Outside,
  'sol1-count': Count,
  'sol1-answer': AnswerS,
  sol2: Sol2,
  traps: Traps,
  variant: VariantS,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the base AB, a bold triangle with its top at (8, 12) and two faint ghost tops. No circle, walls, 12 or count. */
const TS = 21;
const tp = (x: number): [number, number] => [x * TS, -12 * TS];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where’s', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>P?</span>]}>
    <svg width={640} height={420} viewBox="-330 -320 660 420">
      <line x1={-300} y1={0} x2={300} y2={0} stroke="#b3b9c8" strokeWidth={4} />
      {[-10, -2].map((x) => (
        <g key={x}>
          <polygon points={`${-13 * TS},0 ${13 * TS},0 ${tp(x).join(',')}`} fill="#7b61ff" fillOpacity={0.05} stroke="#7b61ff" strokeOpacity={0.4} strokeWidth={7} strokeDasharray="14 12" strokeLinejoin="round" />
          <text x={tp(x)[0]} y={tp(x)[1] - 22} textAnchor="middle" fontSize={64} fontWeight={900} fill="#7b61ff" fillOpacity={0.6}>?</text>
        </g>
      ))}
      <polygon points={`${-13 * TS},0 ${13 * TS},0 ${tp(8).join(',')}`} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={13} strokeLinejoin="round" />
      <text x={tp(8)[0]} y={tp(8)[1] - 22} textAnchor="middle" fontSize={72} fontWeight={900} fill={RED}>?</text>
      <line x1={-13 * TS} y1={0} x2={13 * TS} y2={0} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={-13 * TS} cy={0} r={14} fill={INK} /><circle cx={13 * TS} cy={0} r={14} fill={INK} />
      <text x={-13 * TS} y={72} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>−13</text>
      <text x={13 * TS} y={72} textAnchor="middle" fontSize={56} fontWeight={900} fill={INK}>13</text>
    </svg>
  </ThumbFrame>
);

