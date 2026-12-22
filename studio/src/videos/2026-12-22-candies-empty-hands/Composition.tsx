import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Candy, KIDC, NAMES, SLUG } from './parts';
import { Asked, Bars, Intro, Question, Try1 } from './scenes1';
import { Avg, Sol2, Table } from './scenes2';
import { Recap, Traps, Try2, Variant, VariantAnswer } from './scenes3';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bars': Bars,
  'sol1-table': Table,
  'sol1-avg': Avg,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: 10 big candies, an arrow, 4 kids with trays (two dashed with "?"). No answer. */
export const Thumb: React.FC = () => {
  const kx = [80, 230, 380, 530];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: C.red }}>Empty-</span>, <span key="c" style={{ color: C.red }}>Handed?</span>]}>
      <svg width={620} height={620} viewBox="0 0 620 620">
        {range10().map((k) => <Candy key={k} cx={105 + (k % 5) * 100} cy={60 + Math.floor(k / 5) * 90} r={40} />)}
        <path d="M310 210 L310 270" stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <path d="M278 244 L310 281 L342 244" stroke={C.ink} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {kx.map((x, i) => {
          const q = i === 1 || i === 3;
          return (
            <g key={i}>
              <rect x={x - 62} y={300} width={124} height={96} rx={16} fill={q ? 'none' : '#fff'} stroke={q ? C.red : C.line} strokeWidth={q ? 6 : 5} strokeDasharray={q ? '14 10' : undefined} />
              {q ? <text x={x} y={375} textAnchor="middle" fontSize={78} fontWeight={900} fill={C.red}>?</text> : [0, 1, 2].map((j) => <Candy key={j} cx={x - 34 + j * 34} cy={348} r={14} />)}
              <circle cx={x} cy={470} r={52} fill={KIDC[i]} stroke="#fff" strokeWidth={5} />
              <circle cx={x - 16} cy={462} r={6} fill="#fff" /><circle cx={x + 16} cy={462} r={6} fill="#fff" />
              <path d={`M ${x - 18} ${480} Q ${x} ${498} ${x + 18} ${480}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
              <text x={x} y={568} textAnchor="middle" fontSize={44} fontWeight={900} fill={KIDC[i]}>{NAMES[i]}</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
const range10 = () => Array.from({ length: 10 }, (_, i) => i);
