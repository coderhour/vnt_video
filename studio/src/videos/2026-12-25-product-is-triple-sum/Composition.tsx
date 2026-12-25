import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { CX, CY, CZ, SLUG } from './parts';
import { Asked, Intro, Question, SolAnswer, SolBound, SolOne, SolRest, SolRule, Try1 } from './scenes1';
import { Recap, Sol2One, Sol2Rest, Traps, Try2, VariantA, VariantQ } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bound': SolBound,
  'sol1-rule': SolRule,
  'sol1-one': SolOne,
  'sol1-rest': SolRest,
  'sol1-answer': SolAnswer,
  'sol2-one': Sol2One,
  'sol2-rest': Sol2Rest,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

const tl = (c: string, x: number, w: number) => (
  <g key={x}>
    <rect x={x} y={300 - w - 6} width={w} height={w} rx={w * 0.22} fill={c} />
    <text x={x + w / 2} y={300 - 6 - w * 0.22} fontSize={w * 0.78} fontWeight={900} fill="#fff" textAnchor="middle">?</text>
  </g>
);
const sym = (t: string, x: number, size: number, y: number) => <text key={x} x={x} y={y} fontSize={size} fontWeight={900} fill={C.ink} textAnchor="middle">{t}</text>;
/** Thumb: a level balance. Left pan: three ? tiles with x. Right pan: 3 x (? + ? + ?). Only the 3. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Make It', <span key="b" style={{ color: C.red }}>Balance</span>]}>
    <svg width={700} height={640} viewBox="0 0 720 640">
      <rect x={342} y={140} width={36} height={430} rx={12} fill={C.muted} />
      <rect x={200} y={556} width={320} height={40} rx={18} fill={C.muted} />
      <rect x={10} y={132} width={700} height={22} rx={11} fill={C.ink} />
      <circle cx={360} cy={143} r={28} fill={C.violet} />
      {[[16, 334], [386, 704]].map(([a, b]) => (
        <g key={a}>
          <line x1={a} y1={143} x2={a} y2={306} stroke={C.ink} strokeWidth={6} />
          <line x1={b} y1={143} x2={b} y2={306} stroke={C.ink} strokeWidth={6} />
          <path d={`M${a - 6} 300 H${b + 6} Q${b - 20} 360 ${(a + b) / 2} 360 Q${a + 20} 360 ${a - 6} 300 Z`} fill={C.ink} />
        </g>
      ))}
      {tl(CX, 34, 70)}{sym('×', 125, 52, 272)}{tl(CY, 148, 70)}{sym('×', 239, 52, 272)}{tl(CZ, 258, 70)}
      {sym('3', 410, 56, 284)}{sym('×', 440, 30, 280)}{sym('(', 466, 72, 280)}
      {tl(CX, 484, 38)}{sym('+', 538, 28, 282)}{tl(CY, 554, 38)}{sym('+', 608, 28, 282)}{tl(CZ, 624, 38)}{sym(')', 682, 72, 280)}
    </svg>
  </ThumbFrame>
);
void CX; void CY; void CZ;
